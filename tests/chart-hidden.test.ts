import { describe, it, expect, vi, beforeEach } from "vitest";
import { FakeD1 } from "./_d1";

let db: FakeD1;
let session: { id: string } | null = null;
vi.mock("@/lib/db/d1", async (orig) => ({
  ...(await orig<typeof import("@/lib/db/d1")>()),
  getDB: () => db,
}));
vi.mock("@/lib/auth/session", () => ({ getSessionUser: async () => session }));
vi.mock("next/cache", () => ({ revalidatePath: () => {} }));

import { sha256Hex, randomToken, TOKEN_PREFIX } from "@/lib/server/mcp/crypto";
import { resolveAccess, loadPublicChart, type Principal } from "@/lib/server/mcp/access";
import { handleMessage } from "@/lib/server/mcp/jsonrpc";
import { clearChartExportCache } from "@/lib/server/chart-export";
import { listHiddenChartsFor, listVersions, setChartHiddenFor } from "@/lib/server/chart-store";
import { listHiddenResponse, setHiddenResponse } from "@/lib/server/chart-hidden-api";
import { getChart, hideChart, listMyCharts } from "@/lib/actions/chart";

const A = "11111111-1111-4111-8111-111111111111";
const B = "22222222-2222-4222-8222-222222222222";
const OFF = "33333333-3333-4333-8333-333333333333"; // chủ tắt với agent
const OTHERS = "44444444-4444-4444-8444-444444444444";
const ORIGIN = "https://t.test";
const INPUT = JSON.stringify({ name: "Test", gender: "male", calendar: "solar", date: "1990-5-15", timeIndex: 5 });
const WEB = { kind: "web" } as const;

async function principal(scope: string, user = "owner"): Promise<Principal> {
  const token = randomToken(scope.includes("write") ? TOKEN_PREFIX.manualWrite : TOKEN_PREFIX.manual);
  db.db
    .prepare("insert into mcp_tokens (id, user_id, name, scope, token_hash) values (?, ?, 'CLI', ?, ?)")
    .run(crypto.randomUUID(), user, scope, await sha256Hex(token));
  const r = await resolveAccess(`Bearer ${token}`, ORIGIN);
  if (!r.ok) throw new Error("setup");
  return r.principal;
}

async function call(p: Principal, name: string, args: Record<string, unknown> = {}) {
  const r = await handleMessage({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } }, { principal: p });
  return r!.result as { content: { text: string }[]; isError?: boolean };
}

async function toolNames(p: Principal): Promise<string[]> {
  const r = await handleMessage({ jsonrpc: "2.0", id: 1, method: "tools/list", params: {} }, { principal: p });
  return (r!.result as { tools: { name: string }[] }).tools.map((t) => t.name);
}

const hiddenAt = (id: string) => (db.db.prepare("select hidden_at from charts where id = ?").get(id) as { hidden_at: string | null }).hidden_at;

function req(path: string, method = "GET", origin?: string): Request {
  return new Request(`${ORIGIN}${path}`, { method, headers: { host: "t.test", ...(origin ? { origin } : {}) } });
}

beforeEach(() => {
  db = new FakeD1();
  session = { id: "owner" };
  clearChartExportCache();
  db.seedUser("owner");
  db.seedUser("other");
  for (const [id, user] of [[A, "owner"], [B, "owner"], [OFF, "owner"], [OTHERS, "other"]] as const) {
    db.db.prepare("insert into charts (id, user_id, name, input, is_public) values (?, ?, 'Test', ?, 1)").run(id, user, INPUT);
    db.db.prepare("insert into chart_versions (id, chart_id, user_id, version, action, name, input, is_public, actor_kind) values (?, ?, ?, 1, 'create', 'Test', ?, 1, 'web')").run(crypto.randomUUID(), id, user, INPUT);
  }
  db.db.prepare("insert into mcp_settings (chart_id, enabled) values (?, 0)").run(OFF);
});

describe("chart-store: ẩn / mở lại", () => {
  it("ẩn ghi hidden_at + phiên bản hide; ẩn lần hai không ghi thêm", async () => {
    expect(await setChartHiddenFor("owner", A, true, WEB)).toEqual({ ok: true, changed: true });
    expect(hiddenAt(A)).toBeTruthy();
    expect(await setChartHiddenFor("owner", A, true, WEB)).toEqual({ ok: true, changed: false });
    const v = await listVersions("owner", A);
    expect(v!.map((x) => x.action)).toEqual(["hide", "create"]);
  });

  it("mở lại xoá hidden_at + phiên bản unhide", async () => {
    await setChartHiddenFor("owner", A, true, WEB);
    expect(await setChartHiddenFor("owner", A, false, { kind: "oauth", name: "Claude" })).toEqual({ ok: true, changed: true });
    expect(hiddenAt(A)).toBeNull();
    const v = await listVersions("owner", A);
    expect(v![0]).toMatchObject({ action: "unhide", version: 3, actorKind: "oauth", actorName: "Claude" });
  });

  it("không đụng lá số của người khác", async () => {
    expect(await setChartHiddenFor("owner", OTHERS, true, WEB)).toEqual({ error: "Lá số không tồn tại" });
    expect(hiddenAt(OTHERS)).toBeNull();
    expect(await setChartHiddenFor("owner", "not-a-uuid", true, WEB)).toHaveProperty("error");
  });

  it("agentOnly: lá số chủ tắt với agent coi như không có, cả khi ẩn lẫn liệt kê", async () => {
    expect(await setChartHiddenFor("owner", OFF, true, WEB, { agentOnly: true })).toHaveProperty("error");
    await setChartHiddenFor("owner", OFF, true, WEB);
    await setChartHiddenFor("owner", A, true, WEB);
    expect((await listHiddenChartsFor("owner")).map((c) => c.id).sort()).toEqual([A, OFF].sort());
    expect((await listHiddenChartsFor("owner", { agentOnly: true })).map((c) => c.id)).toEqual([A]);
    expect(await setChartHiddenFor("owner", OFF, false, WEB, { agentOnly: true })).toHaveProperty("error");
    expect(hiddenAt(OFF)).toBeTruthy();
  });
});

describe("web: lá số ẩn coi như không có", () => {
  it("listMyCharts / getChart / link công khai bỏ lá số ẩn", async () => {
    expect((await listMyCharts()).map((c) => c.id)).toContain(A);
    expect(await hideChart(A)).toEqual({ ok: true });
    expect((await listMyCharts()).map((c) => c.id)).not.toContain(A);
    expect(await getChart(A)).toBeNull();
    session = null;
    expect(await getChart(A)).toBeNull(); // công khai cũng không mở được
    expect(await loadPublicChart(A)).toBeNull();
    expect(await loadPublicChart(B)).not.toBeNull();
  });

  it("hideChart cần đăng nhập và đúng chủ", async () => {
    session = null;
    expect(await hideChart(A)).toHaveProperty("error");
    session = { id: "other" };
    expect(await hideChart(A)).toHaveProperty("error");
    expect(hiddenAt(A)).toBeNull();
  });
});

describe("API /api/chart/hidden, /hide, /unhide", () => {
  it("liệt kê, ẩn, mở lại", async () => {
    let r = await setHiddenResponse(req(`/api/chart/${A}/hide`, "POST", ORIGIN), A, true);
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ ok: true, id: A, hidden: true, changed: true });
    r = await listHiddenResponse(req("/api/chart/hidden"));
    const body = (await r.json()) as { charts: { id: string; hiddenAt: string; input: { date: string } }[] };
    expect(body.charts.map((c) => c.id)).toEqual([A]);
    expect(body.charts[0].input.date).toBe("1990-5-15");
    expect(r.headers.get("cache-control")).toBe("no-store");
    r = await setHiddenResponse(req(`/api/chart/${A}/unhide`, "POST"), A, false);
    expect(await r.json()).toMatchObject({ ok: true, hidden: false, changed: true });
    expect(hiddenAt(A)).toBeNull();
  });

  it("401 khi chưa đăng nhập, 404 lá số người khác, 403 khi Origin khác host", async () => {
    session = null;
    expect((await listHiddenResponse(req("/api/chart/hidden"))).status).toBe(401);
    expect((await setHiddenResponse(req(`/api/chart/${A}/hide`, "POST"), A, true)).status).toBe(401);
    session = { id: "owner" };
    expect((await setHiddenResponse(req(`/api/chart/${OTHERS}/hide`, "POST"), OTHERS, true)).status).toBe(404);
    expect((await setHiddenResponse(req(`/api/chart/${A}/hide`, "POST", "https://evil.test"), A, true)).status).toBe(403);
    expect(hiddenAt(A)).toBeNull();
  });

  it("API của chủ vẫn thấy lá số đã tắt với agent", async () => {
    await setChartHiddenFor("owner", OFF, true, WEB);
    const body = (await (await listHiddenResponse(req("/api/chart/hidden"))).json()) as { charts: { id: string }[] };
    expect(body.charts.map((c) => c.id)).toEqual([OFF]);
  });
});

describe("MCP: hide_chart / list_hidden_charts / unhide_chart", () => {
  it("token chỉ đọc thấy list_hidden_charts, không thấy hide/unhide", async () => {
    const names = await toolNames(await principal("charts:read"));
    expect(names).toContain("list_hidden_charts");
    expect(names).not.toContain("hide_chart");
    expect(names).not.toContain("unhide_chart");
    const w = await toolNames(await principal("charts:read charts:write"));
    expect(w).toEqual(expect.arrayContaining(["hide_chart", "unhide_chart", "list_hidden_charts"]));
  });

  it("token chỉ đọc gọi hide_chart bị từ chối", async () => {
    const r = await call(await principal("charts:read"), "hide_chart", { chart_id: A });
    expect(r.isError).toBe(true);
    expect(hiddenAt(A)).toBeNull();
  });

  it("ẩn → biến mất khỏi list_charts / get_chart; list_hidden_charts thấy; unhide → đọc lại được", async () => {
    const p = await principal("charts:read charts:write");
    expect((await call(p, "hide_chart", { chart_id: A })).content[0].text).toMatch(/Đã ẩn lá số/);
    expect(hiddenAt(A)).toBeTruthy();
    expect((await call(p, "list_charts")).content[0].text).not.toContain(A);
    expect((await call(p, "get_chart", { chart_id: A })).isError).toBe(true);
    expect((await call(p, "update_chart", { chart_id: A, name: "X" })).isError).toBe(true);
    expect((await call(p, "hide_chart", { chart_id: A })).isError).toBe(true); // đã ẩn = không tìm thấy với tool thường

    const hidden = JSON.parse((await call(p, "list_hidden_charts")).content[0].text) as { id: string; hiddenAt: string }[];
    expect(hidden.map((h) => h.id)).toEqual([A]);
    expect(hidden[0].hiddenAt).toBeTruthy();

    expect((await call(p, "unhide_chart", { chart_id: A })).content[0].text).toMatch(/Đã mở lại/);
    expect((await call(p, "list_charts")).content[0].text).toContain(A);
    expect((await call(p, "get_chart", { chart_id: A })).isError).toBeFalsy();
    expect((await call(p, "unhide_chart", { chart_id: A })).content[0].text).toMatch(/đang hiện sẵn/);
    expect((await call(p, "list_hidden_charts")).content[0].text).toBe("Không có lá số nào đang ẩn.");

    const hist = JSON.parse((await call(p, "list_chart_history", { chart_id: A })).content[0].text) as { action: string; by: string }[];
    expect(hist.slice(0, 2).map((h) => h.action)).toEqual(["unhide", "hide"]);
    expect(hist[0].by).toBe("token:CLI");
  });

  it("không chạm được lá số tắt với agent hay của người khác", async () => {
    const p = await principal("charts:read charts:write");
    await setChartHiddenFor("owner", OFF, true, WEB);
    expect((await call(p, "list_hidden_charts")).content[0].text).toBe("Không có lá số nào đang ẩn.");
    expect((await call(p, "unhide_chart", { chart_id: OFF })).isError).toBe(true);
    expect(hiddenAt(OFF)).toBeTruthy();
    expect((await call(p, "hide_chart", { chart_id: OTHERS })).isError).toBe(true);
    await setChartHiddenFor("other", OTHERS, true, WEB);
    expect((await call(p, "unhide_chart", { chart_id: OTHERS })).isError).toBe(true);
    expect(hiddenAt(OTHERS)).toBeTruthy();
  });
});
