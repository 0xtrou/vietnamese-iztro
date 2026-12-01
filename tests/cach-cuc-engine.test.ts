import { describe, it, expect } from "vitest";
import { ruleMatchesPalace, palaceStarPool, type AstrolabeLike, type CachCucRule, type PalaceLike } from "@/lib/cach-cuc-engine";

const BR = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];
const NAMES = ["Mệnh", "Phụ Mẫu", "Phúc Đức", "Điền Trạch", "Quan Lộc", "Nô Bộc", "Thiên Di", "Tật Ách", "Tài Bạch", "Tử Nữ", "Phu Thê", "Huynh Đệ"];

function chart(stars: Record<string, Partial<PalaceLike> & { major?: [string, string?, string?][]; minor?: string[]; adj?: string[] }>): AstrolabeLike {
  return {
    palaces: BR.map((b, i) => {
      const s = stars[b] ?? {};
      return {
        name: NAMES[i], earthlyBranch: b,
        majorStars: (s.major ?? []).map(([name, brightness, mutagen]) => ({ name, brightness, mutagen })),
        minorStars: (s.minor ?? []).map((name) => ({ name })),
        adjectiveStars: (s.adj ?? []).map((name) => ({ name })),
        changsheng12: s.changsheng12, boshi12: s.boshi12, jiangqian12: s.jiangqian12, suiqian12: s.suiqian12,
      };
    }),
  };
}
const rule = (r: Partial<CachCucRule>): CachCucRule => ({
  name: "x", category: "c", required_stars: [], brightness_conditions: null, excluded_stars: null,
  position_type: "dong_cung", branch_constraints: null, ...r,
});

describe("cach-cuc-engine", () => {
  it("pool includes rings (Việt names for Thái Tuế ring) + mutagen pseudo-stars", () => {
    const a = chart({ Tý: { major: [["Thái Âm", "Miếu", "Lộc"]], changsheng12: "Mục Dục", boshi12: "Hỷ Thần", suiqian12: "Đại Hao" } });
    const names = palaceStarPool(a.palaces[0]).map((s) => s.name);
    expect(names).toEqual(expect.arrayContaining(["Thái Âm", "Hóa Lộc", "Mộc Dục", "Hỷ Thần", "Tuế Phá"]));
    expect(names).not.toContain("Đại Hao"); // Đại Hao của vòng Thái Tuế ≠ Đại Hao vòng Bác Sĩ
  });

  it("đưa tên iztro cũ (Mục Dục, Hàm Trì, Triệt Lộ) về tên phái Việt", () => {
    const a = chart({ Tý: { changsheng12: "Mục Dục", adj: ["Hàm Trì", "Triệt Lộ"] } });
    expect(ruleMatchesPalace(rule({ required_stars: ["Mộc Dục", "Đào Hoa", "Triệt"] }), a, "Tý")).toBe(true);
  });

  it("cung_menh only matches in Mệnh palace", () => {
    const a = chart({ Tý: { adj: ["Bạch Hổ"] }, Sửu: { adj: ["Bạch Hổ"] } });
    const r = rule({ position_type: "cung_menh", required_stars: ["Bạch Hổ"] });
    expect(ruleMatchesPalace(r, a, "Tý")).toBe(true); // Tý = Mệnh trong chart giả
    expect(ruleMatchesPalace(r, a, "Sửu")).toBe(false);
  });

  it("giáp requires flanking stars on BOTH sides", () => {
    const both = chart({ Hợi: { minor: ["Tả Phù"] }, Sửu: { minor: ["Hữu Bật"] } });
    const oneSide = chart({ Hợi: { minor: ["Tả Phù", "Hữu Bật"] } });
    const r = rule({ position_type: "giap", required_stars: ["Tả Phù", "Hữu Bật"] });
    expect(ruleMatchesPalace(r, both, "Tý")).toBe(true);
    expect(ruleMatchesPalace(r, oneSide, "Tý")).toBe(false);
  });

  it("giáp with a center star: center in palace, flank around", () => {
    const a = chart({ Tý: { major: [["Tham Lang"]] }, Hợi: { minor: ["Hỏa Tinh"] }, Sửu: { minor: ["Linh Tinh"] } });
    expect(ruleMatchesPalace(rule({ position_type: "adjacent_palaces", required_stars: ["Hỏa Tinh", "Linh Tinh", "Tham Lang"] }), a, "Tý")).toBe(true);
  });

  it("tam phương = palace + xung chiếu + tam hợp", () => {
    const a = chart({ Tý: { major: [["Thất Sát"]] }, Thìn: { major: [["Phá Quân"]] }, Thân: { major: [["Tham Lang"]] } });
    expect(ruleMatchesPalace(rule({ position_type: "tam_phuong", required_stars: ["Thất Sát", "Phá Quân", "Tham Lang"] }), a, "Tý")).toBe(true);
    expect(ruleMatchesPalace(rule({ position_type: "dong_cung", required_stars: ["Thất Sát", "Phá Quân"] }), a, "Tý")).toBe(false);
  });

  it("brightness conditions accept arrays and normalize Lợi→Đắc", () => {
    const a = chart({ Tý: { major: [["Thái Âm", "Lợi", "Lộc"]] } });
    expect(ruleMatchesPalace(rule({ required_stars: ["Thái Âm", "Hóa Lộc"], brightness_conditions: { "Thái Âm": ["Miếu", "Vượng", "Đắc"] } }), a, "Tý")).toBe(true);
    expect(ruleMatchesPalace(rule({ required_stars: ["Thái Âm"], brightness_conditions: { "Thái Âm": "Miếu" } }), a, "Tý")).toBe(false);
  });

  it("excluded stars + branch constraints", () => {
    const a = chart({ Ngọ: { minor: ["Kình Dương", "Địa Không"] } });
    expect(ruleMatchesPalace(rule({ required_stars: ["Kình Dương"], branch_constraints: { branches: ["Ngọ"] } }), a, "Ngọ")).toBe(true);
    expect(ruleMatchesPalace(rule({ required_stars: ["Kình Dương"], excluded_stars: ["Địa Không"] }), a, "Ngọ")).toBe(false);
  });
});

describe("branch_constraints.not_all_where", () => {
  // Tý (Mệnh) là cung xét: tam hợp là Thìn, Thân; xung chiếu là Ngọ.
  const kien = rule({
    required_stars: ["Tuần", "Triệt", "Thiên Không"], position_type: "tam_phuong_tu_chinh",
    branch_constraints: { palace: "Mệnh", no_major: true, not_all_where: { "Thiên Không": "self", Tuần: "tam_hop", Triệt: "tam_hop" } },
  });
  it("thế một Không thủ, hai Không tam hợp bị loại", () => {
    const a = chart({ Tý: { adj: ["Thiên Không"] }, Thìn: { adj: ["Tuần"] }, Thân: { adj: ["Triệt"] } });
    expect(ruleMatchesPalace(kien, a, "Tý")).toBe(false);
  });
  it("một sao Không đến từ xung chiếu thì vẫn thành (kiến Không)", () => {
    const a = chart({ Tý: { adj: ["Thiên Không"] }, Thìn: { adj: ["Tuần"] }, Ngọ: { adj: ["Triệt"] } });
    expect(ruleMatchesPalace(kien, a, "Tý")).toBe(true);
  });
  it("không có Thiên Không thủ thì không bị loại", () => {
    const a = chart({ Thìn: { adj: ["Thiên Không"] }, Thân: { adj: ["Tuần"] }, Ngọ: { adj: ["Triệt"] } });
    expect(ruleMatchesPalace(kien, a, "Tý")).toBe(true);
  });
});
