import type { PalaceCachCuc } from "./useCachCuc";

export type ComboKind = "dac" | "phanvi";

export const COMBO_LABEL: Record<ComboKind, string> = { dac: "Đắc cách", phanvi: "Phản vi kỳ cách" };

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
}

const kindOf = (t: string | undefined | null): ComboKind | null => (t === "ky_cach" ? "dac" : t === "phan_vi_ky_cach" ? "phanvi" : null);

const clip = (s: string): string => (s.length > 220 ? `${s.slice(0, 217).trimEnd()}...` : s);

/** Đếm cách kinh điển (cách cục tier kinh_dien + mẫu đặc biệt không tier hoặc kinh_dien) theo nhóm Đắc cách / Phản vi kỳ cách. */
export function comboOf(row: PalaceCachCuc | undefined): PalaceCombo {
  const out: PalaceCombo = { dac: [], phanvi: [] };
  if (!row) return out;
  const push = (kind: ComboKind | null, key: string, name: string, ev: string[] | undefined, fallback: string | null | undefined) => {
    if (!kind) return;
    const e = (ev ?? []).filter(Boolean);
    const why = e.length ? e.join("; ") : fallback || null;
    out[kind].push({ key, name, why: why ? clip(why) : null, branch: row.branch, palaceName: row.palaceName });
  };
  for (const c of row.cachCuc) {
    if (c.tier !== "kinh_dien") continue;
    push(kindOf(c.cachType), `c:${c.name}`, c.label || c.name, c.evidence, c.outcomeSummary || c.lyDoLoai);
  }
  for (const sp of row.specialPatterns) {
    if (sp.tier && sp.tier !== "kinh_dien") continue;
    push(kindOf(sp.cachType), `s:${sp.id}`, sp.name, sp.evidenceLines?.length ? sp.evidenceLines : sp.evidence ? [sp.evidence] : [], sp.lyDoLoai);
  }
  return out;
}

export function comboOfChart(byBranch: Map<string, PalaceCachCuc>): PalaceCombo {
  const all: PalaceCombo = { dac: [], phanvi: [] };
  byBranch.forEach((row) => {
    const c = comboOf(row);
    all.dac.push(...c.dac);
    all.phanvi.push(...c.phanvi);
  });
  return all;
}

/** Mức hiệu ứng: 1 chip thường, 2, 3, 4 (tối đa). */
export const comboLevel = (n: number): 1 | 2 | 3 | 4 => (n >= 4 ? 4 : n >= 3 ? 3 : n >= 2 ? 2 : 1);
