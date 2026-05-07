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
} from "../iztro-service";
import { detectClusters } from "./clusters";
import { detectSpecialPatterns } from "./special-patterns";
import { elementOf } from "../star-elements";
import { dimensionsOf, type PalaceDimension } from "../palace-meanings";

export type OverviewDomain = "spiritual" | "social" | "career-family" | "legacy";

export const DOMAIN_LABELS: Record<OverviewDomain, string> = {
  spiritual: "Bài học nội tâm",
  social: "Bài học xã hội",
  "career-family": "Bài học hành động (sự nghiệp - gia đình)",
  legacy: "Dòng truyền thừa (Phụ - Tử - Nô)",
};

export const DOMAIN_DESCRIPTIONS: Record<OverviewDomain, string> = {
  spiritual:
    "Mệnh, Phúc Đức và Tật Ách cho thấy cách đương số tự hiểu mình, giữ sự an ổn và xử lý các vùng khó nói bên trong. Các cách cục như Tứ Linh, Triệt, La Võng chỉ là dấu hiệu cần đọc kỹ, không phải nhãn tâm linh.",
  social:
    "Bài học khi vận hành trong cộng đồng — giao tiếp, lan tỏa, làm nhóm. Đọc qua Mệnh + Thiên Di + Quan Lộc + Nô Bộc.",
  "career-family":
    "Bài học cân bằng vai trò công cộng (sự nghiệp) ↔ vai trò thân mật (gia đình/đối tác). Đọc qua tam hợp Bản thể (Mệnh-Tài-Quan) + trục Phu-Thê + Phụ Mẫu + Huynh Đệ + Tử Nữ + Điền Trạch.",
  legacy:
    "Dòng truyền thừa — nhận từ ai (Phụ Mẫu), đi cùng ai (Nô Bộc), nuôi/truyền cho ai (Tử Nữ). Đọc xem khuôn mẫu nào từ gia đình hoặc quan hệ nên được nhận diện, và giá trị nào nên được giữ lại để truyền tiếp.",
};

const DOMAIN_PALACES: Record<OverviewDomain, string[]> = {
  spiritual: ["Mệnh", "Phúc Đức", "Tật Ách"],
  social: ["Mệnh", "Thiên Di", "Quan Lộc", "Nô Bộc"],
  "career-family": ["Mệnh", "Quan Lộc", "Tài Bạch", "Phu Thê", "Tử Nữ", "Phụ Mẫu", "Huynh Đệ"],
  legacy: ["Phụ Mẫu", "Tử Nữ", "Nô Bộc", "Điền Trạch"],
};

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
  specialPatterns: { name: string; evidence: string }[];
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
  topPatterns: { name: string; evidence: string }[];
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
  const clusters = detectClusters(allStars);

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
  const palaceNames = DOMAIN_PALACES[domain];
  const palaces = palaceNames
    .map((name) => snapshotPalace(astrolabe, period, name))
    .filter((p): p is PalaceSnapshot => p !== null);

  // Collect special patterns from each palace
  const seenPatternIds = new Set<string>();
  const specialPatterns: { name: string; evidence: string }[] = [];
  palaces.forEach((p) => {
    detectSpecialPatterns(astrolabe, p.branch).forEach((pat) => {
      if (!seenPatternIds.has(pat.id)) {
        seenPatternIds.add(pat.id);
        specialPatterns.push({ name: pat.name, evidence: pat.evidence });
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
  // Find Thái Tuế branch
  let thaiTueBranch: string | null = null;
  for (const p of astrolabe.palaces) {
    if (p.adjectiveStars.some((s: { name: string }) => s.name === "Thái Tuế")) {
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

  // Triệt + Tuần: scan
  const trietBranches: string[] = [];
  const tuanBranches: string[] = [];
  astrolabe.palaces.forEach((p) => {
    const idx = branchIndex(p.earthlyBranch);
    const name = period.palaceNamesByBranchIndex[idx] || p.name;
    const allStars = [
      ...p.majorStars.map((s) => s.name),
      ...p.minorStars.map((s) => s.name),
      ...p.adjectiveStars.map((s: { name: string }) => s.name),
    ];
    if (allStars.includes("Triệt Lộ") || allStars.includes("Triệt")) {
      trietBranches.push(`${name} (${p.earthlyBranch})`);
    }
    if (allStars.includes("Tuần Không") || allStars.includes("Tuần")) {
      tuanBranches.push(`${name} (${p.earthlyBranch})`);
    }
  });

  // Top patterns: scan all palaces
  const seen = new Set<string>();
  const topPatterns: { name: string; evidence: string }[] = [];
  astrolabe.palaces.forEach((p) => {
    detectSpecialPatterns(astrolabe, p.earthlyBranch).forEach((pat) => {
      if (!seen.has(pat.id)) {
        seen.add(pat.id);
        topPatterns.push({ name: pat.name, evidence: pat.evidence });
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
