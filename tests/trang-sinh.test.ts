import { describe, expect, it } from "vitest";
import { computeAstrolabe } from "@/lib/iztro-service";
import { TRANG_SINH_TRIADS, trangSinhAt, trangSinhTriadsOfChart, triadOf, palaceGroupOf } from "@/lib/trang-sinh";

describe("vòng Tràng Sinh — tam hợp", () => {
  it("triadOf: Lâm Quan, Tử, Dưỡng cùng bộ; Tràng Sinh, Đế Vượng, Mộ cùng bộ", () => {
    expect(new Set(["Lâm Quan", "Tử", "Dưỡng"].map(triadOf))).toEqual(new Set(["quan_tu_duong"]));
    expect(new Set(["Tràng Sinh", "Đế Vượng", "Mộ"].map(triadOf))).toEqual(new Set(["sinh_vuong_mo"]));
    expect(palaceGroupOf("Tài Bạch")).toBe("menh_tai_quan");
    expect(palaceGroupOf("Nô Bộc")).toBe("tu_no_phu");
  });

  it("mọi lá số: 4 nhóm cung, mỗi nhóm mang đúng 3 sao của một bộ, đủ 4 bộ", () => {
    for (let y = 1950; y < 2010; y += 3) for (const g of ["male", "female"] as const) {
      const a = computeAstrolabe({ name: "x", gender: g, calendar: "solar", date: `${y}-${(y % 12) + 1}-${(y % 27) + 1}`, timeIndex: y % 12 });
      const triads = trangSinhTriadsOfChart(a);
      expect(triads).toHaveLength(4);
      expect(new Set(triads.map((t) => t.triad)).size).toBe(4);
      for (const t of triads) {
        expect(new Set(t.members.map((m) => m.stage))).toEqual(new Set(TRANG_SINH_TRIADS[t.triad].stars));
        expect(new Set(t.members.map((m) => palaceGroupOf(m.palaceName)))).toEqual(new Set([t.group]));
      }
      const menh = a.palaces.find((p) => p.name === "Mệnh")!;
      expect(trangSinhAt(a, menh.earthlyBranch)!.group).toBe("menh_tai_quan");
    }
  });
});
