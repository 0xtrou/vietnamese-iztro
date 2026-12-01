/**
 * Hậu xử lý cách cục cho MỘT cung — hàm THUẦN dùng chung client (useCachCuc) + server (matcher, chart-export).
 *
 *   luật khớp + detector  →  applyDacCachBiPha (đắc cách gặp Tuần/Triệt án ngữ → "Đắc cách hạn chế", một thẻ)
 *                         →  dedupPalace (cách trùng + cách gốc gộp vào biến thể đắc / phản vi / phá)
 *
 * Mỗi cách chỉ hiện MỘT lần theo trạng thái cuối (chủ dự án chốt 2026-12-01): Cách → Đắc cách / Phản vi kỳ cách / Phá cách /
 * Đắc cách hạn chế (Tân Biên 3.1 Tử Vi, 3.7 Thiên Phủ kỵ Tuần, Triệt án ngữ; 3.5, 3.8 sao sáng gặp Tuần, Triệt bị che).
 * Không đổi: cách chính điều kiện đã đòi Tuần/Triệt (như Tuần, Triệt án ngữ Tật Ách — cứu giải, Tân Biên 11.1.10)
 * và cách đòi vô chính diệu (Tuần/Triệt là sao cứu).
 */
import type { Astrolabe } from "./iztro-service";
import { resolveTrietTuanPairs } from "./iztro-service";
import {
  canonicalStarName, explainRuleMatch, ruleMatchesPalace, sortByPriority, type AstrolabeLike,
} from "./cach-cuc-engine";
import type { CachCucHit, CachCucMatch } from "./cach-cuc-types";
import { dedupPalace } from "./cach-cuc-dedup";
import { isChinhTinhRule, isChinhTinhSpecial, stableFirst } from "./cach-cuc-order";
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

/** Đắc cách đòi Tuần/Triệt trong vòng tam hợp mà chủ dự án chốt là đắc cách hạn chế (2026-12-01): Đào Không Sát gặp Tuần / Triệt. */
const LIMITED_BY_TUAN_TRIET = new Set(["dao_khong_sat_triet", "dao_khong_sat_tuan"]);

/** Mẫu detector đã nói về Tuần/Triệt / Tam Không: không phái sinh. */
const SPECIAL_EXEMPT = /^(tam-khong|tuan-triet|nhat-nguyet-dac-tuan-triet)/;

const PHA_NGUON =
  "Tân Biên 3.5, 3.8 (sao sáng gặp Tuần, Triệt án ngữ bị che), 3.1 và 3.7 (Tử Vi, Thiên Phủ kỵ Tuần, Triệt án ngữ)";

function coverOfBranch(astrolabe: Astrolabe, branch: string) {
  const { tuan, triet } = resolveTrietTuanPairs(astrolabe);
  return { tuan: tuan?.branches.includes(branch) ? tuan : null, triet: triet?.branches.includes(branch) ? triet : null };
}

/**
 * Đắc cách tại cung có Tuần / Triệt án ngữ → đổi NGAY thẻ đó thành "Đắc cách hạn chế" (cach_type dac_cach_bi_pha):
 * một thẻ duy nhất, giữ tên + nội dung của đắc cách, dữ kiện thêm dòng Tuần/Triệt án ngữ. Không sinh thẻ phá cách riêng.
 */
export function applyDacCachBiPha(
  astrolabe: Astrolabe,
  branch: string,
  rules: CachCucHit[],
  specials: SpecialPatternMatch[],
): { rules: CachCucHit[]; specials: SpecialPatternMatch[] } {
  const palace = astrolabe.palaces.find((p) => p.earthlyBranch === branch);
  // Tật Ách không còn miễn (chủ dự án chốt 2026-12-01): đắc cách thường gặp Tuần/Triệt ở Tật Ách cũng thành đắc cách hạn chế;
  // chỉ đắc cách lấy chính Tuần/Triệt làm điều kiện (Tuần, Triệt án ngữ Tật Ách — cứu giải, Tân Biên 11.1.10) là giữ nguyên.
  if (!palace) return { rules, specials };
  // Đắc cách mà Tuần/Triệt nằm trong vòng tam hợp (không phải án ngữ chính cung) vẫn là đắc cách hạn chế — luật khai riêng.
  rules = rules.map((h): CachCucHit =>
    LIMITED_BY_TUAN_TRIET.has(h.name) && h.cach_type === "ky_cach" ? { ...h, cach_type: "dac_cach_bi_pha", derived: true } : h,
  );
  const { tuan, triet } = coverOfBranch(astrolabe, branch);
  if (!tuan && !triet) return { rules, specials };
  const coverName = tuan && triet ? "Tuần, Triệt" : triet ? "Triệt" : "Tuần";
  const coverLines = [
    ...(tuan ? [`Tuần án ngữ cung này (đóng cặp ${tuan.branches.join("–")})`] : []),
    ...(triet ? [`Triệt án ngữ cung này (đóng cặp ${triet.branches.join("–")})`] : []),
  ];
  const lyDo = (own: string | null | undefined) =>
    `${own ? `${own.replace(/[.\s]+$/, "")}. ` : ""}Đắc cách này lại gặp ${coverName} án ngữ: nền đẹp vẫn còn, phần tốt bị hạn chế bớt nên là đắc cách hạn chế (${PHA_NGUON}).`;
  const withCover = (lines: string[]) => [...lines, ...coverLines.filter((l) => !lines.includes(l))];

  const outRules = rules.map((h): CachCucHit => {
    if (h.cach_type !== "ky_cach" || ruleNeedsTuanTriet(h)) return h;
    return {
      ...h,
      // Ghi rõ vì sao hạn chế ngay trong tên (chủ dự án chốt 2026-12-01): "… (gặp Tuần)", "… (gặp Triệt)".
      vi_label: `${h.vi_label || h.name} (gặp ${coverName})`,
      cach_type: "dac_cach_bi_pha",
      ly_do_loai: lyDo(h.ly_do_loai),
      evidence: withCover(h.evidence),
      outcome_summary: h.outcome_summary ? `${h.outcome_summary.replace(/[.\s]+$/, "")}; ${coverName} án ngữ hạn chế bớt nên phần tốt ra chậm hoặc kín hơn, nền đẹp vẫn còn.` : h.outcome_summary,
      derived: true,
    };
  });
  const outSpecials = specials.map((sp): SpecialPatternMatch => {
    if (sp.cachType !== "ky_cach" || SPECIAL_EXEMPT.test(sp.id)) return sp;
    const lines = sp.evidenceLines?.length ? sp.evidenceLines : sp.evidence ? [sp.evidence] : [];
    return { ...sp, name: `${sp.name} (gặp ${coverName})`, cachType: "dac_cach_bi_pha", lyDoLoai: lyDo(sp.lyDoLoai), evidenceLines: withCover(lines) };
  });
  return { rules: outRules, specials: outSpecials };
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
  // Đổi loại trước (đắc cách hạn chế), rồi mới gộp cách gốc vào biến thể: mỗi cách chỉ còn một thẻ theo trạng thái cuối.
  const t = applyDacCachBiPha(astrolabe, branch, ruleHits, specials);
  const d = dedupPalace(t.rules, t.specials);
  // Cách của chính tinh đứng trước (chủ dự án chốt 2026-12-01).
  return { rules: stableFirst(d.rules, isChinhTinhRule), specials: stableFirst(d.specials, isChinhTinhSpecial) };
}
