import { describe, it, expect, vi, beforeEach } from "vitest";
import { FakeD1 } from "./_d1";

let db: FakeD1;
vi.mock("@/lib/db/d1", async (orig) => ({
  ...(await orig<typeof import("@/lib/db/d1")>()),
  getDB: () => db,
}));

import { sha256Hex, verifyPkceS256, base64url, randomToken, TOKEN_PREFIX } from "@/lib/server/mcp/crypto";
import { resolveAccess } from "@/lib/server/mcp/access";
import { handleMessage } from "@/lib/server/mcp/jsonrpc";
import { registerClient, issueCode, exchangeCode, refreshTokens, isValidRedirectUri, chartIdFromResource } from "@/lib/server/mcp/oauth";
import { clearChartExportCache } from "@/lib/server/chart-export";

const PUB = "11111111-1111-4111-8111-111111111111";
const PRIV = "22222222-2222-4222-8222-222222222222";
const OFF = "33333333-3333-4333-8333-333333333333";
const ORIGIN = "https://t.test";
const INPUT = JSON.stringify({ name: "Test", gender: "male", calendar: "solar", date: "1990-5-15", timeIndex: 5 });

async function seedToken(chartId: string, userId: string, revoked = false) {
  const token = randomToken(TOKEN_PREFIX.manual);
  db.db
    .prepare("insert into mcp_tokens (id, chart_id, user_id, name, token_hash, revoked_at) values (?, ?, ?, 'n', ?, ?)")
    .run(crypto.randomUUID(), chartId, userId, await sha256Hex(token), revoked ? "2020-01-01" : null);
  return token;
}

beforeEach(() => {
  db = new FakeD1();
  clearChartExportCache();
  db.seedUser("owner");
  db.seedUser("other");
  for (const [id, pub] of [[PUB, 1], [PRIV, 0], [OFF, 1]] as const) {
    db.db.prepare("insert into charts (id, user_id, name, input, is_public) values (?, 'owner', 'Test', ?, ?)").run(id, INPUT, pub);
  }
  db.db.prepare("insert into mcp_settings (chart_id, enabled) values (?, 0)").run(OFF);
});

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
  it("token có prefix và đủ ngẫu nhiên", () => {
    const a = randomToken("tv_ro_");
    expect(a.startsWith("tv_ro_")).toBe(true);
    expect(a.length).toBeGreaterThan(40);
    expect(a).not.toBe(randomToken("tv_ro_"));
  });
});

describe("quyền truy cập", () => {
  it("lá số không tồn tại → 404", async () => {
    expect(await resolveAccess(null, "99999999-9999-4999-8999-999999999999", ORIGIN)).toMatchObject({ ok: false, status: 404 });
    expect(await resolveAccess(null, "không-phải-uuid", ORIGIN)).toMatchObject({ ok: false, status: 404 });
  });
  it("public đọc không cần token, không phải chủ", async () => {
    const r = await resolveAccess(null, PUB, ORIGIN);
    expect(r).toMatchObject({ ok: true, principal: { kind: "public", isOwner: false } });
  });
  it("riêng tư không token → 401 + WWW-Authenticate trỏ resource metadata", async () => {
    const r = await resolveAccess(null, PRIV, ORIGIN);
    expect(r).toMatchObject({ ok: false, status: 401 });
    expect((r as { wwwAuthenticate: string }).wwwAuthenticate).toBe(
      `Bearer resource_metadata="${ORIGIN}/.well-known/oauth-protected-resource/mcp/chart/${PRIV}"`,
    );
  });
  it("riêng tư + token thủ công hợp lệ → chủ; token chỉ dùng cho đúng lá số", async () => {
    const t = await seedToken(PRIV, "owner");
    expect(await resolveAccess(`Bearer ${t}`, PRIV, ORIGIN)).toMatchObject({ ok: true, principal: { kind: "token", isOwner: true } });
    expect(await resolveAccess(`Bearer ${t}`, PUB, ORIGIN)).toMatchObject({ ok: false, status: 401 });
  });
  it("token đã thu hồi / sai / hash không khớp → 401 (kể cả lá số public)", async () => {
    const revoked = await seedToken(PUB, "owner", true);
    expect(await resolveAccess(`Bearer ${revoked}`, PUB, ORIGIN)).toMatchObject({ ok: false, status: 401 });
    expect(await resolveAccess("Bearer tv_ro_sai", PRIV, ORIGIN)).toMatchObject({ ok: false, status: 401 });
    expect(await resolveAccess("Basic abc", PRIV, ORIGIN)).toMatchObject({ ok: false, status: 401 });
  });
  it("token của người không phải chủ lá số bị từ chối", async () => {
    const t = await seedToken(PRIV, "other");
    expect(await resolveAccess(`Bearer ${t}`, PRIV, ORIGIN)).toMatchObject({ ok: false, status: 401 });
  });
  it("MCP tắt (enabled=0) → 404 kể cả có token hợp lệ", async () => {
    const t = await seedToken(OFF, "owner");
    expect(await resolveAccess(`Bearer ${t}`, OFF, ORIGIN)).toMatchObject({ ok: false, status: 404 });
    expect(await resolveAccess(null, OFF, ORIGIN)).toMatchObject({ ok: false, status: 404 });
  });
});

describe("JSON-RPC", () => {
  const pubCtx = async () => {
    const r = await resolveAccess(null, PUB, ORIGIN);
    if (!r.ok) throw new Error("setup");
    return { chart: r.chart, principal: r.principal };
  };
  const ownerCtx = async () => {
    const t = await seedToken(PUB, "owner");
    const r = await resolveAccess(`Bearer ${t}`, PUB, ORIGIN);
    if (!r.ok) throw new Error("setup");
    return { chart: r.chart, principal: r.principal };
  };

  it("initialize thương lượng phiên bản + khai báo tools", async () => {
    const r = await handleMessage({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18" } }, await pubCtx());
    expect(r).toMatchObject({ id: 1, result: { protocolVersion: "2025-06-18", capabilities: { tools: {} }, serverInfo: { name: "tuvi-chart" } } });
    const old = await handleMessage({ jsonrpc: "2.0", id: 2, method: "initialize", params: { protocolVersion: "1999-01-01" } }, await pubCtx());
    expect((old!.result as { protocolVersion: string }).protocolVersion).toBe("2025-06-18");
  });
  it("notification không có phản hồi; ping rỗng; method lạ → -32601", async () => {
    const c = await pubCtx();
    expect(await handleMessage({ jsonrpc: "2.0", method: "notifications/initialized" }, c)).toBeNull();
    expect(await handleMessage({ jsonrpc: "2.0", id: 3, method: "ping" }, c)).toEqual({ jsonrpc: "2.0", id: 3, result: {} });
    expect(await handleMessage({ jsonrpc: "2.0", id: 4, method: "nope" }, c)).toMatchObject({ error: { code: -32601 } });
    expect(await handleMessage("x", c)).toMatchObject({ error: { code: -32600 } });
  });
  it("tools/list: chỉ đọc, đủ 6 tool", async () => {
    const r = await handleMessage({ jsonrpc: "2.0", id: 5, method: "tools/list" }, await pubCtx());
    const tools = (r!.result as { tools: { name: string; annotations: { readOnlyHint: boolean } }[] }).tools;
    expect(tools.map((t) => t.name).sort()).toEqual(["get_chart", "get_palace", "get_period", "get_saved_reading", "list_saved_readings", "lookup_knowledge"]);
    expect(tools.every((t) => t.annotations.readOnlyHint)).toBe(true);
  });
  it("tools/call get_chart trả markdown đầy đủ 12 cung", async () => {
    const r = await handleMessage({ jsonrpc: "2.0", id: 6, method: "tools/call", params: { name: "get_chart", arguments: {} } }, await pubCtx());
    const text = (r!.result as { content: { text: string }[] }).content[0].text;
    expect(text).toContain("## Khung lá số");
    expect(text).toContain("Mệnh nạp âm");
    for (const b of ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"]) expect(text).toContain(`— ${b} (can`);
    expect(text).toContain("Tử Vi");
    expect(text).toContain("Phi hóa đi ra");
  });
  it("tools/call get_chart format=json + vận hạn yearly", async () => {
    const r = await handleMessage({ jsonrpc: "2.0", id: 7, method: "tools/call", params: { name: "get_chart", arguments: { periodKind: "yearly", refYear: 2026, format: "json" } } }, await pubCtx());
    const j = JSON.parse((r!.result as { content: { text: string }[] }).content[0].text);
    expect(j.period.label).toBe("Lưu Niên 2026");
    expect(j.palaces).toHaveLength(12);
    expect(j.palaces[0].yearly).toBeDefined();
  });
  it("tham số sai → isError, tool lạ → -32602", async () => {
    const c = await pubCtx();
    const bad = await handleMessage({ jsonrpc: "2.0", id: 8, method: "tools/call", params: { name: "get_chart", arguments: { periodKind: "x" } } }, c);
    expect((bad!.result as { isError: boolean }).isError).toBe(true);
    expect(await handleMessage({ jsonrpc: "2.0", id: 9, method: "tools/call", params: { name: "write_chart" } }, c)).toMatchObject({ error: { code: -32602 } });
  });
  it("saved readings: public bị chặn, chủ đọc được và không đọc chéo lá số", async () => {
    db.db.prepare("insert into llm_cache (cache_key, chart_id, scope, prompt_version, text) values ('k1', ?, 'palace', 'v1', 'noi dung luan giai')").run(PUB);
    db.db.prepare("insert into llm_cache (cache_key, chart_id, scope, prompt_version, text) values ('k2', ?, 'palace', 'v1', 'cua la so khac')").run(PRIV);
    const pub = await pubCtx();
    const denied = await handleMessage({ jsonrpc: "2.0", id: 10, method: "tools/call", params: { name: "list_saved_readings" } }, pub);
    expect((denied!.result as { isError: boolean }).isError).toBe(true);
    const owner = await ownerCtx();
    const list = await handleMessage({ jsonrpc: "2.0", id: 11, method: "tools/call", params: { name: "list_saved_readings" } }, owner);
    const items = JSON.parse((list!.result as { content: { text: string }[] }).content[0].text);
    expect(items).toHaveLength(1);
    expect(items[0].id).toBe("k1");
    const got = await handleMessage({ jsonrpc: "2.0", id: 12, method: "tools/call", params: { name: "get_saved_reading", arguments: { id: "k1" } } }, owner);
    expect((got!.result as { content: { text: string }[] }).content[0].text).toContain("noi dung luan giai");
    const cross = await handleMessage({ jsonrpc: "2.0", id: 13, method: "tools/call", params: { name: "get_saved_reading", arguments: { id: "k2" } } }, owner);
    expect((cross!.result as { isError: boolean }).isError).toBe(true);
  });
});

describe("OAuth", () => {
  const VERIFIER = "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk";
  const CHALLENGE = "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM";
  const REDIRECT = "https://claude.ai/api/mcp/auth_callback";

  async function setup() {
    const reg = await registerClient({ client_name: "Claude", redirect_uris: [REDIRECT] });
    if ("error" in reg) throw new Error(reg.error);
    const code = await issueCode({ clientId: reg.client.client_id, userId: "owner", chartId: PRIV, redirectUri: REDIRECT, codeChallenge: CHALLENGE, resource: null });
    return { clientId: reg.client.client_id, code };
  }

  it("redirect_uri: chặn javascript:/http ngoài loopback", () => {
    expect(isValidRedirectUri(REDIRECT)).toBe(true);
    expect(isValidRedirectUri("http://localhost:6274/cb")).toBe(true);
    expect(isValidRedirectUri("cursor://anysphere/cb")).toBe(true);
    expect(isValidRedirectUri("http://evil.test/cb")).toBe(false);
    expect(isValidRedirectUri("javascript:alert(1)")).toBe(false);
  });
  it("resource → chartId chỉ khi cùng origin", () => {
    expect(chartIdFromResource(`${ORIGIN}/mcp/chart/${PRIV}`, ORIGIN)).toBe(PRIV);
    expect(chartIdFromResource(`https://x.test/mcp/chart/${PRIV}`, ORIGIN)).toBeNull();
  });
  it("code + PKCE → access token dùng được cho đúng lá số; hash được lưu, không lưu token thô", async () => {
    const { clientId, code } = await setup();
    const t = await exchangeCode({ code, clientId, redirectUri: REDIRECT, codeVerifier: VERIFIER });
    if ("error" in t) throw new Error(t.error);
    expect(t.token_type).toBe("Bearer");
    expect(db.get("select count(*) as n from oauth_tokens where access_hash = ?", t.access_token)?.n).toBe(0);
    expect(await resolveAccess(`Bearer ${t.access_token}`, PRIV, ORIGIN)).toMatchObject({ ok: true, principal: { kind: "oauth", isOwner: true } });
    expect(await resolveAccess(`Bearer ${t.access_token}`, PUB, ORIGIN)).toMatchObject({ ok: false, status: 401 });
  });
  it("sai verifier / sai redirect_uri / dùng lại code đều bị từ chối", async () => {
    const a = await setup();
    expect(await exchangeCode({ code: a.code, clientId: a.clientId, redirectUri: REDIRECT, codeVerifier: "x".repeat(50) })).toMatchObject({ error: "invalid_grant" });
    const b = await setup();
    expect(await exchangeCode({ code: b.code, clientId: b.clientId, redirectUri: "https://evil.test/cb", codeVerifier: VERIFIER })).toMatchObject({ error: "invalid_grant" });
    const c = await setup();
    expect("error" in (await exchangeCode({ code: c.code, clientId: c.clientId, redirectUri: REDIRECT, codeVerifier: VERIFIER }))).toBe(false);
    expect(await exchangeCode({ code: c.code, clientId: c.clientId, redirectUri: REDIRECT, codeVerifier: VERIFIER })).toMatchObject({ error: "invalid_grant" });
  });
  it("refresh xoay vòng; dùng lại refresh cũ thu hồi cả chuỗi", async () => {
    const { clientId, code } = await setup();
    const t1 = await exchangeCode({ code, clientId, redirectUri: REDIRECT, codeVerifier: VERIFIER });
    if ("error" in t1) throw new Error("x");
    const t2 = await refreshTokens({ refreshToken: t1.refresh_token, clientId });
    if ("error" in t2) throw new Error("x");
    expect(await resolveAccess(`Bearer ${t1.access_token}`, PRIV, ORIGIN)).toMatchObject({ ok: false, status: 401 });
    expect(await resolveAccess(`Bearer ${t2.access_token}`, PRIV, ORIGIN)).toMatchObject({ ok: true });
    expect(await refreshTokens({ refreshToken: t1.refresh_token, clientId })).toMatchObject({ error: "invalid_grant" });
    expect(await resolveAccess(`Bearer ${t2.access_token}`, PRIV, ORIGIN)).toMatchObject({ ok: false, status: 401 });
  });
});
