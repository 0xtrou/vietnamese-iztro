import { describe, it, expect, vi, beforeEach } from "vitest";
import { FakeD1 } from "./_d1";

let db: FakeD1;
let broken = false;
const getDBSpy = vi.fn(() => {
  if (broken) throw new Error("boom");
  return db;
});
vi.mock("@/lib/db/d1", async (orig) => ({
  ...(await orig<typeof import("@/lib/db/d1")>()),
  getDB: () => getDBSpy(),
}));

import { loadConfig, invalidateConfigCache, setConfigValue } from "@/lib/server/config";

describe("config.loadConfig", () => {
  beforeEach(() => {
    db = new FakeD1();
    broken = false;
    getDBSpy.mockClear();
    invalidateConfigCache();
  });

  it("returns defaults when DB has no rows", async () => {
    db.exec("delete from app_config");
    const cfg = await loadConfig();
    expect(cfg.rate_limits).toEqual({ hourly: 30, daily: 100 });
    expect(cfg.budget.daily_max_requests).toBe(5000);
    expect(cfg.features.cache_enabled).toBe(true);
  });

  it("merges DB values over defaults", async () => {
    db.exec(`update app_config set value = '{"hourly": 5, "daily": 50}' where key = 'rate_limits'`);
    db.exec(`update app_config set value = '{"daily_max_requests": 100, "enabled": false}' where key = 'budget'`);
    const cfg = await loadConfig();
    expect(cfg.rate_limits.hourly).toBe(5);
    expect(cfg.rate_limits.daily).toBe(50);
    expect(cfg.budget.daily_max_requests).toBe(100);
    expect(cfg.budget.enabled).toBe(false);
    // Default still applied for missing field
    expect(cfg.budget.daily_alert_threshold).toBe(4000);
  });

  it("caches result for TTL window", async () => {
    await loadConfig();
    await loadConfig();
    await loadConfig();
    expect(getDBSpy).toHaveBeenCalledTimes(1);
  });

  it("invalidateConfigCache forces fresh DB read", async () => {
    await loadConfig();
    invalidateConfigCache();
    await loadConfig();
    expect(getDBSpy).toHaveBeenCalledTimes(2);
  });

  it("returns defaults if DB query throws", async () => {
    broken = true;
    const cfg = await loadConfig();
    expect(cfg.rate_limits.hourly).toBe(30);
  });

  it("setConfigValue upserts JSON + invalidates cache", async () => {
    await loadConfig();
    await setConfigValue("rate_limits", { hourly: 1, daily: 2 });
    const cfg = await loadConfig();
    expect(cfg.rate_limits).toEqual({ hourly: 1, daily: 2 });
  });
});
