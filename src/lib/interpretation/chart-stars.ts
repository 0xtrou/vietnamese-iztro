import type { Astrolabe } from "../iztro-service";
import { getPalaceRings, mutagenToKey, MUTAGEN_LABELS, resolveTrietTuanPairs } from "../iztro-service";

/**
 * Bảng sao theo cung cho cả lá số, đã chuẩn hoá tên để các luật cách cục so khớp được.
 *
 * iztro (vi-VN) đặt tên / vị trí khác cách đọc phái Việt ở vài chỗ:
 * - "Phụng Các" → thêm "Phượng Các"; "Thiên Diêu" → thêm "Thiên Riêu".
 * - Thái Tuế nằm trong vòng suiqian12 dưới tên "Tuế Kiện" → thêm "Thái Tuế".
 * - Bạch Hổ, Tang Môn… chỉ có trong vòng suiqian12 → thêm tên vòng vào cung.
 * - Phục Binh, Tướng Quân, Bác Sĩ… (boshi12), Tràng Sinh… Dưỡng (changsheng12), Kiếp Sát, Hoa Cái… (jiangqian12)
 *   cũng chỉ nằm ở field vòng của cung, không có trong adjectiveStars → thêm tên vòng vào cung (cách cục cũng làm vậy,
 *   xem palaceStarPool ở cach-cuc-engine.ts).
 * - Hóa natal gắn trên sao (star.mutagen) → thêm "Hóa Lộc/Quyền/Khoa/Kỵ" vào cung.
 * - Triệt, Tuần án ngữ CẶP 2 cung → thêm "Triệt" / "Tuần" vào cả hai cung.
 */
export type ChartStars = Map<string, Set<string>>;

export const BRANCH_ORDER = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];

const NAME_ALIASES: Record<string, string[]> = {
  "Phụng Các": ["Phượng Các"],
  "Thiên Diêu": ["Thiên Riêu"],
  "Triệt Lộ": ["Triệt"],
  "Tuần Không": ["Tuần"],
};

export function buildChartStars(astrolabe: Astrolabe): ChartStars {
  const map: ChartStars = new Map(BRANCH_ORDER.map((b) => [b, new Set<string>()]));
  const add = (branch: string, name: string) => {
    const set = map.get(branch);
    if (!set || !name) return;
    set.add(name);
    for (const alias of NAME_ALIASES[name] ?? []) set.add(alias);
  };

  for (const p of astrolabe.palaces) {
    const stars: { name: string; mutagen?: string }[] = [...p.majorStars, ...p.minorStars, ...p.adjectiveStars];
    for (const s of stars) {
      add(p.earthlyBranch, s.name);
      const key = s.mutagen ? mutagenToKey(s.mutagen) : null;
      if (key) add(p.earthlyBranch, `Hóa ${MUTAGEN_LABELS[key]}`);
    }
    const ring = getPalaceRings(p).suiqian12;
    if (ring) add(p.earthlyBranch, ring);
    if (ring === "Thái Tuế" || ring === "Tuế Kiện" || ring === "Tuế Kiến") add(p.earthlyBranch, "Thái Tuế");
    const rings = getPalaceRings(p);
    for (const name of [rings.boshi12, rings.changsheng12, rings.jiangqian12]) if (name) add(p.earthlyBranch, name);
  }

  const { triet, tuan } = resolveTrietTuanPairs(astrolabe);
  triet?.branches.forEach((b) => add(b, "Triệt"));
  tuan?.branches.forEach((b) => add(b, "Tuần"));

  return map;
}

export function starsAt(chart: ChartStars, branch: string): Set<string> {
  return chart.get(branch) ?? new Set();
}

function shift(branch: string, n: number): string {
  const i = BRANCH_ORDER.indexOf(branch);
  return i < 0 ? branch : BRANCH_ORDER[(i + n + 12) % 12];
}

/** Tam phương tứ chính: bản cung, hai cung tam hợp, cung xung chiếu. */
export function tamPhuongBranches(branch: string): string[] {
  return [branch, shift(branch, 4), shift(branch, 8), shift(branch, 6)];
}

/** Hai cung giáp (kề hai bên). */
export function giapBranches(branch: string): [string, string] {
  return [shift(branch, -1), shift(branch, 1)];
}
