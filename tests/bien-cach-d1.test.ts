/** Cột tier / cach_type đi từ content → migrations/0002_knowledge.sql (D1) → matcher → payload. */
import { describe, expect, it, vi, beforeAll } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { FakeD1 } from "./_d1";

let db: FakeD1;
vi.mock("@/lib/db/d1", async (orig) => ({
  ...(await orig<typeof import("@/lib/db/d1")>()),
  getDB: () => db,
}));

import { computeAstrolabe } from "@/lib/iztro-service";
import { findMatchingCachCucForPalace, invalidateCachCucCache } from "@/lib/server/cach-cuc-matcher";

beforeAll(() => {
  db = new FakeD1();
  db.exec(readFileSync(resolve(__dirname, "../migrations/0002_knowledge.sql"), "utf8"));
  invalidateCachCucCache();
});

describe("tier / cach_type trong D1 và matcher", () => {
  it("bảng có hai cột và không dòng nào thiếu", () => {
    expect(db.get("select count(*) as n from tuvi_cach_cuc where tier not in ('kinh_dien','phu') or tier is null")?.n).toBe(0);
    expect(db.get("select count(*) as n from tuvi_cach_cuc where cach_type not in ('ky_cach','phan_vi_ky_cach','pha_cach','dac_biet','cach') or cach_type is null")?.n).toBe(0);
    expect(db.get("select count(*) as n from tuvi_cach_cuc where tier = 'kinh_dien'")?.n).toBeGreaterThan(50);
  });

  it("matcher trả tier và cach_type của từng cách thành lập", async () => {
    // 1928-03-23 giờ Tỵ nữ: Mệnh Tỵ có Phủ Tướng triều viên
    const a = computeAstrolabe({ name: "x", gender: "female", calendar: "solar", date: "1928-03-23", timeIndex: 10 });
    const got = await findMatchingCachCucForPalace(a, "Tỵ");
    const m = got.find((x) => x.name === "Phu Tuong Trieu Vien");
    expect(m).toBeTruthy();
    expect([m!.tier, m!.cach_type]).toEqual(["kinh_dien", "ky_cach"]);
    for (const x of got) {
      expect(["kinh_dien", "phu"]).toContain(x.tier);
      expect(["ky_cach", "phan_vi_ky_cach", "pha_cach", "dac_cach_bi_pha", "dac_biet", "cach"]).toContain(x.cach_type);
    }
  });
});
