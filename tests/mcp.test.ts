import { loadCanXuongReading } from "@/lib/server/can-xuong-db";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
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
import { clearKnowledgeSearchCache, searchDocs } from "@/lib/server/mcp/knowledge-lookup";
import { laiNhanCung } from "@/lib/lai-nhan";
import { computeAstrolabe } from "@/lib/iztro-service";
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

/** Khối `story` cuối phản hồi. */
const seedKnowledge = () => db.db.exec(readFileSync(resolve(__dirname, "../migrations/0002_knowledge.sql"), "utf8"));
const story = (r: { content: { text: string }[] }) => JSON.parse(r.content[r.content.length - 1].text).story;

beforeEach(() => {
  db = new FakeD1();
  clearChartExportCache();
  clearKnowledgeSearchCache();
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

describe("tool vận hạn + cân xương", () => {
  it("tools/list có get_timeline và get_can_xuong (chỉ đọc)", async () => {
    const r = await handleMessage({ jsonrpc: "2.0", id: 5, method: "tools/list" }, { principal: await principal() });
    const names = (r!.result as { tools: { name: string }[] }).tools.map((t) => t.name);
    expect(names).toEqual(expect.arrayContaining(["get_timeline", "get_can_xuong"]));
  });
  it("get_timeline: 12 Đại hạn liền mạch, từng năm có tuổi âm + Đại hạn + Lưu niên + Tiểu hạn", async () => {
    const p = await principal();
    const r = await call(p, "get_timeline", { chart_id: A, from_year: 2020, to_year: 2024, format: "json" });
    expect(r.isError).toBeUndefined();
    const j = JSON.parse(r.content[0].text);
    expect(j.decades).toHaveLength(12);
    for (let i = 1; i < 12; i++) expect(j.decades[i].ageRange[0]).toBe(j.decades[i - 1].ageRange[1] + 1);
    expect(j.decades[0].phiHoa).toHaveLength(4);
    expect(j.years.map((y: { year: number }) => y.year)).toEqual([2020, 2021, 2022, 2023, 2024]);
    // Sinh 15/5/1990 (Canh Ngọ) → năm 2020 tuổi âm 31.
    expect(j.years[0]).toMatchObject({ year: 2020, canChi: "Canh Tý", age: 31 });
    for (const y of j.years) {
      expect(y.age).toBeGreaterThanOrEqual(y.decade.ageRange[0]);
      expect(y.age).toBeLessThanOrEqual(y.decade.ageRange[1]);
      expect(y.yearly.phiHoa).toHaveLength(4);
      expect(y.ageYearly.menhBranch).toBeTruthy();
    }
    const md = (await call(p, "get_timeline", { chart_id: A })).content[0].text;
    expect(md).toContain("## 12 Đại hạn");
    expect(md).toContain("NĂM NAY");
  });
  it("get_timeline từ chối khoảng ngược / quá dài; lá số ẩn → lỗi", async () => {
    const p = await principal();
    expect((await call(p, "get_timeline", { chart_id: A, from_year: 2030, to_year: 2020 })).isError).toBe(true);
    expect((await call(p, "get_timeline", { chart_id: A, from_year: 2000, to_year: 2060 })).isError).toBe(true);
    expect((await call(p, "get_timeline", { chart_id: HIDDEN })).isError).toBe(true);
  });
  it("get_period Lưu niên có tuổi âm và Đại hạn chứa năm đó", async () => {
    const r = await call(await principal(), "get_period", { chart_id: A, periodKind: "yearly", refYear: 2020 });
    expect(r.content[0].text).toContain("- Tuổi âm: 31");
    expect(r.content[0].text).toContain("- Thuộc Đại hạn:");
    // 2020 Canh Tý: đủ sao lưu + các lớp vận gặp nhau (Canh gặp Canh nên Lộc Tồn lưu trùng Lộc Tồn).
    expect(r.content[0].text).toMatch(/Lưu Thái Tuế[^\n]*Tý/);
    expect(r.content[0].text).toContain("Lưu Lộc Tồn gặp Lộc Tồn");
  });
  it("get_can_xuong: trọng lượng 4 phần + tổng, bài ca, luận giải đã duyệt", async () => {
    const sql = readFileSync(resolve(__dirname, "../migrations/0002_knowledge.sql"), "utf8");
    for (const t of ["tuvi_can_xuong_interpretations", "tuvi_can_xuong_poems", "tuvi_can_xuong_nu"]) {
      const start = sql.indexOf(`DROP TABLE IF EXISTS ${t};`);
      const end = sql.indexOf("DROP TABLE IF EXISTS", start + 10);
      db.db.exec(sql.slice(start, end < 0 ? undefined : end));
    }
    const p = await principal();
    const j = JSON.parse((await call(p, "get_can_xuong", { chart_id: A, format: "json" })).content[0].text);
    // 21/4 Canh Ngọ, giờ Tỵ: 9 + 9 + 10 + 16 = 44 chỉ.
    expect(j.result.parts.map((x: { weightChi: number }) => x.weightChi)).toEqual([9, 9, 10, 16]);
    expect(j.result.totalWeight).toBe("4 lượng 4 chỉ");
    expect(j.ca.ca).toBeTruthy();
    expect(j.interpretation.total_chi).toBe(44);
    expect(j.poem).toMatchObject({ total_chi: 44, gender: "male" });
    expect(j.poem.lines_vi).toHaveLength(4);
    const md = (await call(p, "get_can_xuong", { chart_id: A })).content[0].text;
    expect(md).toContain("**Tổng: 4 lượng 4 chỉ**");
    expect(md).toContain("## Bài ca (nam)");
    expect(md).toContain("**Khi thuận.**");
    // Lưu ý không lặp ý "không phải kết luận ... số phận"
    expect(md.split("## Lưu ý")[1].match(/không phải kết luận/g)).toHaveLength(1);
    // Lá số nữ đọc bản viết theo bài ca nữ; thiếu bản nữ thì không mượn bản của nam.
    const nu = { name: "x", gender: "female", calendar: "solar", date: "1988-3-2", timeIndex: 7 } as const;
    const r = await loadCanXuongReading(nu);
    expect(r.poem!.gender).toBe("female");
    expect(r.interpretation).toMatchObject({ total_chi: r.result.totalChi, content_version: "can-xuong-nu-v1" });
    expect(r.interpretation!.band_label_vi).toBeTruthy();
    expect((await loadCanXuongReading({ ...nu, gender: "male" })).interpretation!.content_version).toBe("can-xuong-vi-v1");
    db.db.exec("DROP TABLE tuvi_can_xuong_nu");
    expect((await loadCanXuongReading(nu)).interpretation).toBeNull();
  });
  it("get_discipline: ba bộ môn, có và không có thư viện", async () => {
    const p = await principal();
    const get = async (args: Record<string, unknown>) => call(p, "get_discipline", { chart_id: A, ...args });
    const bare = JSON.parse((await get({ discipline: "thanso" })).content[0].text);
    expect(bare.numbers.duong_doi).toBeGreaterThan(1);
    expect(bare.nineYearCycle.sameNumberYears.every((yy: number) => (yy - bare.personalYear.year) % 9 === 0)).toBe(true);
    const sql = readFileSync(resolve(__dirname, "../migrations/0002_knowledge.sql"), "utf8");
    db.exec(sql.slice(sql.indexOf("DROP TABLE IF EXISTS tuvi_bo_mon;")).split("DROP TABLE IF EXISTS").slice(0, 2).join("DROP TABLE IF EXISTS"));
    expect(db.get("select count(*) as n from tuvi_bo_mon")?.n).toBe(1412);
    const sky = JSON.parse((await get({ discipline: "hoangdao" })).content[0].text);
    expect(sky.planets).toHaveLength(10);
    expect(sky.houses).toBeNull();
    expect(sky.readings.sun).toBeTruthy();
    expect(JSON.parse((await get({ discipline: "caoly", partner_year: 1990 })).content[0].text).reading.title).toBeTruthy();
    expect((await get({ discipline: "caoly" })).isError).toBe(true);
    expect((await call(p, "lookup_knowledge", { kind: "hoang_dao", name: "bo cap" })).content[0].text).toContain("Bọ Cạp");
    expect((await call(p, "lookup_knowledge", { kind: "than_so", name: "Số 11" })).content[0].text).toContain("giữ đền");
  });

  it("Cao Ly đưa câu cổ kèm nguồn; hồ sơ trẻ em có lời đọc riêng và không ghép cặp", async () => {
    db.db.exec(readFileSync(resolve(__dirname, "../migrations/0002_knowledge.sql"), "utf8"));
    const p = await principal();
    const get = async (args: Record<string, unknown>) => call(p, "get_discipline", { chart_id: A, ...args });
    const pair = JSON.parse((await get({ discipline: "caoly", partner_year: 1990 })).content[0].text);
    expect(pair.pair.notes.verse).toMatch(/^\p{Lu}[^,]+, [^,]+$/u);
    expect(pair.verseSources.every((s: { url: string }) => s.url.startsWith("http"))).toBe(true);
    expect((await get({ discipline: "caoly", partner_year: new Date().getFullYear() - 10 })).isError).toBe(true);

    const born = new Date().getFullYear() - 8;
    db.db.prepare("update charts set input = ? where id = ?").run(JSON.stringify({ ...JSON.parse(INPUT), calendar: "solar", date: `${born}-1-1` }), A);
    const row = JSON.parse((await call(p, "list_charts")).content[0].text).find((c: { id: string }) => c.id === A);
    expect(row).toMatchObject({ child: true, age: 8 });
    for (const discipline of ["hoangdao", "thanso"]) {
      const r = await get({ discipline });
      const text = r.content[0].text;
      const body = JSON.parse(text);
      expect(body.child.readings.every((x: { notes: { adult: string } }) => x.notes.adult), discipline).toBe(true);
      // Ngoài child chỉ có dữ kiện: danh sách khoá cho phép, thêm khoá mới phải sửa ở đây.
      expect(Object.keys(body).sort()).toEqual((discipline === "thanso" ? ["child", "numbers", "solarDate", "steps"] : ["child", "note", "planets", "precise"]));
      expect(story(r).skills[0].id).toBe("tre-em");
    }
    expect((await get({ discipline: "caoly", partner_year: 1990 })).isError).toBe(true);
    const weigh = (await call(p, "get_can_xuong", { chart_id: A, format: "json" })).content[0].text;
    expect(Object.keys(JSON.parse(weigh)).sort()).toEqual(["note", "result"]);
    expect(weigh).not.toContain('"summary"');
  });

  it("bài đã lưu: hồ sơ trẻ không thấy bài người lớn, hồ sơ người lớn không thấy bài của trẻ", async () => {
    seedKnowledge();
    const p = await principal();
    for (const [k, text] of [["k1", "bài người lớn hoa sen"], ["k2|tre-em-1|8", "bài cho trẻ hoa sen"]]) {
      db.db.prepare("insert into llm_cache (cache_key, chart_id, scope, prompt_version, text) values (?, ?, 'palace', 'v1', ?)").run(k, A, text);
    }
    const seen = async () => {
      const list = JSON.parse((await call(p, "list_saved_readings", { chart_id: A })).content[0].text).map((r: { id: string }) => r.id);
      const open = await Promise.all(["k1", "k2|tre-em-1|8"].map(async (id) => !(await call(p, "get_saved_reading", { chart_id: A, id })).isError));
      const text = (await call(p, "search_knowledge", { query: "hoa sen", chart_id: A })).content[0].text;
      const found = ["bài người lớn hoa sen", "bài cho trẻ hoa sen"].filter((x) => text.includes(x));
      const { getCachedTextByParams } = await import("@/lib/server/llm-cache-db");
      const back = await Promise.all([true, false].map(async (child) => (await getCachedTextByParams({ chartId: A, child, scope: "palace" })).text));
      return { list, open, found, back };
    };
    expect(await seen()).toMatchObject({ list: ["k1"], open: [true, false], found: ["bài người lớn hoa sen"], back: ["bài cho trẻ hoa sen", "bài người lớn hoa sen"] });
    db.db.prepare("update charts set input = ? where id = ?").run(JSON.stringify({ ...JSON.parse(INPUT), date: `${new Date().getFullYear() - 8}-1-1` }), A);
    expect(await seen()).toMatchObject({ list: ["k2|tre-em-1|8"], open: [false, true], found: ["bài cho trẻ hoa sen"] });
  });

  it("giờ và nơi sinh: agent sửa hồ sơ không làm mất, lưu giờ không xoá luận giải", async () => {
    const moment = { clock: "09:20", place: "Hà Nội", lat: 21.02, lon: 105.84 };
    const input = { ...JSON.parse(INPUT), moment };
    db.db.prepare("insert into llm_cache (cache_key, chart_id, scope, prompt_version, text) values ('k1', ?, 'palace', 'v1', 'x')").run(A);
    expect(await updateChartFor("owner", A, input, { kind: "web" }, { keepReadings: true })).toMatchObject({ ok: true });
    expect(db.get("select count(*) as n from llm_cache where chart_id = ?", A)?.n).toBe(1);
    const sky = JSON.parse((await call(await principal(), "get_discipline", { chart_id: A, discipline: "hoangdao" })).content[0].text);
    expect(sky.houses).toHaveLength(12);
    await call(await principal("charts:read charts:write"), "update_chart", { chart_id: A, name: "Tên mới" });
    expect(JSON.parse(String(db.get("select input from charts where id = ?", A)?.input)).moment).toEqual(moment);
    expect(db.get("select count(*) as n from llm_cache where chart_id = ?", A)?.n).toBe(0);
    expect(sanitizeBirthInput({ ...input, moment: { ...moment, lat: 89 } }).ok).toBe(false);
  });

  it("agent lưu giờ và nơi sinh: tỉnh thành tự có toạ độ, giữ luận giải; nơi lạ phải đủ toạ độ", async () => {
    const p = await principal("charts:read charts:write");
    db.db.prepare("insert into llm_cache (cache_key, chart_id, scope, prompt_version, text) values ('k1', ?, 'palace', 'v1', 'x')").run(A);
    const r = await call(p, "update_chart", { chart_id: A, moment: { clock: "09:20", place: "ho chi minh" } });
    expect(r.isError).toBeUndefined();
    expect(JSON.parse(String(db.get("select input from charts where id = ?", A)?.input)).moment).toEqual({ clock: "09:20", place: "TP. Hồ Chí Minh", lat: 10.82, lon: 106.63 });
    expect(db.get("select count(*) as n from llm_cache where chart_id = ?", A)?.n).toBe(1);
    expect(story(r).chart).toEqual({ id: A, version: 2 });
    const [chart] = JSON.parse((await call(p, "list_charts")).content[0].text).filter((c: { id: string }) => c.id === A);
    expect(chart.moment.clock).toBe("09:20");
    expect(chart.momentNote).toBeUndefined(); // 09:20 đúng khung timeIndex 5
    expect((await call(p, "update_chart", { chart_id: A, moment: { clock: "20:00", place: "Hà Nội" } })).content[0].text).toContain("momentNote");
    expect((await call(p, "update_chart", { chart_id: A, moment: { clock: "09:20", place: "Tokyo" } })).isError).toBe(true);
    expect((await call(p, "update_chart", { chart_id: A, moment: { clock: "09:20", place: "Tokyo", lat: 35.68, lon: 139.69, offset: 9 } })).isError).toBeUndefined();
  });

  it("get_can_xuong không có bảng luận giải → vẫn trả kết quả tính + tóm tắt", async () => {
    const r = await call(await principal(), "get_can_xuong", { chart_id: A });
    expect(r.isError).toBeUndefined();
    expect(r.content[0].text).toContain("## Tóm tắt");
  });
});

describe("phiên bản, skill, phân trang (ADR 0018)", () => {
  const addCharts = (n: number) => {
    for (let i = 0; i < n; i++) db.db.prepare("insert into charts (id, user_id, name, input, is_public) values (?, 'owner', 'Thêm', ?, 0)").run(crypto.randomUUID(), INPUT);
  };

  it("mọi tool, kể cả khi lỗi, trả phiên bản và skill có thật; phản hồi JSON-RPC nào cũng có bản máy chủ", async () => {
    seedKnowledge();
    const p = await principal("charts:read charts:write");
    const send = (msg: Record<string, unknown>) => handleMessage({ jsonrpc: "2.0", id: 1, ...msg }, { principal: p });
    const { tools } = (await send({ method: "tools/list" }))!.result as { tools: { name: string }[] };
    for (const { name } of tools) {
      for (const args of [{}, { chart_id: A, branch: "Mệnh", discipline: "thanso", kind: "star", query: "Tử Vi", layer: "tamly", name: "Tử Vi" }]) {
        const r = await call(p, name, args);
        const s = story(r);
        expect(s.server, name).toMatch(/^\d+\.\d+\.\d+$/);
        expect(s.library, name).toMatch(/^\d{4}-\d\d-\d\d\.[0-9a-f]{8}$/);
        expect(s.skills.length, name).toBeGreaterThan(0);
        for (const k of s.skills) expect((await call(p, "get_skill", { id: k.id })).content[0].text).toContain(`bản ${k.version}`);
      }
    }
    for (const msg of [{ method: "initialize" }, { method: "ping" }, { method: "tools/list" }]) {
      expect((await send(msg))!.result).toMatchObject({ _meta: { "engineer.solo.story/server": expect.any(String) } });
    }
    expect((await send({ method: "la" }))!.error).toMatchObject({ data: { server: expect.any(String) } });
  });

  it("chart trong story là phiên bản sau khi ghi", async () => {
    const p = await principal("charts:read charts:write");
    expect(story(await call(p, "get_lens", { chart_id: A })).chart).toEqual({ id: A, version: 1 });
    expect(story(await call(p, "update_chart", { chart_id: A, name: "Mới" })).chart.version).toBe(2);
    expect(story(await call(p, "hide_chart", { chart_id: A })).chart.version).toBe(3);
    expect(story(await call(p, "unhide_chart", { chart_id: A })).chart.version).toBe(4);
    expect(story(await call(p, "get_chart", { chart_id: OTHERS })).chart).toBeUndefined();
  });

  it("skill: đủ bảy bài, theo đúng phần đang đọc, không kết bằng câu hỏi", async () => {
    const p = await principal();
    const list = (await call(p, "get_skill")).content[0].text;
    for (const id of ["tu-vi", "van-han", "hoang-dao", "than-so", "can-xuong", "cao-ly", "tre-em"]) {
      expect(list).toContain(`**${id}**`);
      const body = (await call(p, "get_skill", { id })).content[0].text;
      expect(body).toContain("không phải bói");
      expect(body).not.toContain("?");
    }
    expect((await call(p, "get_skill", { id: "la" })).isError).toBe(true);
    const ids = async (name: string, args: Record<string, unknown>) => story(await call(p, name, args)).skills.map((s: { id: string }) => s.id);
    expect(await ids("get_discipline", { chart_id: A, discipline: "thanso" })).toEqual(["than-so"]);
    expect(await ids("lookup_knowledge", { kind: "cao_ly" })).toEqual(["cao-ly"]);
    expect(await ids("get_timeline", { chart_id: A })).toContain("van-han");
  });

  it("list_charts: đi hết các trang không lặp không sót, số truy vấn không tăng theo số hồ sơ", async () => {
    const p = await principal();
    const count = async () => {
      const spy = vi.spyOn(db, "prepare");
      await call(p, "list_charts", { limit: 100 });
      const n = spy.mock.calls.length;
      spy.mockRestore();
      return n;
    };
    await count(); // nạp cache trước khi đếm
    const few = await count();
    addCharts(5); // cộng A, B = 7
    expect(await count()).toBe(few);
    const seen: string[] = [];
    let offset: number | undefined = 0;
    const sizes: number[] = [];
    while (offset !== undefined) {
      const r = await call(p, "list_charts", { limit: 3, offset });
      const rows = JSON.parse(r.content[0].text) as { id: string }[];
      seen.push(...rows.map((c) => c.id));
      sizes.push(rows.length);
      const { page } = story(r);
      expect(page.hasMore).toBe(page.nextOffset !== undefined);
      offset = page.nextOffset;
    }
    expect(sizes).toEqual([3, 3, 1]);
    expect(new Set(seen).size).toBe(7);
    // Vừa khít trang thì không báo còn trang sau.
    expect(story(await call(p, "list_charts", { limit: 7 })).page).toEqual({ offset: 0, limit: 7, hasMore: false });
    for (const bad of [{ limit: 0 }, { limit: 101 }, { limit: 1.5 }, { offset: -1 }]) expect((await call(p, "list_charts", bad)).isError).toBe(true);
  });

  it("lịch sử, lá số ẩn, luận giải đã lưu, tra cứu và tìm kiếm đều phân trang", async () => {
    seedKnowledge();
    const p = await principal("charts:read charts:write");
    for (const name of ["a", "b", "c"]) await call(p, "update_chart", { chart_id: A, name });
    const add = db.db.prepare("insert into llm_cache (cache_key, chart_id, scope, prompt_version, text) values (?, ?, 'palace', 'v1', 'x')");
    for (const k of ["k1", "k2", "k3"]) add.run(k, A);
    const versions = await call(p, "list_chart_history", { chart_id: A, limit: 3, offset: 3 });
    expect(JSON.parse(versions.content[0].text).map((v: { version: number }) => v.version)).toEqual([1]);
    expect(story(await call(p, "list_chart_history", { chart_id: A, limit: 3 })).page.nextOffset).toBe(3);
    expect(story(await call(p, "list_saved_readings", { chart_id: A, limit: 2 })).page).toEqual({ offset: 0, limit: 2, hasMore: true, nextOffset: 2 });
    expect(JSON.parse((await call(p, "list_saved_readings", { chart_id: A, limit: 2, offset: 2 })).content[0].text)).toHaveLength(1);
    for (const id of [A, B]) await call(p, "hide_chart", { chart_id: id });
    expect(story(await call(p, "list_hidden_charts", { limit: 1 })).page.nextOffset).toBe(1);
    const names = await call(p, "lookup_knowledge", { kind: "hoang_dao", offset: 700 });
    expect(names.content[0].text.match(/^- /gm)).toHaveLength(44);
    expect(story(names).page.hasMore).toBe(false);
    expect(story(await call(p, "lookup_knowledge", { kind: "hoang_dao", name: "sao kim ở" })).page.hasMore).toBe(true);
    const one = (await call(p, "search_knowledge", { query: "bọ cạp", limit: 2 }));
    const two = (await call(p, "search_knowledge", { query: "bọ cạp", limit: 2, offset: story(one).page.nextOffset }));
    expect(story(one).skills.map((s: { id: string }) => s.id)).toEqual(["hoang-dao"]);
    expect(two.content[0].text).toMatch(/^3\. /m);
    expect(two.content[0].text).not.toContain(one.content[0].text.match(/^1\. .*$/m)![0].slice(3));
  });

  it("đủ 43 nhóm của ba bộ môn mới: tra được theo tên, kèm nguồn, và tìm được theo nội dung", async () => {
    seedKnowledge();
    const p = await principal();
    const kindOf: Record<string, string> = { hoangdao: "hoang_dao", thanso: "than_so", caoly: "cao_ly" };
    const groups = db.db.prepare("select discipline, kind, min(title) as title from tuvi_bo_mon group by discipline, kind").all() as { discipline: string; kind: string; title: string }[];
    expect(groups).toHaveLength(43);
    for (const g of groups) {
      const r = (await call(p, "lookup_knowledge", { kind: kindOf[g.discipline], name: g.title })).content[0].text;
      expect(r, `${g.discipline}/${g.kind}`).toContain(`## ${g.title}`);
      expect(r).toContain("- Nguồn: ");
      const s = (await call(p, "search_knowledge", { query: g.title, kinds: [kindOf[g.discipline]] })).content[0].text;
      expect(s, `${g.discipline}/${g.kind}`).toContain(`**${g.title}**`);
    }
    // Tên nào cũng gọi được qua lookup_knowledge (tối đa 80 ký tự) và không trùng trong một bộ môn.
    expect(db.get("select count(*) as n from tuvi_bo_mon where length(title) > 80")?.n).toBe(0);
    expect(db.get("select count(*) - count(distinct discipline || title) as n from tuvi_bo_mon")?.n).toBe(0);
    expect((await call(p, "lookup_knowledge", { kind: "hoang_dao", name: "Mặt Trời Bọ Cạp, Mặt Trăng Song Ngư" })).content[0].text).toContain("Alan Leo, Astrology for All (1899)");
  });

  it("Chu kỳ vận số: wave là mười một năm liền nhau quanh năm nay", async () => {
    const { nineYearCycle: c, personalYear } = JSON.parse((await call(await principal(), "get_discipline", { chart_id: A, discipline: "thanso" })).content[0].text);
    expect(c.wave.map((w: { year: number }) => w.year - personalYear.year)).toEqual([-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5]);
    expect(c.wave[5]).toMatchObject({ number: personalYear.number, round: c.round });
  });
});

describe("search_knowledge (toàn văn)", () => {
  const search = async (args: Record<string, unknown>) => (await call(await principal(), "search_knowledge", args)).content[0].text;

  it("tìm theo nội dung, có trích đoạn + cách đọc đủ bằng tên tiếng Việt", async () => {
    seedKnowledge();
    const a = await search({ query: "cô độc" });
    expect(a).toContain("# Kết quả tìm");
    expect(a).toMatch(/Đọc đủ: lookup_knowledge kind=\w+ name="/);
    expect(a.toLowerCase()).toContain("cô độc");
    expect(a).toContain("Cô Quả");
    // không dấu khớp lỏng hơn → ít nhất cũng nhiều kết quả như có dấu
    const count = (t: string) => (t.match(/^\d+\. /gm) ?? []).length;
    expect(count(await search({ query: "co doc", limit: 30 }))).toBeGreaterThanOrEqual(count(await search({ query: "cô độc", limit: 30 })));
  });
  it("từ có dấu so đúng dấu, không dấu so bỏ dấu; trích đoạn đúng vị trí cụm", () => {
    const docs = [
      { kind: "x", title: "A", ref: "a", keys: ["A"], fields: { "Mô tả": "Người này hay tu tâm, sống chậm." } },
      { kind: "x", title: "B", ref: "b", keys: ["B"], fields: { "Mô tả": "Tử Vi là đế tinh, giữ tâm vững." } },
      { kind: "x", title: "C", ref: "c", keys: ["C"], fields: { "Mô tả": "Suy tư nhiều,   rồi tu    tâm lại." } },
    ];
    expect(searchDocs(docs, "tử", 10).map((h) => h.title)).toEqual(["B"]);
    expect(searchDocs(docs, "tu", 10).map((h) => h.title).sort()).toEqual(["A", "B", "C"]);
    const phrase = searchDocs(docs, "tu tâm", 10);
    // B có "Tử" (khớp "tu" không dấu) + "tâm" nhưng không liền cụm → xếp sau A, C
    expect(phrase.slice(0, 2).map((h) => h.title).sort()).toEqual(["A", "C"]);
    expect(phrase[2].title).toBe("B");
    expect(phrase.find((h) => h.title === "C")!.snippet).toContain("rồi tu tâm lại");
  });
  it("khớp tên xếp trên khớp nội dung; nhiều từ là AND", async () => {
    seedKnowledge();
    const r = await search({ query: "Thiên Cơ", kinds: ["star"], limit: 3 });
    expect(r).toMatch(/1\. \*\*Thiên Cơ/);
    expect(await search({ query: "thiên cơ zzzkhongco" })).toContain("Không có kết quả");
  });
  it("lọc theo kinds; tham số sai → lỗi", async () => {
    seedKnowledge();
    const r = await search({ query: "bạo phát", kinds: ["cach_cuc"] });
    expect(r).not.toMatch(/· star ·/);
    const p = await principal();
    expect((await call(p, "search_knowledge", { query: "" })).isError).toBe(true);
    expect((await call(p, "search_knowledge", { query: "x", kinds: ["abc"] })).isError).toBe(true);
    expect((await call(p, "search_knowledge", { query: "x", limit: 99 })).isError).toBe(true);
  });
  it("chart_id: tìm thêm trong luận giải đã lưu của đúng lá số đó", async () => {
    db.db.prepare("insert into llm_cache (cache_key, chart_id, scope, prompt_version, text) values ('k1', ?, 'palace', 'v1', 'Người này giữ nhịp làm việc rất đều đặn')").run(A);
    db.db.prepare("insert into llm_cache (cache_key, chart_id, scope, prompt_version, text) values ('k2', ?, 'palace', 'v1', 'nhịp làm việc của người khác')").run(OTHERS);
    const r = await search({ query: "nhip lam viec", chart_id: A, kinds: [] });
    expect(r).toContain('get_saved_reading chart_id=' + A + ' id="k1"');
    expect(r).not.toContain("k2");
    expect((await call(await principal(), "search_knowledge", { query: "x", chart_id: OTHERS })).isError).toBe(true);
  });
  it("tra được bài ca Cân xương (nam + nữ) và Lai Nhân cung", async () => {
    seedKnowledge();
    const p = await principal();
    const look = async (kind: string, name: string) => (await call(p, "lookup_knowledge", { kind, name })).content[0].text;
    for (const q of ["4 lượng 4 chỉ", "4.4"]) {
      const t = await look("can_xuong", q);
      expect(t).toContain("Bài ca nam");
      expect(t).toContain("Bài ca nữ");
      expect(t).toContain("Quan sát (nam)");
      expect(t).toContain("Quan sát (nữ)");
    }
    for (const q of ["Quan Lộc", "Lai Nhân tại Quan Lộc", "lai nhân cung ở quan lộc"]) expect(await look("lai_nhan", q)).toContain("Lai Nhân cung ở Quan Lộc");
    expect(await look("lai_nhan", "")).toContain("(12)");
    expect(await search({ query: "Lai Nhân Tật Ách" })).toContain("lookup_knowledge kind=lai_nhan");
  });
  it("lookup_knowledge: tên không liền nhau vẫn tìm được (dự phòng theo từ)", async () => {
    seedKnowledge();
    const r = (await call(await principal(), "lookup_knowledge", { kind: "cach_cuc", name: "triều viên phủ tướng" })).content[0].text;
    expect(r).not.toContain("Không tìm thấy");
  });
});

describe("Lai Nhân cung", () => {
  it("get_chart ghi Lai Nhân cung ở Khung lá số (JSON + markdown); get_palace đánh dấu đúng cung", async () => {
    const lai = laiNhanCung(computeAstrolabe(JSON.parse(INPUT)))!;
    const p = await principal();
    const j = JSON.parse((await call(p, "get_chart", { chart_id: A, format: "json" })).content[0].text);
    expect(j.frame.laiNhan).toMatchObject(lai);
    expect(j.palaces.filter((x: { isLaiNhan?: boolean }) => x.isLaiNhan).map((x: { branch: string }) => x.branch)).toEqual([lai.branch]);
    const md = (await call(p, "get_chart", { chart_id: A })).content[0].text;
    expect(md).toContain(`- Lai Nhân cung: ${lai.name} (${lai.branch}) — can ${lai.stem} trùng can năm sinh`);
    expect((await call(p, "get_palace", { chart_id: A, branch: lai.branch })).content[0].text.split("\n").slice(0, 6).join("\n")).toContain("· Lai Nhân cung");
    const other = ["Tý", "Sửu"].includes(lai.branch) ? "Dần" : "Tý";
    expect((await call(p, "get_palace", { chart_id: A, branch: other })).content[0].text).not.toContain("· Lai Nhân cung");
  });
});

describe("cách luận (get_lens / set_lens)", () => {
  const rw = () => principal("charts:read charts:write");
  it("get_lens: chưa chọn → mặc định Bản chất / Truyền thống, đủ 6 lựa chọn", async () => {
    const j = JSON.parse((await call(await principal(), "get_lens", { chart_id: A })).content[0].text);
    expect(j.current).toMatchObject({ frame: "nature", layer: "truyenthong", saved: false });
    expect(j.options).toHaveLength(6);
    expect(j.options.filter((o: { current: boolean }) => o.current)).toHaveLength(1);
  });
  it("set_lens: cần quyền ghi, chỉ lá số của chủ, giá trị hợp lệ; đổi một phần giữ phần còn lại", async () => {
    expect((await call(await principal(), "set_lens", { chart_id: A, layer: "tamly" })).isError).toBe(true);
    const p = await rw();
    for (const args of [{ chart_id: A }, { chart_id: A, layer: "x" }, { chart_id: A, frame: "y" }, { chart_id: OTHERS, layer: "tamly" }, { chart_id: HIDDEN, layer: "tamly" }]) {
      expect((await call(p, "set_lens", args)).isError).toBe(true);
    }
    expect((await call(p, "set_lens", { chart_id: A, layer: "tamlinh" })).content[0].text).toContain("Đã chọn cách luận");
    expect((await call(p, "set_lens", { chart_id: A, frame: "lesson" })).isError).toBeUndefined();
    const j = JSON.parse((await call(p, "get_lens", { chart_id: A })).content[0].text);
    expect(j.current).toMatchObject({ frame: "lesson", layer: "tamlinh", saved: true });
    // cùng bảng với web
    expect(db.db.prepare("select frame, layer from chart_lens where chart_id = ?").get(A)).toMatchObject({ frame: "lesson", layer: "tamlinh" });
    // không tạo phiên bản lá số
    expect(db.db.prepare("select count(*) as n from chart_versions where chart_id = ?").get(A)).toMatchObject({ n: 1 });
  });
  it("set_lens ẩn với token chỉ đọc", async () => {
    const r = await handleMessage({ jsonrpc: "2.0", id: 5, method: "tools/list" }, { principal: await principal() });
    const names = (r!.result as { tools: { name: string }[] }).tools.map((t) => t.name);
    expect(names).toContain("get_lens");
    expect(names).not.toContain("set_lens");
  });
  it("get_palace layer: lens / một tầng chỉ in tầng đó; mặc định đủ ba", async () => {
    const p = await rw();
    const all = (await call(p, "get_palace", { chart_id: A, branch: "Mệnh" })).content[0].text;
    expect(all).toMatch(/ Truyền thống — /);
    expect(all).toMatch(/ Tâm linh — /);
    await call(p, "set_lens", { chart_id: A, layer: "tamlinh" });
    const lens = (await call(p, "get_palace", { chart_id: A, branch: "Mệnh", layer: "lens" })).content[0].text;
    expect(lens).toMatch(/^> Cách luận: Khung /);
    expect(lens).toMatch(/ Tâm linh — /);
    expect(lens).not.toMatch(/ Truyền thống — /);
    const one = (await call(p, "get_palace", { chart_id: A, branch: "Mệnh", layer: "tamly" })).content[0].text;
    expect(one).toMatch(/ Tâm lý — /);
    expect(one).not.toMatch(/ Tâm linh — /);
    expect((await call(p, "get_palace", { chart_id: A, branch: "Mệnh", layer: "zz" })).isError).toBe(true);
  });
  it("list_saved_readings lọc theo khung / tầng, kể cả theo cách luận đang chọn", async () => {
    const ins = db.db.prepare("insert into llm_cache (cache_key, chart_id, scope, prompt_version, frame, layer, text) values (?, ?, 'palace', 'v1', ?, ?, 'x')");
    ins.run("n-t", A, "nature", "truyenthong");
    ins.run("l-l", A, "lesson", "tamlinh");
    const p = await rw();
    const ids = async (args: Record<string, unknown>) => JSON.parse((await call(p, "list_saved_readings", { chart_id: A, ...args })).content[0].text).map((r: { id: string }) => r.id).sort();
    expect(await ids({})).toEqual(["l-l", "n-t"]);
    expect(await ids({ layer: "tamlinh" })).toEqual(["l-l"]);
    expect(await ids({ frame: "lens", layer: "lens" })).toEqual(["n-t"]);
    await call(p, "set_lens", { chart_id: A, frame: "lesson", layer: "tamlinh" });
    expect(await ids({ frame: "lens", layer: "lens" })).toEqual(["l-l"]);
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
  it("tạo hoặc sửa thành hồ sơ trẻ: phản hồi chỉ ngay skill tre-em", async () => {
    const p = await principal("charts:read charts:write");
    const date = `${new Date().getFullYear() - 8}-1-1`;
    const first = async (tool: string, args: Record<string, unknown>) => story(await call(p, tool, args)).skills[0].id;
    expect(await first("create_chart", { ...NEW, date })).toBe("tre-em");
    expect(await first("update_chart", { chart_id: A, date })).toBe("tre-em");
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
