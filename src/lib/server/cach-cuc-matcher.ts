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
import { ruleMatchesPalace, sortByPriority, type AstrolabeLike, type BranchConstraints } from "@/lib/cach-cuc-engine";

export interface CachCucMatch {
  name: string;
  vi_label: string;
  category: string;
  subcategory: string | null;
  required_stars: string[];
  brightness_conditions: Record<string, string | string[]> | null;
  excluded_stars: string[] | null;
  position_type: string;
  branch_constraints: BranchConstraints | null;
  modifiers: unknown[] | null;
  description: string;
  light_side: string | null;
  shadow_side: string | null;
  outcome_summary: string | null;
  archetype: string | null;
  /** kinh_dien: cách có tên truyền thống (hiện trên ô cung); phu: phối hợp mô tả (chỉ ở trang cung). */
  tier: "kinh_dien" | "phu";
  /** ky_cach (đẹp) | phan_vi_ky_cach (hãm/sát gặp điều kiện hóa đẹp) | pha_cach (cách đẹp bị phá) | cach (mô tả). */
  cach_type: "ky_cach" | "phan_vi_ky_cach" | "pha_cach" | "cach";
}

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
        "select name, vi_label, category, subcategory, required_stars, brightness_conditions, excluded_stars, position_type, branch_constraints, modifiers, description, light_side, shadow_side, outcome_summary, archetype, tier, cach_type from tuvi_cach_cuc order by name",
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

/**
 * Match cách cục cho 1 cung. Returns array sorted bằng category priority
 * (chinh_tinh_bo > chinh_tinh_doi > brightness_mod > sat_chinh_tinh > tai_loc >
 * dao_hoa > vong_thai_tue > vong_truong_sinh > phu_tinh_giap > la_vong_tuan_triet).
 */
export async function findMatchingCachCucForPalace(
  astrolabe: Astrolabe,
  palaceBranch: string,
): Promise<CachCucMatch[]> {
  const rows = await loadAllCachCuc();
  if (rows.length === 0) return [];
  const a = astrolabe as unknown as AstrolabeLike;
  return sortByPriority(rows.filter((row) => ruleMatchesPalace(row, a, palaceBranch)));
}

/**
 * Match cách cục cho overview (multi-cung). Mỗi palace trong domain được
 * check riêng; aggregate matches dedup theo `name`.
 */
export async function findMatchingCachCucForOverview(
  astrolabe: Astrolabe,
  palaceBranches: string[],
): Promise<CachCucMatch[]> {
  const seen = new Set<string>();
  const out: CachCucMatch[] = [];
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
