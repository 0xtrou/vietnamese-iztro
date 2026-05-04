import { adminClient } from "@/lib/supabase/admin";

export type QuotaReason = "hourly_exceeded" | "daily_exceeded" | "concurrency_exceeded";

export interface QuotaResult {
  allowed: boolean;
  reason?: QuotaReason;
  hourly: { count: number; limit: number; resetAt: string };
  daily: { count: number; limit: number; resetAt: string };
  inFlight: number;
}

/**
 * Atomic check + reset + increment via Postgres function `consume_quota`.
 * Race-safe under concurrency (row-level FOR UPDATE).
 *
 * Cache hits do NOT call this. Only fresh LLM requests count.
 */
export async function checkAndConsumeQuota(
  userId: string,
  hourlyLimit: number,
  dailyLimit: number,
  concurrencyMax: number = 5,
): Promise<QuotaResult> {
  const { data, error } = await adminClient().rpc("consume_quota", {
    p_user_id: userId,
    p_hourly_limit: hourlyLimit,
    p_daily_limit: dailyLimit,
    p_concurrency_max: concurrencyMax,
  });

  if (error || !data || data.length === 0) {
    // RPC failure — fail closed
    return {
      allowed: false,
      reason: "hourly_exceeded",
      hourly: { count: 0, limit: hourlyLimit, resetAt: "" },
      daily: { count: 0, limit: dailyLimit, resetAt: "" },
      inFlight: 0,
    };
  }

  const row = data[0] as {
    status: string;
    hourly_count: number;
    hourly_reset_at: string;
    daily_count: number;
    daily_reset_at: string;
    in_flight: number;
  };

  return {
    allowed: row.status === "ok",
    reason: row.status === "ok" ? undefined : (row.status as QuotaReason),
    hourly: { count: row.hourly_count, limit: hourlyLimit, resetAt: row.hourly_reset_at },
    daily: { count: row.daily_count, limit: dailyLimit, resetAt: row.daily_reset_at },
    inFlight: row.in_flight,
  };
}

/**
 * Decrement in_flight counter when stream completes (success or error).
 * Must be called even on abort to avoid leaking concurrency slots.
 */
export async function releaseInFlight(userId: string): Promise<void> {
  try {
    await adminClient().rpc("release_in_flight", { p_user_id: userId });
  } catch {
    // swallow — release is best-effort; counter has greatest(0, x-1) safety net
  }
}
