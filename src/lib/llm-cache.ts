/**
 * LLM cache key builder + PROMPT_VERSION constant.
 *
 * Cache lives ONLY on Supabase (server-side). No localStorage anymore — single
 * source of truth, cross-device, no stale-version risk. This module just
 * exports the key shape + version so client + server agree on key format.
 */

const PROMPT_VERSION = "p6.0-nam-phai"; // voice-guide v1.1: Việt phái grounding + no open-ended questions + no hypotheticals + drop tuvi layer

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
