/**
 * Chart-level overview — luận giải chung.
 * 4 domains × 3 layers. Each domain pulls context from relevant palaces +
 * detected patterns to feed into LLM.
 */

import type { Astrolabe, PeriodInfo, PhiHoaLanding, PalaceRings, MutagenKey } from "../iztro-service";
import {
  branchIndex,
  mutagenToKey,
  getPalaceRings,
  filterHighWeightAdjectives,
  resolveSelfMutagens,
  resolveTrietTuanPairs,
} from "../iztro-service";
import { detectClusters } from "./clusters";
import { buildChartStars } from "./chart-stars";
import { detectSpecialPatterns } from "./special-patterns";
import { elementOf } from "../star-elements";
import { dimensionsOf, type PalaceDimension } from "../palace-meanings";
import { bodyPalaceOf } from "../than-cung";

const BRANCH_ORDER_VI = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];

export type OverviewDomain =
  | "spiritual"
  | "social"
  | "career-family"
  | "legacy"
  | "body"
  | "menh-tai-quan"
  | "menh-tat-than";

/** Thứ tự hiển thị: 4 khía cạnh + 3 bài luận cung/nhóm cung. */
export const OVERVIEW_DOMAINS: OverviewDomain[] = [
  "spiritual",
  "social",
  "career-family",
  "legacy",
  "body",
  "menh-tai-quan",
  "menh-tat-than",
];

export const DOMAIN_LABELS: Record<OverviewDomain, string> = {
  spiritual: "Bài học nội tâm",
  social: "Bài học xã hội",
  "career-family": "Bài học hành động: sự nghiệp và gia đình",
  legacy: "Dòng truyền thừa",
  body: "Cung Thân",
  "menh-tai-quan": "Mệnh – Tài – Quan",
  "menh-tat-than": "Mệnh – Tật Ách – Thân",
};

export const DOMAIN_DESCRIPTIONS: Record<OverviewDomain, string> = {
  spiritual:
    "Đọc qua Mệnh, Phúc Đức và Tật Ách: cách một người tự hiểu mình, giữ sự an lòng và mang những điều khó nói ở bên trong. Các cách cục như Tứ Linh, Triệt, La Võng ở đây là dấu hiệu để đọc kỹ hơn, không phải nhãn dán tâm linh.",
  social:
    "Đọc qua Mệnh, Thiên Di, Quan Lộc và Nô Bộc: cách một người bước ra cộng đồng, giao tiếp, làm việc nhóm và để lại ảnh hưởng với người xung quanh.",
  "career-family":
    "Đọc qua tam hợp Mệnh – Tài Bạch – Quan Lộc cùng Phu Thê, Phụ Mẫu, Huynh Đệ, Tử Nữ và Điền Trạch: cách một người cân bằng vai trò ngoài xã hội với vai trò trong gia đình và các quan hệ gắn bó.",
  legacy:
    "Đọc qua Phụ Mẫu, Nô Bộc, Tử Nữ và Điền Trạch: nhận từ ai, đi cùng ai, trao lại cho ai, và giữ gìn nền nhà ra sao. Phần này giúp nhận ra khuôn mẫu nào từ gia đình và các mối quan hệ đang lặp lại, giá trị nào đáng giữ để trao tiếp.",
  body:
    "Đọc qua cung chứa Thân (cùng cung xung chiếu và hai cung tam hợp làm bối cảnh): nơi đời người dồn sức khi trưởng thành, đặt cạnh Mệnh là gốc khí chất bẩm sinh. Nếu Thân cư Mệnh thì Mệnh Thân đồng cung, tiền vận và hậu vận cùng một gốc.",
  "menh-tai-quan":
    "Đọc qua Mệnh, Tài Bạch và Quan Lộc (cùng Thiên Di xung chiếu Mệnh làm bối cảnh): cách khí chất gốc đi vào chuyện kiếm sống, giữ của và vai trò làm việc; ba cung này nâng đỡ hay giằng co nhau ra sao.",
  "menh-tat-than":
    "Đọc qua Mệnh, Tật Ách và cung chứa Thân (nếu Thân cư Mệnh thì chỉ Mệnh và Tật Ách): thể chất, tinh thần và sức bền trong sinh hoạt thường ngày. Không phải chẩn đoán bệnh, không nói về tuổi thọ.",
};

/**
 * Danh sách cung tĩnh (tên cung natal/giai đoạn "Mệnh"...). Riêng "body" phụ thuộc cung chứa Thân nên để rỗng ở đây;
 * "menh-tat-than" thêm cung Thân khi Thân không cư Mệnh. Dùng resolveDomainPalaceNames() để lấy danh sách thật.
 */
export const DOMAIN_PALACES: Record<OverviewDomain, string[]> = {
  spiritual: ["Mệnh", "Phúc Đức", "Tật Ách"],
  social: ["Mệnh", "Thiên Di", "Quan Lộc", "Nô Bộc"],
  // CLAUDE.md decision #9: tam hợp Bản thể + Phu Thê + Phụ + Huynh + Tử + Điền
  "career-family": ["Mệnh", "Quan Lộc", "Tài Bạch", "Phu Thê", "Tử Nữ", "Phụ Mẫu", "Huynh Đệ", "Điền Trạch"],
  legacy: ["Phụ Mẫu", "Tử Nữ", "Nô Bộc", "Điền Trạch"],
  body: [],
  "menh-tai-quan": ["Mệnh", "Tài Bạch", "Quan Lộc", "Thiên Di"],
  "menh-tat-than": ["Mệnh", "Tật Ách"],
};

/**
 * Tên cung (theo tên GIAI ĐOẠN đang xem, khớp period.palaceNamesByBranchIndex) của domain.
 * - body: cung chứa Thân + xung chiếu + 2 tam hợp.
 * - menh-tat-than: Mệnh + Tật Ách + cung chứa Thân (bỏ nếu Thân cư Mệnh).
 */
export function resolveDomainPalaceNames(
  domain: OverviewDomain,
  astrolabe: Astrolabe,
  period: PeriodInfo,
): string[] {
  const nameAt = (branch: string) => period.palaceNamesByBranchIndex[branchIndex(branch)] || null;
  if (domain === "body") {
    const body = bodyPalaceOf(astrolabe);
    if (!body) return [];
    const bi = branchIndex(body.branch);
    return [0, 6, 4, 8]
      .map((d) => nameAt(BRANCH_ORDER_VI[(bi + d) % 12]))
      .filter((n): n is string => !!n);
  }
  if (domain === "menh-tat-than") {
    const base = [...DOMAIN_PALACES[domain]];
    const body = bodyPalaceOf(astrolabe);
    if (body && !body.thanCuMenh) {
      const n = nameAt(body.branch);
      if (n && !base.includes(n)) base.push(n);
    }
    return base;
  }
  return DOMAIN_PALACES[domain];
}

export interface PalaceSnapshot {
  name: string;
  branch: string;
  heavenlyStem: string;
  majorStars: { name: string; brightness?: string; mutagen?: string; element?: string }[];
  minorStars: { name: string; brightness?: string; element?: string }[];
  adjectiveStarNames: string[];
  rings: PalaceRings;
  detectedClusterNames: string[];
  dimensions: PalaceDimension[];
  selfMutagens: MutagenKey[];
  isMing: boolean;
  isBody: boolean;
}

export interface DomainContext {
  domain: OverviewDomain;
  palaces: PalaceSnapshot[];
  specialPatterns: { name: string; evidence: string; lyDoLoai?: string; tier?: "kinh_dien" | "phu"; cachType?: "ky_cach" | "phan_vi_ky_cach" | "pha_cach" | "dac_cach_bi_pha" | "dac_biet" | "cach" }[];
  phiHoaInScope: { key: string; starName: string; palaceName: string | null }[];
}

export interface ChartHighlights {
  natalSoul: string | null;
  natalBody: string | null;
  fiveElements: string;
  thaiTueBranch: string | null;
  laVongBranches: string[];
  trietBranches: string[];
  tuanBranches: string[];
  topPatterns: { name: string; evidence: string; lyDoLoai?: string; tier?: "kinh_dien" | "phu"; cachType?: "ky_cach" | "phan_vi_ky_cach" | "pha_cach" | "dac_cach_bi_pha" | "dac_biet" | "cach" }[];
}

function findPalaceByName(astrolabe: Astrolabe, period: PeriodInfo, palaceName: string) {
  // Use period palace names: scope.palaceNames[i] aligned 1:1 with astrolabe.palaces[i]
  const targetIdx = period.palaceNamesByBranchIndex.findIndex((n) => n === palaceName);
  if (targetIdx < 0) return null;
  // targetIdx is a branch index; find the palace at that branch
  const branchOrder = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];
  const branch = branchOrder[targetIdx];
  return astrolabe.palaces.find((p) => p.earthlyBranch === branch) ?? null;
}

function snapshotPalace(
  astrolabe: Astrolabe,
  period: PeriodInfo,
  palaceName: string,
): PalaceSnapshot | null {
  const palace = findPalaceByName(astrolabe, period, palaceName);
  if (!palace) return null;

  const idx = branchIndex(palace.earthlyBranch);
  const periodName = period.palaceNamesByBranchIndex[idx] ?? palace.name;
  const allStars = [
    ...palace.majorStars.map((s) => s.name),
    ...palace.minorStars.map((s) => s.name),
    ...palace.adjectiveStars.map((s: { name: string }) => s.name),
  ];
  const clusters = detectClusters(buildChartStars(astrolabe), palace.earthlyBranch);

  return {
    name: periodName,
    branch: palace.earthlyBranch,
    heavenlyStem: palace.heavenlyStem,
    majorStars: palace.majorStars.map((s) => ({
      name: s.name,
      brightness: s.brightness || undefined,
      mutagen: s.mutagen ? mutagenToKey(s.mutagen) ?? undefined : undefined,
      element: elementOf(s.name) ?? undefined,
    })),
    minorStars: palace.minorStars.map((s) => ({
      name: s.name,
      brightness: s.brightness || undefined,
      element: elementOf(s.name) ?? undefined,
    })),
    adjectiveStarNames: (() => {
      const r = getPalaceRings(palace);
      const ringSet = new Set([r.suiqian12, r.jiangqian12, r.boshi12, r.changsheng12].filter(Boolean));
      return filterHighWeightAdjectives(palace.adjectiveStars, ringSet).map((s) => s.name);
    })(),
    rings: getPalaceRings(palace),
    detectedClusterNames: clusters.map((c) => c.name),
    dimensions: dimensionsOf(periodName),
    selfMutagens: resolveSelfMutagens(palace),
    isMing: periodName === "Mệnh",
    isBody: palace.isBodyPalace ?? false,
  };
}

export function gatherDomainContext(
  astrolabe: Astrolabe,
  period: PeriodInfo,
  phiHoa: PhiHoaLanding[],
  domain: OverviewDomain,
): DomainContext {
  const palaceNames = resolveDomainPalaceNames(domain, astrolabe, period);
  const palaces = palaceNames
    .map((name) => snapshotPalace(astrolabe, period, name))
    .filter((p): p is PalaceSnapshot => p !== null);

  // Collect special patterns from each palace
  const seenPatternIds = new Set<string>();
  const specialPatterns: { name: string; evidence: string; lyDoLoai?: string; tier?: "kinh_dien" | "phu"; cachType?: "ky_cach" | "phan_vi_ky_cach" | "pha_cach" | "dac_cach_bi_pha" | "dac_biet" | "cach" }[] = [];
  palaces.forEach((p) => {
    detectSpecialPatterns(astrolabe, p.branch).forEach((pat) => {
      // Cách "biến" (Tuần/Triệt theo độ sáng…) cùng id nhưng khác cung: khoá theo id + dữ kiện
      const key = `${pat.id}|${pat.evidence}`;
      if (!seenPatternIds.has(key)) {
        seenPatternIds.add(key);
        specialPatterns.push({ name: pat.name, evidence: pat.evidence, lyDoLoai: pat.lyDoLoai, tier: pat.tier, cachType: pat.cachType });
      }
    });
  });

  // Phi hóa landing in any of the domain's palaces
  const domainPalaceNames = new Set(palaces.map((p) => p.name));
  const phiHoaInScope = phiHoa
    .filter((ph) => ph.palaceName && domainPalaceNames.has(ph.palaceName))
    .map((ph) => ({
      key: ph.key,
      starName: ph.starName,
      palaceName: ph.palaceName,
    }));

  return { domain, palaces, specialPatterns, phiHoaInScope };
}

export function gatherChartHighlights(
  astrolabe: Astrolabe,
  period: PeriodInfo,
): ChartHighlights {
  // Find Thái Tuế branch. iztro (vi-VN) đặt Thái Tuế trong vòng suiqian12
  // dưới tên "Tuế Kiện" (岁建), không nằm trong adjectiveStars.
  let thaiTueBranch: string | null = null;
  for (const p of astrolabe.palaces) {
    const ring = getPalaceRings(p).suiqian12;
    if (
      ring === "Thái Tuế" ||
      ring === "Tuế Kiện" ||
      ring === "Thái Tuế" ||
      p.adjectiveStars.some((s: { name: string }) => s.name === "Thái Tuế")
    ) {
      thaiTueBranch = p.earthlyBranch;
      break;
    }
  }

  // La Võng = Thìn + Tuất palaces
  const laVongBranches: string[] = [];
  ["Thìn", "Tuất"].forEach((b) => {
    const p = astrolabe.palaces.find((x) => x.earthlyBranch === b);
    if (p) {
      const idx = branchIndex(b);
      const name = period.palaceNamesByBranchIndex[idx] || p.name;
      laVongBranches.push(`${name} (${b})`);
    }
  });

  // Triệt + Tuần: phái Việt — mỗi sao án ngữ một CẶP 2 cung kề nhau.
  const labelOf = (b: string) => {
    const p = astrolabe.palaces.find((x) => x.earthlyBranch === b);
    const name = period.palaceNamesByBranchIndex[branchIndex(b)] || p?.name || b;
    return `${name} (${b})`;
  };
  const pairs = resolveTrietTuanPairs(astrolabe);
  const trietLoBranch = astrolabe.palaces.find((p) =>
    p.adjectiveStars.some((s: { name: string }) => s.name === "Triệt Lộ" || s.name === "Triệt"),
  )?.earthlyBranch;
  const trietBranches: string[] = pairs.triet
    ? pairs.triet.branches.map(labelOf)
    : trietLoBranch ? [labelOf(trietLoBranch)] : [];
  const tuanBranches: string[] = pairs.tuan ? pairs.tuan.branches.map(labelOf) : [];

  // Top patterns: scan all palaces
  const seen = new Set<string>();
  const topPatterns: { name: string; evidence: string; lyDoLoai?: string; tier?: "kinh_dien" | "phu"; cachType?: "ky_cach" | "phan_vi_ky_cach" | "pha_cach" | "dac_cach_bi_pha" | "dac_biet" | "cach" }[] = [];
  astrolabe.palaces.forEach((p) => {
    detectSpecialPatterns(astrolabe, p.earthlyBranch).forEach((pat) => {
      const key = `${pat.id}|${pat.evidence}`;
      if (!seen.has(key)) {
        seen.add(key);
        topPatterns.push({ name: pat.name, evidence: pat.evidence, lyDoLoai: pat.lyDoLoai, tier: pat.tier, cachType: pat.cachType });
      }
    });
  });

  return {
    natalSoul: astrolabe.earthlyBranchOfSoulPalace ?? null,
    natalBody: astrolabe.earthlyBranchOfBodyPalace ?? null,
    fiveElements: String(astrolabe.fiveElementsClass ?? ""),
    thaiTueBranch,
    laVongBranches,
    trietBranches,
    tuanBranches,
    topPatterns,
  };
}
