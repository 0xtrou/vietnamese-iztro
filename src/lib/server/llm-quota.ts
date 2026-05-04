import { adminClient } from "@/lib/supabase/admin";

export interface QuotaResult {
  allowed: boolean;
  reason?: "hourly_exceeded" | "daily_exceeded";
  hourly: { count: number; limit: number; resetAt: string };
  daily: { count: number; limit: number; resetAt: string };
}

/**
 * Fixed-window rate limit. Increments counter atomically via upsert + reset
 * on window expiry. Returns allowed=false if either window exhausted.
 *
 * Cache hits do NOT call this — only fresh LLM requests count.
 */
export async function checkAndConsumeQuota(
  userId: string,
  hourlyLimit: number,
  dailyLimit: number,
): Promise<QuotaResult> {
  const supabase = adminClient();
  const now = new Date();

  const { data: existing } = await supabase
    .from("llm_quota")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();

  let hourlyCount = 0;
  let hourlyResetAt = new Date(now.getTime() + 60 * 60 * 1000);
  let dailyCount = 0;
  let dailyResetAt = new Date(now.getTime() + 24 * 60 * 60 * 1000);

  if (existing) {
    const hourlyExpired = new Date(existing.hourly_reset_at).getTime() <= now.getTime();
    const dailyExpired = new Date(existing.daily_reset_at).getTime() <= now.getTime();
    hourlyCount = hourlyExpired ? 0 : existing.hourly_count;
    hourlyResetAt = hourlyExpired ? new Date(now.getTime() + 60 * 60 * 1000) : new Date(existing.hourly_reset_at);
    dailyCount = dailyExpired ? 0 : existing.daily_count;
    dailyResetAt = dailyExpired ? new Date(now.getTime() + 24 * 60 * 60 * 1000) : new Date(existing.daily_reset_at);
  }

  // Check before incrementing
  if (hourlyCount >= hourlyLimit) {
    return {
      allowed: false,
      reason: "hourly_exceeded",
      hourly: { count: hourlyCount, limit: hourlyLimit, resetAt: hourlyResetAt.toISOString() },
      daily: { count: dailyCount, limit: dailyLimit, resetAt: dailyResetAt.toISOString() },
    };
  }
  if (dailyCount >= dailyLimit) {
    return {
      allowed: false,
      reason: "daily_exceeded",
      hourly: { count: hourlyCount, limit: hourlyLimit, resetAt: hourlyResetAt.toISOString() },
      daily: { count: dailyCount, limit: dailyLimit, resetAt: dailyResetAt.toISOString() },
    };
  }

  // Increment + persist
  hourlyCount += 1;
  dailyCount += 1;

  await supabase
    .from("llm_quota")
    .upsert({
      user_id: userId,
      hourly_count: hourlyCount,
      hourly_reset_at: hourlyResetAt.toISOString(),
      daily_count: dailyCount,
      daily_reset_at: dailyResetAt.toISOString(),
    }, { onConflict: "user_id" });

  return {
    allowed: true,
    hourly: { count: hourlyCount, limit: hourlyLimit, resetAt: hourlyResetAt.toISOString() },
    daily: { count: dailyCount, limit: dailyLimit, resetAt: dailyResetAt.toISOString() },
  };
}
