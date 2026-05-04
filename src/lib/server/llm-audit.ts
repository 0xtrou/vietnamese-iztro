import { adminClient } from "@/lib/supabase/admin";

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
export async function logRequest(entry: AuditEntry): Promise<void> {
  try {
    await adminClient().from("llm_requests").insert({
      user_id: entry.userId,
      chart_id: entry.chartId,
      cache_key: entry.cacheKey,
      cached: entry.cached,
      scope: entry.scope,
      layer: entry.layer,
      frame: entry.frame,
      duration_ms: entry.durationMs,
    });
  } catch {
    // swallow — audit failure must never block user request
  }
}
