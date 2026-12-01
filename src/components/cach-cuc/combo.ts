import type { PalaceCachCuc } from "./useCachCuc";
import { isChinhTinhSpecial } from "@/lib/cach-cuc-order";

export type ComboKind = "dac" | "phanvi" | "pha" | "dacpha" | "dacbiet" | "cach";

/** Thứ tự hiện badge. */
export const COMBO_KINDS: readonly ComboKind[] = ["dac", "phanvi", "pha", "dacpha", "dacbiet", "cach"];

export const COMBO_LABEL: Record<ComboKind, string> = { dac: "Đắc cách", phanvi: "Phản vi kỳ cách", pha: "Phá cách", dacpha: "Đắc cách hạn chế", dacbiet: "Cách đặc biệt", cach: "Cách" };

/** Màu chủ đạo từng loại (khớp CachTypeChip). */
export const COMBO_TONE: Record<ComboKind, string> = { dac: "var(--accent)", phanvi: "var(--teal)", pha: "var(--ink-soft)", dacpha: "var(--gold)", dacbiet: "var(--indigo)", cach: "var(--ink-faint)" };

export interface ComboItem {
  key: string;
  name: string;
  /** "Vì sao thành cách" ngắn (dữ kiện của lá số). */
  why: string | null;
  branch: string;
  palaceName: string;
}

export interface PalaceCombo {
  dac: ComboItem[];
  phanvi: ComboItem[];
  pha: ComboItem[];
  dacpha: ComboItem[];
  dacbiet: ComboItem[];
  cach: ComboItem[];
}

const emptyCombo = (): PalaceCombo => ({ dac: [], phanvi: [], pha: [], dacpha: [], dacbiet: [], cach: [] });

const kindOf = (t: string | undefined | null): ComboKind =>
  t === "ky_cach" ? "dac" : t === "phan_vi_ky_cach" ? "phanvi" : t === "pha_cach" ? "pha" : t === "dac_cach_bi_pha" ? "dacpha" : t === "dac_biet" ? "dacbiet" : "cach";

const clip = (s: string): string => (s.length > 220 ? `${s.slice(0, 217).trimEnd()}...` : s);

/**
 * Đếm MỌI cách tại cung (cả kinh điển lẫn phối hợp phụ, gồm mẫu đặc biệt) theo 4 loại
 * Đắc cách / Phản vi kỳ cách / Phá cách / Đắc cách hạn chế / Cách — mỗi cách một trạng thái cuối, số trên lá số khớp đúng số ở trang cung.
 */
export function comboOf(row: PalaceCachCuc | undefined): PalaceCombo {
  const out = emptyCombo();
  if (!row) return out;
  const push = (kind: ComboKind, key: string, name: string, ev: string[] | undefined, fallback: string | null | undefined) => {
    const e = (ev ?? []).filter(Boolean);
    const why = e.length ? e.join("; ") : fallback || null;
    out[kind].push({ key, name, why: why ? clip(why) : null, branch: row.branch, palaceName: row.palaceName });
  };
  const sp = (s: PalaceCachCuc["specialPatterns"][number]) =>
    push(kindOf(s.cachType), `s:${s.id}`, s.name, s.evidenceLines?.length ? s.evidenceLines : s.evidence ? [s.evidence] : [], s.lyDoLoai);
  // Cách của chính tinh trước (mẫu chính tinh, luật đã sắp chính tinh trước), rồi các mẫu còn lại.
  row.specialPatterns.filter(isChinhTinhSpecial).forEach(sp);
  for (const c of row.cachCuc) {
    push(kindOf(c.cachType), `c:${c.name}`, c.label || c.name, c.evidence, c.outcomeSummary || c.lyDoLoai);
  }
  row.specialPatterns.filter((s) => !isChinhTinhSpecial(s)).forEach(sp);
  return out;
}

export const comboTotal = (c: PalaceCombo): number => c.dac.length + c.phanvi.length + c.pha.length + c.dacpha.length + c.dacbiet.length + c.cach.length;

export function comboOfChart(byBranch: Map<string, PalaceCachCuc>): PalaceCombo {
  const all = emptyCombo();
  byBranch.forEach((row) => {
    const c = comboOf(row);
    for (const k of COMBO_KINDS) all[k].push(...c[k]);
  });
  return all;
}

/** Mức hiệu ứng: 1 chip thường, 2, 3, 4 (tối đa). */
export const comboLevel = (n: number): 1 | 2 | 3 | 4 => (n >= 4 ? 4 : n >= 3 ? 3 : n >= 2 ? 2 : 1);
