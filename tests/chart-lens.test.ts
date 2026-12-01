import { describe, it, expect, vi, beforeEach } from "vitest";
import { FakeD1 } from "./_d1";

let db: FakeD1;
let session: { id: string; email: string } | null = null;
vi.mock("@/lib/db/d1", async (orig) => ({ ...(await orig<typeof import("@/lib/db/d1")>()), getDB: () => db }));
vi.mock("@/lib/auth/session", () => ({ getSessionUser: async () => session }));

import { getChartLens, saveChartLens } from "@/lib/actions/chart-lens";

const A = "11111111-1111-4111-8111-111111111111";
beforeEach(() => {
  db = new FakeD1();
  db.seedUser("owner");
  db.seedUser("other");
  db.seedChart(A, "owner");
  session = { id: "owner", email: "o@test.local" };
});

describe("cách luận theo lá số", () => {
  it("chủ lưu + đọc được; ghi đè", async () => {
    expect(await getChartLens(A)).toBeNull();
    expect(await saveChartLens(A, "lesson", "tamly")).toEqual({ ok: true });
    expect(await getChartLens(A)).toEqual({ frame: "lesson", layer: "tamly" });
    await saveChartLens(A, "nature", "tamlinh");
    expect(await getChartLens(A)).toEqual({ frame: "nature", layer: "tamlinh" });
  });
  it("người khác / chưa đăng nhập / giá trị lạ: không ghi, không đọc", async () => {
    session = { id: "other", email: "x@test.local" };
    expect(await saveChartLens(A, "lesson", "tamly")).toEqual({ ok: false });
    expect(await getChartLens(A)).toBeNull();
    session = null;
    expect(await saveChartLens(A, "lesson", "tamly")).toEqual({ ok: false });
    session = { id: "owner", email: "o@test.local" };
    expect(await saveChartLens(A, "x" as never, "tamly")).toEqual({ ok: false });
    expect(db.get("select count(*) as n from chart_lens")!.n).toBe(0);
  });
});
