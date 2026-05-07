/**
 * LLM cache key builder + PROMPT_VERSION constant.
 *
 * Cache lives ONLY on Supabase (server-side). No localStorage anymore — single
 * source of truth, cross-device, no stale-version risk. This module just
 * exports the key shape + version so client + server agree on key format.
 */

const PROMPT_VERSION = "p6.4-sat-tinh-brightness"; // voice-guide v1.2 + sát tinh brightness duality (Migration 057): sát tinh tại Miếu/Vượng = lực dụng tích cực, KHÔNG mặc định kết luận sao xấu. Sát tinh tại Hãm mới là phá hoại. Thiên Không (NEW) added làm bại tinh vòng Thái Tuế.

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
