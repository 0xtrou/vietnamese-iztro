/**
 * Vị trí cụ thể của sao so với một cung trong lá số, để viết "vì sao thành cách" (evidence) theo lá số đang xem.
 * Cùng giọng với explainRuleMatch (cach-cuc-engine.ts): "Thiên Không tọa thủ", "Triệt chiếu từ Tài Bạch (Tỵ, tam hợp)".
 */
import type { Astrolabe } from "../iztro-service";
import { normalizeBrightness } from "./annotations";
import { BRANCH_ORDER, buildChartStars, starsAt } from "./chart-stars";

export type PlacementRelation = "tọa thủ" | "xung chiếu" | "tam hợp";

export interface StarPlacement {
  star: string;
  /** Miếu | Vượng | Đắc | Bình | Hãm — null nếu sao không có độ sáng. */
  brightness: string | null;
  branch: string;
  palaceName: string;
  relation: PlacementRelation;
}

const BRIGHT_VI: Record<string, string> = { Miếu: "miếu địa", Vượng: "vượng địa", Đắc: "đắc địa", Bình: "bình hòa", Hãm: "hãm địa" };
const OFFSETS: { off: number; relation: PlacementRelation }[] = [
  { off: 0, relation: "tọa thủ" },
  { off: 6, relation: "xung chiếu" },
  { off: 4, relation: "tam hợp" },
  { off: 8, relation: "tam hợp" },
];

/** Các sao `names` đang đứng ở đâu trong tam phương tứ chính của cung `palaceBranch` (tọa thủ, xung chiếu, hai tam hợp). */
export function placementsInTamPhuong(astrolabe: Astrolabe, palaceBranch: string, names: string[]): StarPlacement[] {
  const bi = BRANCH_ORDER.indexOf(palaceBranch);
  if (bi < 0) return [];
  const chart = buildChartStars(astrolabe);
  const out: StarPlacement[] = [];
  for (const name of names) {
    for (const { off, relation } of OFFSETS) {
      const branch = BRANCH_ORDER[(bi + off) % 12];
      if (!starsAt(chart, branch).has(name)) continue;
      const p = astrolabe.palaces.find((x) => x.earthlyBranch === branch);
      if (!p) continue;
      const star = [...p.majorStars, ...p.minorStars].find((s) => s.name === name) as { brightness?: string } | undefined;
      out.push({ star: name, brightness: normalizeBrightness(star?.brightness), branch, palaceName: p.name, relation });
    }
  }
  return out;
}

/** "Thiên Không tọa thủ" | "Triệt chiếu từ Tài Bạch (Tỵ, tam hợp)" | "Tử Vi miếu địa tọa thủ". */
export function placementLine(p: Pick<StarPlacement, "star" | "branch" | "palaceName" | "relation"> & { brightness?: string | null }): string {
  const star = p.brightness ? `${p.star} ${BRIGHT_VI[p.brightness] ?? p.brightness.toLowerCase()}` : p.star;
  if (p.relation === "tọa thủ") return `${star} ${p.star === "Tuần" || p.star === "Triệt" ? "án ngữ cung này" : "tọa thủ"}`;
  return `${star} chiếu từ ${p.palaceName} (${p.branch}, ${p.relation})`;
}

/** Sắp theo tọa thủ, xung chiếu, tam hợp (theo chiều chi) cho dễ đọc. */
export function placementLines(ps: StarPlacement[]): string[] {
  const rank = { "tọa thủ": 0, "xung chiếu": 1, "tam hợp": 2 } as const;
  return [...ps]
    .sort((a, b) => rank[a.relation] - rank[b.relation])
    .map(placementLine);
}
