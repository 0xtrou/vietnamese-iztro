/**
 * Cách cục matcher — query `tuvi_cach_cuc` table và return cách cục nổi
 * lên trong lá số (palace + tam phương + giáp + brightness + branch).
 *
 * Used by: api/interpret route → inject vào LLM user prompt thay vì để LLM
 * tự bịa cách cục.
 *
 * Position semantics:
 *   toa_thu / dong_cung → tất cả sao của row required_stars phải có trong palace
 *   tam_phuong          → tất cả phải có trong palace + đối + 2 tam hợp
 *   doi_xung            → palace + đối
 *   giap                → 2 cung kề (left + right) — required stars chia đều 2 bên
 *   tu_chinh            → tam phương tứ chính (palace + đối + 2 tam hợp)
 *
 * Brightness conditions: object {sao: "Miếu"|"Vượng"|"Đắc"|"Bình"|"Hãm"} —
 * sao đó phải có ở candidatePool VỚI brightness đó.
 *
 * Branch constraints: object {branches?: ["Tỵ","Ngọ"], palace?: "Tài Bạch"} —
 * palace branch phải nằm trong danh sách hoặc palace name khớp.
 */

import { getDB, parseJsonColumns } from "@/lib/db/d1";
import { KNOWLEDGE_JSON_COLUMNS } from "@/lib/db/knowledge-json-columns";
import type { Astrolabe } from "@/lib/iztro-service";
import { branchIndex } from "@/lib/iztro-service";
import { normalizeBrightness } from "@/lib/interpretation/annotations";

export interface CachCucMatch {
  name: string;
  vi_label: string;
  category: string;
  subcategory: string | null;
  required_stars: string[];
  brightness_conditions: Record<string, string> | null;
  excluded_stars: string[] | null;
  position_type: string;
  branch_constraints: { branches?: string[]; palace?: string } | null;
  modifiers: unknown[] | null;
  description: string;
  light_side: string | null;
  shadow_side: string | null;
  outcome_summary: string | null;
  archetype: string | null;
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
        "select name, vi_label, category, subcategory, required_stars, brightness_conditions, excluded_stars, position_type, branch_constraints, modifiers, description, light_side, shadow_side, outcome_summary, archetype from tuvi_cach_cuc order by name",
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

interface StarSnapshot {
  name: string;
  brightness: string | null;
}

type IztroPalace = Astrolabe["palaces"][number];

function snapshot(p: IztroPalace): StarSnapshot[] {
  const out: StarSnapshot[] = [];
  p.majorStars.forEach((s) => out.push({ name: s.name, brightness: s.brightness || null }));
  p.minorStars.forEach((s) => out.push({ name: s.name, brightness: s.brightness || null }));
  p.adjectiveStars.forEach((s: { name: string }) => out.push({ name: s.name, brightness: null }));
  return out;
}

function buildPositionPools(astrolabe: Astrolabe, palaceBranch: string) {
  const palace = astrolabe.palaces.find((p) => p.earthlyBranch === palaceBranch);
  if (!palace) return null;
  const idx = branchIndex(palace.earthlyBranch);
  const opp = astrolabe.palaces[(idx + 6) % 12];
  const trine1 = astrolabe.palaces[(idx + 4) % 12];
  const trine2 = astrolabe.palaces[(idx + 8) % 12];
  const left = astrolabe.palaces[(idx + 11) % 12];
  const right = astrolabe.palaces[(idx + 1) % 12];

  const palaceStars = snapshot(palace);
  const oppStars = snapshot(opp);
  const trineStars = [...snapshot(trine1), ...snapshot(trine2)];
  const giapStars = [...snapshot(left), ...snapshot(right)];

  return {
    palace,
    palaceStars,
    oppStars,
    trineStars,
    giapStars,
    tamPhuongStars: [...palaceStars, ...oppStars, ...trineStars],
    doiXungStars: [...palaceStars, ...oppStars],
    leftStars: snapshot(left),
    rightStars: snapshot(right),
  };
}

function checkBrightnessConditions(
  pool: StarSnapshot[],
  conds: Record<string, string>,
): boolean {
  for (const [starName, requiredLabel] of Object.entries(conds)) {
    const star = pool.find((s) => s.name === starName);
    if (!star) return false;
    const normalized = normalizeBrightness(star.brightness);
    if (normalized !== requiredLabel) return false;
  }
  return true;
}

function checkBranchConstraints(
  cons: CachCucMatch["branch_constraints"],
  palaceBranch: string,
  palaceName: string,
): boolean {
  if (!cons) return true;
  if (cons.branches && cons.branches.length > 0) {
    if (!cons.branches.includes(palaceBranch)) return false;
  }
  if (cons.palace && cons.palace !== palaceName) return false;
  return true;
}

/**
 * Match cách cục cho 1 cung — palace + tam phương + giáp.
 * Returns array sorted bằng category priority (chinh_tinh_bo > chinh_tinh_doi >
 * brightness_mod > sat_chinh_tinh > tai_loc > dao_hoa > vong_thai_tue >
 * vong_truong_sinh > phu_tinh_giap > la_vong_tuan_triet).
 */
export async function findMatchingCachCucForPalace(
  astrolabe: Astrolabe,
  palaceBranch: string,
): Promise<CachCucMatch[]> {
  const rows = await loadAllCachCuc();
  if (rows.length === 0) return [];

  const pools = buildPositionPools(astrolabe, palaceBranch);
  if (!pools) return [];

  const matches: CachCucMatch[] = [];

  for (const row of rows) {
    const required = row.required_stars ?? [];
    if (required.length === 0) continue;

    let pool: StarSnapshot[];
    switch (row.position_type) {
      case "toa_thu":
      case "dong_cung":
        pool = pools.palaceStars;
        break;
      case "tam_phuong":
      case "tu_chinh":
        pool = pools.tamPhuongStars;
        break;
      case "doi_xung":
        pool = pools.doiXungStars;
        break;
      case "giap":
        pool = pools.giapStars;
        break;
      default:
        pool = pools.tamPhuongStars;
    }

    const poolNames = new Set(pool.map((s) => s.name));
    const allRequiredPresent = required.every((n) => poolNames.has(n));
    if (!allRequiredPresent) continue;

    if (row.excluded_stars && row.excluded_stars.length > 0) {
      const palaceNames = new Set(pools.palaceStars.map((s) => s.name));
      const hasExcluded = row.excluded_stars.some((n) => palaceNames.has(n));
      if (hasExcluded) continue;
    }

    if (row.brightness_conditions) {
      if (!checkBrightnessConditions(pool, row.brightness_conditions)) continue;
    }

    if (
      !checkBranchConstraints(
        row.branch_constraints,
        palaceBranch,
        pools.palace.name,
      )
    ) {
      continue;
    }

    matches.push(row);
  }

  return sortByPriority(matches);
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

const CATEGORY_PRIORITY: Record<string, number> = {
  chinh_tinh_bo: 1,
  chinh_tinh_doi: 2,
  brightness_mod: 3,
  sat_chinh_tinh: 4,
  tai_loc: 5,
  dao_hoa: 6,
  vong_thai_tue: 7,
  vong_truong_sinh: 8,
  phu_tinh_giap: 9,
  la_vong_tuan_triet: 10,
};

function sortByPriority(matches: CachCucMatch[]): CachCucMatch[] {
  return [...matches].sort((a, b) => {
    const pa = CATEGORY_PRIORITY[a.category] ?? 99;
    const pb = CATEGORY_PRIORITY[b.category] ?? 99;
    if (pa !== pb) return pa - pb;
    return a.name.localeCompare(b.name);
  });
}
