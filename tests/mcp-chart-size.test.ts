import { describe, it, expect, vi, beforeAll } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { FakeD1 } from "./_d1";

let db: FakeD1;
vi.mock("@/lib/db/d1", async (orig) => ({
  ...(await orig<typeof import("@/lib/db/d1")>()),
  getDB: () => db,
}));

import { exportChart, exportPalace, clearChartExportCache } from "@/lib/server/chart-export";

/** Lá số nhiều cách cục (Mệnh Sửu Thiên Cơ, Tử Vũ Phủ Tướng Liêm ở vòng Dần – Ngọ – Tuất). */
const C = { id: "33333333-3333-4333-8333-333333333333", name: "Test", input: { name: "Test", gender: "female", calendar: "solar", date: "2021-5-16", timeIndex: 4 } } as never;

beforeAll(() => {
  db = new FakeD1();
  db.exec(readFileSync(resolve(__dirname, "../migrations/0002_knowledge.sql"), "utf8"));
});

describe("MCP get_chart gọn và khớp web", () => {
  it("get_chart (overview) đủ 12 cung dưới giới hạn đọc của agent; căn cứ chi tiết nằm ở get_palace", async () => {
    clearChartExportCache();
    const ov = await exportChart(C, { periodKind: "natal", refYear: 2026, level: "overview" });
    expect(ov.markdown.length).toBeLessThan(40_000);
    expect(ov.markdown).not.toContain("vì sao thành cách");
    expect(ov.markdown).toContain("Cách cục (căn cứ chi tiết: get_palace)");
    expect((ov.markdown.match(/^### .+ — .+ \(can /gm) ?? []).length).toBe(12);
    const pal = await exportPalace(C, "Mệnh", { periodKind: "natal", refYear: 2026, level: "full" });
    expect(pal!.markdown).toContain("vì sao thành cách");
  }, 60_000);

  it("luận giải chung: cách cục lấy từ cách đã xử lý của từng cung, không trùng, khớp Danh sách theo cung", async () => {
    const ov = await exportChart(C, { periodKind: "natal", refYear: 2026, level: "overview" });
    const byPalace = new Map(ov.json.cachCucSummary.byPalace.map((p) => [p.palace, Object.values(p).flat()]));
    for (const d of ov.json.domains) {
      const keys = d.cachCuc.map((c) => `${c.type}|${c.name}`);
      expect(new Set(keys).size).toBe(keys.length);
      for (const c of d.cachCuc) for (const p of c.palaces) expect(byPalace.get(p)).toContain(c.name);
    }
  }, 60_000);
});
