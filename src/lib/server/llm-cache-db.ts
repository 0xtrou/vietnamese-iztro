import { getDB } from "@/lib/db/d1";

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
  const row = await getDB()
    .prepare("select text from llm_cache where cache_key = ?1 and chart_id = ?2")
    .bind(cacheKey, chartId)
    .first<{ text: string }>();
  if (!row) return { hit: false };
  return { hit: true, text: row.text };
}

export async function saveCachedText(entry: CacheEntryInput, db: D1Database = getDB()): Promise<void> {
  if (!entry.text || entry.text.length < 50) return; // skip stubs
  await db
    .prepare(
      `insert into llm_cache
         (cache_key, chart_id, scope, layer, frame, branch, domain, period_key, prompt_version, text, token_estimate, created_at)
       values (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12)
       on conflict (cache_key) do update set
         chart_id = excluded.chart_id, scope = excluded.scope, layer = excluded.layer,
         frame = excluded.frame, branch = excluded.branch, domain = excluded.domain,
         period_key = excluded.period_key, prompt_version = excluded.prompt_version,
         text = excluded.text, token_estimate = excluded.token_estimate`,
    )
    .bind(
      entry.cacheKey,
      entry.chartId,
      entry.scope,
      entry.layer ?? null,
      entry.frame ?? null,
      entry.branch ?? null,
      entry.domain ?? null,
      entry.periodKey ?? null,
      entry.promptVersion,
      entry.text,
      entry.tokenEstimate ?? null,
      new Date().toISOString(),
    )
    .run();
}

/**
 * Force regen — owner-scoped delete. chartId binding prevents wiping
 * other users' cache rows even if attacker guesses cache_key.
 */
export async function deleteCachedText(
  cacheKey: string,
  chartId: string,
): Promise<void> {
  await getDB()
    .prepare("delete from llm_cache where cache_key = ?1 and chart_id = ?2")
    .bind(cacheKey, chartId)
    .run();
}

/** Điều kiện SQL: bài đã lưu hợp với hồ sơ này. Bài viết cho trẻ có đuôi `|tre-em-…` trong cache_key (tre-em.ts), hai loại không dùng lẫn (ADR 0019). */
export const readableBy = (child: boolean) => `cache_key ${child ? "" : "not "}like '%|tre-em-%'`;

/**
 * Fallback cache lookup — match by params (any prompt_version). Latest entry.
 * Dùng khi rate-limit/budget fail + cache hit cho current prompt_version miss
 * → vẫn fallback hiển nội dung cũ (header X-Cache: HIT-OUTDATED).
 */
export async function getCachedTextByParams(opts: {
  chartId: string;
  child: boolean;
  scope: string;
  frame?: string;
  layer?: string;
  branch?: string;
  domain?: string;
  periodKey?: string;
}): Promise<CacheLookupResult & { promptVersion?: string }> {
  const where = ["chart_id = ?", "scope = ?", readableBy(opts.child)];
  const params: unknown[] = [opts.chartId, opts.scope];
  const optional: [string, string | undefined][] = [
    ["frame", opts.frame],
    ["layer", opts.layer],
    ["branch", opts.branch],
    ["domain", opts.domain],
    ["period_key", opts.periodKey],
  ];
  for (const [col, v] of optional) {
    if (v !== undefined) {
      where.push(`${col} = ?`);
      params.push(v);
    }
  }
  const row = await getDB()
    .prepare(
      `select text, prompt_version from llm_cache where ${where.join(" and ")}
       order by created_at desc limit 1`,
    )
    .bind(...params)
    .first<{ text: string; prompt_version: string }>();
  if (!row) return { hit: false };
  return { hit: true, text: row.text, promptVersion: row.prompt_version };
}
