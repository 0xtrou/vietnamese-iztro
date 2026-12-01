/**
 * Hậu xử lý cách cục cho MỘT cung — hàm THUẦN dùng chung client (useCachCuc) + server (matcher, chart-export).
 *
 *   luật khớp + detector  →  dedupPalace (cach-cuc-dedup.ts)  →  thêm mục "đắc cách bị Tuần/Triệt án ngữ" (pha_cach phái sinh)
 *
 * Phá cách phái sinh (Tân Biên 3.1 Tử Vi, 3.7 Thiên Phủ kỵ Tuần, Triệt án ngữ; 3.5, 3.8 sao sáng gặp Tuần, Triệt bị che):
 * mỗi cách ky_cach đã khớp tại một cung có Tuần hoặc Triệt án ngữ → thêm một mục pha_cach cùng tier.
 * Không phái sinh: cách chính điều kiện đã đòi Tuần/Triệt, cách đòi vô chính diệu (Tuần/Triệt là sao cứu), và cung Tật Ách
 * (Tân Biên 11.1.10: Tuần, Triệt ở Tật Ách là sao cứu giải).
 */
import type { Astrolabe } from "./iztro-service";
import { resolveTrietTuanPairs } from "./iztro-service";
import {
  canonicalStarName, explainRuleMatch, ruleMatchesPalace, sortByPriority, type AstrolabeLike,
} from "./cach-cuc-engine";
import type { CachCucHit, CachCucMatch } from "./cach-cuc-types";
import { dedupPalace } from "./cach-cuc-dedup";
import type { SpecialPatternMatch } from "./interpretation/types";

/** Luật khớp tại cung `branch` (đã sắp theo nhóm ưu tiên) kèm dữ kiện "vì sao thành cách". */
export function matchRulesAt(astrolabe: Astrolabe, rules: CachCucMatch[], branch: string): CachCucHit[] {
  const a = astrolabe as unknown as AstrolabeLike;
  const hits = rules
    .filter((row) => ruleMatchesPalace(row, a, branch))
    .map((row): CachCucHit => ({ ...row, branch, evidence: explainRuleMatch(row, a, branch).lines }));
  return sortByPriority(hits);
}

const TUAN_TRIET = new Set(["Tuần", "Triệt"]);
const isTuanTriet = (n: string) => TUAN_TRIET.has(canonicalStarName(n));

/** Luật đã đòi Tuần/Triệt hoặc đòi vô chính diệu thì Tuần/Triệt là điều kiện / sao cứu của chính cách, không phải sao phá. */
function ruleNeedsTuanTriet(r: CachCucMatch): boolean {
  if ((r.required_stars ?? []).some(isTuanTriet)) return true;
  const bc = r.branch_constraints;
  if (!bc) return false;
  if (bc.no_major) return true;
  const lists = [bc.self_any_of, bc.any_of, bc.self_stars, bc.excluded_scope];
  if (lists.some((l) => l?.some(isTuanTriet))) return true;
  if (Object.keys(bc.where ?? {}).some(isTuanTriet)) return true;
  if (Object.keys(bc.not_all_where ?? {}).some(isTuanTriet)) return true;
  if (Object.keys(bc.star_branches ?? {}).some(isTuanTriet)) return true;
  return false;
}

/** Mẫu detector đã nói về Tuần/Triệt / Tam Không: không phái sinh. */
const SPECIAL_EXEMPT = /^(tam-khong|tuan-triet|nhat-nguyet-dac-tuan-triet)/;

const PHA_NGUON =
  "Tân Biên 3.5, 3.8 (sao sáng gặp Tuần, Triệt án ngữ bị che), 3.1 và 3.7 (Tử Vi, Thiên Phủ kỵ Tuần, Triệt án ngữ)";
const PHA_LY_DO = `Cách đẹp gặp Tuần hoặc Triệt án ngữ thì phần tốt bị chặn bớt nên là phá cách (${PHA_NGUON}).`;

function coverOfBranch(astrolabe: Astrolabe, branch: string) {
  const { tuan, triet } = resolveTrietTuanPairs(astrolabe);
  return { tuan: tuan?.branches.includes(branch) ? tuan : null, triet: triet?.branches.includes(branch) ? triet : null };
}

/** Mục phá cách phái sinh cho từng cách đắc đã khớp (đã qua dedup) tại cung có Tuần / Triệt án ngữ. */
export function derivePhaCach(
  astrolabe: Astrolabe,
  branch: string,
  rules: CachCucHit[],
  specials: SpecialPatternMatch[],
): CachCucHit[] {
  const palace = astrolabe.palaces.find((p) => p.earthlyBranch === branch);
  if (!palace || palace.name === "Tật Ách") return [];
  const { tuan, triet } = coverOfBranch(astrolabe, branch);
  if (!tuan && !triet) return [];
  const coverName = tuan && triet ? "Tuần, Triệt" : triet ? "Triệt" : "Tuần";
  const coverLines = [
    ...(tuan ? [`Tuần án ngữ cung này (đóng cặp ${tuan.branches.join("–")})`] : []),
    ...(triet ? [`Triệt án ngữ cung này (đóng cặp ${triet.branches.join("–")})`] : []),
  ];

  const sources: { id: string; label: string; tier: CachCucHit["tier"]; evidence: string[]; tags: string[] }[] = [];
  for (const h of rules) {
    if (h.cach_type !== "ky_cach" || h.derived || ruleNeedsTuanTriet(h)) continue;
    sources.push({ id: h.name, label: h.vi_label || h.name, tier: h.tier, evidence: h.evidence, tags: h.required_stars });
  }
  for (const sp of specials) {
    if (sp.cachType !== "ky_cach" || SPECIAL_EXEMPT.test(sp.id)) continue;
    sources.push({ id: sp.id, label: sp.name, tier: sp.tier ?? "kinh_dien", evidence: sp.evidenceLines ?? (sp.evidence ? [sp.evidence] : []), tags: [] });
  }

  return sources.map((src): CachCucHit => ({
    name: `pha_cach_tuan_triet:${src.id}`,
    vi_label: `Đắc cách bị ${coverName} án ngữ — ${src.label}`,
    category: "la_vong_tuan_triet",
    subcategory: null,
    required_stars: [],
    brightness_conditions: null,
    excluded_stars: null,
    position_type: "toa_thu",
    branch_constraints: null,
    description:
      `${src.label} thành lập tại cung ${palace.name} (${branch}), nhưng cung này có ${coverName} án ngữ. ` +
      `Tân Biên nói cách đẹp gặp Tuần, Triệt án ngữ thì bị chặn bớt: nền của cách vẫn còn đó, phần tốt ra chậm hơn, thiếu hơn hoặc phải đi đường vòng mới tới nơi. ` +
      `Đọc hai thẻ đi cùng nhau: thẻ đắc cách cho biết cái nền, thẻ này cho biết chỗ nền bị chắn.`,
    light_side: null,
    shadow_side: null,
    outcome_summary: `${src.label} có nền đẹp nhưng bị ${coverName} chắn ngang, phần tốt ra không trọn.`,
    tier: src.tier,
    cach_type: "pha_cach",
    ly_do_loai: PHA_LY_DO,
    branch,
    evidence: [...coverLines, `đắc cách: ${src.label} (cung ${palace.name}, ${branch})`],
    derived: true,
  }));
}

export interface PalaceCachResult {
  rules: CachCucHit[];
  specials: SpecialPatternMatch[];
}

/** Dedup → phái sinh phá cách. `ruleHits` là kết quả matchRulesAt; `specials` là detector tại cung. */
export function postProcessPalace(
  astrolabe: Astrolabe,
  branch: string,
  ruleHits: CachCucHit[],
  specials: SpecialPatternMatch[],
): PalaceCachResult {
  const d = dedupPalace(ruleHits, specials);
  const derived = derivePhaCach(astrolabe, branch, d.rules, d.specials);
  return { rules: derived.length ? sortByPriority([...d.rules, ...derived]) : d.rules, specials: d.specials };
}
