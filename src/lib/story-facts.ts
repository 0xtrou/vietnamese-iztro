import { calculateCanXuongFromBirthInput } from "./can-xuong";
import { yearBranch, yearStem } from "./cao-ly";
import { lifePath } from "./than-so";
import type { Astrolabe, BirthInput } from "./iztro-service";

export const SIGNS = ["Bạch Dương", "Kim Ngưu", "Song Tử", "Cự Giải", "Sư Tử", "Xử Nữ", "Thiên Bình", "Bọ Cạp", "Nhân Mã", "Ma Kết", "Bảo Bình", "Song Ngư"];
export const STEMS = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"];
export const BRANCHES = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];

/** Dữ kiện mỗi bộ môn rút ra từ cùng một ngày sinh. Chỉ là phép tính, không có lời đọc. */
export interface StoryFacts {
  gender: BirthInput["gender"];
  /** Ngày dương lịch [ngày, tháng, năm]. */
  solar: [number, number, number];
  palaces: { name: string; branch: string; stars: string[] }[];
  weight: { totalChi: number; total: string; parts: { label: string; value: string; chi: number }[] };
  /** Hoàng kinh, độ. */
  sun: number;
  moon: number;
  /** Số đường đời. */
  number: number;
  /** Từng phép cộng dẫn tới số ấy. */
  steps: [string, number][];
  /** Can và chi năm sinh, chỉ số trong STEMS và BRANCHES. */
  stem: number;
  branch: number;
}

const mod = (x: number, n: number) => ((x % n) + n) % n;
const sin = (deg: number) => Math.sin((deg * Math.PI) / 180);

/** Hoàng kinh Mặt Trời: Meeus, Astronomical Algorithms, chương 25 (bản gọn, sai số khoảng 0,01°). `t`: thế kỷ từ J2000. */
export function sunLongitude(t: number): number {
  const m = 357.52911 + 35999.05029 * t;
  const c = (1.914602 - 0.004817 * t) * sin(m) + (0.019993 - 0.000101 * t) * sin(2 * m) + 0.000289 * sin(3 * m);
  return mod(280.46646 + 36000.76983 * t + 0.0003032 * t * t + c - 0.00569 - 0.00478 * sin(125.04 - 1934.136 * t), 360);
}

/** Hoàng kinh Mặt Trăng: công thức rút gọn của Astronomical Almanac, sai số khoảng 0,3°. */
export function moonLongitude(t: number): number {
  return mod(
    218.32 + 481267.881 * t + 6.29 * sin(135.0 + 477198.87 * t) - 1.27 * sin(259.3 - 413335.36 * t) + 0.66 * sin(235.7 + 890534.22 * t)
      + 0.21 * sin(269.9 + 954397.74 * t) - 0.19 * sin(357.5 + 35999.05 * t) - 0.11 * sin(186.5 + 966404.03 * t),
    360,
  );
}

/** Giờ sinh chỉ biết theo khung hai tiếng: sát ranh giới trong khoảng `margin` độ thì nêu cả hai cung. */
export function signName(longitude: number, margin: number): string {
  const [a, b] = [mod(longitude - margin, 360), mod(longitude + margin, 360)].map((d) => SIGNS[Math.floor(d / 30)]);
  return a === b ? a : `${a} hoặc ${b}`;
}
/** Giữ một tên riêng trên cùng một dòng. */
export const noBreak = (s: string) => s.replace(/ /g, "\u00a0");
export const sunSign = (f: StoryFacts) => signName(f.sun, 0.05).split(" hoặc ").map(noBreak).join(" hoặc ");
export const moonSign = (f: StoryFacts) => signName(f.moon, 0.9).split(" hoặc ").map(noBreak).join(" hoặc ");


export function storyFacts(astrolabe: Astrolabe, input: BirthInput): StoryFacts {
  const [y, m, d] = String(astrolabe.solarDate).split("-").map(Number);
  const hour = input.timeIndex === 0 ? 0.5 : input.timeIndex === 12 ? 23.5 : input.timeIndex * 2;
  const t = ((Date.UTC(y, m - 1, d) / 3_600_000 + hour - 7) / 24 - 10957.5) / 36525; // giờ Việt Nam GMT+7
  const cx = calculateCanXuongFromBirthInput(input);
  return {
    gender: input.gender,
    solar: [d, m, y],
    palaces: astrolabe.palaces.map((p) => ({ name: String(p.name), branch: String(p.earthlyBranch), stars: p.majorStars.map((s) => String(s.name)) })),
    weight: { totalChi: cx.totalChi, total: cx.totalWeight, parts: cx.parts.map((p) => ({ label: p.label, value: p.value, chi: p.weightChi })) },
    sun: sunLongitude(t),
    moon: moonLongitude(t),
    ...lifePath(d, m, y),
    stem: yearStem(cx.lunar.year),
    branch: yearBranch(cx.lunar.year),
  };
}
