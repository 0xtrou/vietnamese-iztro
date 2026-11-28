import { getDB } from "@/lib/db/d1";
import type { AppConfig } from "./config";

export interface BudgetCheckResult {
  allowed: boolean;
  count: number;
  limit: number;
  resetAt: string;
}

function tomorrowUtcMidnight(now: Date): string {
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));
  return d.toISOString();
}

/**
 * Atomic org-wide daily budget check + increment.
 *
 * D1 thực thi từng statement tuần tự trên một primary → một câu UPDATE ... WHERE ... RETURNING
 * là atomic (thay cho Postgres FOR UPDATE trong consume_budget cũ). Không có row trả về ⇒ vượt cap.
 */
export async function checkAndConsumeBudget(
  config: AppConfig,
): Promise<BudgetCheckResult> {
  const limit = config.budget.daily_max_requests;
  if (!config.budget.enabled) {
    return { allowed: true, count: 0, limit, resetAt: "" };
  }

  const now = new Date();
  const nowIso = now.toISOString();
  const tomorrow = tomorrowUtcMidnight(now);

  try {
    const db = getDB();
    // reset_at hiệu lực = giá trị lưu, hoặc nửa đêm UTC kế tiếp nếu null.
    // Rollover khi reset_at <= now → đếm lại từ 0.
    const row = await db
      .prepare(
        `update app_config
         set value = json_object(
               'daily_count',
               case when coalesce(json_extract(value, '$.daily_reset_at'), ?2) <= ?1
                    then 1 else coalesce(json_extract(value, '$.daily_count'), 0) + 1 end,
               'daily_reset_at',
               case when coalesce(json_extract(value, '$.daily_reset_at'), ?2) <= ?1
                    then ?2 else coalesce(json_extract(value, '$.daily_reset_at'), ?2) end),
             updated_at = ?1
         where key = 'budget_state'
           and (case when coalesce(json_extract(value, '$.daily_reset_at'), ?2) <= ?1
                     then 0 else coalesce(json_extract(value, '$.daily_count'), 0) end) < ?3
         returning json_extract(value, '$.daily_count') as daily_count,
                   json_extract(value, '$.daily_reset_at') as daily_reset_at`,
      )
      .bind(nowIso, tomorrow, limit)
      .first<{ daily_count: number; daily_reset_at: string }>();

    if (row) {
      return { allowed: true, count: row.daily_count, limit, resetAt: row.daily_reset_at };
    }

    const state = await db
      .prepare(
        `select json_extract(value, '$.daily_count') as daily_count,
                json_extract(value, '$.daily_reset_at') as daily_reset_at
         from app_config where key = 'budget_state'`,
      )
      .first<{ daily_count: number | null; daily_reset_at: string | null }>();
    if (!state) {
      // Row budget_state chưa seed — fail closed
      return { allowed: false, count: 0, limit, resetAt: "" };
    }
    return {
      allowed: false,
      count: state.daily_count ?? 0,
      limit,
      resetAt: state.daily_reset_at ?? tomorrow,
    };
  } catch {
    // DB failure — fail closed
    return { allowed: false, count: 0, limit, resetAt: "" };
  }
}
