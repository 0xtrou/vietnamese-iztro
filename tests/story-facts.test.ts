import { describe, expect, it } from "vitest";
import { computeAstrolabe } from "@/lib/iztro-service";
import { BRANCHES, STEMS, moonLongitude, signName, storyFacts, sunLongitude } from "@/lib/story-facts";

const century = (ms: number) => (ms / 86_400_000 - 10957.5) / 36525;

describe("story facts", () => {
  it("khớp ví dụ in trong Meeus: Mặt Trời 25.a, Mặt Trăng 47.a", () => {
    expect(sunLongitude(century(Date.UTC(1992, 9, 13)))).toBeCloseTo(199.909, 1);
    expect(Math.abs(moonLongitude(century(Date.UTC(1992, 3, 12))) - 133.167)).toBeLessThan(0.35);
  });

  it("nêu cả hai cung khi sát ranh giới, kể cả qua mốc 0 độ", () => {
    expect(signName(135, 0.9)).toBe("Sư Tử");
    expect(signName(119.5, 0.9)).toBe("Cự Giải hoặc Sư Tử");
    expect(signName(359.8, 0.9)).toBe("Song Ngư hoặc Bạch Dương");
  });

  it("dương lịch và âm lịch của cùng một ngày cho cùng dữ kiện", () => {
    const solar = { name: "", gender: "male", calendar: "solar", date: "1995-8-16", timeIndex: 2 } as const;
    const lunar = { ...solar, calendar: "lunar", date: "1995-7-21" } as const;
    const f = storyFacts(computeAstrolabe(solar), solar);
    expect(storyFacts(computeAstrolabe(lunar), lunar)).toEqual(f);
    expect([signName(f.sun, 0.05), STEMS[f.stem], BRANCHES[f.branch]]).toEqual(["Sư Tử", "Ất", "Hợi"]);
    expect(f.weight.parts.reduce((n, p) => n + p.chi, 0)).toBe(f.weight.totalChi);
    expect(f.number).toBe(3);
    expect(f.palaces).toHaveLength(12);
  });
});
