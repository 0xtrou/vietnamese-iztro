import { calculateCanXuongFromBirthInput } from "@/lib/can-xuong";
import { describe, expect, it } from "vitest";
import { computeAstrolabe, validateBirthInput, type Astrolabe, type BirthInput } from "@/lib/iztro-service";

const base: BirthInput = { name: "A", gender: "female", calendar: "solar", date: "2024-2-10", timeIndex: 0 };

// So sau khi an sao Việt. Giữ riêng ngày dân sự và nhãn giờ của từng đầu vào.
function natal(a: Astrolabe) {
  return {
    year: a.chineseDate.split(" - ")[0],
    menh: a.earthlyBranchOfSoulPalace,
    than: a.earthlyBranchOfBodyPalace,
    cuc: a.fiveElementsClass,
    thanChu: a.body,
    palaces: a.palaces.map(p => ({
      name: p.name, branch: p.earthlyBranch, body: p.isBodyPalace,
      stars: [...p.majorStars, ...p.minorStars, ...p.adjectiveStars]
        .map(s => [s.name, s.brightness, s.mutagen]),
    })),
  };
}

describe("Lịch Việt và quy ước lập số của app", () => {
  // Mùng 1 tháng 2 nhuận là 22/3. Giờ Tý: Mệnh và Thân cùng khởi Dần tháng Giêng, đếm thuận.
  // https://lichdo.vn/ngay/22-thang-3-nam-2023/
  it.each([
    ["2023-3-22", 1, "Mão"],
    ["2023-4-5", 15, "Mão"],
    ["2023-4-6", 16, "Thìn"],
    ["2023-4-19", 29, "Thìn"],
  ] as const)("tháng 2 nhuận: %s = ngày %i, Mệnh Thân tại %s", (date, day, branch) => {
    const solar = computeAstrolabe({ ...base, date });
    const lunar = computeAstrolabe({ ...base, calendar: "lunar", date: `2023-2-${day}`, isLeapMonth: true });
    expect(solar.rawDates.lunarDate).toMatchObject({ lunarYear: 2023, lunarMonth: 2, lunarDay: day, isLeap: true });
    expect(natal(solar)).toMatchObject({ year: "Quý Mão", menh: branch, than: branch });
    expect(natal(lunar)).toEqual(natal(solar));
  });

  it("tắt fixLeap: ngày 16 tháng 2 nhuận vẫn an theo tháng 2", () => {
    const a = computeAstrolabe({ ...base, date: "2023-4-6", options: { fixLeap: false } });
    expect(natal(a)).toMatchObject({ menh: "Mão", than: "Mão" });
  });

  it("giao thừa: current giữ năm Quý Mão, mặc định mùng 1 Tết sang Giáp Thìn", () => {
    const eve = computeAstrolabe({ ...base, date: "2024-2-9", timeIndex: 12, options: { dayDivide: "current" } });
    expect(natal(eve)).toMatchObject({ year: "Quý Mão", menh: "Sửu", than: "Sửu" });
    expect(natal(computeAstrolabe(base))).toMatchObject({ year: "Giáp Thìn", menh: "Dần", than: "Dần" });
  });

  // Tân Biên: tháng Giêng khởi Dần, đếm giờ nghịch cho Mệnh, thuận cho Thân.
  it.each([
    [0, "Dần", "Dần"], [1, "Sửu", "Mão"], [2, "Tý", "Thìn"], [3, "Hợi", "Tỵ"],
    [4, "Tuất", "Ngọ"], [5, "Dậu", "Mùi"], [6, "Thân", "Thân"], [7, "Mùi", "Dậu"],
    [8, "Ngọ", "Tuất"], [9, "Tỵ", "Hợi"], [10, "Thìn", "Tý"], [11, "Mão", "Sửu"],
    [12, "Dần", "Dần"],
  ] as const)("tháng Giêng, giờ số %i: Mệnh %s, Thân %s", (timeIndex, menh, than) => {
    for (const gender of ["male", "female"] as const) {
      const a = computeAstrolabe({ ...base, gender, timeIndex });
      expect(a.earthlyBranchOfSoulPalace).toBe(menh);
      expect(a.earthlyBranchOfBodyPalace).toBe(than);
      expect(a.palaces.filter(p => p.isBodyPalace).map(p => p.earthlyBranch)).toEqual([than]);
    }
  });

  // https://amlichvietnam.vn/kien-thuc/lich-am/lich-am-viet-nam-va-trung-quoc
  it("GMT+7: mùng 1 Tết Đinh Hợi là 17/2/2007", () => {
    const a = computeAstrolabe({ ...base, date: "2007-2-17", timeIndex: 6 });
    expect(a.rawDates.lunarDate).toMatchObject({ lunarYear: 2007, lunarMonth: 1, lunarDay: 1, isLeap: false });
  });

  for (const [date, next] of [
    ["2024-2-8", "2024-2-9"],
    ["2024-2-9", "2024-2-10"],
    ["2023-3-21", "2023-3-22"],
    ["2023-4-5", "2023-4-6"],
    ["2023-4-19", "2023-4-20"],
  ]) {
    it(`forward: 23h ${date} an cùng lá số với 0h ${next}`, () => {
      const late = computeAstrolabe({ ...base, date, timeIndex: 12 });
      expect(natal(late)).toEqual(natal(computeAstrolabe({ ...base, date: next })));
    });
  }
});

describe("Đối chiếu lịch GMT+7", () => {
  it.each([
    ["1985-3-21", "1985-2-1", true],
    ["2007-2-17", "2007-1-1", false],
  ] as const)("%s đổi hai chiều, Cân Xương dùng cùng ngày âm", (solar, lunar, isLeapMonth) => {
    const input = { ...base, date: lunar, calendar: "lunar" as const, isLeapMonth };
    const a = computeAstrolabe(input);
    expect(a.solarDate).toBe(solar);
    expect(natal(a)).toEqual(natal(computeAstrolabe({ ...base, date: solar })));
    expect(calculateCanXuongFromBirthInput({ ...base, date: solar }))
      .toEqual(calculateCanXuongFromBirthInput(input));
  });

  it.each([
    [0, 9, "Tân Dậu", "Mậu Tý", ["Thái Dương", "Thiên Lương"]],
    [12, 10, "Nhâm Tuất", "Canh Tý", ["Liêm Trinh", "Phá Quân"]],
  ] as const)("nam 21/09/1996, giờ số %i: an sao ngày %i tháng 8", (timeIndex, lunarDay, day, hour, stars) => {
    const a = computeAstrolabe({ ...base, date: "1996-9-21", gender: "male", timeIndex });
    expect(a.rawDates.lunarDate).toMatchObject({ lunarYear: 1996, lunarMonth: 8, lunarDay, isLeap: false });
    expect(a.chineseDate).toBe(`Bính Tý - Đinh Dậu - ${day} - ${hour}`);
    expect(natal(a)).toMatchObject({ menh: "Dậu", than: "Dậu", cuc: "Hỏa Lục Cục", thanChu: "Hỏa Tinh" });
    expect(a.palaces.find(p => p.name === "Mệnh")?.majorStars.map(s => s.name)).toEqual(stars);
  });
});

it("không lưu ngày 30 tháng thiếu hoặc tháng nhuận không có trong lịch Việt", () => {
  const input = { ...base, calendar: "lunar" as const, date: "2006-12-30" };
  expect(validateBirthInput(input).ok).toBe(false);
  expect(validateBirthInput({ ...input, date: "2006-12-29" }).ok).toBe(true);
  expect(validateBirthInput({ ...input, date: "1985-2-1", isLeapMonth: true }).ok).toBe(true);
  expect(validateBirthInput({ ...input, date: "1985-3-1", isLeapMonth: true }).ok).toBe(false);
});

import { birthTimeIndex } from "@/lib/birth-validate";
it("giờ Việt 24h tách Tý sớm và muộn, đổi chi đúng đầu giờ lẻ", () => {
  expect(["00:05","00:59","01:00","02:59","03:00","22:59","23:00","23:59","24:00","01:60",""]
    .map(birthTimeIndex)).toEqual([0,0,1,1,2,11,12,12,-1,-1,-1]);
});
