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
 * Server-side L2 cache. Permanent (no expiry), keyed by cache_key + chart_id pair
 * to prevent cross-tenant leak — attacker cannot pass victim's cacheKey with own chartId.
 *
 * Caller must provide chartId (already validated as owned by the user upstream).
 */
export async function getCachedText(
  cacheKey: string,
  chartId: string,
): Promise<CacheLookupResult> {
  const { data } = await adminClient()
    .from("llm_cache")
    .select("text")
    .eq("cache_key", cacheKey)
    .eq("chart_id", chartId)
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

/**
 * Force regen — owner-scoped delete. chartId binding prevents wiping
 * other users' cache rows even if attacker guesses cache_key.
 */
export async function deleteCachedText(
  cacheKey: string,
  chartId: string,
): Promise<void> {
  await adminClient()
    .from("llm_cache")
    .delete()
    .eq("cache_key", cacheKey)
    .eq("chart_id", chartId);
}
