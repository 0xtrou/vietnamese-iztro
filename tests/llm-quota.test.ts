import { describe, it, expect, vi, beforeEach } from "vitest";
import { FakeD1 } from "./_d1";

let db: FakeD1;
let broken = false;
vi.mock("@/lib/db/d1", async (orig) => ({
  ...(await orig<typeof import("@/lib/db/d1")>()),
  getDB: () => {
    if (broken) throw new Error("db down");
    return db;
  },
}));

import { checkAndConsumeQuota, releaseInFlight } from "@/lib/server/llm-quota";

beforeEach(() => {
  db = new FakeD1();
  db.seedUser("user-1");
  broken = false;
});

describe("llm-quota (atomic SQL on D1)", () => {
  it("first call inserts row + increments counters", async () => {
    const r = await checkAndConsumeQuota("user-1", 30, 100, 5);
    expect(r.allowed).toBe(true);
    expect(r.hourly.count).toBe(1);
    expect(r.daily.count).toBe(1);
    expect(r.inFlight).toBe(1);
    const r2 = await checkAndConsumeQuota("user-1", 30, 100, 5);
    expect(r2.hourly.count).toBe(2);
    expect(r2.inFlight).toBe(2);
  });

  it("returns hourly_exceeded at limit, without incrementing", async () => {
    await checkAndConsumeQuota("user-1", 2, 100, 5);
    await checkAndConsumeQuota("user-1", 2, 100, 5);
    const r = await checkAndConsumeQuota("user-1", 2, 100, 5);
    expect(r.allowed).toBe(false);
    expect(r.reason).toBe("hourly_exceeded");
    expect(r.hourly.count).toBe(2);
    expect(db.get("select in_flight from llm_quota")?.in_flight).toBe(2);
  });

  it("returns daily_exceeded", async () => {
    await checkAndConsumeQuota("user-1", 30, 1, 5);
    const r = await checkAndConsumeQuota("user-1", 30, 1, 5);
    expect(r.allowed).toBe(false);
    expect(r.reason).toBe("daily_exceeded");
  });

  it("returns concurrency_exceeded (checked first)", async () => {
    await checkAndConsumeQuota("user-1", 1, 1, 1);
    const r = await checkAndConsumeQuota("user-1", 1, 1, 1);
    expect(r.reason).toBe("concurrency_exceeded");
  });

  it("resets hourly window when expired", async () => {
    await checkAndConsumeQuota("user-1", 1, 100, 5);
    db.exec("update llm_quota set hourly_reset_at = '2000-01-01T00:00:00.000Z'");
    const r = await checkAndConsumeQuota("user-1", 1, 100, 5);
    expect(r.allowed).toBe(true);
    expect(r.hourly.count).toBe(1);
    expect(r.daily.count).toBe(2);
  });

  it("fail-closed on DB error", async () => {
    broken = true;
    const r = await checkAndConsumeQuota("user-1", 30, 100);
    expect(r.allowed).toBe(false);
  });

  it("releaseInFlight decrements, floors at 0, swallows errors", async () => {
    await checkAndConsumeQuota("user-1", 30, 100, 5);
    await releaseInFlight("user-1");
    await releaseInFlight("user-1");
    expect(db.get("select in_flight from llm_quota")?.in_flight).toBe(0);
    broken = true;
    await expect(releaseInFlight("user-1")).resolves.toBeUndefined();
  });
});
