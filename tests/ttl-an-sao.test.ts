/**
 * An sao / Tứ Hóa / hạn theo Thái Thứ Lang — Vân Đằng Thái Thứ Lang, "Tử Vi Đẩu Số Tân Biên" (Sài Gòn 1956).
 * Nguồn chính: bản scan https://tuvithuchanh.com/wp-content/uploads/2022/11/Tu-vi-dau-so.pdf
 *   Phần 1 mục 8 "AN SAO" (tr. 7–17), mục 10 "KHỞI HẠN" (tr. 20–23), lá số mẫu tr. 272–275.
 * Mọi bảng "REF" bên dưới chép lại từ sách, viết ĐỘC LẬP với code app (không import bảng từ src) để so khớp.
 */
import { describe, expect, it } from "vitest";
import { computeAstrolabe, type BirthInput } from "@/lib/iztro-service";
import { addVietStars } from "@/lib/viet-stars";
import { TAN_BIEN_CHARTS } from "./fixtures/ttl-tanbien-charts";

const BR = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];
const STEMS = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"];
const HAN = "甲乙丙丁戊己庚辛壬癸";
const HB = "子丑寅卯辰巳午未申酉戌亥";
const b = (name: string) => BR.indexOf(name);
const m12 = (n: number) => ((n % 12) + 12) % 12;

// ---- bảng REF chép từ sách --------------------------------------------------------------------------------------
const REF_LOC_TON = ["Dần", "Mão", "Tỵ", "Ngọ", "Tỵ", "Ngọ", "Thân", "Dậu", "Hợi", "Tý"].map(b); // 8.4
const REF_KHOI_VIET: [string, string][] = [ // 8.10, theo can Giáp…Quý
  ["Sửu", "Mùi"], ["Tý", "Thân"], ["Hợi", "Dậu"], ["Hợi", "Dậu"], ["Sửu", "Mùi"],
  ["Tý", "Thân"], ["Ngọ", "Dần"], ["Ngọ", "Dần"], ["Mão", "Tỵ"], ["Mão", "Tỵ"],
];
const REF_QUAN_PHUC: [string, string][] = [ // 8.24 (Thiên Quan, Thiên Phúc)
  ["Mùi", "Dậu"], ["Thìn", "Thân"], ["Tỵ", "Tý"], ["Dần", "Hợi"], ["Mão", "Mão"],
  ["Dậu", "Dần"], ["Hợi", "Ngọ"], ["Dậu", "Tỵ"], ["Tuất", "Ngọ"], ["Ngọ", "Tỵ"],
];
// 8.31 Lưu Hà (Giáp…Quý)
const REF_LUU_HA = ["Dậu", "Tuất", "Mùi", "Thìn", "Tỵ", "Ngọ", "Thân", "Mão", "Hợi", "Dần"].map(b);
const REF_THIEN_TRU = ["Tỵ", "Ngọ", "Tý", "Tỵ", "Ngọ", "Thân", "Dần", "Ngọ", "Dậu", "Tuất"].map(b); // 8.32
const REF_VAN_TINH = ["Tỵ", "Ngọ", "Thân", "Dậu", "Thân", "Dậu", "Hợi", "Tý", "Dần", "Mão"].map(b); // 8.33
const grp = (groups: string[][], vals: string[]) => {
  const r: Record<number, number> = {};
  groups.forEach((g, i) => g.forEach((x) => (r[b(x)] = b(vals[i]))));
  return r;
};
const REF_DAO_HOA = grp([["Tỵ", "Dậu", "Sửu"], ["Hợi", "Mão", "Mùi"], ["Thân", "Tý", "Thìn"], ["Dần", "Ngọ", "Tuất"]], ["Ngọ", "Tý", "Dậu", "Mão"]); // 8.26
const REF_THIEN_MA = grp([["Tỵ", "Dậu", "Sửu"], ["Hợi", "Mão", "Mùi"], ["Thân", "Tý", "Thìn"], ["Dần", "Ngọ", "Tuất"]], ["Hợi", "Tỵ", "Dần", "Thân"]); // 8.27 (sách in nhầm "Tân" = Thân)
const REF_KIEP_SAT = grp([["Tỵ", "Dậu", "Sửu"], ["Hợi", "Mão", "Mùi"], ["Dần", "Ngọ", "Tuất"], ["Thân", "Tý", "Thìn"]], ["Dần", "Thân", "Hợi", "Tỵ"]); // 8.28
const REF_PHA_TOAI = grp([["Tý", "Ngọ", "Mão", "Dậu"], ["Dần", "Thân", "Tỵ", "Hợi"], ["Thìn", "Tuất", "Sửu", "Mùi"]], ["Tỵ", "Dậu", "Sửu"]); // 8.29
const REF_HOA_CAI = grp([["Tỵ", "Dậu", "Sửu"], ["Hợi", "Mão", "Mùi"], ["Dần", "Ngọ", "Tuất"], ["Thân", "Tý", "Thìn"]], ["Sửu", "Mùi", "Tuất", "Thìn"]); // 8.30
const REF_CO_QUA: Record<number, [number, number]> = {}; // 8.25
for (const [g, co, qua] of [
  [["Hợi", "Tý", "Sửu"], "Dần", "Tuất"], [["Dần", "Mão", "Thìn"], "Tỵ", "Sửu"],
  [["Tỵ", "Ngọ", "Mùi"], "Thân", "Thìn"], [["Thân", "Dậu", "Tuất"], "Hợi", "Mùi"],
] as [string[], string, string][]) g.forEach((x) => (REF_CO_QUA[b(x)] = [b(co), b(qua)]));
const REF_HOA_LINH_START = grp([["Dần", "Ngọ", "Tuất"], ["Thân", "Tý", "Thìn"], ["Tỵ", "Dậu", "Sửu"], ["Hợi", "Mão", "Mùi"]], ["Sửu", "Dần", "Mão", "Dậu"]); // 8.6.3 (Hợi Mão Mùi = Dậu, xem ghi chú trong viet-stars.ts)
const REF_LINH_START = grp([["Dần", "Ngọ", "Tuất"], ["Thân", "Tý", "Thìn"], ["Tỵ", "Dậu", "Sửu"], ["Hợi", "Mão", "Mùi"]], ["Mão", "Tuất", "Tuất", "Tuất"]);
// 8.37: Tuần theo "tuần" 10 năm (Giáp ở chi nào), Triệt theo can
const REF_TRIET: [string, string][] = [["Thân", "Dậu"], ["Ngọ", "Mùi"], ["Thìn", "Tỵ"], ["Dần", "Mão"], ["Tý", "Sửu"]]; // Giáp Kỷ | Ất Canh | Bính Tân | Đinh Nhâm | Mậu Quý
const REF_TUAN: Record<string, [string, string]> = { Tý: ["Tuất", "Hợi"], Tuất: ["Thân", "Dậu"], Thân: ["Ngọ", "Mùi"], Ngọ: ["Thìn", "Tỵ"], Thìn: ["Dần", "Mão"], Dần: ["Tý", "Sửu"] }; // theo chi của năm Giáp trong tuần
// 7. Lập cục: hàng = nhóm cung Mệnh, cột = can (Giáp Kỷ | Ất Canh | Bính Tân | Đinh Nhâm | Mậu Quý)
const REF_CUC_ROWS: [string[], number[]][] = [
  [["Tý", "Sửu"], [2, 6, 5, 3, 4]],
  [["Dần", "Mão", "Tuất", "Hợi"], [6, 5, 3, 4, 2]],
  [["Thìn", "Tỵ"], [3, 4, 2, 6, 5]],
  [["Ngọ", "Mùi"], [5, 3, 4, 2, 6]],
  [["Thân", "Dậu"], [4, 2, 6, 5, 3]],
];
const CUC_NAME: Record<string, number> = { "Thủy Nhị Cục": 2, "Mộc Tam Cục": 3, "Kim Tứ Cục": 4, "Thổ Ngũ Cục": 5, "Hỏa Lục Cục": 6 };
const TRANG_SINH_START: Record<number, number> = { 2: b("Thân"), 3: b("Hợi"), 4: b("Tỵ"), 5: b("Thân"), 6: b("Dần") }; // 8.5
const RING_TRANG_SINH = ["Tràng Sinh", "Mộc Dục", "Quan Đới", "Lâm Quan", "Đế Vượng", "Suy", "Bệnh", "Tử", "Mộ", "Tuyệt", "Thai", "Dưỡng"];
const RING_BAC_SI = ["Bác Sĩ", "Lực Sĩ", "Thanh Long", "Tiểu Hao", "Tướng Quân", "Tấu Thư", "Phi Liêm", "Hỷ Thần", "Bệnh Phù", "Đại Hao", "Phục Binh", "Quan Phủ"];
const RING_THAI_TUE = ["Thái Tuế", "Thiếu Dương", "Tang Môn", "Thiếu Âm", "Quan Phù", "Tử Phù", "Tuế Phá", "Long Đức", "Bạch Hổ", "Phúc Đức", "Điếu Khách", "Trực Phù"];
// 8.23 Tứ Hóa (Lộc, Quyền, Khoa, Kỵ). Chú ý: bảng in trong sách ghi Tân-Quyền = "Thiên Lương" nhưng lá số mẫu 2 và 4
// (cả hai năm Tân) đặt Hóa Quyền cùng cung Thái Dương → dùng Thái Dương (trùng iztro và mọi bảng khác).
const REF_TU_HOA: string[][] = [
  ["Liêm Trinh", "Phá Quân", "Vũ Khúc", "Thái Dương"],
  ["Thiên Cơ", "Thiên Lương", "Tử Vi", "Thái Âm"],
  ["Thiên Đồng", "Thiên Cơ", "Văn Xương", "Liêm Trinh"],
  ["Thái Âm", "Thiên Đồng", "Thiên Cơ", "Cự Môn"],
  ["Tham Lang", "Thái Âm", "Hữu Bật", "Thiên Cơ"],
  ["Vũ Khúc", "Tham Lang", "Thiên Lương", "Văn Khúc"],
  ["Thái Dương", "Vũ Khúc", "Thái Âm", "Thiên Đồng"],
  ["Cự Môn", "Thái Dương", "Văn Khúc", "Văn Xương"],
  ["Thiên Lương", "Tử Vi", "Tả Phù", "Vũ Khúc"],
  ["Phá Quân", "Cự Môn", "Thái Âm", "Tham Lang"],
];
const MUTAGEN_KEYS = ["Lộc", "Quyền", "Khoa", "Kỵ"];

type A = ReturnType<typeof computeAstrolabe>;

/** Tên sao → chỉ số chi (Tý = 0) trên lá số app. */
function starMap(a: A): Map<string, number> {
  const m = new Map<string, number>();
  for (const p of a.palaces) {
    for (const s of [...p.majorStars, ...p.minorStars, ...p.adjectiveStars] as { name: string }[]) m.set(s.name, b(p.earthlyBranch));
  }
  return m;
}
function count(a: A, name: string) {
  return a.palaces.reduce((n, p) => n + ([...p.majorStars, ...p.minorStars, ...p.adjectiveStars] as { name: string }[]).filter((s) => s.name === name).length, 0);
}
const ringAt = (a: A, field: "changsheng12" | "boshi12" | "jiangqian12" | "suiqian12") =>
  new Map(a.palaces.map((p) => [(p as unknown as Record<string, string>)[field], b(p.earthlyBranch)]));

function lunarChart(year: number, m: number, d: number, h: number, gender: "male" | "female"): { a: A; stem: number; branch: number; female: boolean } {
  const input: BirthInput = { name: "t", gender, calendar: "lunar", date: `${year}-${m}-${d}`, timeIndex: h };
  const a = computeAstrolabe(input);
  const y = (a as unknown as { rawDates: { chineseDate: { yearly: [string, string] } } }).rawDates.chineseDate.yearly;
  return { a, stem: HAN.indexOf(y[0]), branch: HB.indexOf(y[1]), female: gender === "female" };
}

describe("lá số mẫu trong Tân Biên (tr. 272–275): phụ tinh + 4 vòng khớp sách", () => {
  it.each(TAN_BIEN_CHARTS.map((c) => [c.id, c] as const))("lá số mẫu %i", (_id, c) => {
    const a = computeAstrolabe({ name: "t", gender: c.input.gender, calendar: "lunar", date: c.input.lunarDate, timeIndex: c.input.timeIndex });
    expect(String(a.chineseDate).startsWith(c.chinese)).toBe(true);
    expect(a.fiveElementsClass).toBe(c.cuc);
    const SKIP = new Set(["Quan Phù", "Quan Phủ", "Thiếu Dương"]); // sách in lẫn tên hai vòng
    // Lưu Hà không có trong fixture: lá số mẫu 2 và 4 (năm Tân) vẽ Lưu Hà ở Thìn, lệch bảng 8.31 (Tân → Mão) — lỗi dàn trang, test Lưu Hà ở bài quét 10 can.
    for (const p of a.palaces) {
      const bookName = p.name === "Tử Nữ" ? "Tử Tức" : p.name;
      const expected = c.stars[bookName];
      expect(expected, `thiếu cung ${bookName} trong fixture`).toBeTruthy();
      const have = new Set<string>([
        ...[...p.minorStars, ...p.adjectiveStars].map((s) => s.name as string),
        p.changsheng12, p.boshi12, p.suiqian12,
      ]);
      for (const s of [...p.majorStars, ...p.minorStars, ...p.adjectiveStars]) if (s.mutagen) have.add("Hóa " + s.mutagen);
      for (const s of expected) {
        if (SKIP.has(s)) continue;
        expect(have.has(s), `lá số ${c.id} cung ${bookName}: sách có ${s}`).toBe(true);
      }
    }
  });
});

describe("quét nhiều lá số: mọi phụ tinh + 4 vòng theo đúng bảng Tân Biên", () => {
  const cases: [number, number, number, number, "male" | "female"][] = [];
  for (let y = 1912; y <= 2024; y += 11) { // bước 11 năm để quét đủ 10 can × 12 chi
    for (const m of [3, 6, 11]) {
      for (const d of [10, 28]) {
        for (const h of [0, 4, 9, 11]) {
          cases.push([y, m, d, h, (y + m + d + h) % 2 === 0 ? "male" : "female"]);
        }
      }
    }
  }
  it("Lưu Hà đủ 10 can (bảng 8.31, Tân → Mão)", () => {
    for (let y = 1990; y < 2000; y++) {
      const { a, stem } = lunarChart(y, 6, 10, 4, "male");
      expect(starMap(a).get("Lưu Hà")).toBe(REF_LUU_HA[stem]);
    }
    expect(BR[REF_LUU_HA[7]]).toBe("Mão");
  });
  it(`${cases.length} lá số`, () => {
    const problems: string[] = [];
    const chk = (cond: boolean, msg: string) => { if (!cond && problems.length < 25) problems.push(msg); };
    for (const [y, m, d, h, g] of cases) {
      const { a, stem, branch, female } = lunarChart(y, m, d, h, g);
      const id = `${y}-${m}-${d} h${h} ${g} (${STEMS[stem]} ${BR[branch]})`;
      const S = starMap(a);
      const at = (n: string) => S.get(n);
      const dirA = (stem % 2 === 0) !== female; // dương nam / âm nữ → thuận
      const dir = dirA ? 1 : -1;
      const m0 = m12(2 + m - 1);                  // cung tháng sinh (Dần = tháng Giêng)
      const menh = m12(m0 - h), than = m12(m0 + h);
      const palName = (n: string) => b(a.palaces.find((p) => p.name === n)!.earthlyBranch);
      chk(palName("Mệnh") === menh, `${id}: Mệnh`);
      chk(b(a.earthlyBranchOfBodyPalace) === than, `${id}: Thân`);
      const row = REF_CUC_ROWS.find(([gp]) => gp.includes(BR[menh]))!;
      chk(CUC_NAME[a.fiveElementsClass] === row[1][stem % 5], `${id}: Cục ${a.fiveElementsClass}`);
      const loc = REF_LOC_TON[stem];
      chk(at("Lộc Tồn") === loc, `${id}: Lộc Tồn`);
      chk(at("Kình Dương") === m12(loc + 1) && at("Đà La") === m12(loc - 1), `${id}: Kình/Đà`);
      chk(at("Quốc Ấn") === m12(loc + 8) && at("Đường Phù") === m12(loc - 7), `${id}: Quốc Ấn/Đường Phù`);
      chk(at("Lưu Niên Văn Tinh") === REF_VAN_TINH[stem] && at("Lưu Niên Văn Tinh") === m12(loc + 3), `${id}: Lưu Niên Văn Tinh`);
      chk(at("Thiên Trù") === REF_THIEN_TRU[stem], `${id}: Thiên Trù`);
      // 8.10: Giáp–Mậu Sửu/Mùi, Ất–Kỷ Tý/Thân, Canh–Tân Ngọ/Dần (chủ dự án chốt theo sách, khác iztro ở can Canh), Bính–Đinh, Nhâm–Quý
      chk(at("Thiên Khôi") === b(REF_KHOI_VIET[stem][0]) && at("Thiên Việt") === b(REF_KHOI_VIET[stem][1]), `${id}: Khôi/Việt`);
      chk(at("Thiên Quan") === b(REF_QUAN_PHUC[stem][0]) && at("Thiên Phúc") === b(REF_QUAN_PHUC[stem][1]), `${id}: Quan/Phúc`);
      // theo chi năm
      chk(at("Đào Hoa") === REF_DAO_HOA[branch], `${id}: Đào Hoa`);
      chk(at("Thiên Mã") === REF_THIEN_MA[branch], `${id}: Thiên Mã`);
      chk(at("Kiếp Sát") === REF_KIEP_SAT[branch] && count(a, "Kiếp Sát") === 1, `${id}: Kiếp Sát (sao riêng)`);
      chk(at("Lưu Hà") === REF_LUU_HA[stem] && count(a, "Lưu Hà") === 1, `${id}: Lưu Hà`);
      for (const n of ["Thiên Vu", "Thiên Nguyệt", "Âm Sát", "Tướng Tinh", "Phan Án", "Tuế Dịch", "Tức Thần", "Tai Sát", "Thiên Sát", "Chỉ Bối", "Nguyệt Sát", "Vong Thần"]) chk(count(a, n) === 0, `${id}: còn ${n}`);
      chk(a.palaces.every((p) => !(p as unknown as { jiangqian12?: string }).jiangqian12), `${id}: còn vòng Tướng Tiền`);
      chk(at("Phá Toái") === REF_PHA_TOAI[branch], `${id}: Phá Toái`);
      chk(at("Hoa Cái") === REF_HOA_CAI[branch], `${id}: Hoa Cái`);
      chk(at("Cô Thần") === REF_CO_QUA[branch][0] && at("Quả Tú") === REF_CO_QUA[branch][1], `${id}: Cô/Quả`);
      chk(at("Long Trì") === m12(4 + branch) && at("Phượng Các") === m12(10 - branch), `${id}: Long/Phượng`);
      chk(at("Thiên Khốc") === m12(6 - branch) && at("Thiên Hư") === m12(6 + branch), `${id}: Khốc/Hư`);
      chk(at("Thiên Đức") === m12(9 + branch) && at("Nguyệt Đức") === m12(5 + branch), `${id}: Thiên/Nguyệt Đức`);
      chk(at("Hồng Loan") === m12(3 - branch) && at("Thiên Hỷ") === m12(9 - branch), `${id}: Hồng/Hỷ`);
      chk(at("Thiên Không") === m12(branch + 1), `${id}: Thiên Không`);
      chk(at("Giải Thần") === m12(10 - branch) && count(a, "Giải Thần") === 1 && count(a, "Niên Giải") === 0, `${id}: Giải Thần = cung Phượng Các`);
      chk(at("Thiên Tài") === m12(menh + branch) && at("Thiên Thọ") === m12(than + branch), `${id}: Tài/Thọ`);
      // theo tháng / giờ / ngày
      chk(at("Tả Phù") === m12(4 + m - 1) && at("Hữu Bật") === m12(10 - (m - 1)), `${id}: Tả/Hữu`);
      chk(at("Văn Xương") === m12(10 - h) && at("Văn Khúc") === m12(4 + h), `${id}: Xương/Khúc`);
      chk(at("Địa Kiếp") === m12(11 + h) && at("Địa Không") === m12(11 - h), `${id}: Kiếp/Không`);
      chk(at("Thiên Hình") === m12(9 + m - 1) && at("Thiên Riêu") === m12(1 + m - 1) && at("Thiên Y") === at("Thiên Riêu"), `${id}: Hình/Riêu/Y`);
      chk(at("Thiên Giải") === m12(8 + m - 1) && at("Địa Giải") === m12(7 + m - 1), `${id}: Thiên/Địa Giải`);
      chk(at("Thai Phụ") === m12(6 + h) && at("Phong Cáo") === m12(2 + h), `${id}: Thai/Cáo`);
      chk(at("Tam Thai") === m12(4 + m - 1 + d - 1) && at("Bát Tọa") === m12(10 - (m - 1) - (d - 1)), `${id}: Tam Thai/Bát Tọa`);
      const quang = m12(10 - h + d - 1 - 1);
      chk(at("Ân Quang") === quang && at("Thiên Quý") === m12(4 + h - (d - 1) + 1), `${id}: Ân Quang/Thiên Quý`);
      chk(at("Đẩu Quân") === m12(branch - (m - 1) + h), `${id}: Đẩu Quân`);
      chk(at("Thiên La") === b("Thìn") && at("Địa Võng") === b("Tuất"), `${id}: La Võng`);
      chk(at("Thiên Thương") === palName("Nô Bộc") && at("Thiên Sứ") === palName("Tật Ách"), `${id}: Thương/Sứ`);
      // Hỏa / Linh
      const hs = REF_HOA_LINH_START[branch], ls = REF_LINH_START[branch];
      chk(at("Hỏa Tinh") === m12(hs + dir * h) && at("Linh Tinh") === m12(ls - dir * h), `${id}: Hỏa/Linh (dirA=${dirA})`);
      // sao không thuộc Tân Biên mà iztro an thì bị bỏ nếu trùng tên / sai nghĩa
      chk(!a.palaces.some((p) => p.adjectiveStars.some((s) => s.name === "Phi Liêm")), `${id}: còn Phi Liêm phụ tinh`);
      // Tuần / Triệt
      const giapBranch = m12(branch - stem);
      const tuan = REF_TUAN[BR[giapBranch]];
      const triet = REF_TRIET[stem % 5];
      const where = (n: string) => a.palaces.filter((p) => p.adjectiveStars.some((s) => s.name === n)).map((p) => p.earthlyBranch).sort();
      chk(JSON.stringify(where("Tuần")) === JSON.stringify([...tuan].sort()), `${id}: Tuần ${where("Tuần")} vs ${tuan}`);
      chk(JSON.stringify(where("Triệt")) === JSON.stringify([...triet].sort()), `${id}: Triệt ${where("Triệt")} vs ${triet}`);
      // 4 vòng
      const bs = ringAt(a, "boshi12"), cs = ringAt(a, "changsheng12"), sq = ringAt(a, "suiqian12");
      RING_BAC_SI.forEach((n, k) => chk(bs.get(n) === m12(loc + dir * k), `${id}: Bác Sĩ ring ${n}`));
      const cucN = CUC_NAME[a.fiveElementsClass];
      RING_TRANG_SINH.forEach((n, k) => chk(cs.get(n) === m12(TRANG_SINH_START[cucN] + dir * k), `${id}: Tràng Sinh ring ${n}`));
      RING_THAI_TUE.forEach((n, k) => chk(sq.get(n) === m12(branch + k), `${id}: Thái Tuế ring ${n}`));
      // Tứ Hóa (Hóa gốc iztro tính)
      REF_TU_HOA[stem].forEach((starName, k) => {
        const holder = a.palaces.flatMap((p) => [...p.majorStars, ...p.minorStars, ...p.adjectiveStars]).find((s) => s.name === starName);
        chk(holder?.mutagen === MUTAGEN_KEYS[k], `${id}: Hóa ${MUTAGEN_KEYS[k]} ở ${starName} (có ${holder?.mutagen})`);
      });
      // Đại hạn: số Cục ở Mệnh, +10 mỗi cung, dương nam âm nữ thuận / âm nam dương nữ nghịch
      for (let k = 0; k < 12; k++) {
        const p = a.palaces.find((x) => b(x.earthlyBranch) === m12(menh + dir * k))!;
        chk(p.decadal.range[0] === cucN + 10 * k && p.decadal.range[1] === cucN + 10 * k + 9, `${id}: Đại hạn cung ${k}`);
      }
    }
    expect(problems).toEqual([]);
  }, 120_000);
});

describe("Tứ Hóa 10 can theo Tân Biên 8.23", () => {
  it("bảng phi hóa (STEM_TO_MUTAGEN_STARS) = bảng sách, đúng thứ tự Lộc Quyền Khoa Kỵ cho cả 10 can", async () => {
    const { resolveOutgoingPhiHoa, computeAstrolabe: ca } = await import("@/lib/iztro-service");
    // mỗi can: lấy một cung có đúng can đó rồi đọc 4 sao đích
    const a = ca({ name: "t", gender: "male", calendar: "solar", date: "1990-7-15", timeIndex: 3 });
    const seen = new Set<string>();
    for (const p of a.palaces) {
      if (seen.has(p.heavenlyStem)) continue;
      seen.add(p.heavenlyStem);
      const stem = STEMS.indexOf(p.heavenlyStem);
      expect(resolveOutgoingPhiHoa(a, p).map((o) => o.starName)).toEqual(REF_TU_HOA[stem]);
    }
    expect(seen.size).toBe(10);
  });
});

describe("hạn theo Tân Biên 10", () => {
  const START: Record<number, number> = {};
  for (const [g, s] of [[["Dần", "Ngọ", "Tuất"], "Thìn"], [["Thân", "Tý", "Thìn"], "Tuất"], [["Tỵ", "Dậu", "Sửu"], "Mùi"], [["Hợi", "Mão", "Mùi"], "Sửu"]] as [string[], string][]) {
    g.forEach((x) => (START[b(x)] = b(s)));
  }
  it("Tiểu hạn: Dần Ngọ Tuất khởi Thìn, Thân Tý Thìn khởi Tuất, Tỵ Dậu Sửu khởi Mùi, Hợi Mão Mùi khởi Sửu; nam thuận, nữ nghịch", () => {
    const bad: string[] = [];
    for (const gender of ["male", "female"] as const) {
      for (let y = 1950; y < 1962; y++) { // đủ 12 chi
        const a = computeAstrolabe({ name: "t", gender, calendar: "solar", date: `${y}-7-15`, timeIndex: 3 });
        const yr = (a as unknown as { rawDates: { chineseDate: { yearly: [string, string] } } }).rawDates.chineseDate.yearly;
        const br = HB.indexOf(yr[1]);
        for (let k = 0; k < 12; k++) {
          const h = a.horoscope(new Date(y + k, 8, 15));
          const exp = m12(START[br] + (gender === "female" ? -k : k));
          const got = a.palaces[h.age.index].earthlyBranch;
          if (BR[exp] !== got) bad.push(`${gender} ${y} +${k}: ${BR[exp]} vs ${got}`);
        }
      }
    }
    expect(bad).toEqual([]);
  }, 60_000);
  it("Lưu niên (Lưu Thái Tuế) nằm ở cung có chi của năm xem", () => {
    const a = computeAstrolabe({ name: "t", gender: "male", calendar: "solar", date: "1990-7-15", timeIndex: 3 });
    for (let y = 2000; y < 2012; y++) {
      const h = a.horoscope(new Date(y, 8, 15));
      expect(a.palaces[h.yearly.index].earthlyBranch).toBe(BR[(y - 4) % 12]);
    }
  });
});

describe("không còn tên sao không thuộc Tân Biên gây nhầm", () => {
  it("không còn 'Niên Giải'; Giải Thần luôn cùng Phượng Các; addVietStars gọi lại không nhân đôi", () => {
    const a = computeAstrolabe({ name: "t", gender: "male", calendar: "solar", date: "1990-5-17", timeIndex: 5 });
    const before = JSON.stringify(a.palaces.map((p) => [p.minorStars.map((s) => s.name), p.adjectiveStars.map((s) => s.name)]));
    addVietStars(a);
    addVietStars(a);
    expect(JSON.stringify(a.palaces.map((p) => [p.minorStars.map((s) => s.name), p.adjectiveStars.map((s) => s.name)]))).toBe(before);
    expect(count(a, "Niên Giải")).toBe(0);
    expect(count(a, "Giải Thần")).toBe(1);
  });
});
