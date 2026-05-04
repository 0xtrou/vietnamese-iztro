import { describe, it, expect, beforeEach, vi } from "vitest";
import { makeMockSupabase } from "./_helpers";

const mockState: { supabase: ReturnType<typeof makeMockSupabase>["supabase"] } = {
  supabase: makeMockSupabase().supabase,
};

vi.mock("@/lib/supabase/admin", () => ({
  adminClient: () => mockState.supabase,
}));

import { loadConfig, invalidateConfigCache } from "@/lib/server/config";

describe("config.loadConfig", () => {
  beforeEach(() => {
    invalidateConfigCache();
  });

  it("returns defaults when DB has no rows", async () => {
    mockState.supabase = makeMockSupabase({
      app_config: { data: [], error: null },
    }).supabase;

    const cfg = await loadConfig();
    expect(cfg.rate_limits).toEqual({ hourly: 30, daily: 100 });
    expect(cfg.budget.daily_max_requests).toBe(5000);
    expect(cfg.features.cache_enabled).toBe(true);
  });

  it("merges DB values over defaults", async () => {
    mockState.supabase = makeMockSupabase({
      app_config: {
        data: [
          { key: "rate_limits", value: { hourly: 5, daily: 50 } },
          { key: "budget", value: { daily_max_requests: 100, enabled: false } },
        ],
        error: null,
      },
    }).supabase;

    const cfg = await loadConfig();
    expect(cfg.rate_limits.hourly).toBe(5);
    expect(cfg.rate_limits.daily).toBe(50);
    expect(cfg.budget.daily_max_requests).toBe(100);
    expect(cfg.budget.enabled).toBe(false);
    // Default still applied for missing field
    expect(cfg.budget.daily_alert_threshold).toBe(4000);
  });

  it("caches result for TTL window", async () => {
    const m = makeMockSupabase({
      app_config: { data: [{ key: "rate_limits", value: { hourly: 7, daily: 70 } }], error: null },
    });
    mockState.supabase = m.supabase;

    await loadConfig();
    await loadConfig();
    await loadConfig();

    // from() called only once across 3 loadConfig() calls
    expect(m.supabase.from).toHaveBeenCalledTimes(1);
  });

  it("invalidateConfigCache forces fresh DB read", async () => {
    const m = makeMockSupabase({
      app_config: { data: [], error: null },
    });
    mockState.supabase = m.supabase;

    await loadConfig();
    expect(m.supabase.from).toHaveBeenCalledTimes(1);

    invalidateConfigCache();
    await loadConfig();
    expect(m.supabase.from).toHaveBeenCalledTimes(2);
  });

  it("returns defaults if DB query throws", async () => {
    const supabase = {
      from: vi.fn(() => {
        throw new Error("boom");
      }),
    };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    mockState.supabase = supabase as any;

    const cfg = await loadConfig();
    expect(cfg.rate_limits.hourly).toBe(30); // defaults
  });
});
