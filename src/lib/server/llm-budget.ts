import { adminClient } from "@/lib/supabase/admin";
import { invalidateConfigCache, type AppConfig } from "./config";

export interface BudgetCheckResult {
  allowed: boolean;
  count: number;
  limit: number;
  resetAt: string;
}

/**
 * Org-level daily fresh-request budget. Tracked in app_config row 'budget_state'.
 * Auto-resets at midnight UTC.
 *
 * Race condition note: if two requests check + increment concurrently, both may
 * pass at boundary. Acceptable — budget is soft cap, not strict billing gate.
 */
export async function checkAndConsumeBudget(
  config: AppConfig,
): Promise<BudgetCheckResult> {
  if (!config.budget.enabled) {
    return { allowed: true, count: 0, limit: config.budget.daily_max_requests, resetAt: "" };
  }

  const supabase = adminClient();
  const now = new Date();
  const todayUtcMidnight = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));

  const state = config.budget_state;
  let count = state.daily_count ?? 0;
  let resetAt = state.daily_reset_at ? new Date(state.daily_reset_at) : todayUtcMidnight;

  // Day rollover → reset
  if (now.getTime() >= resetAt.getTime()) {
    count = 0;
    resetAt = todayUtcMidnight;
  }

  if (count >= config.budget.daily_max_requests) {
    return {
      allowed: false,
      count,
      limit: config.budget.daily_max_requests,
      resetAt: resetAt.toISOString(),
    };
  }

  // Increment
  count += 1;
  await supabase
    .from("app_config")
    .upsert({
      key: "budget_state",
      value: { daily_count: count, daily_reset_at: resetAt.toISOString() },
    }, { onConflict: "key" });
  invalidateConfigCache();

  return {
    allowed: true,
    count,
    limit: config.budget.daily_max_requests,
    resetAt: resetAt.toISOString(),
  };
}
