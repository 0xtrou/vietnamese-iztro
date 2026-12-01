/**
 * Cách cục matcher — load `tuvi_cach_cuc` từ D1 và trả về cách cục thành lập
 * trong lá số. Logic khớp nằm ở src/lib/cach-cuc-engine.ts (thuần, có test).
 *
 * Used by: api/interpret route → inject vào LLM user prompt thay vì để LLM
 * tự bịa cách cục.
 */

import { getDB, parseJsonColumns } from "@/lib/db/d1";
import { KNOWLEDGE_JSON_COLUMNS } from "@/lib/db/knowledge-json-columns";
import type { Astrolabe } from "@/lib/iztro-service";
import { sortByPriority } from "@/lib/cach-cuc-engine";
import type { CachCucHit, CachCucMatch } from "@/lib/cach-cuc-types";
import { matchRulesAt, postProcessPalace } from "@/lib/cach-cuc-post";
import { detectSpecialPatterns } from "@/lib/interpretation/special-patterns";
import type { SpecialPatternMatch } from "@/lib/interpretation/types";

export type { CachCucHit, CachCucMatch };

interface CacheEntry {
  rows: CachCucMatch[];
  loadedAt: number;
}

let cached: CacheEntry | null = null;
const TTL_MS = 5 * 60_000;

async function loadAllCachCuc(): Promise<CachCucMatch[]> {
  const now = Date.now();
  if (cached && now - cached.loadedAt < TTL_MS) return cached.rows;

  let rows: CachCucMatch[];
  try {
    const { results } = await getDB()
      .prepare(
        "select name, vi_label, category, subcategory, required_stars, brightness_conditions, excluded_stars, position_type, branch_constraints, modifiers, description, light_side, shadow_side, outcome_summary, archetype, tier, cach_type, ly_do_loai from tuvi_cach_cuc order by name",
      )
      .all<Record<string, unknown>>();
    rows = results.map((r) => parseJsonColumns<CachCucMatch>(r, KNOWLEDGE_JSON_COLUMNS.tuvi_cach_cuc));
  } catch (error) {
    console.warn(`[cach-cuc-matcher] table not ready: ${error instanceof Error ? error.message : String(error)}`);
    cached = { rows: [], loadedAt: now };
    return [];
  }
  cached = { rows, loadedAt: now };
  return rows;
}

export function invalidateCachCucCache() {
  cached = null;
}

/** Toàn bộ luật cách cục (cache 5 phút trong isolate). */
export async function getAllCachCucRules(): Promise<CachCucMatch[]> {
  return loadAllCachCuc();
}

/**
 * Cách cục + mẫu đặc biệt tại 1 cung SAU hậu xử lý (gộp trùng, phá cách phái sinh — cach-cuc-post.ts).
 * `specials`: mẫu detector đã có (vd từ compose); thiếu thì tự tính. Cùng hàm với phía client (useCachCuc).
 */
export async function findCachCucAndSpecials(
  astrolabe: Astrolabe,
  palaceBranch: string,
  specials?: SpecialPatternMatch[],
): Promise<{ rules: CachCucHit[]; specials: SpecialPatternMatch[] }> {
  const rows = await loadAllCachCuc();
  const hits = rows.length ? matchRulesAt(astrolabe, rows, palaceBranch) : [];
  return postProcessPalace(astrolabe, palaceBranch, hits, specials ?? detectSpecialPatterns(astrolabe, palaceBranch));
}

/**
 * Match cách cục cho 1 cung (đã gộp trùng + phá cách phái sinh). Returns array sorted bằng category priority
 * (chinh_tinh_bo > chinh_tinh_doi > brightness_mod > sat_chinh_tinh > tai_loc >
 * dao_hoa > vong_thai_tue > vong_truong_sinh > phu_tinh_giap > la_vong_tuan_triet).
 */
export async function findMatchingCachCucForPalace(
  astrolabe: Astrolabe,
  palaceBranch: string,
): Promise<CachCucHit[]> {
  return (await findCachCucAndSpecials(astrolabe, palaceBranch)).rules;
}

/**
 * Match cách cục cho overview (multi-cung). Mỗi palace trong domain được
 * check riêng; aggregate matches dedup theo `name`.
 */
export async function findMatchingCachCucForOverview(
  astrolabe: Astrolabe,
  palaceBranches: string[],
): Promise<CachCucHit[]> {
  const seen = new Set<string>();
  const out: CachCucHit[] = [];
  for (const branch of palaceBranches) {
    const matches = await findMatchingCachCucForPalace(astrolabe, branch);
    for (const m of matches) {
      if (seen.has(m.name)) continue;
      seen.add(m.name);
      out.push(m);
    }
  }
  return sortByPriority(out);
}
