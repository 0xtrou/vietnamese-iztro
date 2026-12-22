/**
 * Khoá của những mục ghép (hành tinh theo cung, số theo vai trò, can gặp chi…) mà một hồ sơ cần.
 * Thư viện có hơn một nghìn mục, nên trang chỉ tải phần chung và các khoá ở đây. Màn hình và MCP dựng khoá từ cùng chỗ này.
 */
import type { HoangDao, Planet } from "@/lib/hoang-dao";
import { SIGNS, signName } from "@/lib/story-facts";
import { personalMonth, type ThanSo } from "@/lib/than-so";

/** Các kind chỉ tải theo khoá. Kind ngoài danh sách này luôn được tải đủ. */
export const COMBO_KINDS = [
  "sao_cung", "sao_nha", "nha_cung", "cap_sao", "nhat_nguyet",
  "duong_doi", "su_menh", "linh_hon", "nhan_cach", "truong_thanh", "thai_do", "tu_duy", "can_bang", "so_thieu", "dam_me", "ngay", "so_ghep", "ghep", "nam_thang", "nam_chang", "chu_ky",
  "can", "chi", "cap",
  "tre_em",
] as const;

export const PLANET_NAME: Record<Planet, string> = {
  sun: "Mặt Trời", moon: "Mặt Trăng", mercury: "Sao Thủy", venus: "Sao Kim", mars: "Sao Hỏa",
  jupiter: "Sao Mộc", saturn: "Sao Thổ", uranus: "Sao Thiên Vương", neptune: "Sao Hải Vương", pluto: "Sao Diêm Vương",
};

/** Cung của một hành tinh. Chỉ biết khung giờ thì hành tinh sát ranh giới có thể thuộc một trong hai cung. */
export function signsOf(sky: HoangDao, key: Planet, lon: number): number[] {
  if (sky.cusps) return [Math.floor(lon / 30)];
  return signName(lon, key === "moon" ? 0.9 : 0.05).split(" hoặc ").map((s) => SIGNS.indexOf(s));
}

export const pairKey = (a: Planet, b: Planet, angle: number) =>
  `cap_sao/${a}-${b}/${angle === 0 ? "hop" : angle === 60 || angle === 120 ? "diu" : "cang"}`;

export function sunMoonKeys(sky: HoangDao): string[] {
  const [sun, moon] = ["sun", "moon"].map((k) => signsOf(sky, k as Planet, sky.planets.find((p) => p.key === k)!.lon));
  return sun.flatMap((s) => moon.map((m) => `nhat_nguyet/${s}-${m}`));
}

/** Đỉnh của nhà nào rơi vào cung nào; rỗng khi chưa có giờ và nơi sinh. */
export const houseSignKeys = (sky: HoangDao) => (sky.cusps ?? []).map((lon, i) => `nha_cung/${i + 1}-${Math.floor(lon / 30)}`);

/** Hồ sơ trẻ chỉ tải lời đọc cho trẻ (tre-em.ts), mọi mục khác viết cho người lớn. */
export const childSkyKeys = (sky: HoangDao) =>
  (["sun", "moon"] as const).flatMap((k) => signsOf(sky, k, sky.planets.find((p) => p.key === k)!.lon).map((s) => `tre_em/${k}-${s}`));

export function skyKeys(sky: HoangDao): string[] {
  return [
    ...sunMoonKeys(sky),
    ...sky.planets.flatMap((p) => [...signsOf(sky, p.key, p.lon).map((s) => `sao_cung/${p.key}/${s}`), ...(p.house ? [`sao_nha/${p.key}/${p.house}`] : [])]),
    ...houseSignKeys(sky),
    ...sky.aspects.map((x) => pairKey(x.a, x.b, x.angle)),
  ];
}

/** Tổng trước khi rút gọn thành số đường đời, nếu có hai chữ số. */
export const compoundOf = (steps: [string, number][]): number | null => (steps.length > 1 ? steps[0][1] : null);

export function numberKeys(day: number, life: number, steps: [string, number][], { birth, name, names }: ThanSo, yearNumbers: number[]): string[] {
  const compound = compoundOf(steps);
  return [
    `duong_doi/${life}`, `ngay/${day}`, `thai_do/${birth.attitude}`,
    ...(compound ? [`so_ghep/${compound}`] : []),
    ...birth.cycles.map((c, i) => `chu_ky/${i + 1}-${c.number}`),
    ...[...new Set(yearNumbers)].flatMap((y) => Array.from({ length: 12 }, (_, i) => `nam_thang/${y}-${personalMonth(y, i + 1)}`).concat([1, 2, 3].map((stage) => `nam_chang/${y}-${stage}`))),
    ...(name && names ? [
      `su_menh/${name.number}`, `ghep/${life}-${name.number}`, ...(name.vowel ? [`linh_hon/${name.vowel}`] : []), ...(names.personality ? [`nhan_cach/${names.personality}`] : []),
      `truong_thanh/${names.maturity}`, `tu_duy/${names.mind}`, `can_bang/${names.balance}`,
      ...names.missing.map((n) => `so_thieu/${n}`), ...names.passion.map((n) => `dam_me/${n}`),
    ] : []),
  ];
}

export const pairOfYears = (stem: number, branch: number) => `cap/${stem}-${branch}`;
