/**
 * Đắc cách bổ sung (đợt 2): 34 luật kinh_dien / ky_cach theo Tân Biên (mục 19.x Phân Cục, 3.31, 4.2.x phú).
 * Mỗi luật có lá số thật khớp đúng cung (tìm bằng quét ngày sinh, cùng đường an sao với app) và lá số không khớp.
 * Lá số mẫu phụ thuộc bảng độ sáng và thuật toán an sao hiện hành.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { computeAstrolabe, type BirthInput } from "@/lib/iztro-service";
import { ruleMatchesPalace, type AstrolabeLike, type CachCucRule } from "@/lib/cach-cuc-engine";

type Row = CachCucRule & { vi_label: string; name: string; tier?: string; cach_type?: string; authored_by?: string; ly_do_loai?: string; modifiers?: { ghi_chu?: string }; viet_source?: string | null };
const ROWS: Row[] = readFileSync(resolve(__dirname, "../content/cach_cuc.jsonl"), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
const RULE = (name: string): Row => {
  const r = ROWS.find((x) => x.name === name);
  if (!r) throw new Error(`thiếu luật ${name}`);
  return r;
};

type Born = [number, number, number, number, "male" | "female"];
const input = ([y, m, d, h, g]: Born): BirthInput => ({
  name: "x", gender: g, calendar: "solar", date: `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`, timeIndex: h,
});
const chartOf = (b: Born) => computeAstrolabe(input(b)) as unknown as AstrolabeLike;
const matches = (name: string, a: AstrolabeLike) =>
  a.palaces.filter((p) => ruleMatchesPalace(RULE(name), a, p.earthlyBranch)).map((p) => `${p.earthlyBranch}/${p.name}`);

// [tên luật, sinh khớp, cung khớp (chi/tên cung), sinh không khớp]
const CASES: [string, Born, string, Born][] = [
  ["Nhat Nguyet Giap Tai Tham Vu", [1960, 1, 8, 3, "male"], "Sửu/Điền Trạch", [1960, 3, 21, 8, "male"]], // ~5.40%
  ["Nhat Nguyet Giap Tai Phu", [1960, 3, 21, 8, "male"], "Mùi/Mệnh", [1960, 1, 8, 3, "male"]], // ~3.47%
  ["Cu Co Mao Dau", [1960, 1, 21, 2, "male"], "Mão/Quan Lộc", [1960, 1, 8, 3, "male"]], // ~2.94%
  ["Van Tinh Am Cung Xuong Toa", [1960, 6, 8, 0, "male"], "Tuất/Quan Lộc", [1960, 1, 8, 3, "male"]], // ~2.78%
  ["Van Tinh Am Cung Khuc Toa", [1960, 4, 8, 0, "male"], "Thìn/Mệnh", [1960, 1, 8, 3, "male"]], // ~2.74%
  ["Quyen Loc Sinh Phung", [1971, 10, 8, 5, "male"], "Thân/Quan Lộc", [1960, 1, 8, 3, "male"]], // ~0.04%
  ["Khoa Minh Loc Am", [1961, 9, 8, 8, "male"], "Tý/Mệnh", [1960, 1, 8, 3, "male"]], // ~1.02%
  ["Loc Minh Khoa Am", [1961, 6, 8, 2, "male"], "Mùi/Quan Lộc", [1960, 1, 8, 3, "male"]], // ~1.12%
  ["Tai An Giap Loc", [1960, 2, 21, 6, "male"], "Thân/Mệnh", [1960, 1, 8, 3, "male"]], // ~1.74%
  ["Quyen Loc Trung Phung", [1960, 1, 21, 9, "male"], "Thìn/Mệnh", [1960, 1, 8, 3, "male"]], // ~6.68%
  ["Khoa Loc Tuan Phung", [1960, 2, 8, 4, "male"], "Tuất/Mệnh", [1960, 1, 8, 3, "male"]], // ~5.71%
  ["Khoa Loc Giap", [1960, 2, 8, 1, "male"], "Sửu/Mệnh", [1960, 1, 8, 3, "male"]], // ~1.28%
  ["Khoa Menh Quyen Trieu", [1961, 5, 8, 0, "male"], "Thìn/Mệnh", [1960, 1, 8, 3, "male"]], // ~1.88%
  ["Quyen Khoc Dong Cung", [1960, 8, 21, 2, "male"], "Ngọ/Mệnh", [1960, 1, 8, 3, "male"]], // ~0.72%
  ["Hoa Loc Ty Ngo", [1960, 2, 8, 2, "male"], "Tý/Mệnh", [1960, 1, 8, 3, "male"]], // ~1.35%
  ["Hoa Loc Dan Mao", [1960, 2, 21, 11, "male"], "Mão/Mệnh", [1960, 1, 8, 3, "male"]], // ~1.74%
  ["Hoa Loc Cung Loc Ton", [1960, 1, 21, 1, "male"], "Tý/Mệnh", [1960, 1, 8, 3, "male"]], // ~1.38%
  ["Hoa Loc Cung Loc Liem", [1963, 2, 8, 10, "male"], "Thìn/Mệnh", [1960, 1, 8, 3, "male"]], // ~0.62%
  ["Tham Vu Loc Mo Cung", [1968, 5, 21, 4, "male"], "Sửu/Mệnh", [1960, 1, 8, 3, "male"]], // ~0.25%
  ["Song Loc Trung Phung Ton Toa", [1960, 2, 8, 6, "male"], "Thân/Mệnh", [1960, 1, 8, 3, "male"]], // ~2.35%
  ["Song Loc Trung Phung Hoa Toa", [1960, 2, 8, 2, "male"], "Tý/Mệnh", [1960, 1, 8, 3, "male"]], // ~2.36%
  ["Tu Vi Ngo Vo Hinh Da", [1960, 6, 8, 0, "male"], "Ngọ/Mệnh", [1960, 1, 8, 3, "male"]], // ~0.69%
  ["Tu Vi Ta Huu Dong Cung", [1967, 5, 21, 10, "male"], "Mùi/Mệnh", [1960, 1, 8, 3, "male"]], // ~0.12%
  ["Ho Ham Kiem", [1960, 7, 8, 5, "male"], "Dần/Mệnh", [1960, 1, 8, 3, "male"]], // ~0.70%
  ["Xuong Khuc Giap Tri", [1960, 10, 8, 8, "male"], "Sửu/Mệnh", [1960, 1, 8, 3, "male"]], // ~0.75%
  ["Van Tinh Cung Chieu", [1960, 2, 8, 8, "male"], "Ngọ/Mệnh", [1960, 1, 8, 3, "male"]], // ~4.47%
  ["Xuong Vu Dong Cung", [1963, 10, 21, 11, "male"], "Hợi/Mệnh", [1960, 1, 8, 3, "male"]], // ~0.36%
  ["Khuc Vu Dong Cung", [1962, 4, 8, 6, "male"], "Tuất/Mệnh", [1960, 1, 8, 3, "male"]], // ~0.36%
  ["Loc Ton Ty Ngo", [1960, 1, 8, 1, "male"], "Ngọ/Thiên Di", [1960, 1, 8, 3, "male"]], // ~5.00%
  ["Loc Ton Hoi", [1962, 2, 8, 3, "male"], "Hợi/Mệnh", [1960, 1, 8, 3, "male"]], // ~0.83%
  ["Ta Huu Dong Cung Sau Mui", [1960, 5, 8, 10, "male"], "Mùi/Mệnh", [1960, 1, 8, 3, "male"]], // ~1.39%
  ["Co Luong Thin Tuat", [1960, 2, 21, 10, "male"], "Thìn/Mệnh", [1960, 1, 8, 3, "male"]], // ~1.35%
  ["Dong Luong Dan Than", [1960, 2, 21, 6, "male"], "Thân/Mệnh", [1960, 1, 8, 3, "male"]], // ~1.28%
  ["Vu Khuc Dan Than Loc Quyen", [1964, 9, 21, 7, "male"], "Dần/Mệnh", [1960, 1, 8, 3, "male"]], // ~0.11%
];

describe("đắc cách bổ sung: dữ liệu", () => {
  const MINE = ROWS.filter((r) => r.authored_by === "dac-cach-2026-12");
  it("34 luật, đều kinh_dien + ky_cach, có lý do loại và nguồn Tân Biên", () => {
    expect(MINE.length).toBe(CASES.length);
    for (const r of MINE) {
      expect(r.tier, r.name).toBe("kinh_dien");
      expect(r.cach_type, r.name).toBe("ky_cach");
      expect((r.ly_do_loai ?? "").length, r.name).toBeGreaterThanOrEqual(20);
      expect(r.modifiers?.ghi_chu ?? "", r.name).toMatch(/Tân Biên/);
      expect(r.viet_source ?? "", r.name).toMatch(/Tân Biên/);
    }
  });
  it("tên (name) và nhãn (vi_label) của luật mới không trùng dòng nào khác", () => {
    for (const r of MINE) {
      expect(ROWS.filter((x) => x.name === r.name).length, r.name).toBe(1);
      expect(ROWS.filter((x) => x.vi_label === r.vi_label).length, r.vi_label).toBe(1);
    }
  });
});

describe("đắc cách bổ sung: lá số thật khớp / không khớp", () => {
  for (const [name, pos, at, neg] of CASES) {
    it(name, () => {
      expect(matches(name, chartOf(pos))).toContain(at);
      expect(matches(name, chartOf(neg))).toEqual([]);
    });
  }
});

describe("đắc cách bổ sung: điều kiện loại trừ và vị trí", () => {
  it("Tử Vi cư Ngọ vô Hình Đà: Tử Vi Mệnh Ngọ có Kình Dương hoặc Đà La cùng cung thì không thành", () => {
    const ok = chartOf([1960, 6, 8, 0, "male"]);
    expect(matches("Tu Vi Ngo Vo Hinh Da", ok)).toContain("Ngọ/Mệnh");
    for (const b of [[1966, 6, 8, 11, "male"], [1966, 7, 8, 0, "male"]] as Born[]) {
      const a = chartOf(b);
      const menh = a.palaces.find((p) => p.name === "Mệnh")!;
      expect(menh.earthlyBranch).toBe("Ngọ");
      expect(menh.majorStars.some((s) => s.name === "Tử Vi")).toBe(true);
      expect([...menh.minorStars, ...menh.adjectiveStars].some((s) => s.name === "Kình Dương" || s.name === "Đà La")).toBe(true);
      expect(matches("Tu Vi Ngo Vo Hinh Da", a)).not.toContain("Ngọ/Mệnh");
    }
  });
  it("Văn Tinh ám củng: hai bản tọa/chiếu không cùng khớp một cung", () => {
    const a = chartOf([1960, 6, 8, 0, "male"]);
    const x = matches("Van Tinh Am Cung Xuong Toa", a);
    const k = matches("Van Tinh Am Cung Khuc Toa", a);
    for (const c of x) expect(k).not.toContain(c);
  });
  it("Khoa Lộc giáp Mệnh: Mệnh không tự mang Hóa Khoa hay Hóa Lộc", () => {
    const [name, pos] = CASES.find((c) => c[0] === "Khoa Loc Giap")!;
    const a = chartOf(pos);
    const menh = a.palaces.find((p) => p.name === "Mệnh")!;
    const own = [...menh.majorStars, ...menh.minorStars, ...menh.adjectiveStars].map((s) => s.mutagen);
    expect(matches(name, a)).toContain(`${menh.earthlyBranch}/Mệnh`);
    expect(own.some((m) => m === "Khoa" || m === "Lộc")).toBe(false);
  });
});
