import { describe, expect, it } from "vitest";
import { astro } from "iztro";
import { buildChartStars } from "@/lib/interpretation/chart-stars";
import { detectClusters } from "@/lib/interpretation/clusters";

// Lá số mẫu trong HANDOFF.md: Mệnh tại Ngọ, Thất Sát @ Dần, Phá Quân @ Ngọ, Tham Lang @ Tuất,
// Tử Vi + Thiên Phủ @ Thân, Lộc Tồn @ Mão (Đà La @ Dần, Kình Dương @ Thìn).
const a = astro.bySolar("1995-8-16", 2, "male", true, "vi-VN");
const chart = buildChartStars(a);
const ids = (branch: string) => detectClusters(chart, branch).map((c) => c.id);

describe("detectClusters", () => {
  it("đồng cung: Tử Phủ tại Thân", () => {
    expect(ids("Thân")).toContain("tu-phu");
  });

  it("tam phương: Sát Phá Tham chỉ gắn với cung có một trong ba sao", () => {
    for (const b of ["Dần", "Ngọ", "Tuất"]) expect(ids(b)).toContain("sat-pha-tham");
    expect(ids("Thân")).not.toContain("sat-pha-tham");
  });

  it("giáp: Kình Đà kẹp cung Lộc Tồn", () => {
    expect(ids("Mão")).toContain("kinh-da");
    expect(ids("Dần")).not.toContain("kinh-da");
  });

  it("Riêu Hình cần cả Thiên Hình, không nổ chỉ vì có Thiên Diêu", () => {
    for (const b of ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"]) {
      const m = detectClusters(chart, b).find((c) => c.id === "rieu-hinh");
      if (m) expect(m.stars).toEqual(["Thiên Riêu", "Thiên Hình"]);
    }
  });

  it("Thái Tuế (Tuế Kiện) và Triệt (cả cặp 2 cung) được nhận", () => {
    const all = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];
    expect(all.filter((b) => ids(b).includes("thai-tue"))).toHaveLength(1);
    expect(all.filter((b) => ids(b).includes("trietluu"))).toHaveLength(2);
  });
});
