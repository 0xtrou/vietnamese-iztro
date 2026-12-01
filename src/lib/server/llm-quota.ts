import { getDB } from "@/lib/db/d1";

export type QuotaReason = "hourly_exceeded" | "daily_exceeded" | "concurrency_exceeded";

export interface QuotaResult {
  allowed: boolean;
  reason?: QuotaReason;
  hourly: { count: number; limit: number; resetAt: string };
  daily: { count: number; limit: number; resetAt: string };
  inFlight: number;
}

interface QuotaRow {
  hourly_count: number;
  hourly_reset_at: string;
  daily_count: number;
  daily_reset_at: string;
  in_flight: number;
}

/**
 * Atomic check + reset + increment (thay Postgres RPC consume_quota).
 *
 * Một câu INSERT ... ON CONFLICT DO UPDATE ... WHERE ... RETURNING: D1 chạy tuần tự từng statement
 * nên check-and-increment không có TOCTOU race. Không có row trả về ⇒ bị chặn, đọc lại state để biết lý do.
 *
 * Cache hits do NOT call this. Only fresh LLM requests count.
 */
export async function checkAndConsumeQuota(
  userId: string,
  hourlyLimit: number,
  dailyLimit: number,
  concurrencyMax: number = 5,
): Promise<QuotaResult> {
  const now = new Date();
  const nowIso = now.toISOString();
  const hourReset = new Date(now.getTime() + 3600_000).toISOString();
  const dayReset = new Date(now.getTime() + 86400_000).toISOString();

  const denied = (reason: QuotaReason, r?: QuotaRow | null): QuotaResult => ({
    allowed: false,
    reason,
    hourly: { count: r?.hourly_count ?? 0, limit: hourlyLimit, resetAt: r?.hourly_reset_at ?? "" },
    daily: { count: r?.daily_count ?? 0, limit: dailyLimit, resetAt: r?.daily_reset_at ?? "" },
    inFlight: r?.in_flight ?? 0,
  });

  // Insert path bỏ qua WHERE của DO UPDATE — chặn trước limit <= 0.
  if (concurrencyMax < 1) return denied("concurrency_exceeded");
  if (hourlyLimit < 1) return denied("hourly_exceeded");
  if (dailyLimit < 1) return denied("daily_exceeded");

  try {
    const db = getDB();
    const row = await db
      .prepare(
        `insert into llm_quota (user_id, hourly_count, hourly_reset_at, daily_count, daily_reset_at, in_flight, updated_at)
         values (?1, 1, ?3, 1, ?4, 1, ?2)
         on conflict (user_id) do update set
           hourly_count    = case when hourly_reset_at <= ?2 then 1 else hourly_count + 1 end,
           hourly_reset_at = case when hourly_reset_at <= ?2 then ?3 else hourly_reset_at end,
           daily_count     = case when daily_reset_at  <= ?2 then 1 else daily_count + 1 end,
           daily_reset_at  = case when daily_reset_at  <= ?2 then ?4 else daily_reset_at end,
           in_flight       = in_flight + 1,
           updated_at      = ?2
         where in_flight < ?7
           and (case when hourly_reset_at <= ?2 then 0 else hourly_count end) < ?5
           and (case when daily_reset_at  <= ?2 then 0 else daily_count  end) < ?6
         returning hourly_count, hourly_reset_at, daily_count, daily_reset_at, in_flight`,
      )
      .bind(userId, nowIso, hourReset, dayReset, hourlyLimit, dailyLimit, concurrencyMax)
      .first<QuotaRow>();

    if (row) {
      return {
        allowed: true,
        hourly: { count: row.hourly_count, limit: hourlyLimit, resetAt: row.hourly_reset_at },
        daily: { count: row.daily_count, limit: dailyLimit, resetAt: row.daily_reset_at },
        inFlight: row.in_flight,
      };
    }

    // Bị chặn — đọc state (đã áp reset) để báo lý do theo đúng thứ tự cũ.
    const cur = await db
      .prepare(
        `select
           case when hourly_reset_at <= ?2 then 0 else hourly_count end as hourly_count,
           case when hourly_reset_at <= ?2 then ?3 else hourly_reset_at end as hourly_reset_at,
           case when daily_reset_at  <= ?2 then 0 else daily_count end as daily_count,
           case when daily_reset_at  <= ?2 then ?4 else daily_reset_at end as daily_reset_at,
           in_flight
         from llm_quota where user_id = ?1`,
      )
      .bind(userId, nowIso, hourReset, dayReset)
      .first<QuotaRow>();

    if (!cur) return denied("hourly_exceeded");
    if (cur.in_flight >= concurrencyMax) return denied("concurrency_exceeded", cur);
    if (cur.hourly_count >= hourlyLimit) return denied("hourly_exceeded", cur);
    return denied("daily_exceeded", cur);
  } catch {
    // DB failure — fail closed
    return denied("hourly_exceeded");
  }
}

/**
 * Decrement in_flight counter when stream completes (success or error).
 * Must be called even on abort to avoid leaking concurrency slots.
 */
export async function releaseInFlight(userId: string, db?: D1Database): Promise<void> {
  try {
    await (db ?? getDB())
      .prepare("update llm_quota set in_flight = max(in_flight - 1, 0) where user_id = ?1")
      .bind(userId)
      .run();
  } catch {
    // swallow — release is best-effort; max(0, x-1) safety net
  }
}
