import { adminClient } from "@/lib/supabase/admin";
import type { AppConfig } from "./config";

export interface BudgetCheckResult {
  allowed: boolean;
  count: number;
  limit: number;
  resetAt: string;
}

/**
 * Atomic org-wide daily budget check + increment via Postgres function `consume_budget`.
 * Reads + increments in a single SQL transaction (FOR UPDATE on app_config row),
 * so concurrent requests across multi-instance deploys still respect the cap.
 */
export async function checkAndConsumeBudget(
  config: AppConfig,
): Promise<BudgetCheckResult> {
  if (!config.budget.enabled) {
    return { allowed: true, count: 0, limit: config.budget.daily_max_requests, resetAt: "" };
  }

  const { data, error } = await adminClient().rpc("consume_budget", {
    p_daily_max: config.budget.daily_max_requests,
  });

  if (error || !data || data.length === 0) {
    // RPC failure — fail closed
    return {
      allowed: false,
      count: 0,
      limit: config.budget.daily_max_requests,
      resetAt: "",
    };
  }

  const row = data[0] as { status: string; daily_count: number; daily_reset_at: string };
  return {
    allowed: row.status === "ok",
    count: row.daily_count,
    limit: config.budget.daily_max_requests,
    resetAt: row.daily_reset_at,
  };
}
