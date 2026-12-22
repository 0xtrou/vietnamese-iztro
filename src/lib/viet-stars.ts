/**
 * Sao phái Việt mà iztro (bộ sao phái Trung Hoa) không an. Bổ sung vào lá số SAU khi iztro an xong,
 * để mọi nơi dùng astrolabe (ô cung, trang cung, payload LLM, MCP, llm.md, PDF) đều thấy.
 *
 * Quy tắc (Thái Thứ Lang, đã chốt với chủ dự án 2026-11-28):
 * - Quốc Ấn: từ cung Lộc Tồn kể là 1, đếm THUẬN đến cung thứ 9 → Lộc Tồn + 8. Không phụ thuộc giới tính
 *   (khác vòng Bác Sĩ: Tướng Quân = Lộc Tồn ± 4 theo âm dương nam nữ).
 * - Đường Phù: từ cung Lộc Tồn kể là 1, đếm NGHỊCH đến cung thứ 8 → Lộc Tồn − 7.
 */
import FunctionalStar from "iztro/lib/star/FunctionalStar";
import type { Astrolabe } from "./iztro-service";
import { vietStarName, vietSuiqianName } from "./viet-names";
import { VIET_BRIGHTNESS } from "./viet-brightness";

export const BRANCHES = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];

export interface VietStarRule {
  name: string;
  /** Khoảng cách theo chiều thuận (Tý → Sửu → …) tính từ cung Lộc Tồn. */
  offsetFromLocTon: number;
}

export const VIET_STARS: VietStarRule[] = [
  { name: "Quốc Ấn", offsetFromLocTon: 8 },
  { name: "Đường Phù", offsetFromLocTon: -7 },
];

/** Chi của cung chứa Lộc Tồn (iztro xếp Lộc Tồn vào minorStars). */
export function locTonBranch(astrolabe: Astrolabe): string | null {
  for (const p of astrolabe.palaces) {
    const all = [...p.majorStars, ...p.minorStars, ...p.adjectiveStars];
    if (all.some((s) => s.name === "Lộc Tồn")) return p.earthlyBranch;
  }
  return null;
}

export function shiftBranch(branch: string, n: number): string {
  const i = BRANCHES.indexOf(branch);
  return BRANCHES[(((i + n) % 12) + 12) % 12];
}

/**
 * Thêm Quốc Ấn, Đường Phù vào adjectiveStars, rồi chỉnh các phụ tinh iztro an khác Tân Biên (applyTtlAnSao).
 * Idempotent: gọi lại không thêm trùng.
 */
export function addVietStars(astrolabe: Astrolabe): Astrolabe {
  applyTtlAnSao(astrolabe);
  const lt = locTonBranch(astrolabe);
  if (!lt) return astrolabe;
  for (const rule of VIET_STARS) {
    const target = shiftBranch(lt, rule.offsetFromLocTon);
    const palace = astrolabe.palaces.find((p) => p.earthlyBranch === target);
    if (!palace) continue;
    if (astrolabe.palaces.some((p) => p.adjectiveStars.some((s) => s.name === rule.name))) continue;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const star = new (FunctionalStar as any)({ name: rule.name, type: "helper", scope: "origin" });
    star.setPalace?.(palace);
    star.setAstrolabe?.(astrolabe);
    palace.adjectiveStars.push(star);
  }
  return astrolabe;
}

type Writable = { name: string; brightness?: string };
type RingPalace = { changsheng12?: string; boshi12?: string; jiangqian12?: string; suiqian12?: string };

/**
 * Đổi lá số iztro sang phái Việt (gọi ngay sau iztro, trước addVietStars):
 * 1. Tên sao + tên trong 4 vòng → tên phái Việt (viet-names.ts).
 * 2. Độ sáng → bảng phái Việt (Tân Biên) (viet-brightness.ts, sinh từ content).
 * 3. Tuần: iztro chỉ đặt 1 cung; phái Việt Tuần án 2 cung kề (cặp dương–âm) → thêm "Tuần" vào cung còn lại.
 *    Triệt: iztro đã đặt 2 cung (Triệt Lộ + Không Vong) → sau bước 1 cả hai thành "Triệt".
 * Idempotent.
 */
export function vietnamize(astrolabe: Astrolabe): Astrolabe {
  for (const p of astrolabe.palaces) {
    for (const s of [...p.majorStars, ...p.minorStars, ...p.adjectiveStars] as unknown as Writable[]) {
      s.name = vietStarName(s.name);
    }
    // Chính tinh + phụ tinh: độ sáng CHỈ theo bảng TTL; chi sách không ghi → xoá độ sáng iztro (để trống, không bịa).
    for (const s of [...p.majorStars, ...p.minorStars] as unknown as Writable[]) {
      s.brightness = VIET_BRIGHTNESS[s.name]?.[p.earthlyBranch] ?? "";
    }
    // Sao lẻ (Hình, Riêu, Khốc, Hư, Hao, Tang, Hổ…): iztro không có độ sáng; chỉ gán khi Tân Biên ghi "đắc địa".
    for (const s of p.adjectiveStars as unknown as Writable[]) {
      const b = VIET_BRIGHTNESS[s.name]?.[p.earthlyBranch];
      if (b) s.brightness = b;
    }
    const rp = p as unknown as RingPalace;
    if (rp.changsheng12) rp.changsheng12 = vietStarName(rp.changsheng12);
    if (rp.boshi12) rp.boshi12 = vietStarName(rp.boshi12);
    if (rp.jiangqian12) rp.jiangqian12 = vietStarName(rp.jiangqian12);
    if (rp.suiqian12) rp.suiqian12 = vietSuiqianName(rp.suiqian12);
  }

  const tuan = astrolabe.palaces.filter((p) => p.adjectiveStars.some((s) => (s.name as string) === "Tuần"));
  if (tuan.length === 1) {
    const i = BRANCHES.indexOf(tuan[0].earthlyBranch);
    const partner = BRANCHES[i % 2 === 0 ? (i + 1) % 12 : (i + 11) % 12];
    const palace = astrolabe.palaces.find((p) => p.earthlyBranch === partner);
    if (palace) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const star = new (FunctionalStar as any)({ name: "Tuần", type: "helper", scope: "origin" });
      star.setPalace?.(palace);
      star.setAstrolabe?.(astrolabe);
      palace.adjectiveStars.push(star);
    }
  }
  return astrolabe;
}

// ---------------------------------------------------------------------------------------------------------------
// An sao theo Thái Thứ Lang (Tử Vi Đẩu Số Tân Biên, Sài Gòn 1956, Phần 1 mục 8 "AN SAO", tr. 7–17 bản scan
// https://tuvithuchanh.com/wp-content/uploads/2022/11/Tu-vi-dau-so.pdf — đối chiếu với 4 lá số mẫu tr. 272–275).
// iztro (phái Trung Hoa / Trung Châu) khác Tân Biên ở các sao dưới đây; hàm này chỉnh SAU khi iztro an xong,
// lấy mốc từ chính các sao iztro đã an đúng (Văn Xương → giờ, Tả Phù → tháng, Ân Quang → ngày, Lộc Tồn → can)
// nên vẫn theo đúng cách iztro xử lý tháng nhuận / giờ Tý muộn / cách chia năm đã chọn trong ChartOptions.
//
//  - Hỏa Tinh, Linh Tinh (8.6.3): dương nam–âm nữ: Hỏa thuận, Linh nghịch; âm nam–dương nữ: Hỏa nghịch, Linh thuận
//    (iztro: cả hai luôn thuận). Cung khởi giờ Tý theo chi năm: Dần Ngọ Tuất: Sửu/Mão; Thân Tý Thìn: Dần/Tuất;
//    Tỵ Dậu Sửu: Mão/Tuất; Hợi Mão Mùi: Dậu/Tuất (bảng in trong sách ghi nhầm "Dần" cho Hợi Mão Mùi —
//    lá số mẫu số 2 [Tân Mão, giờ Mão] cho Hỏa Tinh ở cung Phúc Đức = Dậu − 3, khớp "Dậu").
//  - Thiên Quý (8.13): từ Văn Khúc kể mồng một, đếm NGHỊCH đến ngày sinh, lùi một cung (iztro: đếm thuận) —
//    kết quả luôn đối xứng với Ân Quang qua trục Sửu–Mùi.
//  - Thiên Trù (8.32): Quý → Tuất (iztro: Hợi).
//  - Giải Thần (8.18) = cùng cung Phượng Các (iztro "Niên Giải"); "Giải Thần" của iztro (an theo tháng, Trung Châu)
//    không có trong Tân Biên → bỏ. Thêm Thiên Giải (Thân khởi tháng Giêng, thuận) và Địa Giải (Mùi khởi tháng Giêng, thuận).
//  - Thêm Thiên Y (cùng cung Thiên Riêu, 8.15), Lưu Niên Văn Tinh (8.33), Đẩu Quân (8.35),
//    Thiên La (luôn Thìn) và Địa Võng (luôn Tuất) (8.22).
//  - Thêm Lưu Hà theo bảng 8.31 (đủ 10 can; Tân → Mão). Lá số mẫu 2 và 4 trong sách vẽ Lưu Hà cùng Thiên La ở Thìn
//    — chủ dự án chốt là lỗi dàn trang bản gõ lại; theo bảng (tuvisonkhiem.vn, lyso.vn t102897 cũng ghi TTL Tân → Mão).
//  - Khôi Việt (8.10): Giáp Mậu Sửu/Mùi, Ất Kỷ Tý/Thân, Canh Tân Ngọ/Dần, Bính Đinh Hợi/Dậu, Nhâm Quý Mão/Tỵ
//    (iztro xếp Canh vào Sửu/Mùi).
//  - Bỏ vòng Tướng Tiền (jiangqian12) và các sao Trung Hoa không có trong Tân Biên: Thiên Vu, Thiên Nguyệt, Âm Sát.
//    Kiếp Sát (8.28), Hoa Cái, Đào Hoa là sao riêng (adjectiveStars) theo chi năm.
//  - Phi Liêm dạng phụ tinh theo năm của iztro (蜚廉) không có trong Tân Biên (Phi Liêm của sách là sao của vòng
//    Bác Sĩ, đã có ở boshi12) → bỏ.
// ---------------------------------------------------------------------------------------------------------------

/** Thiên can / địa chi của iztro rawDates (chữ Hán) → chỉ số. */
const STEM_HAN = "甲乙丙丁戊己庚辛壬癸";
const BRANCH_HAN = "子丑寅卯辰巳午未申酉戌亥";

/** Lưu Hà theo can năm — Tân Biên 8.31 (Giáp Dậu, Ất Tuất, Bính Mùi, Đinh Thìn, Mậu Tỵ, Kỷ Ngọ, Canh Thân, Tân Mão, Nhâm Hợi, Quý Dần). */
export const TTL_LUU_HA = [9, 10, 7, 4, 5, 6, 8, 3, 11, 2];
/** Thiên Khôi, Thiên Việt theo can năm — Tân Biên 8.10 (Canh–Tân → Ngọ/Dần). */
export const TTL_KHOI_VIET: [number, number][] = [[1, 7], [0, 8], [11, 9], [11, 9], [1, 7], [0, 8], [6, 2], [6, 2], [3, 5], [3, 5]];
/** Kiếp Sát theo chi năm — Tân Biên 8.28: Tỵ Dậu Sửu Dần; Hợi Mão Mùi Thân; Dần Ngọ Tuất Hợi; Thân Tý Thìn Tỵ. */
export const TTL_KIEP_SAT: Record<number, number> = (() => {
  const r: Record<number, number> = {};
  for (const [bs, v] of [[[5, 9, 1], 2], [[11, 3, 7], 8], [[2, 6, 10], 11], [[8, 0, 4], 5]] as [number[], number][]) for (const b of bs) r[b] = v;
  return r;
})();
/** Thiên Trù theo can năm — Tân Biên 8.32 (Quý → Tuất). */
export const TTL_THIEN_TRU = [5, 6, 0, 5, 6, 8, 2, 6, 9, 10];
/** Cung khởi giờ Tý của Hỏa Tinh / Linh Tinh theo chi năm (Tý=0…) — Tân Biên 8.6.3. */
export const TTL_HOA_LINH_START: Record<number, [number, number]> = (() => {
  const g: [number[], [number, number]][] = [
    [[2, 6, 10], [1, 3]],   // Dần Ngọ Tuất: Hỏa Sửu, Linh Mão
    [[8, 0, 4], [2, 10]],   // Thân Tý Thìn: Hỏa Dần, Linh Tuất
    [[5, 9, 1], [3, 10]],   // Tỵ Dậu Sửu: Hỏa Mão, Linh Tuất
    [[11, 3, 7], [9, 10]],  // Hợi Mão Mùi: Hỏa Dậu, Linh Tuất
  ];
  const r: Record<number, [number, number]> = {};
  for (const [bs, v] of g) for (const b of bs) r[b] = v;
  return r;
})();

const mod12 = (n: number) => ((n % 12) + 12) % 12;

type AnyStar = { name: string; brightness?: string };
type StarList = "minorStars" | "adjectiveStars";

function allStars(p: Astrolabe["palaces"][number]): AnyStar[] {
  return [...p.majorStars, ...p.minorStars, ...p.adjectiveStars] as unknown as AnyStar[];
}

/** Chỉ số chi (Tý=0) của cung chứa sao `name`, hoặc -1. */
function branchOfStar(astrolabe: Astrolabe, name: string): number {
  for (const p of astrolabe.palaces) if (allStars(p).some((s) => s.name === name)) return BRANCHES.indexOf(p.earthlyBranch);
  return -1;
}

function removeStarByName(astrolabe: Astrolabe, name: string, lists: StarList[] = ["minorStars", "adjectiveStars"]) {
  for (const p of astrolabe.palaces) {
    for (const l of lists) {
      const arr = p[l] as unknown as AnyStar[];
      for (let i = arr.length - 1; i >= 0; i--) if (arr[i].name === name) arr.splice(i, 1);
    }
  }
}

/** Đặt sao `name` đúng một chỗ ở cung chi `branchIdx` (dời sao có sẵn của iztro nếu có, không thì tạo mới). */
function placeStar(astrolabe: Astrolabe, name: string, branchIdx: number, list: StarList = "adjectiveStars") {
  const target = astrolabe.palaces.find((p) => p.earthlyBranch === BRANCHES[mod12(branchIdx)]);
  if (!target) return;
  let existing: AnyStar | undefined;
  for (const p of astrolabe.palaces) {
    for (const l of ["minorStars", "adjectiveStars"] as StarList[]) {
      const arr = p[l] as unknown as AnyStar[];
      for (let i = arr.length - 1; i >= 0; i--) {
        if (arr[i].name !== name) continue;
        if (!existing && p === target) existing = arr[i];
        else if (!existing && l === list) { existing = arr[i]; arr.splice(i, 1); }
        else arr.splice(i, 1);
      }
    }
  }
  const arr = target[list] as unknown as AnyStar[];
  if (existing) {
    if (!arr.includes(existing) && !(target.minorStars as unknown as AnyStar[]).includes(existing) && !(target.adjectiveStars as unknown as AnyStar[]).includes(existing)) arr.push(existing);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (existing as any).setPalace?.(target);
    // Độ sáng phụ tinh chính phụ thuộc cung → tính lại theo cung mới (vietnamize đã tính theo cung cũ của iztro).
    const b = VIET_BRIGHTNESS[name]?.[target.earthlyBranch];
    if (b !== undefined) existing.brightness = b;
    return;
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const star = new (FunctionalStar as any)({ name, type: "helper", scope: "origin" });
  star.setPalace?.(target);
  star.setAstrolabe?.(astrolabe);
  arr.push(star);
}

/** Can/chi năm sinh theo iztro (đã tính theo ChartOptions.yearDivide) và giới tính. */
function birthFacts(astrolabe: Astrolabe) {
  const raw = (astrolabe as unknown as { rawDates?: { chineseDate?: { yearly?: [string, string] } } }).rawDates;
  const y = raw?.chineseDate?.yearly;
  if (!y) return null;
  const stem = STEM_HAN.indexOf(y[0]);
  const branch = BRANCH_HAN.indexOf(y[1]);
  if (stem < 0 || branch < 0) return null;
  const g = String((astrolabe as unknown as { gender: string }).gender);
  const female = g === "Nữ" || g === "女" || g.toLowerCase() === "female";
  return { stem, branch, female };
}

/** Chỉnh các phụ tinh iztro an khác Tân Biên (xem khối chú thích phía trên). Idempotent. */
export function applyTtlAnSao(astrolabe: Astrolabe): Astrolabe {
  const f = birthFacts(astrolabe);
  if (!f) return astrolabe;
  const xuong = branchOfStar(astrolabe, "Văn Xương");
  const taPhu = branchOfStar(astrolabe, "Tả Phù");
  const anQuang = branchOfStar(astrolabe, "Ân Quang");
  const locTon = branchOfStar(astrolabe, "Lộc Tồn");
  const rieu = branchOfStar(astrolabe, "Thiên Riêu") >= 0 ? branchOfStar(astrolabe, "Thiên Riêu") : branchOfStar(astrolabe, "Thiên Diêu");
  if (xuong < 0 || taPhu < 0) return astrolabe;

  const hour = mod12(10 - xuong);          // Văn Xương: Tuất kể giờ Tý, nghịch → giờ sinh (0 = Tý)
  const monthIdx = mod12(taPhu - 4);       // Tả Phù: Thìn kể tháng Giêng, thuận → tháng sinh (0 = tháng Giêng)

  // Hỏa Tinh / Linh Tinh
  const [huoStart, lingStart] = TTL_HOA_LINH_START[f.branch];
  const yangStem = f.stem % 2 === 0;
  const dirA = yangStem !== f.female;      // dương nam hoặc âm nữ
  placeStar(astrolabe, "Hỏa Tinh", huoStart + (dirA ? hour : -hour), "minorStars");
  placeStar(astrolabe, "Linh Tinh", lingStart + (dirA ? -hour : hour), "minorStars");

  // Thiên Quý: đối xứng Ân Quang qua trục Sửu–Mùi
  if (anQuang >= 0) placeStar(astrolabe, "Thiên Quý", 2 - anQuang);

  // Thiên Khôi / Thiên Việt (iztro xếp can Canh vào Sửu/Mùi)
  placeStar(astrolabe, "Thiên Khôi", TTL_KHOI_VIET[f.stem][0], "minorStars");
  placeStar(astrolabe, "Thiên Việt", TTL_KHOI_VIET[f.stem][1], "minorStars");

  // Thiên Trù, Lưu Hà, Lưu Niên Văn Tinh (= Lộc Tồn + 3: sau Kình Dương hai cung)
  placeStar(astrolabe, "Thiên Trù", TTL_THIEN_TRU[f.stem]);
  placeStar(astrolabe, "Lưu Hà", TTL_LUU_HA[f.stem]);
  if (locTon >= 0) placeStar(astrolabe, "Lưu Niên Văn Tinh", locTon + 3);

  // Giải Thần (cùng cung Phượng Các) thay cho Giải Thần (tháng) + Niên Giải của iztro; Thiên Giải, Địa Giải
  const phuongCac = branchOfStar(astrolabe, "Phượng Các") >= 0 ? branchOfStar(astrolabe, "Phượng Các") : branchOfStar(astrolabe, "Phụng Các");
  removeStarByName(astrolabe, "Niên Giải");
  if (phuongCac >= 0) placeStar(astrolabe, "Giải Thần", phuongCac);
  placeStar(astrolabe, "Thiên Giải", 8 + monthIdx);
  placeStar(astrolabe, "Địa Giải", 7 + monthIdx);

  // Thiên Y cùng cung Thiên Riêu
  if (rieu >= 0) placeStar(astrolabe, "Thiên Y", rieu);

  // Đẩu Quân: từ Thái Tuế kể tháng Giêng đếm nghịch đến tháng sinh, kể giờ Tý đếm thuận đến giờ sinh
  placeStar(astrolabe, "Đẩu Quân", f.branch - monthIdx + hour);

  // Thiên La / Địa Võng
  placeStar(astrolabe, "Thiên La", 4);
  placeStar(astrolabe, "Địa Võng", 10);

  // Kiếp Sát thành sao riêng (iztro chỉ có trong vòng Tướng Tiền); bỏ vòng Tướng Tiền + sao Trung Hoa ngoài Tân Biên
  placeStar(astrolabe, "Kiếp Sát", TTL_KIEP_SAT[f.branch]);
  for (const n of ["Thiên Vu", "Thiên Nguyệt", "Âm Sát"]) removeStarByName(astrolabe, n, ["adjectiveStars"]);
  for (const p of astrolabe.palaces) (p as unknown as { jiangqian12?: string }).jiangqian12 = "";

  // Phi Liêm phụ tinh (蜚廉) của iztro — Tân Biên chỉ có Phi Liêm của vòng Bác Sĩ
  removeStarByName(astrolabe, "Phi Liêm", ["adjectiveStars"]);
  return astrolabe;
}

// ---------------------------------------------------------------------------------------------------------------
// Sao lưu động của năm xem hạn — Tân Biên, Phần 3 mục 4 (tr. 267–269): đúng 9 sao, an theo can chi của năm đó.
// iztro an một bộ khác (Khôi, Việt, Xương, Khúc, Loan, Hỷ, Niên Giải) và thiếu Khốc, Hư → không dùng.
// ---------------------------------------------------------------------------------------------------------------

const LUU_LOC_TON: Record<string, string> = {
  "Giáp": "Dần", "Ất": "Mão", "Bính": "Tỵ", "Đinh": "Ngọ", "Mậu": "Tỵ",
  "Kỷ": "Ngọ", "Canh": "Thân", "Tân": "Dậu", "Nhâm": "Hợi", "Quý": "Tý",
};
/** Theo tam hợp chi năm: Thân Tý Thìn, Tỵ Dậu Sửu, Dần Ngọ Tuất, Hợi Mão Mùi. */
const LUU_THIEN_MA = ["Dần", "Hợi", "Thân", "Tỵ"];

/** Tên sao cố định và chi mà sao lưu cùng tên đóng trong năm can `stem` chi `branch`. */
export function luuSao(stem: string, branch: string): { name: string; branch: string }[] {
  const i = BRANCHES.indexOf(branch);
  const locTon = LUU_LOC_TON[stem];
  if (i < 0 || !locTon) return [];
  return [
    { name: "Thái Tuế", branch },
    { name: "Tang Môn", branch: shiftBranch(branch, 2) },
    { name: "Bạch Hổ", branch: shiftBranch(branch, 8) },
    { name: "Thiên Khốc", branch: shiftBranch("Ngọ", -i) },
    { name: "Thiên Hư", branch: shiftBranch("Ngọ", i) },
    { name: "Lộc Tồn", branch: locTon },
    { name: "Kình Dương", branch: shiftBranch(locTon, 1) },
    { name: "Đà La", branch: shiftBranch(locTon, -1) },
    { name: "Thiên Mã", branch: LUU_THIEN_MA[i % 4] },
  ];
}
