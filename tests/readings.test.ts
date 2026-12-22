import { describe, it, expect, vi, beforeEach } from "vitest";
import { FakeD1 } from "./_d1";

let db: FakeD1;
let sessionUser: { id: string } | null = null;
vi.mock("@/lib/db/d1", async (orig) => ({
  ...(await orig<typeof import("@/lib/db/d1")>()),
  getDB: () => db,
}));
vi.mock("@/lib/auth/session", () => ({ getSessionUser: async () => sessionUser }));

import { listSavedReadings } from "@/lib/actions/readings";

const A = "11111111-1111-4111-8111-111111111111";
const B = "22222222-2222-4222-8222-222222222222";

function seedCache(key: string, chartId: string, scope: string, extra: Record<string, string | null> = {}) {
  db.db
    .prepare(
      "insert into llm_cache (cache_key, chart_id, scope, layer, frame, branch, domain, period_key, prompt_version, text) values (?, ?, ?, ?, ?, ?, ?, ?, 'v', 't')",
    )
    .run(key, chartId, scope, extra.layer ?? "tamly", extra.frame ?? "nature", extra.branch ?? null, extra.domain ?? null, extra.periodKey ?? "natal:Bản Mệnh");
}

beforeEach(() => {
  db = new FakeD1();
  db.seedUser("owner");
  db.seedUser("other");
  db.seedChart(A, "owner");
  db.seedChart(B, "other");
  seedCache("k1", A, "palace-synthesis", { branch: "Dần" });
  seedCache("k2", A, "star", { branch: "Tý", domain: "Thái Dương" });
  seedCache("k3", B, "palace-synthesis", { branch: "Mão" });
  sessionUser = { id: "owner" };
});

describe("listSavedReadings", () => {
  it("chủ lá số nhận đúng các bản của lá số đó", async () => {
    const r = await listSavedReadings(A);
    expect(r).toHaveLength(2);
    expect(r!.map((x) => x.scope).sort()).toEqual(["palace-synthesis", "star"]);
    expect(r!.find((x) => x.scope === "star")).toMatchObject({ branch: "Tý", domain: "Thái Dương", periodKey: "natal:Bản Mệnh", layer: "tamly", frame: "nature" });
  });
  it("không phải chủ → null", async () => {
    expect(await listSavedReadings(B)).toBeNull();
  });
  it("chưa đăng nhập hoặc id sai → null", async () => {
    sessionUser = null;
    expect(await listSavedReadings(A)).toBeNull();
    sessionUser = { id: "owner" };
    expect(await listSavedReadings("không-phải-uuid")).toBeNull();
  });
  it("hồ sơ trẻ chỉ thấy bài viết cho trẻ", async () => {
    const C = "44444444-4444-4444-8444-444444444444";
    db.seedChart(C, "owner", `${new Date().getFullYear() - 8}-1-1`);
    seedCache("k4", C, "star");
    seedCache("k5|tre-em-1|8", C, "palace-synthesis");
    expect((await listSavedReadings(C))!.map((x) => x.scope)).toEqual(["palace-synthesis"]);
  });
  it("lá số chưa có bản nào → mảng rỗng", async () => {
    const C = "33333333-3333-4333-8333-333333333333";
    db.seedChart(C, "owner");
    expect(await listSavedReadings(C)).toEqual([]);
  });
});

import type { SavedReadingRef } from "@/lib/actions/readings";
import { hasPalaceReading, hasPeriodReading, hasStarReading, countPeriodReadings } from "@/components/nav/readings-match";

describe("khớp trạng thái Đã luận", () => {
  const ref = (o: Partial<SavedReadingRef>): SavedReadingRef => ({ scope: "palace-synthesis", layer: "tamly", frame: "nature", branch: null, domain: null, periodKey: "natal:Bản Mệnh", createdAt: "", ...o });
  const f = { layer: "tamly", frame: "nature" };
  it("khớp theo tầng + khung", () => {
    const refs = [ref({ branch: "Dần" }), ref({ branch: "Mão", layer: "tamlinh" })];
    expect(hasPalaceReading(refs, f, "Dần")).toBe(true);
    expect(hasPalaceReading(refs, f, "Mão")).toBe(false);
    expect(hasPalaceReading(refs, { ...f, frame: "lesson" }, "Dần")).toBe(false);
  });
  it("cung/sao chỉ tính bản natal; vận hạn so đúng nhãn", () => {
    const refs = [
      ref({ scope: "star", branch: "Tý", domain: "Thái Dương" }),
      ref({ branch: "Sửu", periodKey: "yearly:Lưu Niên 2026" }),
      ref({ scope: "period-synthesis", periodKey: "yearly:Lưu Niên 2026" }),
    ];
    expect(hasStarReading(refs, f, "Tý", "Thái Dương")).toBe(true);
    expect(hasPalaceReading(refs, f, "Sửu")).toBe(false);
    expect(hasPeriodReading(refs, f, "yearly:Lưu Niên 2026")).toBe(true);
    expect(hasPeriodReading(refs, f, "yearly:Lưu Niên 2027")).toBe(false);
    expect(countPeriodReadings(refs, f)).toBe(1);
  });
});
