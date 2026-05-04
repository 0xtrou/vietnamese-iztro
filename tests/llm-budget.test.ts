import { describe, it, expect, vi } from "vitest";

const rpcMock = vi.fn();
const supabaseMock = { rpc: rpcMock };

vi.mock("@/lib/supabase/admin", () => ({
  adminClient: () => supabaseMock,
}));

import { checkAndConsumeBudget } from "@/lib/server/llm-budget";
import type { AppConfig } from "@/lib/server/config";

const baseConfig: AppConfig = {
  rate_limits: { hourly: 30, daily: 100 },
  budget: { daily_max_requests: 1000, daily_alert_threshold: 800, enabled: true },
  features: { cache_enabled: true, audit_enabled: true, rate_limit_enabled: true },
  budget_state: { daily_count: 0, daily_reset_at: null },
};

describe("checkAndConsumeBudget (atomic SQL via RPC)", () => {
  it("budget disabled: bypass, no RPC call", async () => {
    rpcMock.mockClear();
    const cfg = { ...baseConfig, budget: { ...baseConfig.budget, enabled: false } };
    const result = await checkAndConsumeBudget(cfg);
    expect(result.allowed).toBe(true);
    expect(rpcMock).not.toHaveBeenCalled();
  });

  it("calls consume_budget RPC with correct param", async () => {
    rpcMock.mockResolvedValueOnce({
      data: [{ status: "ok", daily_count: 101, daily_reset_at: "2026-01-02T00:00:00Z" }],
      error: null,
    });

    const result = await checkAndConsumeBudget(baseConfig);
    expect(result.allowed).toBe(true);
    expect(result.count).toBe(101);
    expect(rpcMock).toHaveBeenCalledWith("consume_budget", {
      p_daily_max: 1000,
    });
  });

  it("returns allowed=false on exceeded", async () => {
    rpcMock.mockResolvedValueOnce({
      data: [{ status: "exceeded", daily_count: 1000, daily_reset_at: "2026-01-02T00:00:00Z" }],
      error: null,
    });

    const result = await checkAndConsumeBudget(baseConfig);
    expect(result.allowed).toBe(false);
    expect(result.count).toBe(1000);
    expect(result.limit).toBe(1000);
  });

  it("fail-closed on RPC error", async () => {
    rpcMock.mockResolvedValueOnce({ data: null, error: { message: "db down" } });
    const result = await checkAndConsumeBudget(baseConfig);
    expect(result.allowed).toBe(false);
  });
});
