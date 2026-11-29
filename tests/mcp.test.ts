import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { FakeD1 } from "./_d1";

let db: FakeD1;
vi.mock("@/lib/db/d1", async (orig) => ({
  ...(await orig<typeof import("@/lib/db/d1")>()),
  getDB: () => db,
}));

import { sha256Hex, verifyPkceS256, base64url, randomToken, TOKEN_PREFIX } from "@/lib/server/mcp/crypto";
import { resolveAccess, type Principal } from "@/lib/server/mcp/access";
import { handleMessage } from "@/lib/server/mcp/jsonrpc";
import {
  registerClient, issueCode, exchangeCode, refreshTokens, revokeToken, isValidRedirectUri, redirectMatches, parseScope,
  authenticateClient, getClient, setMetadataFetcher, isMetadataDocumentClientId, isValidResource, parseBasicAuth,
} from "@/lib/server/mcp/oauth";
import { validateAuthorize } from "@/lib/server/mcp/authorize";
import { clearChartExportCache } from "@/lib/server/chart-export";
import { listVersions, restoreVersion, setChartPublicFor, updateChartFor, sanitizeBirthInput } from "@/lib/server/chart-store";

const A = "11111111-1111-4111-8111-111111111111";
const B = "22222222-2222-4222-8222-222222222222";
const HIDDEN = "33333333-3333-4333-8333-333333333333";
const OTHERS = "44444444-4444-4444-8444-444444444444";
const ORIGIN = "https://t.test";
const INPUT = JSON.stringify({ name: "Test", gender: "male", calendar: "solar", date: "1990-5-15", timeIndex: 5 });

async function seedToken(userId: string, scope = "charts:read", revoked = false) {
  const token = randomToken(scope.includes("write") ? TOKEN_PREFIX.manualWrite : TOKEN_PREFIX.manual);
  db.db
    .prepare("insert into mcp_tokens (id, user_id, name, scope, token_hash, revoked_at) values (?, ?, 'CLI', ?, ?, ?)")
    .run(crypto.randomUUID(), userId, scope, await sha256Hex(token), revoked ? "2020-01-01" : null);
  return token;
}

async function principal(scope = "charts:read", user = "owner"): Promise<Principal> {
  const r = await resolveAccess(`Bearer ${await seedToken(user, scope)}`, ORIGIN);
  if (!r.ok) throw new Error("setup");
  return r.principal;
}

async function call(p: Principal, name: string, args: Record<string, unknown> = {}) {
  const r = await handleMessage({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } }, { principal: p });
  return r!.result as { content: { text: string }[]; isError?: boolean };
}

beforeEach(() => {
  db = new FakeD1();
  clearChartExportCache();
  db.seedUser("owner");
  db.seedUser("other");
  for (const [id, user] of [[A, "owner"], [B, "owner"], [HIDDEN, "owner"], [OTHERS, "other"]] as const) {
    db.db.prepare("insert into charts (id, user_id, name, input, is_public) values (?, ?, 'Test', ?, 0)").run(id, user, INPUT);
    db.db.prepare("insert into chart_versions (id, chart_id, user_id, version, action, name, input, is_public, actor_kind) values (?, ?, ?, 1, 'create', 'Test', ?, 0, 'web')").run(crypto.randomUUID(), id, user, INPUT);
  }
  db.db.prepare("insert into mcp_settings (chart_id, enabled) values (?, 0)").run(HIDDEN);
});
afterEach(() => setMetadataFetcher(null));

describe("crypto", () => {
  it("sha256Hex đúng vector", async () => {
    expect(await sha256Hex("abc")).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  });
  it("PKCE S256 theo RFC 7636 phụ lục B", async () => {
    const v = "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk";
    expect(await verifyPkceS256(v, "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM")).toBe(true);
    expect(await verifyPkceS256(v, "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cX")).toBe(false);
    expect(await verifyPkceS256("short", base64url(new Uint8Array(32)))).toBe(false);
  });
});

describe("quyền truy cập cấp tài khoản", () => {
  it("không Bearer → 401 kèm WWW-Authenticate trỏ resource metadata /mcp + scope", async () => {
    const r = await resolveAccess(null, ORIGIN);
    expect(r).toMatchObject({ ok: false, status: 401 });
    expect((r as { wwwAuthenticate: string }).wwwAuthenticate).toBe(
      `Bearer resource_metadata="${ORIGIN}/.well-known/oauth-protected-resource/mcp", scope="charts:read charts:write"`,
    );
  });
  it("token hợp lệ → principal của chủ; thu hồi / sai → 401 invalid_token", async () => {
    expect(await resolveAccess(`Bearer ${await seedToken("owner")}`, ORIGIN)).toMatchObject({ ok: true, principal: { kind: "token", userId: "owner", scopes: ["charts:read"], actorName: "CLI" } });
    const revoked = await seedToken("owner", "charts:read", true);
    const r = await resolveAccess(`Bearer ${revoked}`, ORIGIN);
    expect(r).toMatchObject({ ok: false, status: 401 });
    expect((r as { wwwAuthenticate: string }).wwwAuthenticate).toContain('error="invalid_token"');
    expect(await resolveAccess("Bearer tv_ro_sai", ORIGIN)).toMatchObject({ ok: false });
    expect(await resolveAccess("Basic abc", ORIGIN)).toMatchObject({ ok: false });
  });
});

describe("tool đọc", () => {
  it("tools/list: token chỉ đọc không thấy tool ghi; token ghi thấy create/update, không có tool xoá", async () => {
    const list = async (p: Principal) => {
      const r = await handleMessage({ jsonrpc: "2.0", id: 5, method: "tools/list" }, { principal: p });
      return (r!.result as { tools: { name: string; annotations: { readOnlyHint: boolean; destructiveHint: boolean } }[] }).tools;
    };
    const ro = await list(await principal());
    expect(ro.map((t) => t.name)).not.toContain("create_chart");
    expect(ro.every((t) => t.annotations.readOnlyHint)).toBe(true);
    const rw = await list(await principal("charts:read charts:write"));
    expect(rw.map((t) => t.name)).toEqual(expect.arrayContaining(["list_charts", "create_chart", "update_chart", "list_chart_history"]));
    expect(rw.some((t) => /delete|remove/.test(t.name))).toBe(false);
    expect(rw.every((t) => !t.annotations.destructiveHint)).toBe(true);
  });
  it("initialize: thương lượng phiên bản, server tuvi", async () => {
    const p = await principal();
    const r = await handleMessage({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-11-25" } }, { principal: p });
    expect(r).toMatchObject({ result: { protocolVersion: "2025-11-25", serverInfo: { name: "tuvi" } } });
  });
  it("list_charts: chỉ lá số của chủ, bỏ lá số bị ẩn", async () => {
    const r = await call(await principal(), "list_charts");
    const ids = JSON.parse(r.content[0].text).map((c: { id: string }) => c.id).sort();
    expect(ids).toEqual([A, B]);
  });
  it("get_chart theo chart_id; lá số ẩn / của người khác / thiếu id → lỗi", async () => {
    const p = await principal();
    const ok = await call(p, "get_chart", { chart_id: A });
    expect(ok.isError).toBeUndefined();
    expect(ok.content[0].text).toContain("## Khung lá số");
    for (const args of [{ chart_id: HIDDEN }, { chart_id: OTHERS }, {}]) {
      expect((await call(p, "get_chart", args)).isError).toBe(true);
    }
  });
  it("saved readings không đọc chéo lá số", async () => {
    db.db.prepare("insert into llm_cache (cache_key, chart_id, scope, prompt_version, text) values ('k1', ?, 'palace', 'v1', 'noi dung')").run(A);
    db.db.prepare("insert into llm_cache (cache_key, chart_id, scope, prompt_version, text) values ('k2', ?, 'palace', 'v1', 'cua nguoi khac')").run(OTHERS);
    const p = await principal();
    expect((await call(p, "get_saved_reading", { chart_id: A, id: "k1" })).content[0].text).toContain("noi dung");
    expect((await call(p, "get_saved_reading", { chart_id: A, id: "k2" })).isError).toBe(true);
    expect((await call(p, "list_saved_readings", { chart_id: OTHERS })).isError).toBe(true);
  });
});

describe("tool ghi + phiên bản", () => {
  const NEW = { name: "Mới", gender: "female", calendar: "solar", date: "1995-3-2", timeIndex: 7 };

  it("token chỉ đọc gọi create_chart → lỗi quyền", async () => {
    const r = await call(await principal(), "create_chart", NEW);
    expect(r.isError).toBe(true);
    expect(r.content[0].text).toContain("chỉ có quyền đọc");
  });
  it("create_chart: riêng tư, phiên bản 1 ghi tên token", async () => {
    const r = await call(await principal("charts:read charts:write"), "create_chart", NEW);
    expect(r.isError).toBeUndefined();
    const row = db.get("select id, is_public from charts where name = 'Mới'") as { id: string; is_public: number };
    expect(row.is_public).toBe(0);
    const v = db.get("select version, action, actor_kind, actor_name from chart_versions where chart_id = ?", row.id);
    expect(v).toMatchObject({ version: 1, action: "create", actor_kind: "token", actor_name: "CLI" });
  });
  it("create_chart từ chối input sai", async () => {
    const p = await principal("charts:read charts:write");
    expect((await call(p, "create_chart", { ...NEW, date: "1995-2-30" })).isError).toBe(true);
    expect((await call(p, "create_chart", { ...NEW, timeIndex: 13 })).isError).toBe(true);
  });
  it("update_chart: merge field, tăng phiên bản, xoá cache LLM; expected_version cũ bị từ chối", async () => {
    db.db.prepare("insert into llm_cache (cache_key, chart_id, scope, prompt_version, text) values ('k1', ?, 'palace', 'v1', 'x')").run(A);
    const p = await principal("charts:read charts:write");
    const r = await call(p, "update_chart", { chart_id: A, timeIndex: 9, expected_version: 1 });
    expect(r.isError).toBeUndefined();
    const input = JSON.parse(String(db.get("select input from charts where id = ?", A)!.input));
    expect(input).toMatchObject({ timeIndex: 9, date: "1990-5-15", gender: "male" });
    expect(db.get("select count(*) as n from llm_cache where chart_id = ?", A)!.n).toBe(0);
    expect(db.get("select max(version) as v from chart_versions where chart_id = ?", A)!.v).toBe(2);
    const stale = await call(p, "update_chart", { chart_id: A, timeIndex: 3, expected_version: 1 });
    expect(stale.isError).toBe(true);
  });
  it("update_chart không sửa được lá số của người khác hay lá số bị ẩn", async () => {
    const p = await principal("charts:read charts:write");
    expect((await call(p, "update_chart", { chart_id: OTHERS, timeIndex: 1 })).isError).toBe(true);
    expect((await call(p, "update_chart", { chart_id: HIDDEN, timeIndex: 1 })).isError).toBe(true);
  });
  it("khôi phục: tạo bản mới với dữ liệu cũ, giữ chế độ công khai hiện tại", async () => {
    const s = sanitizeBirthInput({ ...JSON.parse(INPUT), timeIndex: 2 });
    if (!s.ok) throw new Error(s.error);
    await updateChartFor("owner", A, s.input, { kind: "oauth", name: "Claude" });
    await setChartPublicFor("owner", A, true, { kind: "web" });
    await setChartPublicFor("owner", A, true, { kind: "web" }); // không đổi → không thêm phiên bản
    const r = await restoreVersion("owner", A, 1, { kind: "web" });
    expect(r).toMatchObject({ ok: true, version: 4 });
    const row = db.get("select input, is_public from charts where id = ?", A)!;
    expect(JSON.parse(String(row.input)).timeIndex).toBe(5);
    expect(row.is_public).toBe(1);
    const vs = (await listVersions("owner", A))!;
    expect(vs.map((v) => v.action)).toEqual(["restore", "visibility", "update", "create"]);
    expect(vs[0].restoredFrom).toBe(1);
    expect(vs[2]).toMatchObject({ actorKind: "oauth", actorName: "Claude" });
    expect(await restoreVersion("other", A, 1, { kind: "web" })).toMatchObject({ error: expect.any(String) });
    expect(await listVersions("other", A)).toBeNull();
  });
});

describe("OAuth", () => {
  const VERIFIER = "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk";
  const CHALLENGE = "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM";
  const REDIRECT = "https://claude.ai/api/mcp/auth_callback";

  async function setup(scope = "charts:read charts:write", resource: string | null = `${ORIGIN}/mcp`) {
    const reg = await registerClient({ client_name: "Claude", redirect_uris: [REDIRECT] });
    if ("error" in reg) throw new Error(reg.error);
    const code = await issueCode({ clientId: reg.client.client_id, userId: "owner", scope, redirectUri: REDIRECT, codeChallenge: CHALLENGE, resource });
    return { clientId: reg.client.client_id, code };
  }

  it("redirect_uri: chặn javascript:/http ngoài loopback; loopback bỏ qua cổng", () => {
    expect(isValidRedirectUri(REDIRECT)).toBe(true);
    expect(isValidRedirectUri("http://localhost:6274/cb")).toBe(true);
    expect(isValidRedirectUri("cursor://anysphere/cb")).toBe(true);
    expect(isValidRedirectUri("http://evil.test/cb")).toBe(false);
    expect(isValidRedirectUri("javascript:alert(1)")).toBe(false);
    expect(redirectMatches(["http://127.0.0.1:3000/cb"], "http://127.0.0.1:51234/cb")).toBe(true);
    expect(redirectMatches(["http://127.0.0.1:3000/cb"], "http://127.0.0.1:51234/other")).toBe(false);
    expect(redirectMatches([REDIRECT], "https://claude.ai/api/mcp/auth_callback2")).toBe(false);
  });
  it("scope: chuẩn hoá, ghi kéo theo đọc, mcp:read cũ = đọc", () => {
    expect(parseScope("charts:write")).toEqual(["charts:read", "charts:write"]);
    expect(parseScope("mcp:read")).toEqual(["charts:read"]);
    expect(parseScope("")).toBeNull();
    expect(parseScope("openid")).toEqual([]);
  });
  it("resource chỉ nhận endpoint MCP của site", () => {
    expect(isValidResource(`${ORIGIN}/mcp`, ORIGIN)).toBe(true);
    expect(isValidResource(null, ORIGIN)).toBe(true);
    expect(isValidResource("https://evil.test/mcp", ORIGIN)).toBe(false);
  });
  it("validateAuthorize: client lạ → trang lỗi; thiếu PKCE / scope lạ → redirect lỗi; mặc định xin đủ scope", async () => {
    const reg = await registerClient({ client_name: "X", redirect_uris: [REDIRECT] });
    if ("error" in reg) throw new Error("x");
    const q = (o: Record<string, string>) => (k: string) => o[k];
    const base = { client_id: reg.client.client_id, redirect_uri: REDIRECT, response_type: "code", code_challenge: CHALLENGE, code_challenge_method: "S256" };
    expect(await validateAuthorize(q({ ...base, client_id: "nope" }), ORIGIN)).toMatchObject({ ok: false, fatal: expect.any(String) });
    expect(await validateAuthorize(q({ ...base, redirect_uri: "https://evil.test/cb" }), ORIGIN)).toMatchObject({ ok: false, fatal: expect.any(String) });
    expect(await validateAuthorize(q({ ...base, code_challenge_method: "plain" }), ORIGIN)).toMatchObject({ ok: false, redirectError: { error: "invalid_request" } });
    expect(await validateAuthorize(q({ ...base, scope: "openid" }), ORIGIN)).toMatchObject({ ok: false, redirectError: { error: "invalid_scope" } });
    expect(await validateAuthorize(q({ ...base, resource: "https://evil.test/mcp" }), ORIGIN)).toMatchObject({ ok: false, redirectError: { error: "invalid_target" } });
    expect(await validateAuthorize(q(base), ORIGIN)).toMatchObject({ ok: true, params: { scopes: ["charts:read", "charts:write"] } });
  });
  it("code + PKCE → access token cấp tài khoản mang đúng scope; chỉ lưu hash", async () => {
    const { clientId, code } = await setup("charts:read");
    const t = await exchangeCode({ code, clientId, redirectUri: REDIRECT, codeVerifier: VERIFIER });
    if ("error" in t) throw new Error(t.error);
    expect(t.scope).toBe("charts:read");
    expect(db.get("select count(*) as n from oauth_tokens where access_hash = ?", t.access_token)?.n).toBe(0);
    expect(await resolveAccess(`Bearer ${t.access_token}`, ORIGIN)).toMatchObject({ ok: true, principal: { kind: "oauth", scopes: ["charts:read"], actorName: "Claude" } });
    // Token cấp cho origin khác (audience) không dùng được ở đây.
    expect(await resolveAccess(`Bearer ${t.access_token}`, "https://khac.test")).toMatchObject({ ok: false });
  });
  it("sai verifier / sai redirect_uri / dùng lại code / resource lệch đều bị từ chối", async () => {
    const a = await setup();
    expect(await exchangeCode({ code: a.code, clientId: a.clientId, redirectUri: REDIRECT, codeVerifier: "x".repeat(50) })).toMatchObject({ error: "invalid_grant" });
    const b = await setup();
    expect(await exchangeCode({ code: b.code, clientId: b.clientId, redirectUri: "https://evil.test/cb", codeVerifier: VERIFIER })).toMatchObject({ error: "invalid_grant" });
    const c = await setup();
    expect("error" in (await exchangeCode({ code: c.code, clientId: c.clientId, redirectUri: REDIRECT, codeVerifier: VERIFIER }))).toBe(false);
    expect(await exchangeCode({ code: c.code, clientId: c.clientId, redirectUri: REDIRECT, codeVerifier: VERIFIER })).toMatchObject({ error: "invalid_grant" });
    const d = await setup();
    expect(await exchangeCode({ code: d.code, clientId: d.clientId, redirectUri: REDIRECT, codeVerifier: VERIFIER, resource: `${ORIGIN}/khac` })).toMatchObject({ error: "invalid_target" });
  });
  it("refresh xoay vòng, thu hẹp scope được, mở rộng không; dùng lại refresh cũ thu hồi cả chuỗi", async () => {
    const { clientId, code } = await setup();
    const t1 = await exchangeCode({ code, clientId, redirectUri: REDIRECT, codeVerifier: VERIFIER });
    if ("error" in t1) throw new Error("x");
    const t2 = await refreshTokens({ refreshToken: t1.refresh_token, clientId, scope: "charts:read" });
    if ("error" in t2) throw new Error(t2.description);
    expect(t2.scope).toBe("charts:read");
    expect(await refreshTokens({ refreshToken: t2.refresh_token, clientId, scope: "charts:write" })).toMatchObject({ error: "invalid_scope" });
    expect(await resolveAccess(`Bearer ${t1.access_token}`, ORIGIN)).toMatchObject({ ok: false });
    expect(await resolveAccess(`Bearer ${t2.access_token}`, ORIGIN)).toMatchObject({ ok: true });
    expect(await refreshTokens({ refreshToken: t1.refresh_token, clientId })).toMatchObject({ error: "invalid_grant" });
    expect(await resolveAccess(`Bearer ${t2.access_token}`, ORIGIN)).toMatchObject({ ok: false });
  });
  it("revoke (RFC 7009) thu hồi token của chính client", async () => {
    const { clientId, code } = await setup();
    const t = await exchangeCode({ code, clientId, redirectUri: REDIRECT, codeVerifier: VERIFIER });
    if ("error" in t) throw new Error("x");
    await revokeToken(t.access_token, "client-khac");
    expect(await resolveAccess(`Bearer ${t.access_token}`, ORIGIN)).toMatchObject({ ok: true });
    await revokeToken(t.access_token, clientId);
    expect(await resolveAccess(`Bearer ${t.access_token}`, ORIGIN)).toMatchObject({ ok: false });
  });
  it("client confidential: cấp secret, token endpoint đòi đúng secret (post hoặc basic)", async () => {
    const reg = await registerClient({ client_name: "ChatGPT", redirect_uris: ["https://chatgpt.com/connector_platform_oauth_redirect"], token_endpoint_auth_method: "client_secret_post" });
    if ("error" in reg) throw new Error(reg.error);
    expect(reg.clientSecret).toMatch(/^tv_cs_/);
    expect(await authenticateClient({ clientId: reg.client.client_id })).toBeNull();
    expect(await authenticateClient({ clientId: reg.client.client_id, clientSecret: "sai" })).toBeNull();
    expect(await authenticateClient({ clientId: reg.client.client_id, clientSecret: reg.clientSecret! })).toMatchObject({ client_id: reg.client.client_id });
    const basic = parseBasicAuth(`Basic ${btoa(`${reg.client.client_id}:${reg.clientSecret}`)}`);
    expect(await authenticateClient({ basic })).toMatchObject({ client_id: reg.client.client_id });
    expect(await registerClient({ redirect_uris: [REDIRECT], token_endpoint_auth_method: "private_key_jwt" })).toMatchObject({ error: "invalid_client_metadata" });
  });
  it("CIMD fetcher mặc định: không dùng redirect \"error\" (Workers không hỗ trợ), 3xx bị từ chối, document của Claude được nhận", async () => {
    const CLAUDE = "https://claude.ai/oauth/mcp-oauth-client-metadata";
    const doc = { client_id: CLAUDE, client_name: "Claude", client_uri: "https://claude.ai", redirect_uris: ["https://claude.ai/api/mcp/auth_callback"], grant_types: ["authorization_code", "refresh_token", "urn:ietf:params:oauth:grant-type:jwt-bearer"], response_types: ["code"], token_endpoint_auth_method: "none" };
    const seen: RequestInit[] = [];
    const orig = globalThis.fetch;
    let status = 302;
    globalThis.fetch = (async (_u: unknown, init?: RequestInit) => {
      seen.push(init ?? {});
      if (init?.redirect === "error") throw new TypeError("Invalid redirect value");
      return new Response(status === 200 ? JSON.stringify(doc) : "", { status, headers: status === 302 ? { Location: "https://evil.example/x.json" } : {} });
    }) as typeof fetch;
    try {
      setMetadataFetcher(null);
      expect(await getClient(CLAUDE)).toBeNull(); // 302 → từ chối, không đi theo
      status = 200;
      expect(await getClient(CLAUDE)).toMatchObject({ client_name: "Claude", is_metadata_document: true, redirect_uris: ["https://claude.ai/api/mcp/auth_callback"] });
      expect(seen.every((i) => i.redirect === "manual")).toBe(true);
    } finally {
      globalThis.fetch = orig;
    }
  });
  it("Client ID Metadata Document: tải, kiểm client_id khớp URL, cache", async () => {
    const URL_ID = "https://app.example.com/oauth/client.json";
    expect(isMetadataDocumentClientId(URL_ID)).toBe(true);
    expect(isMetadataDocumentClientId("https://127.0.0.1/x.json")).toBe(false);
    expect(isMetadataDocumentClientId("https://app.example.com/")).toBe(false);
    let calls = 0;
    setMetadataFetcher(async () => { calls++; return { client_id: URL_ID, client_name: "Example", redirect_uris: ["https://app.example.com/cb"] }; });
    expect(await getClient(URL_ID)).toMatchObject({ client_name: "Example", is_metadata_document: true });
    await getClient(URL_ID);
    expect(calls).toBe(1);
    setMetadataFetcher(async () => ({ client_id: "https://khac.example.com/c.json", redirect_uris: ["https://x.example.com/cb"] }));
    expect(await getClient("https://khac2.example.com/c.json")).toBeNull();
  });
});
