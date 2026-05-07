import { describe, it, expect } from "vitest";
import {
  calculateCanXuong,
  calculateCanXuongFromBirthInput,
  calculateCanXuongFromSolar,
  checkTableCompleteness,
  formatWeight,
  timeIndexToHourBranchIndex,
  type LunarBirthComponents,
} from "@/lib/can-xuong";
import type { BirthInput } from "@/lib/iztro-service";

describe("can-xuong", () => {
  describe("checkTableCompleteness", () => {
    it("covers the expected year, month, day, and hour tables", () => {
      expect(checkTableCompleteness()).toEqual({
        yearOk: true,
        monthOk: true,
        dayOk: true,
        hourOk: true,
        allOk: true,
      });
    });
  });

  describe("formatWeight", () => {
    it("formats weights in integer chỉ", () => {
      expect(formatWeight(0)).toBe("0 lượng 0 chỉ");
      expect(formatWeight(9)).toBe("0 lượng 9 chỉ");
      expect(formatWeight(20)).toBe("2 lượng 0 chỉ");
      expect(formatWeight(39)).toBe("3 lượng 9 chỉ");
      expect(formatWeight(-5)).toBe("0 lượng 0 chỉ");
    });
  });

  describe("timeIndexToHourBranchIndex", () => {
    it("maps both early and late Tý to Tý", () => {
      expect(timeIndexToHourBranchIndex(0)).toBe(0);
      expect(timeIndexToHourBranchIndex(12)).toBe(0);
    });

    it("keeps regular branch indices", () => {
      expect(timeIndexToHourBranchIndex(1)).toBe(1);
      expect(timeIndexToHourBranchIndex(11)).toBe(11);
    });

    it("rejects out-of-range values", () => {
      expect(() => timeIndexToHourBranchIndex(-1)).toThrow("Invalid timeIndex");
      expect(() => timeIndexToHourBranchIndex(13)).toThrow("Invalid timeIndex");
    });
  });

  describe("calculateCanXuong", () => {
    it("reference: Giáp Tý + tháng 1 + ngày 1 + giờ Tý = 39 chỉ", () => {
      const result = calculateCanXuong({
        lunarYear: 1984,
        lunarMonth: 1,
        lunarDay: 1,
        hourBranchIndex: 0,
      });

      expect(result.totalChi).toBe(39);
      expect(result.totalWeight).toBe("3 lượng 9 chỉ");
      expect(result.formatted).toBe("3 lượng 9 chỉ");
      expect(result.lunar.yearLabel).toBe("Giáp Tý");
      expect(result.lunar.hourBranch).toBe("Tý");
      expect(result.parts).toMatchObject([
        { key: "year", label: "Năm âm lịch", value: "Giáp Tý", weightChi: 12, weight: "1 lượng 2 chỉ" },
        { key: "month", label: "Tháng âm lịch", value: "Tháng 1", weightChi: 6, weight: "0 lượng 6 chỉ" },
        { key: "day", label: "Ngày âm lịch", value: "Ngày 1", weightChi: 5, weight: "0 lượng 5 chỉ" },
        { key: "hour", label: "Giờ sinh", value: "Giờ Tý", weightChi: 16, weight: "1 lượng 6 chỉ" },
      ]);
    });

    it("uses the standard common table for known can-chi years", () => {
      expect(calculateCanXuong({ lunarYear: 1985, lunarMonth: 1, lunarDay: 1, hourBranchIndex: 0 }).parts[0]).toMatchObject({ value: "Ất Sửu", weightChi: 9 });
      expect(calculateCanXuong({ lunarYear: 1990, lunarMonth: 1, lunarDay: 1, hourBranchIndex: 0 }).parts[0]).toMatchObject({ value: "Canh Ngọ", weightChi: 9 });
      expect(calculateCanXuong({ lunarYear: 2000, lunarMonth: 1, lunarDay: 1, hourBranchIndex: 0 }).parts[0]).toMatchObject({ value: "Canh Thìn", weightChi: 12 });
      expect(calculateCanXuong({ lunarYear: 2023, lunarMonth: 1, lunarDay: 1, hourBranchIndex: 0 }).parts[0]).toMatchObject({ value: "Quý Mão", weightChi: 12 });
      expect(calculateCanXuong({ lunarYear: 2043, lunarMonth: 1, lunarDay: 1, hourBranchIndex: 0 }).parts[0]).toMatchObject({ value: "Quý Hợi", weightChi: 6 });
    });

    it("uses month, day, and hour tables independently", () => {
      const result = calculateCanXuong({
        lunarYear: 1984,
        lunarMonth: 3,
        lunarDay: 30,
        hourBranchIndex: 5,
      });

      expect(result.parts[1]).toMatchObject({ value: "Tháng 3", weightChi: 18 });
      expect(result.parts[2]).toMatchObject({ value: "Ngày 30", weightChi: 6 });
      expect(result.parts[3]).toMatchObject({ value: "Giờ Tỵ", weightChi: 16 });
      expect(result.totalChi).toBe(52);
    });

    it("marks leap lunar month in the breakdown", () => {
      const result = calculateCanXuong({
        lunarYear: 1984,
        lunarMonth: 5,
        lunarDay: 1,
        hourBranchIndex: 0,
        isLeapMonth: true,
      });

      expect(result.lunar.isLeapMonth).toBe(true);
      expect(result.parts[1].value).toBe("Tháng 5 nhuận");
    });

    it("rejects invalid lunar components", () => {
      expect(() => calculateCanXuong({ lunarYear: 2000, lunarMonth: 0, lunarDay: 1, hourBranchIndex: 0 })).toThrow("Invalid lunar month");
      expect(() => calculateCanXuong({ lunarYear: 2000, lunarMonth: 13, lunarDay: 1, hourBranchIndex: 0 })).toThrow("Invalid lunar month");
      expect(() => calculateCanXuong({ lunarYear: 2000, lunarMonth: 1, lunarDay: 0, hourBranchIndex: 0 })).toThrow("Invalid lunar day");
      expect(() => calculateCanXuong({ lunarYear: 2000, lunarMonth: 1, lunarDay: 31, hourBranchIndex: 0 })).toThrow("Invalid lunar day");
      expect(() => calculateCanXuong({ lunarYear: 2000, lunarMonth: 1, lunarDay: 1, hourBranchIndex: 13 })).toThrow("Invalid timeIndex");
    });

    it("is deterministic", () => {
      const input: LunarBirthComponents = {
        lunarYear: 1990,
        lunarMonth: 7,
        lunarDay: 15,
        hourBranchIndex: 6,
      };
      expect(calculateCanXuong(input)).toEqual(calculateCanXuong(input));
    });

    it("keeps total weights in the expected common range", () => {
      const low = calculateCanXuong({ lunarYear: 2004, lunarMonth: 5, lunarDay: 1, hourBranchIndex: 1 });
      const high = calculateCanXuong({ lunarYear: 1999, lunarMonth: 3, lunarDay: 18, hourBranchIndex: 0 });
      expect(low.totalChi).toBeGreaterThanOrEqual(21);
      expect(high.totalChi).toBeLessThanOrEqual(72);
    });
  });

  describe("calculateCanXuongFromBirthInput", () => {
    it("uses lunar input directly", () => {
      const input: BirthInput = {
        name: "Test",
        gender: "male",
        calendar: "lunar",
        date: "1984-1-1",
        timeIndex: 0,
      };
      expect(calculateCanXuongFromBirthInput(input).totalChi).toBe(39);
    });

    it("converts solar input to lunar date before calculating", () => {
      const input: BirthInput = {
        name: "Test",
        gender: "female",
        calendar: "solar",
        date: "1984-2-2",
        timeIndex: 0,
      };
      const result = calculateCanXuongFromBirthInput(input);
      expect(result.lunar).toMatchObject({ year: 1984, month: 1, day: 1, yearLabel: "Giáp Tý" });
      expect(result.totalChi).toBe(39);
    });
  });

  describe("calculateCanXuongFromSolar", () => {
    it("converts solar date and computes weight", () => {
      const result = calculateCanXuongFromSolar("2000-2-5", 0);
      expect(result.lunar).toMatchObject({ year: 2000, month: 1, day: 1, yearLabel: "Canh Thìn" });
      expect(result.totalChi).toBe(39);
    });

    it("handles late Tý same as early Tý", () => {
      const early = calculateCanXuongFromSolar("1984-2-2", 0);
      const late = calculateCanXuongFromSolar("1984-2-2", 12);
      expect(early.totalChi).toBe(late.totalChi);
      expect(early.lunar.hourBranch).toBe("Tý");
      expect(late.lunar.hourBranch).toBe("Tý");
    });
  });
});
