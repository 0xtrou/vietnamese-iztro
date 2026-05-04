import { describe, it, expect, vi } from "vitest";
import { makeMockSupabase } from "./_helpers";

const mockState: { supabase: ReturnType<typeof makeMockSupabase>["supabase"] } = {
  supabase: makeMockSupabase().supabase,
};

vi.mock("@/lib/supabase/admin", () => ({
  adminClient: () => mockState.supabase,
}));

import { checkAndConsumeBudget } from "@/lib/server/llm-budget";
import type { AppConfig } from "@/lib/server/config";

const baseConfig: AppConfig = {
  rate_limits: { hourly: 30, daily: 100 },
  budget: { daily_max_requests: 1000, daily_alert_threshold: 800, enabled: true },
  features: { cache_enabled: true, audit_enabled: true, rate_limit_enabled: true },
  budget_state: { daily_count: 0, daily_reset_at: null },
};

describe("checkAndConsumeBudget", () => {
  it("budget disabled: always allowed, no DB write", async () => {
    const m = makeMockSupabase({ app_config: { data: null, error: null } });
    mockState.supabase = m.supabase;

    const cfg = { ...baseConfig, budget: { ...baseConfig.budget, enabled: false } };
    const result = await checkAndConsumeBudget(cfg);
    expect(result.allowed).toBe(true);
    expect(m.supabase.from).not.toHaveBeenCalled();
  });

  it("within limit: increments + allowed", async () => {
    const m = makeMockSupabase({ app_config: { data: null, error: null } });
    mockState.supabase = m.supabase;

    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    const cfg: AppConfig = {
      ...baseConfig,
      budget_state: { daily_count: 100, daily_reset_at: tomorrow },
    };

    const result = await checkAndConsumeBudget(cfg);
    expect(result.allowed).toBe(true);
    expect(result.count).toBe(101);

    const upsert = m.tableChains["app_config"].upsert.mock.calls[0][0];
    expect(upsert.key).toBe("budget_state");
    expect((upsert.value as { daily_count: number }).daily_count).toBe(101);
  });

  it("at limit: rejects, no increment", async () => {
    const m = makeMockSupabase({ app_config: { data: null, error: null } });
    mockState.supabase = m.supabase;

    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    const cfg: AppConfig = {
      ...baseConfig,
      budget: { ...baseConfig.budget, daily_max_requests: 100 },
      budget_state: { daily_count: 100, daily_reset_at: tomorrow },
    };

    const result = await checkAndConsumeBudget(cfg);
    expect(result.allowed).toBe(false);
    expect(result.count).toBe(100);
    expect(result.limit).toBe(100);
    expect(m.tableChains["app_config"].upsert).not.toHaveBeenCalled();
  });

  it("day rollover (reset_at expired): resets count to 1", async () => {
    const m = makeMockSupabase({ app_config: { data: null, error: null } });
    mockState.supabase = m.supabase;

    const yesterday = new Date(Date.now() - 1000).toISOString();
    const cfg: AppConfig = {
      ...baseConfig,
      budget: { ...baseConfig.budget, daily_max_requests: 100 },
      budget_state: { daily_count: 100, daily_reset_at: yesterday },
    };

    const result = await checkAndConsumeBudget(cfg);
    expect(result.allowed).toBe(true);
    expect(result.count).toBe(1);
  });
});
