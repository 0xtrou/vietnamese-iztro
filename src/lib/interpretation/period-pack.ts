/**
 * Period knowledge pack — đại hạn / lưu niên / tiểu hạn level context.
 * Phục vụ LLM Phase 2 luận giải giai đoạn (period-synthesis).
 *
 * Source: iztro Astrolabe + PeriodInfo (qua resolvePeriod) + chart center info.
 */

import type { Astrolabe, PeriodInfo, PeriodKind } from "@/lib/iztro-service";
import {
  branchIndex,
  mutagenToKey,
  type MutagenKey,
} from "@/lib/iztro-service";
import type { ChartCenterInfo } from "@/lib/chart-center-info";
import { buildPeriodBodyLink, type PeriodBodyLink } from "./than-pack";
import { buildChartCenterInfo } from "@/lib/chart-center-info";
import { buildPeriodLayers, type PeriodLayers } from "./period-layers";

const BRANCH_ORDER = [
  "Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ",
  "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi",
];

export interface PeriodFlyingMutagen {
  key: MutagenKey;
  starName: string;
  /** Chi cung mà sao này natally đang ở (tức nơi Hóa giai đoạn đáp xuống). */
  branch: string | null;
  /** Tên cung tại nơi đáp — TÊN GIAI ĐOẠN (sau khi shifted). */
  periodPalaceName: string | null;
  /** Tên cung NATAL tại nơi đáp (giúp đối chiếu Hóa rơi vào vùng đời sống nào natal). */
  natalPalaceName: string | null;
}

export interface ShiftedPalaceMapping {
  branch: string;
  natalName: string;
  periodName: string;
  /** True nếu tên đổi (cung shifted thực sự). */
  shifted: boolean;
}

export interface PeriodKnowledgePack {
  kind: PeriodKind;
  label: string;            // "Đại Hạn 26-35", "Lưu Niên 2026", v.v.
  refYear: number;
  ageRange?: [number, number];

  /** Cung Mệnh giai đoạn (chi + tên). Lưu Niên / Đại Hạn shifted khác natal. */
  periodMingBranch: string | null;
  periodMingPalaceName: string | null;
  periodStem: string | null;

  /** 4 Hóa giai đoạn — natal star + nơi đáp xuống lá số. */
  flyingMutagens: PeriodFlyingMutagen[];

  /** 12 cung mapping branch → (natalName, periodName). */
  shiftedPalaces: ShiftedPalaceMapping[];

  /** Chart-level context (Mệnh-Cục-Thân-Mệnh chủ-Thân chủ). null nếu derive fail. */
  chartCenter: ChartCenterInfo | null;

  /** Cung Thân gốc rơi vào cung nào của giai đoạn + Hóa giai đoạn có chạm cung Thân / tam phương. */
  bodyLink: PeriodBodyLink | null;

  /** Sao lưu của năm + chỗ các lớp vận gặp nhau. */
  layers: PeriodLayers;
}

interface BuildArgs {
  astrolabe: Astrolabe;
  period: PeriodInfo;
}

export function buildPeriodKnowledgePack({
  astrolabe,
  period,
}: BuildArgs): PeriodKnowledgePack {
  // 1. Mapping shifted palaces
  const shiftedPalaces: ShiftedPalaceMapping[] = BRANCH_ORDER.map((branch) => {
    const idx = branchIndex(branch);
    const natalPalace = astrolabe.palaces.find((p) => p.earthlyBranch === branch);
    const natalName = natalPalace?.name ?? "?";
    const periodName = period.palaceNamesByBranchIndex[idx] || natalName;
    return {
      branch,
      natalName,
      periodName,
      shifted: natalName !== periodName,
    };
  });

  // 2. Period Ming palace
  const periodMingBranch = period.startBranch;
  const periodMingPalaceName = periodMingBranch
    ? period.palaceNamesByBranchIndex[branchIndex(periodMingBranch)] || null
    : null;

  // 3. Flying mutagens — find each star natally + map to period name
  const flyingMutagens: PeriodFlyingMutagen[] = [];
  if (period.flyingMutagens && period.flyingMutagens.length === 4) {
    const mutagenOrder: MutagenKey[] = ["loc", "quyen", "khoa", "ki"];
    period.flyingMutagens.forEach((rawStarName, i) => {
      const key = mutagenOrder[i];
      // Try to find which star (could be vi-VN labeled differently)
      // iztro returns star name string here.
      const starName = rawStarName;
      const target = astrolabe.palaces.find((p) =>
        p.majorStars.some((s: { name: string }) => s.name === starName) ||
        p.minorStars.some((s: { name: string }) => s.name === starName) ||
        p.adjectiveStars.some((s: { name: string }) => s.name === starName),
      );
      if (!target) {
        flyingMutagens.push({
          key,
          starName,
          branch: null,
          periodPalaceName: null,
          natalPalaceName: null,
        });
        return;
      }
      const idx = branchIndex(target.earthlyBranch);
      flyingMutagens.push({
        key,
        starName,
        branch: target.earthlyBranch,
        periodPalaceName: period.palaceNamesByBranchIndex[idx] || target.name,
        natalPalaceName: target.name,
      });
    });
  }

  // Đảm bảo mutagenToKey không unused
  void mutagenToKey;

  return {
    kind: period.kind,
    label: period.label,
    refYear: period.refYear,
    ageRange: period.ageRange,
    periodMingBranch,
    periodMingPalaceName,
    periodStem: period.heavenlyStem,
    flyingMutagens,
    shiftedPalaces,
    chartCenter: buildChartCenterInfo(astrolabe),
    bodyLink: buildPeriodBodyLink(astrolabe, period),
    layers: buildPeriodLayers(astrolabe, period),
  };
}
