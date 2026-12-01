/**
 * iztro service — façade over the iztro library + period helpers + persistence.
 */

import { astro } from "iztro";
import type { IFunctionalAstrolabe } from "iztro/lib/astro/FunctionalAstrolabe";
import type { IFunctionalPalace } from "iztro/lib/astro/FunctionalPalace";
import { applyKnownCorrections } from "./iztro-corrections";
import { addVietStars, vietnamize } from "./viet-stars";
import { applyVietThanChu } from "./viet-than-chu";

// Năm Tử Vi theo trường phái Việt (cụ Thiên Lương, Vũ Tài Lục) bắt đầu từ Lập Xuân
// (tiết khí, ~Feb 4-5), KHÔNG phải mồng 1 âm lịch.
// iztro default 'normal' = mồng 1 âm — sai cho Việt tradition.
// 'exact' = Lập Xuân — match Việt.
// Tác động: ai sinh giữa Lập Xuân và Tết Nguyên Đán sẽ có năm sinh can-chi đúng.
// Mặc định giữ đúng hành vi cũ; mỗi lá số có thể đổi qua BirthInput.options (xem ChartOptions).

export type Astrolabe = IFunctionalAstrolabe;
export type Palace = IFunctionalPalace;

// ---------------------------------------------------------------------------
// Earthly branches & time

export const TIME_BRANCHES = [
  { idx: 0, label: "Tý sớm (00h-01h)" },
  { idx: 1, label: "Sửu (01h-03h)" },
  { idx: 2, label: "Dần (03h-05h)" },
  { idx: 3, label: "Mão (05h-07h)" },
  { idx: 4, label: "Thìn (07h-09h)" },
  { idx: 5, label: "Tỵ (09h-11h)" },
  { idx: 6, label: "Ngọ (11h-13h)" },
  { idx: 7, label: "Mùi (13h-15h)" },
  { idx: 8, label: "Thân (15h-17h)" },
  { idx: 9, label: "Dậu (17h-19h)" },
  { idx: 10, label: "Tuất (19h-21h)" },
  { idx: 11, label: "Hợi (21h-23h)" },
  { idx: 12, label: "Tý muộn (23h-24h)" },
] as const;

export type Gender = "male" | "female";
export type CalendarType = "solar" | "lunar";

/**
 * Tuỳ chọn an sao theo từng lá số (lưu trong BirthInput.options, không cần cột DB riêng).
 * - yearDivide: năm can chi bắt đầu từ Lập Xuân ("exact") hay Mùng 1 Tết ("normal").
 * - horoscopeDivide: đại hạn / lưu niên đổi năm từ Lập Xuân hay Mùng 1 Tết.
 * - ageDivide: tiểu hạn đổi theo năm tự nhiên ("normal") hay theo sinh nhật ("birthday").
 * - dayDivide: giờ Tý muộn (23h–24h) tính sang ngày hôm sau ("forward") hay vẫn là ngày hôm đó ("current").
 * - fixLeap: sinh tháng nhuận — nửa đầu (đến ngày 15) tính tháng trước, nửa sau tính tháng sau (true),
 *   hay cả tháng nhuận tính theo tháng trước (false).
 */
export interface ChartOptions {
  yearDivide: "exact" | "normal";
  horoscopeDivide: "exact" | "normal";
  ageDivide: "normal" | "birthday";
  dayDivide: "forward" | "current";
  fixLeap: boolean;
}

// Tử Vi phái Việt (Tân Biên) an sao theo năm âm lịch: năm can chi và năm vận hạn đổi từ mùng 1 Tết ("normal").
// Lập Xuân ("exact") chỉ là tuỳ chọn cho người theo lối tính tiết khí (Bát tự).
export const DEFAULT_CHART_OPTIONS: ChartOptions = {
  yearDivide: "normal",
  horoscopeDivide: "normal",
  ageDivide: "normal",
  dayDivide: "forward",
  fixLeap: true,
};

export function resolveChartOptions(input: Pick<BirthInput, "options">): ChartOptions {
  return { ...DEFAULT_CHART_OPTIONS, ...(input.options ?? {}) };
}

/** Các tuỳ chọn khác mặc định — để hiện nhãn nhỏ trên lá số. */
export function nonDefaultOptionKeys(input: Pick<BirthInput, "options">): (keyof ChartOptions)[] {
  const o = resolveChartOptions(input);
  return (Object.keys(DEFAULT_CHART_OPTIONS) as (keyof ChartOptions)[]).filter((k) => o[k] !== DEFAULT_CHART_OPTIONS[k]);
}

// iztro giữ config ở biến module (toàn cục) và đọc lại khi gọi horoscope(),
// nên phải đặt lại config ngay trước mỗi lần an sao / tính vận hạn.
function applyIztroConfig(o: ChartOptions) {
  astro.config({
    yearDivide: o.yearDivide,
    horoscopeDivide: o.horoscopeDivide,
    ageDivide: o.ageDivide,
    dayDivide: o.dayDivide,
  });
}
applyIztroConfig(DEFAULT_CHART_OPTIONS);

export interface BirthInput {
  name: string;
  gender: Gender;
  calendar: CalendarType;
  date: string;        // YYYY-M-D
  timeIndex: number;   // 0-12
  isLeapMonth?: boolean;
  birthPlace?: string;
  options?: Partial<ChartOptions>;
}

export interface ValidationResult {
  ok: boolean;
  errors: Record<string, string>;
}

// validateBirthInput nằm ở file riêng (không import iztro) để server action không kéo iztro vào bundle.
export { validateBirthInput } from "./birth-validate";

export function computeAstrolabe(input: BirthInput): Astrolabe {
  const locale = "vi-VN";
  const opts = resolveChartOptions(input);
  const fixLeap = opts.fixLeap;
  applyIztroConfig(opts);
  const raw = input.calendar === "solar"
    ? astro.bySolar(input.date, input.timeIndex, input.gender, fixLeap, locale)
    : astro.byLunar(
        input.date,
        input.timeIndex,
        input.gender,
        input.isLeapMonth ?? false,
        fixLeap,
        locale,
      );
  const astrolabe = applyVietThanChu(addVietStars(vietnamize(applyKnownCorrections(raw))));
  const horoscope = astrolabe.horoscope.bind(astrolabe);
  astrolabe.horoscope = ((...args: Parameters<typeof horoscope>) => {
    applyIztroConfig(opts);
    return horoscope(...args);
  }) as typeof astrolabe.horoscope;
  return astrolabe;
}

// ---------------------------------------------------------------------------
// Triệt + Tuần helper — phát hiện cặp 2 cung Triệt + cặp 2 cung Tuần (Việt rule)

export interface TrietTuanPairs {
  triet: { branches: [string, string] } | null; // 2 cung kề có Triệt
  tuan: { branches: [string, string] } | null;  // 2 cung kề có Tuần
}

const BRANCH_CYCLE = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];

export function resolveTrietTuanPairs(astrolabe: Astrolabe): TrietTuanPairs {
  // Sau vietnamize(): Triệt và Tuần mỗi sao đã nằm ở 2 cung (tên "Triệt" / "Tuần"). Vẫn nhận tên iztro cũ cho an toàn.
  const TRIET = new Set(["Triệt", "Triệt Lộ", "Không Vong"]);
  const TUAN = new Set(["Tuần", "Tuần Không"]);
  const trietB: string[] = [];
  const tuanB: string[] = [];
  astrolabe.palaces.forEach((p) => {
    if (p.adjectiveStars.some((s: { name: string }) => TRIET.has(s.name))) trietB.push(p.earthlyBranch);
    if (p.adjectiveStars.some((s: { name: string }) => TUAN.has(s.name))) tuanB.push(p.earthlyBranch);
  });
  const pairOf = (bs: string[]): [string, string] | null => {
    if (bs.length >= 2) return [bs[0], bs[1]];
    if (bs.length === 1) {
      // Cặp dương–âm liền nhau: chi dương (idx chẵn) đi với chi kế; chi âm đi với chi trước.
      const idx = BRANCH_CYCLE.indexOf(bs[0]);
      return [bs[0], BRANCH_CYCLE[idx % 2 === 0 ? (idx + 1) % 12 : (idx + 11) % 12]];
    }
    return null;
  };
  const tp = pairOf(trietB);
  const up = pairOf(tuanB);
  const triet: TrietTuanPairs["triet"] = tp ? { branches: tp } : null;
  const tuan: TrietTuanPairs["tuan"] = up ? { branches: up } : null;
  return { triet, tuan };
}

// ---------------------------------------------------------------------------
// 12-cycle rings (4 vòng) — iztro lưu trên palace object dưới các field riêng

export interface PalaceRings {
  suiqian12: string;     // Vòng Thái Tuế (12 sao theo can chi năm sinh)
  jiangqian12: string;   // Vòng Tướng Tiền (12 sao theo Tướng Tinh)
  boshi12: string;       // Vòng Bác Sĩ (12 sao theo Lộc Tồn)
  changsheng12: string;  // Vòng Tràng Sinh (12 sao theo Mệnh cục)
}

export const RING_LABELS: Record<keyof PalaceRings, string> = {
  suiqian12: "Vòng Thái Tuế",
  jiangqian12: "Vòng Tướng Tiền",
  boshi12: "Vòng Bác Sĩ",
  changsheng12: "Vòng Tràng Sinh",
};

export function getPalaceRings(palace: Palace): PalaceRings {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const p = palace as any;
  return {
    suiqian12: String(p.suiqian12 ?? ""),
    jiangqian12: String(p.jiangqian12 ?? ""),
    boshi12: String(p.boshi12 ?? ""),
    changsheng12: String(p.changsheng12 ?? ""),
  };
}

// ---------------------------------------------------------------------------
// Mutagen utilities (Tứ Hóa)

export type MutagenKey = "loc" | "quyen" | "khoa" | "ki";
export const MUTAGEN_ORDER: MutagenKey[] = ["loc", "quyen", "khoa", "ki"];

export const MUTAGEN_LABELS: Record<MutagenKey, string> = {
  loc: "Lộc", quyen: "Quyền", khoa: "Khoa", ki: "Kỵ",
};

export const PHI_HOA_LABELS: Record<MutagenKey, string> = {
  loc: "Phi Hóa Lộc",
  quyen: "Phi Hóa Quyền",
  khoa: "Phi Hóa Khoa",
  ki: "Phi Hóa Kỵ",
};

export const MUTAGEN_COLORS: Record<MutagenKey, string> = {
  loc: "#3B6D11",
  quyen: "#185FA5",
  khoa: "#BA7517",
  ki: "#A32D2D",
};

export const MUTAGEN_MEANINGS: Record<MutagenKey, string> = {
  loc: "Vùng có dòng chảy — cho và nhận diễn ra mượt, ít kháng cự",
  quyen: "Vùng có chủ động và áp lực kiểm soát — muốn nắm, muốn dẫn",
  khoa: "Vùng có danh, hiển lộ, được nhìn thấy và phải giữ thể diện",
  ki: "Vùng có bám dính, nén, không buông được — nơi học cách buông",
};

export function mutagenToKey(m: string): MutagenKey | null {
  const map: Record<string, MutagenKey> = {
    "禄": "loc", "权": "quyen", "科": "khoa", "忌": "ki",
    "Lộc": "loc", "Quyền": "quyen", "Khoa": "khoa", "Kỵ": "ki", "Kị": "ki",
  };
  return map[m] ?? null;
}

// ---------------------------------------------------------------------------
// Period (scope) handling

export type PeriodKind = "natal" | "decadal" | "yearly" | "ageYearly";

/**
 * Lưu stars per palace cho lưu niên — Lưu Thái Tuế ring (suiqian12) +
 * Lưu Tướng Tiền ring (jiangqian12) + 4 Hóa lưu attached to natal stars.
 *
 * Trả Map<branch, { suiqianStar, jiangqianStar, yearlyMutagens[] }>.
 * Chỉ có giá trị khi kind === "yearly".
 */
/**
 * iztro vi-VN dùng tên rút gọn cho lưu sao trong yearly.stars[]
 * (vd "Lưu Lộc" thay "Lưu Lộc Tồn"). Bảng mapping về tên đầy đủ Hán-Việt.
 */
const LUU_STAR_FULL_NAME: Record<string, string> = {
  "Lưu Lộc":  "Lưu Lộc Tồn",
  "Lưu Mã":   "Lưu Thiên Mã",
  "Lưu Khôi": "Lưu Thiên Khôi",
  "Lưu Việt": "Lưu Thiên Việt",
  "Lưu Xương":"Lưu Văn Xương",
  "Lưu Khúc": "Lưu Văn Khúc",
  "Lưu Đà":   "Lưu Đà La",
  "Lưu Dương":"Lưu Kình Dương",
  "Lưu Loan": "Lưu Hồng Loan",
  "Lưu Hỷ":   "Lưu Hỉ Thần",
};

export function expandLuuStarName(name: string): string {
  return LUU_STAR_FULL_NAME[name] ?? name;
}

export interface YearlyExtras {
  /** Lưu sao theo vòng Thái Tuế (1 sao per branch). */
  suiqianStar: string | null;
  /** Lưu sao theo vòng Tướng Tiền (1 sao per branch). */
  jiangqianStar: string | null;
  /** 4 Hóa lưu — sao natal đang được Hóa lưu năm này (subset of cell stars). */
  yearlyMutagens: { key: MutagenKey; starName: string }[];
  /** Lưu sao linh tinh per cung (Lưu Lộc, Lưu Mã, Lưu Hỷ, Lưu Loan, Lưu Khôi/Việt/Xương/Khúc/Đà/Dương). */
  extraStars: { name: string; type: string }[];
}

export function resolveYearlyExtras(
  astrolabe: Astrolabe,
  refDate: Date,
): Map<string, YearlyExtras> {
  const result = new Map<string, YearlyExtras>();
  const h = astrolabe.horoscope(refDate);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const yearly = h.yearly as any;
  if (!yearly?.yearlyDecStar) return result;

  const suiqian12: string[] = yearly.yearlyDecStar.suiqian12 ?? [];
  const mutagenStars: string[] = yearly.mutagen ?? [];

  // Per-palace mutagens: find which palace contains each mutagen star
  const palaceMutagens = new Map<string, { key: MutagenKey; starName: string }[]>();
  mutagenStars.forEach((starName, i) => {
    if (!starName) return;
    const target = astrolabe.palaces.find((p) =>
      p.majorStars.some((s: { name: string }) => s.name === starName) ||
      p.minorStars.some((s: { name: string }) => s.name === starName) ||
      p.adjectiveStars.some((s: { name: string }) => s.name === starName),
    );
    if (!target) return;
    const list = palaceMutagens.get(target.earthlyBranch) ?? [];
    list.push({ key: MUTAGEN_ORDER[i], starName });
    palaceMutagens.set(target.earthlyBranch, list);
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const yearlyStars: any[][] = yearly.stars ?? [];

  astrolabe.palaces.forEach((p, i) => {
    const extraStars = (yearlyStars[i] ?? [])
      .filter((s) => s && typeof s.name === "string")
      .map((s) => ({
        name: expandLuuStarName(String(s.name)),
        type: String(s.type ?? ""),
      }));
    result.set(p.earthlyBranch, {
      suiqianStar: suiqian12[i] ?? null,
      jiangqianStar: null, // TTL không có vòng Tướng Tiền (đã bỏ khỏi lá số gốc) → không hiện Lưu Tướng Tiền
      yearlyMutagens: palaceMutagens.get(p.earthlyBranch) ?? [],
      extraStars,
    });
  });

  return result;
}

export interface PeriodInfo {
  kind: PeriodKind;
  label: string;
  refYear: number;
  palaceNamesByBranchIndex: string[];
  startBranch: string | null;
  heavenlyStem: string | null;
  flyingMutagens: string[] | null;
  ageRange?: [number, number];
}

const BRANCH_ORDER = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];

export function branchIndex(branch: string): number {
  return BRANCH_ORDER.indexOf(branch);
}

export function resolvePeriod(
  astrolabe: Astrolabe,
  kind: PeriodKind,
  refDate: Date
): PeriodInfo {
  if (kind === "natal") {
    const names: string[] = new Array(12).fill("");
    astrolabe.palaces.forEach((p) => {
      const i = branchIndex(p.earthlyBranch);
      if (i >= 0) names[i] = p.name;
    });
    return {
      kind,
      label: "Bản Mệnh",
      refYear: refDate.getFullYear(),
      palaceNamesByBranchIndex: names,
      startBranch: astrolabe.earthlyBranchOfSoulPalace ?? null,
      heavenlyStem: null,
      flyingMutagens: null,
    };
  }

  const h = astrolabe.horoscope(refDate);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let scope: any;
  let label: string;
  let ageRange: [number, number] | undefined;

  if (kind === "decadal") {
    scope = h.decadal;
    const palaceAtBranch = astrolabe.palaces.find((p) => p.earthlyBranch === scope.earthlyBranch);
    ageRange = palaceAtBranch?.decadal?.range as [number, number] | undefined;
    label = ageRange ? `Đại Hạn ${ageRange[0]}-${ageRange[1]}` : "Đại Hạn";
  } else if (kind === "yearly") {
    scope = h.yearly;
    label = `Lưu Niên ${refDate.getFullYear()}`;
  } else {
    scope = h.age;
    label = scope?.nominalAge ? `Tiểu Hạn (${scope.nominalAge} tuổi)` : "Tiểu Hạn";
  }

  const startBranch: string = scope.earthlyBranch;
  const palaceNamesByBranchIndex: string[] = new Array(12).fill("");

  // iztro's scope.palaceNames[i] aligns 1:1 with astrolabe.palaces[i]
  astrolabe.palaces.forEach((p, i) => {
    const idx = branchIndex(p.earthlyBranch);
    if (idx >= 0) palaceNamesByBranchIndex[idx] = scope.palaceNames[i];
  });

  return {
    kind,
    label,
    refYear: refDate.getFullYear(),
    palaceNamesByBranchIndex,
    startBranch,
    heavenlyStem: scope.heavenlyStem,
    flyingMutagens: scope.mutagen,
    ageRange,
  };
}

// ---------------------------------------------------------------------------
// Filter thần sát theo tinh thần Vương Đình Chi (Trung Châu phái):
// cắt bớt thần sát nhiễu (12-sao của 4 vòng + tạp diệu yếu), giữ nhóm có sức nặng.
// 4 vòng đã được render riêng qua getPalaceRings — không cần kép trong adjectiveStars.

const HIGH_WEIGHT_ADJECTIVES = new Set<string>([
  // Đào hoa / tình duyên
  "Đào Hoa", "Hồng Loan", "Thiên Hỷ",
  // Cô độc
  "Cô Thần", "Quả Tú",
  // Văn quý phụ
  "Long Trì", "Phượng Các", "Tam Thai", "Bát Tọa",
  // Tâm cảm sâu
  "Thiên Khốc", "Thiên Hư",
  // Sang quý / vinh hiển
  "Hoa Cái", "Ân Quang", "Thiên Quý", "Thiên Quan", "Thiên Phúc",
  // Phái Việt bổ sung (an theo Lộc Tồn — xem viet-stars.ts)
  "Quốc Ấn", "Đường Phù",
  // Dịch chuyển
  "Thiên Mã",
  // Hình pháp / sát tinh phụ
  "Thiên Hình", "Thiên Diêu", "Thiên Riêu",
  // Phúc tinh / kho
  "Thiên Trù", "Thiên Tài", "Thiên Thọ",
  // Hung tinh phụ (mất mát / chia ly)
  "Thiên Sứ", "Thiên Thương",
]);

const RING_STAR_NAMES_DROP = new Set<string>([
  // Triệt Tuần được conveying riêng qua resolveTrietTuanPairs — drop khỏi adjectiveStars
  "Triệt", "Triệt Lộ", "Không Vong", "Tuần", "Tuần Không",
]);

export function filterHighWeightAdjectives<T extends { name: string }>(
  stars: T[],
  ringStarSet?: Set<string>,
): T[] {
  return stars.filter((s) => {
    if (RING_STAR_NAMES_DROP.has(s.name)) return false;
    if (ringStarSet && ringStarSet.has(s.name)) return false;
    return HIGH_WEIGHT_ADJECTIVES.has(s.name);
  });
}

// ---------------------------------------------------------------------------
// Tự hóa (self-mutagen) — Trung Châu phái signature: Lộc/Quyền/Khoa/Kỵ
// from palace's OWN heavenly stem land on stars INSIDE the same palace.

const MUTAGEN_VI_LABELS: Record<MutagenKey, string> = {
  loc: "Lộc", quyen: "Quyền", khoa: "Khoa", ki: "Kỵ",
};

export function resolveSelfMutagens(palace: Palace): MutagenKey[] {
  const result: MutagenKey[] = [];
  MUTAGEN_ORDER.forEach((key) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const fn = (palace as any).selfMutaged as ((m: string) => boolean) | undefined;
    if (typeof fn !== "function") return;
    try {
      if (fn.call(palace, MUTAGEN_VI_LABELS[key])) result.push(key);
    } catch { /* iztro internal i18n error — skip */ }
  });
  return result;
}

/**
 * Mapping thiên can → 4 sao tứ hóa (Lộc/Quyền/Khoa/Kỵ).
 * Dùng để xác định chính xác sao nào trong cung được "tự hóa" theo can của cung đó.
 * Khớp bảng Tứ Hóa của Thái Thứ Lang (Tử Vi Đẩu Số Tân Biên, mục 8.23, tr. 13–14 bản scan) và bảng iztro dùng cho Hóa gốc:
 * Giáp Liêm Phá Vũ Dương · Ất Cơ Lương Tử Âm · Bính Đồng Cơ Xương Liêm · Đinh Âm Đồng Cơ Cự · Mậu Tham Âm Bật Cơ ·
 * Kỷ Vũ Tham Lương Khúc · Canh Nhật Vũ Âm Đồng · Tân Cự Nhật Khúc Xương · Nhâm Lương Tử Tả Vũ · Quý Phá Cự Âm Tham.
 * Lưu ý riêng Tân-Quyền: bảng in trong bản scan ghi "Thiên Lương" nhưng cả hai lá số mẫu năm Tân (tr. 273, 275) đặt
 * Hóa Quyền cùng cung Thái Dương → giữ Thái Dương (chủ dự án đã chốt). Đối chiếu: tuvisonkhiem.vn, lyso.vn t102897.
 * Test khoá: tests/ttl-an-sao.test.ts.
 */
const STEM_TO_MUTAGEN_STARS: Record<string, Record<MutagenKey, string>> = {
  "Giáp": { loc: "Liêm Trinh", quyen: "Phá Quân", khoa: "Vũ Khúc", ki: "Thái Dương" },
  "Ất":   { loc: "Thiên Cơ",   quyen: "Thiên Lương", khoa: "Tử Vi",     ki: "Thái Âm" },
  "Bính": { loc: "Thiên Đồng", quyen: "Thiên Cơ",   khoa: "Văn Xương", ki: "Liêm Trinh" },
  "Đinh": { loc: "Thái Âm",    quyen: "Thiên Đồng", khoa: "Thiên Cơ",  ki: "Cự Môn" },
  "Mậu":  { loc: "Tham Lang",  quyen: "Thái Âm",    khoa: "Hữu Bật",   ki: "Thiên Cơ" },
  "Kỷ":   { loc: "Vũ Khúc",    quyen: "Tham Lang",  khoa: "Thiên Lương", ki: "Văn Khúc" },
  "Canh": { loc: "Thái Dương", quyen: "Vũ Khúc",    khoa: "Thái Âm",   ki: "Thiên Đồng" }, // Nhật Vũ Âm Đồng — phái Việt phổ biến, khớp bảng iztro dùng cho Hóa gốc
  "Tân":  { loc: "Cự Môn",     quyen: "Thái Dương", khoa: "Văn Khúc",  ki: "Văn Xương" },
  "Nhâm": { loc: "Thiên Lương", quyen: "Tử Vi",     khoa: "Tả Phù",    ki: "Vũ Khúc" },
  "Quý":  { loc: "Phá Quân",   quyen: "Cự Môn",     khoa: "Thái Âm",   ki: "Tham Lang" },
};

/**
 * Tự hóa với tên sao cụ thể. Trả về mảng { key, starName } cho từng sao trong cung
 * được tự hóa theo can của cung đó.
 */
export function resolveSelfMutagensWithStars(
  palace: Palace,
): Array<{ key: MutagenKey; starName: string }> {
  const stem = palace.heavenlyStem;
  const mapping = STEM_TO_MUTAGEN_STARS[stem];
  if (!mapping) return [];

  const palaceStarNames = new Set<string>();
  palace.majorStars.forEach((s: { name: string }) => palaceStarNames.add(s.name));
  palace.minorStars.forEach((s: { name: string }) => palaceStarNames.add(s.name));

  const result: Array<{ key: MutagenKey; starName: string }> = [];
  MUTAGEN_ORDER.forEach((key) => {
    const star = mapping[key];
    if (palaceStarNames.has(star)) {
      result.push({ key, starName: star });
    }
  });
  return result;
}

/**
 * "Phi hóa đi ra" của cung — 4 mũi tên từ can cung tới các sao tứ hóa,
 * mỗi mũi tên báo cáo: cung đích + có phải tự hóa (sao đó nằm trong cung này) không.
 *
 * Mỗi cung có đúng 4 mũi tên: Lộc / Quyền / Khoa / Kỵ.
 */
export interface OutgoingMutagen {
  key: MutagenKey;
  starName: string;
  isSelf: boolean;       // target star nằm trong CHÍNH cung này (tự hóa)
  targetBranch?: string;
  targetPalace?: string; // tên cung đích (theo period palace names nếu có)
}

export function resolveOutgoingPhiHoa(
  astrolabe: Astrolabe,
  palace: Palace,
  periodPalaceNamesByBranchIndex?: string[],
): OutgoingMutagen[] {
  const stem = palace.heavenlyStem;
  const mapping = STEM_TO_MUTAGEN_STARS[stem];
  if (!mapping) return [];

  return MUTAGEN_ORDER.map((key) => {
    const starName = mapping[key];
    // Tìm cung chứa sao đích — search MAJOR + MINOR + ADJECTIVE để bao được
    // Tả Phù/Hữu Bật/Văn Xương/Văn Khúc (iztro xếp ở adjectiveStars trong vi-VN)
    const target = astrolabe.palaces.find((p) =>
      p.majorStars.some((s: { name: string }) => s.name === starName) ||
      p.minorStars.some((s: { name: string }) => s.name === starName) ||
      p.adjectiveStars.some((s: { name: string }) => s.name === starName),
    );
    if (!target) {
      // Sao không xuất hiện trên lá số (rất hiếm — chỉ khi iztro filter mất)
      return { key, starName, isSelf: false };
    }
    if (target.earthlyBranch === palace.earthlyBranch) {
      return { key, starName, isSelf: true };
    }
    const targetIdx = branchIndex(target.earthlyBranch);
    const palaceName = periodPalaceNamesByBranchIndex?.[targetIdx] || target.name;
    return {
      key,
      starName,
      isSelf: false,
      targetBranch: target.earthlyBranch,
      targetPalace: palaceName,
    };
  });
}

export const TU_HOA_LABELS: Record<MutagenKey, string> = {
  loc: "Tự Hóa Lộc",
  quyen: "Tự Hóa Quyền",
  khoa: "Tự Hóa Khoa",
  ki: "Tự Hóa Kỵ",
};

export const TU_HOA_MEANINGS: Record<MutagenKey, string> = {
  loc: "Năng lượng Lộc tự toả trong cung — dòng chảy phát ra rồi quay về, dễ phân tán nếu không neo lại",
  quyen: "Năng lượng Quyền tự tích trong cung — chủ động mạnh nội tại, dễ áp đặt lên chính lĩnh vực cung",
  khoa: "Năng lượng Khoa tự hiện trong cung — sự công nhận và thể diện tự bộc lộ trong địa hạt cung",
  ki: "Năng lượng Kỵ tự nén trong cung — bám dính, nặng lòng ngầm trong chính lĩnh vực cung phụ trách",
};

// ---------------------------------------------------------------------------
// Phi hóa landing resolution

export interface PhiHoaLanding {
  starName: string;
  branch: string | null;
  palaceName: string | null;
  key: MutagenKey;
}

export function resolvePhiHoa(astrolabe: Astrolabe, period: PeriodInfo): PhiHoaLanding[] {
  if (period.kind === "natal") {
    const result: PhiHoaLanding[] = [];
    astrolabe.palaces.forEach((p) => {
      [...p.majorStars, ...p.minorStars].forEach((s: { name: string; mutagen?: string }) => {
        if (s.mutagen) {
          const key = mutagenToKey(s.mutagen);
          if (key) {
            result.push({
              starName: s.name,
              branch: p.earthlyBranch,
              palaceName: p.name,
              key,
            });
          }
        }
      });
    });
    return result.sort((a, b) => MUTAGEN_ORDER.indexOf(a.key) - MUTAGEN_ORDER.indexOf(b.key));
  }

  if (!period.flyingMutagens) return [];

  return period.flyingMutagens.map((starName, i): PhiHoaLanding => {
    const found = astrolabe.palaces.find((p) =>
      [...p.majorStars, ...p.minorStars, ...p.adjectiveStars].some(
        (s: { name: string }) => s.name === starName
      )
    );
    const key = MUTAGEN_ORDER[i];
    const idx = found ? branchIndex(found.earthlyBranch) : -1;
    const palaceName = idx >= 0 ? period.palaceNamesByBranchIndex[idx] : null;
    return {
      starName,
      branch: found?.earthlyBranch ?? null,
      palaceName: palaceName ?? found?.name ?? null,
      key,
    };
  });
}

// ---------------------------------------------------------------------------
// Persistence (localStorage) — tách sang local-store.ts (không import iztro) để component nhẹ như AppHeader
// không kéo iztro vào bundle server.
export * from "./local-store";
