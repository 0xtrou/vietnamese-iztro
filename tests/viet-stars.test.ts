import { describe, expect, it } from "vitest";
import { computeAstrolabe, filterHighWeightAdjectives, resolvePeriod, type BirthInput } from "@/lib/iztro-service";
import { addVietStars, locTonBranch, shiftBranch } from "@/lib/viet-stars";
import { buildChartStars } from "@/lib/interpretation/chart-stars";
import { elementOf } from "@/lib/star-elements";

const BR = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];
const where = (a: ReturnType<typeof computeAstrolabe>, name: string) =>
  a.palaces.filter((p) => p.adjectiveStars.some((s) => s.name === name)).map((p) => p.earthlyBranch);
const chart = (date: string, gender: "male" | "female" = "male", timeIndex = 2): BirthInput =>
  ({ name: "x", gender, calendar: "solar", date, timeIndex });

// Bảng tra theo can năm (Lộc Tồn → Quốc Ấn = +8 thuận, Đường Phù = −7 nghịch). Ngày giữa năm để chắc qua Lập Xuân.
const TABLE: [string, string, string, string, string][] = [
  // [năm, can, Lộc Tồn, Quốc Ấn, Đường Phù]
  ["1994", "Giáp", "Dần", "Tuất", "Mùi"],
  ["1995", "Ất", "Mão", "Hợi", "Thân"],
  ["1996", "Bính", "Tỵ", "Sửu", "Tuất"],
  ["1997", "Đinh", "Ngọ", "Dần", "Hợi"],
  ["1998", "Mậu", "Tỵ", "Sửu", "Tuất"],
  ["1999", "Kỷ", "Ngọ", "Dần", "Hợi"],
  ["1990", "Canh", "Thân", "Thìn", "Sửu"],
  ["1991", "Tân", "Dậu", "Tỵ", "Dần"],
  ["1992", "Nhâm", "Hợi", "Mùi", "Thìn"],
  ["1993", "Quý", "Tý", "Thân", "Tỵ"],
];

describe("Quốc Ấn / Đường Phù (phái Việt, an theo Lộc Tồn)", () => {
  it.each(TABLE)("năm %s (%s): Lộc Tồn %s → Quốc Ấn %s, Đường Phù %s — cả nam lẫn nữ", (year, can, lt, qa, dp) => {
    for (const g of ["male", "female"] as const) {
      const a = computeAstrolabe(chart(`${year}-7-15`, g));
      expect(String(a.chineseDate).startsWith(can)).toBe(true);
      expect(locTonBranch(a)).toBe(lt);
      expect(where(a, "Quốc Ấn")).toEqual([qa]);
      expect(where(a, "Đường Phù")).toEqual([dp]);
    }
  });

  it("quét 1940–2030 × 2 giới × 3 giờ: luôn đúng một Quốc Ấn (LT+8) và một Đường Phù (LT−7)", () => {
    let n = 0;
    for (let y = 1940; y <= 2030; y++) {
      for (const g of ["male", "female"] as const) {
        for (const h of [0, 6, 12]) {
          const a = computeAstrolabe(chart(`${y}-${(y % 12) + 1}-${(y % 27) + 1}`, g, h));
          const lt = locTonBranch(a)!;
          expect(where(a, "Quốc Ấn")).toEqual([shiftBranch(lt, 8)]);
          expect(where(a, "Đường Phù")).toEqual([shiftBranch(lt, -7)]);
          n++;
        }
      }
    }
    expect(n).toBe(91 * 6);
  }, 60_000);

  it("Quốc Ấn đồng cung Tướng Quân khi vòng Bác Sĩ đi nghịch, không đồng cung khi đi thuận", () => {
    let nghich = 0, thuan = 0;
    for (let y = 1980; y < 2000; y++) {
      for (const g of ["male", "female"] as const) {
        const a = computeAstrolabe(chart(`${y}-7-15`, g));
        const lt = BR.indexOf(locTonBranch(a)!);
        const tq = BR.indexOf(a.palaces.find((p) => (p as unknown as { boshi12: string }).boshi12 === "Tướng Quân")!.earthlyBranch);
        const qa = BR.indexOf(where(a, "Quốc Ấn")[0]);
        if ((tq - lt + 12) % 12 === 8) { expect(qa).toBe(tq); nghich++; }
        else { expect((tq - lt + 12) % 12).toBe(4); expect(qa).not.toBe(tq); thuan++; }
      }
    }
    expect(nghich).toBe(20);
    expect(thuan).toBe(20);
  });

  it("idempotent: gọi addVietStars lần nữa không thêm trùng", () => {
    const a = computeAstrolabe(chart("1996-9-21"));
    addVietStars(a);
    addVietStars(a);
    expect(where(a, "Quốc Ấn")).toHaveLength(1);
    expect(where(a, "Đường Phù")).toHaveLength(1);
  });

  it("vẫn còn sau khi tính vận hạn; có trong bảng sao chung, ngũ hành, và sao trọng số cao (feed LLM)", () => {
    const a = computeAstrolabe(chart("1996-9-21"));
    resolvePeriod(a, "yearly", new Date("2026-06-15"));
    resolvePeriod(a, "decadal", new Date("2026-06-15"));
    const qa = where(a, "Quốc Ấn")[0];
    expect(qa).toBe("Sửu");
    expect(buildChartStars(a).get(qa)!.has("Quốc Ấn")).toBe(true);
    expect(elementOf("Quốc Ấn")).toBe("tho");
    expect(elementOf("Đường Phù")).toBe("moc");
    const palace = a.palaces.find((p) => p.earthlyBranch === qa)!;
    expect(filterHighWeightAdjectives(palace.adjectiveStars).map((s) => s.name)).toContain("Quốc Ấn");
    // sao bổ sung dùng được như sao iztro (có palace())
    const star = palace.adjectiveStars.find((s) => s.name === "Quốc Ấn") as unknown as { palace: () => { earthlyBranch: string } };
    expect(star.palace().earthlyBranch).toBe(qa);
  });
});
