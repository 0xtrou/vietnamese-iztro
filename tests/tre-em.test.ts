import { describe, expect, it } from "vitest";
import type { BirthInput } from "@/lib/iztro-service";
import { ageOf, isChild, latestAdultYear } from "@/lib/tre-em";

const born = (date: string, calendar: BirthInput["calendar"] = "solar"): BirthInput => ({ name: "x", gender: "female", calendar, date, timeIndex: 0 }) as BirthInput;

describe("tuổi của hồ sơ", () => {
  // 17:30 UTC ngày 9 đã là ngày 10 ở Việt Nam.
  const now = Date.parse("2026-12-09T17:30:00Z");
  it("đổi đúng ngày sinh nhật, theo giờ Việt Nam", () => {
    expect([ageOf(born("2010-12-10"), now), ageOf(born("2010-12-11"), now), ageOf(born("2026-12-1"), now)]).toEqual([16, 15, 0]);
    expect([isChild(born("2010-12-10"), now), isChild(born("2010-12-11"), now)]).toEqual([false, true]);
  });
  it("ngày âm lịch đổi sang dương trước khi tính", () => {
    // 20 tháng Chạp năm Kỷ Sửu (2009) là đầu tháng 2/2010.
    expect(ageOf(born("2009-12-20", "lunar"), now)).toBe(16);
  });
  it("năm muộn nhất được ghép Cao Ly: người sinh cuối năm âm ấy cũng đã 16 tuổi", () => {
    expect(latestAdultYear(now)).toBe(2009);
    // Ngày giới hạn nhích thêm một năm là ngày sát nhất, các ngày sau đó tuổi chỉ lớn hơn.
    for (let y = 2020; y <= 2060; y++) {
      const t = Date.UTC(y, 0, 52) - 7 * 3_600_000;
      expect([latestAdultYear(t - 1), latestAdultYear(t)]).toEqual([y - 18, y - 17]);
      expect(isChild(born(`${y - 17}-12-29`, "lunar"), t), String(y)).toBe(false);
    }
  });
});
