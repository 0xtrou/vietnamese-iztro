/**
 * Dữ liệu thuần cho "bản đồ cuộc đời": gom MỌI thông tin ô cung đã có ở ChartView
 * (sao, độ sáng, Hóa natal, vòng, Tuần/Triệt, phi hóa đi ra, phi hóa nhập về, Đại hạn, sao Lưu)
 * vào một model/ô để cả ô trên bản đồ lẫn panel "Soi chiếu" dùng chung. Không đổi logic iztro.
 */
import {
  branchIndex,
  getPalaceRings,
  RING_LABELS,
  mutagenToKey,
  resolveOutgoingPhiHoa,
  resolveSelfMutagensWithStars,
  type Astrolabe,
  type MutagenKey,
  type OutgoingMutagen,
  type PeriodInfo,
  type PhiHoaLanding,
  type TrietTuanPairs,
  type YearlyExtras,
} from "@/lib/iztro-service";
import { normalizeBrightness } from "@/lib/interpretation/annotations";
import { mienOf, type Mien } from "@/lib/mien";
import type { PalaceCachCuc } from "@/components/cach-cuc/useCachCuc";
import { isChinhTinhSpecial } from "@/lib/cach-cuc-order";

export const BRANCH_ORDER = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];

/** Vị trí [hàng, cột] của từng chi trên lưới 4×4 (Tỵ góc trên trái). */
export const BRANCH_GRID: Record<string, [number, number]> = {
  "Tỵ": [0, 0], "Ngọ": [0, 1], "Mùi": [0, 2], "Thân": [0, 3],
  "Thìn": [1, 0], "Dậu": [1, 3],
  "Mão": [2, 0], "Tuất": [2, 3],
  "Dần": [3, 0], "Sửu": [3, 1], "Tý": [3, 2], "Hợi": [3, 3],
};

export interface StarLine {
  name: string;
  brightness: string | null;
  hoa: MutagenKey | null;
}

export interface CellModel {
  branch: string;
  idx: number;
  row: number;
  col: number;
  stem: string;
  natalName: string;
  /** Cung chứa Thân (an theo tháng + giờ sinh). */
  isBody: boolean;
  periodName: string;
  mien: Mien | null;
  major: StarLine[];
  minor: StarLine[];
  adjective: string[];
  /** Toàn bộ sao lẻ (không cắt 6 như trên ô) — dùng ở panel Soi chiếu. */
  adjectiveAll: string[];
  rings: { label: string; star: string }[];
  /** 3 vòng trên (Thái Tuế / Tướng Tiền / Bác Sĩ). */
  topRings: string[];
  changsheng: string | null;
  triet: { partner: string } | null;
  tuan: { partner: string } | null;
  outgoing: OutgoingMutagen[];
  selfHoa: { key: MutagenKey; starName: string }[];
  landings: PhiHoaLanding[];
  decadalRange: [number, number] | null;
  yearly: YearlyExtras | null;
}

const ADJ_DROP = ["Triệt Lộ", "Triệt", "Không Vong", "Tuần Không", "Tuần"];

export function buildCells(
  astrolabe: Astrolabe,
  period: PeriodInfo,
  phiHoa: PhiHoaLanding[],
  trietTuan: TrietTuanPairs,
  yearlyExtras: Map<string, YearlyExtras> | null,
): Record<string, CellModel> {
  const out: Record<string, CellModel> = {};
  astrolabe.palaces.forEach((palace) => {
    const branch = palace.earthlyBranch;
    const grid = BRANCH_GRID[branch];
    if (!grid) return;
    const idx = branchIndex(branch);
    const rings = getPalaceRings(palace);
    const ringStarSet = new Set([rings.suiqian12, rings.jiangqian12, rings.boshi12, rings.changsheng12].filter(Boolean));
    const toLine = (s: unknown): StarLine => {
      const st = s as { name: string; brightness?: string; mutagen?: string };
      const k = st.mutagen ? mutagenToKey(st.mutagen) : null;
      return { name: String(st.name), brightness: normalizeBrightness(st.brightness), hoa: k };
    };
    const adjAll = palace.adjectiveStars
      .map((s) => String((s as { name: string }).name))
      .filter((n) => !ADJ_DROP.includes(n))
      .filter((n) => !ringStarSet.has(n));
    const inTriet = trietTuan.triet?.branches.includes(branch);
    const inTuan = trietTuan.tuan?.branches.includes(branch);
    out[branch] = {
      branch,
      idx,
      row: grid[0],
      col: grid[1],
      stem: String(palace.heavenlyStem),
      natalName: palace.name,
      isBody: !!palace.isBodyPalace || branch === astrolabe.earthlyBranchOfBodyPalace,
      periodName: period.palaceNamesByBranchIndex[idx] || palace.name,
      mien: mienOf(palace.name),
      major: palace.majorStars.map(toLine),
      minor: palace.minorStars.map(toLine),
      adjective: adjAll.slice(0, 6),
      adjectiveAll: adjAll,
      rings: (Object.keys(rings) as Array<keyof typeof rings>)
        .filter((k) => rings[k])
        .map((k) => ({ label: RING_LABELS[k], star: rings[k] })),
      topRings: [rings.suiqian12, rings.jiangqian12, rings.boshi12].filter(Boolean),
      changsheng: rings.changsheng12 || null,
      triet: inTriet ? { partner: trietTuan.triet!.branches.find((b) => b !== branch) ?? "" } : null,
      tuan: inTuan ? { partner: trietTuan.tuan!.branches.find((b) => b !== branch) ?? "" } : null,
      outgoing: resolveOutgoingPhiHoa(astrolabe, palace, period.palaceNamesByBranchIndex),
      selfHoa: resolveSelfMutagensWithStars(palace),
      landings: phiHoa.filter((ph) => ph.branch === branch),
      decadalRange: (palace.decadal?.range as [number, number] | undefined) ?? null,
      yearly: yearlyExtras?.get(branch) ?? null,
    };
  });
  return out;
}

/** Tam hợp (+4, +8) và xung chiếu (+6) của một chi — cùng quy ước knowledge-pack. */
export function relationsOf(branch: string): { trine: string[]; opposite: string } {
  const i = branchIndex(branch);
  return {
    trine: [BRANCH_ORDER[(i + 4) % 12], BRANCH_ORDER[(i + 8) % 12]],
    opposite: BRANCH_ORDER[(i + 6) % 12],
  };
}

// ---------------------------------------------------------------------------
// Cách cục kinh điển hiện trên ô cung.

export type CachType = "ky_cach" | "phan_vi_ky_cach" | "pha_cach" | "dac_cach_bi_pha" | "dac_biet" | "cach";

export interface CellCachLine {
  key: string;
  /** Tên nguyên văn (vi_label). */
  name: string;
  type: CachType | null;
  /** Vì sao thành cách (evidence ngắn của lá số) — hiện ở title; thiếu thì dùng outcomeSummary. */
  tip: string | null;
}

interface RawSpecial { id: string; name: string; evidence?: string; evidenceLines?: string[]; tier?: string; cachType?: CachType }

/** Tooltip của một dòng cách: "Vì sao thành cách: <dữ kiện>"; thiếu dữ kiện thì dùng tóm tắt. */
function tipOf(evidence: string[] | undefined, fallback: string | null): string | null {
  const ev = (evidence ?? []).filter(Boolean);
  return ev.length ? `Vì sao thành cách: ${ev.join("; ")}` : fallback;
}

/**
 * Các dòng cách cục hiện trong ô cung: mọi cách có chiều (đắc / phản vi / phá / đắc cách hạn chế / đặc biệt) ở cả hai tầng,
 * còn "Cách" mô tả chỉ hiện tầng kinh điển (tầng phụ xem ở trang cung). Không cắt, không giới hạn số lượng.
 */
export function cachLinesOf(row: PalaceCachCuc | undefined): CellCachLine[] {
  if (!row) return [];
  const rules: CellCachLine[] = [];
  for (const c of row.cachCuc) {
    if (c.tier !== "kinh_dien" && (c.cachType ?? "cach") === "cach") continue;
    rules.push({ key: `c:${c.name}`, name: c.label || c.name, type: c.cachType ?? "cach", tip: tipOf(c.evidence, c.outcomeSummary) });
  }
  const ct: CellCachLine[] = [];
  const other: CellCachLine[] = [];
  for (const sp of row.specialPatterns as RawSpecial[]) {
    if (sp.tier && sp.tier !== "kinh_dien" && (sp.cachType ?? "cach") === "cach") continue;
    (isChinhTinhSpecial(sp) ? ct : other).push({ key: `s:${sp.id}`, name: sp.name, type: sp.cachType ?? null, tip: tipOf(sp.evidenceLines, sp.evidence || null) });
  }
  // Nhóm theo loại, cùng thứ tự với badge ×N phía trên (COMBO_KINDS); trong mỗi loại giữ thứ tự cũ:
  // cách của chính tinh trước (mẫu chính tinh, rồi luật đã sắp chính tinh trước), rồi các mẫu còn lại.
  const lines = [...ct, ...rules, ...other];
  return lines
    .map((l, i) => ({ l, i }))
    .sort((a, b) => typeRank(a.l.type) - typeRank(b.l.type) || a.i - b.i)
    .map((x) => x.l);
}

/** Thứ tự loại cách trên ô cung — khớp thứ tự badge (src/components/cach-cuc/combo.ts COMBO_KINDS). */
export const CACH_TYPE_ORDER: CachType[] = ["ky_cach", "phan_vi_ky_cach", "pha_cach", "dac_cach_bi_pha", "dac_biet", "cach"];

function typeRank(t: CachType | null): number {
  const i = t ? CACH_TYPE_ORDER.indexOf(t) : -1;
  return i < 0 ? CACH_TYPE_ORDER.length : i;
}
