/**
 * Cách cục + mẫu đặc biệt của cả lá số cho UI — hàm THUẦN, chạy được ở trình duyệt (useCachCuc) lẫn server (route
 * /api/chart/[id]/cach-cuc). Cùng một đường: khớp luật (engine) + detector → gộp trùng → phá cách phái sinh.
 * Kết quả theo đúng hình dạng route trả: { branch, palaceName, cachCuc[], specialPatterns[] } cho 12 cung.
 */
import type { Astrolabe, PeriodInfo, PhiHoaLanding } from "./iztro-service";
import { branchIndex, resolvePhiHoa } from "./iztro-service";
import { detectPhiHoaHoiTu, detectSpecialPatterns } from "./interpretation/special-patterns";
import type { CachCucHit, CachCucMatch } from "./cach-cuc-types";
import { matchRulesAt, postProcessPalace } from "./cach-cuc-post";

export interface CachCucItem {
  name: string;
  label: string;
  category: string;
  tier: "kinh_dien" | "phu";
  cachType: "ky_cach" | "phan_vi_ky_cach" | "pha_cach" | "dac_cach_bi_pha" | "dac_biet" | "cach";
  /** Dữ kiện cụ thể theo lá số: vì sao thành cách (cung, sao tọa thủ / chiếu từ cung nào, độ sáng…). */
  evidence: string[];
  /** Một câu vì sao thuộc loại này (đắc cách / phản vi kỳ cách / phá cách / cách). */
  lyDoLoai: string | null;
  description: string;
  outcomeSummary: string | null;
  lightSide: string | null;
  shadowSide: string | null;
  /** Tên các cách trùng đã gộp vào cách này (UI hiện "gồm cả: …"). */
  merged?: string[];
  /** true: mục phái sinh (đắc cách bị Tuần/Triệt án ngữ). */
  derived?: boolean;
}

export interface SpecialPatternItem {
  id: string;
  name: string;
  evidence: string;
  evidenceLines?: string[];
  lyDoLoai?: string | null;
  tier?: "kinh_dien" | "phu";
  cachType?: CachCucItem["cachType"];
  layers: Partial<Record<string, { title: string; body: string }>> | null;
  merged?: string[];
}

export interface PalaceCachCuc {
  branch: string;
  palaceName: string;
  cachCuc: CachCucItem[];
  specialPatterns: SpecialPatternItem[];
}

const BRANCHES = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];
const CACH_TYPES = ["ky_cach", "phan_vi_ky_cach", "pha_cach", "dac_cach_bi_pha", "dac_biet", "cach"] as const;

export function toCachCucItem(m: CachCucHit): CachCucItem {
  // tier / cach_type là field tuỳ chọn (kho chưa gắn thì mặc định phu / cach).
  const raw = m as unknown as { tier?: unknown; cach_type?: unknown };
  return {
    name: m.name,
    label: m.vi_label,
    category: m.category,
    tier: raw.tier === "kinh_dien" ? "kinh_dien" : "phu",
    cachType: (CACH_TYPES as readonly unknown[]).includes(raw.cach_type) ? (raw.cach_type as CachCucItem["cachType"]) : "cach",
    evidence: m.evidence ?? [],
    lyDoLoai: m.ly_do_loai ?? null,
    description: m.description,
    outcomeSummary: m.outcome_summary,
    lightSide: m.light_side,
    shadowSide: m.shadow_side,
    ...(m.merged?.length ? { merged: m.merged } : {}),
    ...(m.derived ? { derived: true } : {}),
  };
}

/** Cách cục của cả lá số ở giai đoạn `period`. `rules` = toàn bộ hàng luật (D1 hoặc tệp tĩnh). */
export function computeChartCachCuc(astrolabe: Astrolabe, period: PeriodInfo, rules: CachCucMatch[], phiHoaIn?: PhiHoaLanding[]): PalaceCachCuc[] {
  const phiHoa = phiHoaIn ?? resolvePhiHoa(astrolabe, period);
  const out: PalaceCachCuc[] = [];
  for (const branch of BRANCHES) {
    const palace = astrolabe.palaces.find((p) => p.earthlyBranch === branch);
    if (!palace) continue;
    // Giống compose(): detector + mẫu phi hóa hội tụ.
    const specials = detectSpecialPatterns(astrolabe, branch);
    const phiSpecial = detectPhiHoaHoiTu(branch, phiHoa.filter((ph) => ph.branch === branch).length);
    if (phiSpecial) specials.push(phiSpecial);

    const post = postProcessPalace(astrolabe, branch, matchRulesAt(astrolabe, rules, branch), specials);
    out.push({
      branch,
      palaceName: period.palaceNamesByBranchIndex[branchIndex(branch)] || palace.name || branch,
      cachCuc: post.rules.map(toCachCucItem),
      specialPatterns: post.specials.map((s) => ({
        id: s.id,
        name: s.name,
        evidence: s.evidence,
        evidenceLines: s.evidenceLines ?? [s.evidence],
        lyDoLoai: s.lyDoLoai ?? null,
        layers: s.layers as SpecialPatternItem["layers"],
        tier: s.tier ?? "kinh_dien",
        cachType: s.cachType ?? "cach",
        ...(s.merged?.length ? { merged: s.merged } : {}),
      })),
    });
  }
  return out;
}
