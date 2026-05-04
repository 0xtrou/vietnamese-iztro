import { adminClient } from "@/lib/supabase/admin";

export interface CacheLookupResult {
  hit: boolean;
  text?: string;
}

export interface CacheEntryInput {
  cacheKey: string;
  chartId: string;
  scope: string;
  layer?: string;
  frame?: string;
  branch?: string;
  domain?: string;
  periodKey?: string;
  promptVersion: string;
  text: string;
  tokenEstimate?: number;
}

/**
 * Server-side L2 cache. Permanent (no expiry). Keyed by full cache_key string
 * which includes PROMPT_VERSION → bumping version naturally invalidates.
 */
export async function getCachedText(cacheKey: string): Promise<CacheLookupResult> {
  const { data } = await adminClient()
    .from("llm_cache")
    .select("text")
    .eq("cache_key", cacheKey)
    .maybeSingle();
  if (!data) return { hit: false };
  return { hit: true, text: data.text };
}

export async function saveCachedText(entry: CacheEntryInput): Promise<void> {
  if (!entry.text || entry.text.length < 50) return; // skip stubs
  await adminClient()
    .from("llm_cache")
    .upsert({
      cache_key: entry.cacheKey,
      chart_id: entry.chartId,
      scope: entry.scope,
      layer: entry.layer,
      frame: entry.frame,
      branch: entry.branch,
      domain: entry.domain,
      period_key: entry.periodKey,
      prompt_version: entry.promptVersion,
      text: entry.text,
      token_estimate: entry.tokenEstimate,
    }, { onConflict: "cache_key" });
}

/** For "Đọc lại" flow — owner can force regen. */
export async function deleteCachedText(cacheKey: string): Promise<void> {
  await adminClient().from("llm_cache").delete().eq("cache_key", cacheKey);
}
