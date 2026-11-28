import { describe, it, expect, vi, beforeAll } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { FakeD1 } from "./_d1";

let db: FakeD1;
vi.mock("@/lib/db/d1", async (orig) => ({
  ...(await orig<typeof import("@/lib/db/d1")>()),
  getDB: () => db,
}));

import { loadKnowledgeDump } from "@/lib/server/knowledge-db";
import { loadCanXuongInterpretation } from "@/lib/server/can-xuong-db";

beforeAll(() => {
  db = new FakeD1();
  db.exec(readFileSync(resolve(__dirname, "../migrations/0002_knowledge.sql"), "utf8"));
});

describe("knowledge seed on D1 (migrations/0002_knowledge.sql)", () => {
  it("loads full dump with JSON columns parsed", async () => {
    const dump = await loadKnowledgeDump();
    expect(dump.stars.length).toBeGreaterThan(100);
    expect(dump.palaces).toHaveLength(12);
    expect(dump.palaces.map((p) => p.name)).toContain("Tử Nữ");
    expect(dump.phiHoaEmit).toHaveLength(576);
    expect(dump.phiHoaReceive).toHaveLength(576);
    expect(dump.brightness).toHaveLength(5);
    const tuVi = dump.stars.find((s) => s.name === "Tử Vi");
    expect(Array.isArray(tuVi?.partners)).toBe(true);
    expect(typeof tuVi?.brightness_notes).toBe("object");
    expect(Array.isArray(dump.palaces[0].dimensions)).toBe(true);
  });

  it("cach cuc rows have array/object columns", () => {
    const row = db.get("select required_stars, brightness_conditions from tuvi_cach_cuc limit 1")!;
    expect(Array.isArray(JSON.parse(String(row.required_stars)))).toBe(true);
    expect(db.get("select count(*) as n from tuvi_cach_cuc")?.n).toBeGreaterThan(250);
  });

  it("can xuong interpretation loads approved row", async () => {
    const r = await loadCanXuongInterpretation(40, "yuan-tiangang-common-cn-v1");
    expect(r?.total_chi).toBe(40);
    expect(Array.isArray(r?.themes)).toBe(true);
  });
});
