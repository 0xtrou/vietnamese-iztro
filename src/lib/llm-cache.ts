/**
 * LLM cache key builder + PROMPT_VERSION constant.
 *
 * Cache lives ONLY on Supabase (server-side). No localStorage anymore — single
 * source of truth, cross-device, no stale-version risk. This module just
 * exports the key shape + version so client + server agree on key format.
 */

const PROMPT_VERSION = "p4.1-center-info"; // bumped: thêm chart center info (nạp âm, cục, mệnh chủ) vào overview synthesis

export interface CacheKeyParts {
  chartId: string;
  scope: "palace" | "overview";
  layer: string;
  frame?: string;
  branch?: string;
  domain?: string;
  periodKey: string;
}

export function buildCacheKey(parts: CacheKeyParts): string {
  return [
    PROMPT_VERSION,
    parts.chartId,
    parts.scope,
    parts.frame ?? "lesson",
    parts.layer,
    parts.branch ?? "",
    parts.domain ?? "",
    parts.periodKey,
  ].join("|");
}

export { PROMPT_VERSION };
