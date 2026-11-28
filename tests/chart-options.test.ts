import { describe, expect, it } from "vitest";
import { computeAstrolabe, type BirthInput } from "@/lib/iztro-service";

const base: BirthInput = { name: "A", gender: "male", calendar: "solar", date: "1995-8-16", timeIndex: 2 };
const sig = (i: BirthInput) => {
  const a = computeAstrolabe(i);
  return `${a.chineseDate}|${a.earthlyBranchOfSoulPalace}|${a.fiveElementsClass}`;
};

describe("ChartOptions", () => {
  it("không có options = mặc định cũ (Mệnh tại Ngọ, Mộc Tam Cục)", () => {
    const a = computeAstrolabe(base);
    expect(a.earthlyBranchOfSoulPalace).toBe("Ngọ");
    expect(a.fiveElementsClass).toBe("Mộc Tam Cục");
  });

  it("yearDivide: sinh giữa Lập Xuân và Tết đổi năm can chi", () => {
    // 2024: Lập Xuân 4/2, Tết 10/2 → sinh 6/2/2024
    const i: BirthInput = { ...base, date: "2024-2-6" };
    const exact = String(computeAstrolabe(i).chineseDate).split(" ")[0];
    const normal = String(computeAstrolabe({ ...i, options: { yearDivide: "normal" } }).chineseDate).split(" ")[0];
    expect(exact).not.toBe(normal);
  });

  it("dayDivide: giờ Tý muộn đổi ngày theo tuỳ chọn", () => {
    const i: BirthInput = { ...base, timeIndex: 12 };
    expect(sig(i)).not.toBe(sig({ ...i, options: { dayDivide: "current" } }));
  });

  it("horoscope() dùng đúng config của lá số dù vừa an lá số khác", () => {
    const i: BirthInput = { ...base, date: "1990-2-1" };
    const a = computeAstrolabe(i);
    const before = a.horoscope("2025-2-1").yearly.heavenlyStem;
    computeAstrolabe({ ...i, options: { horoscopeDivide: "normal" } });
    expect(a.horoscope("2025-2-1").yearly.heavenlyStem).toBe(before);
  });
});
