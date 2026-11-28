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

import { checkAndConsumeBudget } from "@/lib/server/llm-budget";
import type { AppConfig } from "@/lib/server/config";

const cfg = (max: number, enabled = true) =>
  ({ budget: { daily_max_requests: max, daily_alert_threshold: max, enabled } }) as AppConfig;

beforeEach(() => {
  db = new FakeD1();
  broken = false;
});

describe("checkAndConsumeBudget (atomic SQL on D1)", () => {
  it("budget disabled: bypass, no DB access", async () => {
    broken = true;
    const r = await checkAndConsumeBudget(cfg(10, false));
    expect(r.allowed).toBe(true);
  });

  it("increments counter and sets reset to next UTC midnight", async () => {
    const r1 = await checkAndConsumeBudget(cfg(10));
    const r2 = await checkAndConsumeBudget(cfg(10));
    expect(r1.allowed && r2.allowed).toBe(true);
    expect(r2.count).toBe(2);
    expect(r2.resetAt).toMatch(/T00:00:00\.000Z$/);
    expect(Date.parse(r2.resetAt)).toBeGreaterThan(Date.now());
  });

  it("returns allowed=false at cap", async () => {
    await checkAndConsumeBudget(cfg(1));
    const r = await checkAndConsumeBudget(cfg(1));
    expect(r.allowed).toBe(false);
    expect(r.count).toBe(1);
  });

  it("rolls over when reset passed", async () => {
    db.exec(`update app_config set value = '{"daily_count": 99, "daily_reset_at": "2000-01-01T00:00:00.000Z"}' where key = 'budget_state'`);
    const r = await checkAndConsumeBudget(cfg(5));
    expect(r.allowed).toBe(true);
    expect(r.count).toBe(1);
  });

  it("fail-closed on DB error", async () => {
    broken = true;
    const r = await checkAndConsumeBudget(cfg(10));
    expect(r.allowed).toBe(false);
  });
});
