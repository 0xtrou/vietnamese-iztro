import { getDB } from "@/lib/db/d1";

export interface AuditEntry {
  userId: string | null;
  chartId: string;
  cacheKey: string;
  cached: boolean;
  scope: string;
  layer?: string;
  frame?: string;
  durationMs?: number;
}

/**
 * Append-only request log. Cheap insurance for detecting abuse patterns.
 * Failure to log should NOT block request — silent error swallow.
 */
export async function logRequest(entry: AuditEntry, db?: D1Database): Promise<void> {
  try {
    await (db ?? getDB())
      .prepare(
        `insert into llm_requests (id, user_id, chart_id, cache_key, cached, scope, layer, frame, duration_ms)
         values (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)`,
      )
      .bind(
        crypto.randomUUID(),
        entry.userId,
        entry.chartId,
        entry.cacheKey,
        entry.cached ? 1 : 0,
        entry.scope,
        entry.layer ?? null,
        entry.frame ?? null,
        entry.durationMs ?? null,
      )
      .run();
  } catch {
    // swallow — audit failure must never block user request
  }
}
