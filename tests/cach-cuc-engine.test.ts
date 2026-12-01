import { describe, it, expect } from "vitest";
import { ruleMatchesPalace, palaceStarPool, explainRuleMatch, normalizeGender, stemYinYang, type AstrolabeLike, type CachCucRule, type PalaceLike } from "@/lib/cach-cuc-engine";

const BR = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];
const NAMES = ["Mệnh", "Phụ Mẫu", "Phúc Đức", "Điền Trạch", "Quan Lộc", "Nô Bộc", "Thiên Di", "Tật Ách", "Tài Bạch", "Tử Nữ", "Phu Thê", "Huynh Đệ"];

function chart(stars: Record<string, Partial<PalaceLike> & { major?: [string, string?, string?][]; minor?: string[]; adj?: string[] }>, extra: Partial<AstrolabeLike> = {}): AstrolabeLike {
  return {
    ...extra,
    palaces: BR.map((b, i) => {
      const s = stars[b] ?? {};
      return {
        name: NAMES[i], earthlyBranch: b,
        majorStars: (s.major ?? []).map(([name, brightness, mutagen]) => ({ name, brightness, mutagen })),
        minorStars: (s.minor ?? []).map((name) => ({ name })),
        adjectiveStars: (s.adj ?? []).map((name) => ({ name })),
        changsheng12: s.changsheng12, boshi12: s.boshi12, jiangqian12: s.jiangqian12, suiqian12: s.suiqian12, isBodyPalace: s.isBodyPalace,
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

describe("branch_constraints: cung Thân (palaces / palace nhận \"Thân\")", () => {
  // Tý = Mệnh (chart giả). Thân cư Ngọ = Thiên Di (BR[6]).
  const stars = { Tý: { major: [["Thiên Hình"]] }, Ngọ: { major: [["Thiên Hình"]] }, Sửu: { major: [["Thiên Hình"]] } } as Parameters<typeof chart>[0];
  const rThan = rule({ position_type: "toa_thu", required_stars: ["Thiên Hình"], branch_constraints: { palace: "Thân" } });
  const rMenhThan = rule({ position_type: "toa_thu", required_stars: ["Thiên Hình"], branch_constraints: { palaces: ["Mệnh", "Thân"] } });
  it("\"Thân\" chỉ khớp cung an Thân (earthlyBranchOfBodyPalace)", () => {
    const a = chart(stars, { earthlyBranchOfBodyPalace: "Ngọ" });
    expect(ruleMatchesPalace(rThan, a, "Ngọ")).toBe(true);
    expect(ruleMatchesPalace(rThan, a, "Tý")).toBe(false);
    expect(ruleMatchesPalace(rThan, a, "Sửu")).toBe(false);
  });
  it("palaces [\"Mệnh\", \"Thân\"] = Mệnh hoặc cung an Thân; cung khác không khớp", () => {
    const a = chart(stars, { earthlyBranchOfBodyPalace: "Ngọ" });
    expect(ruleMatchesPalace(rMenhThan, a, "Tý")).toBe(true); // Mệnh
    expect(ruleMatchesPalace(rMenhThan, a, "Ngọ")).toBe(true); // Thân
    expect(ruleMatchesPalace(rMenhThan, a, "Sửu")).toBe(false); // Phụ Mẫu
  });
  it("Thân cư Mệnh: Mệnh vẫn khớp, và vẫn là một cung", () => {
    const a = chart(stars, { earthlyBranchOfBodyPalace: "Tý" });
    expect(ruleMatchesPalace(rMenhThan, a, "Tý")).toBe(true);
    expect(ruleMatchesPalace(rMenhThan, a, "Ngọ")).toBe(false);
  });
  it("nhận palace.isBodyPalace khi astrolabe không có earthlyBranchOfBodyPalace", () => {
    const a = chart({ ...stars, Ngọ: { ...stars.Ngọ, isBodyPalace: true } });
    expect(ruleMatchesPalace(rThan, a, "Ngọ")).toBe(true);
    expect(ruleMatchesPalace(rThan, a, "Tý")).toBe(false);
  });
  it("không có thông tin Thân thì luật đòi Thân không khớp", () => {
    expect(ruleMatchesPalace(rThan, chart(stars), "Ngọ")).toBe(false);
  });
  it("evidence nêu cung an Thân", () => {
    const a = chart(stars, { earthlyBranchOfBodyPalace: "Ngọ" });
    expect(explainRuleMatch(rThan, a, "Ngọ").lines[0]).toBe("cung Thiên Di (Ngọ), cũng là cung an Thân");
    expect(explainRuleMatch(rMenhThan, a, "Ngọ").lines[0]).toBe("cung Thiên Di (Ngọ), cũng là cung an Thân");
    const b = chart(stars, { earthlyBranchOfBodyPalace: "Tý" });
    expect(explainRuleMatch(rMenhThan, b, "Tý").lines[0]).toBe("cung Mệnh (Tý), Thân cư Mệnh");
    expect(explainRuleMatch(rMenhThan, a, "Tý").lines[0]).toBe("cung Mệnh (Tý)");
  });
});

describe("branch_constraints: can chi năm sinh, âm dương, giới tính", () => {
  const base = { Tý: { major: [["Tử Vi"]] } } as Parameters<typeof chart>[0];
  const r = (bc: object) => rule({ position_type: "toa_thu", required_stars: ["Tử Vi"], branch_constraints: { palace: "Mệnh", ...bc } });
  const tuoi = (cd: string, g?: string) => chart(base, { chineseDate: cd, gender: g });

  it("year_stems: thiên can trụ năm thuộc danh sách", () => {
    expect(ruleMatchesPalace(r({ year_stems: ["Canh", "Tân"] }), tuoi("Canh Ngọ - Nhâm Ngọ - Giáp Tý - Giáp Tý"), "Tý")).toBe(true);
    expect(ruleMatchesPalace(r({ year_stems: ["Giáp"] }), tuoi("Canh Ngọ - Nhâm Ngọ - Giáp Tý - Giáp Tý"), "Tý")).toBe(false);
  });
  it("year_branches: địa chi trụ năm thuộc danh sách", () => {
    expect(ruleMatchesPalace(r({ year_branches: ["Dần", "Thân"] }), tuoi("Canh Thân - Nhâm Ngọ - Giáp Tý - Giáp Tý"), "Tý")).toBe(true);
    expect(ruleMatchesPalace(r({ year_branches: ["Dần", "Thân"] }), tuoi("Canh Ngọ - Nhâm Ngọ - Giáp Tý - Giáp Tý"), "Tý")).toBe(false);
  });
  it("year_stems + year_branches là AND", () => {
    const bc = { year_stems: ["Canh"], year_branches: ["Thân"] };
    expect(ruleMatchesPalace(r(bc), tuoi("Canh Thân - x"), "Tý")).toBe(true);
    expect(ruleMatchesPalace(r(bc), tuoi("Giáp Thân - x"), "Tý")).toBe(false);
    expect(ruleMatchesPalace(r(bc), tuoi("Canh Ngọ - x"), "Tý")).toBe(false);
  });
  it("không đọc được trụ năm thì điều kiện tuổi không thoả", () => {
    expect(ruleMatchesPalace(r({ year_stems: ["Canh"] }), chart(base), "Tý")).toBe(false);
    expect(ruleMatchesPalace(r({ year_yin_yang: "duong" }), chart(base), "Tý")).toBe(false);
  });
  it("dự phòng rawDates (chữ Hán) khi chineseDate rỗng", () => {
    const a = chart(base, { rawDates: { chineseDate: { yearly: ["庚", "午"] } } } as Partial<AstrolabeLike>);
    expect(ruleMatchesPalace(r({ year_stems: ["Canh"], year_branches: ["Ngọ"] }), a, "Tý")).toBe(true);
  });
  it("year_yin_yang: can dương (Giáp Bính Mậu Canh Nhâm) / can âm (Ất Đinh Kỷ Tân Quý)", () => {
    expect(ruleMatchesPalace(r({ year_yin_yang: "duong" }), tuoi("Canh Ngọ - x"), "Tý")).toBe(true);
    expect(ruleMatchesPalace(r({ year_yin_yang: "am" }), tuoi("Canh Ngọ - x"), "Tý")).toBe(false);
    expect(ruleMatchesPalace(r({ year_yin_yang: "am" }), tuoi("Quý Dậu - x"), "Tý")).toBe(true);
    expect(["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"].map(stemYinYang).join()).toBe("duong,am,duong,am,duong,am,duong,am,duong,am");
  });
  it("gender: chuẩn hoá Nam / Nữ / male / female", () => {
    for (const g of ["Nam", "nam", "male", "Male"]) expect(ruleMatchesPalace(r({ gender: "male" }), tuoi("Canh Ngọ - x", g), "Tý"), g).toBe(true);
    for (const g of ["Nữ", "nữ", "Nu", "female"]) expect(ruleMatchesPalace(r({ gender: "female" }), tuoi("Canh Ngọ - x", g), "Tý"), g).toBe(true);
    expect(ruleMatchesPalace(r({ gender: "male" }), tuoi("Canh Ngọ - x", "Nữ"), "Tý")).toBe(false);
    expect(ruleMatchesPalace(r({ gender: "female" }), tuoi("Canh Ngọ - x", "Nam"), "Tý")).toBe(false);
    expect(ruleMatchesPalace(r({ gender: "male" }), tuoi("Canh Ngọ - x"), "Tý")).toBe(false);
    expect(normalizeGender("???")).toBeNull();
  });
  it("dương nam / âm nữ / âm nam / dương nữ = giới tính + can âm dương", () => {
    const duongNam = r({ gender: "male", year_yin_yang: "duong" });
    const amNu = r({ gender: "female", year_yin_yang: "am" });
    expect(ruleMatchesPalace(duongNam, tuoi("Giáp Tý - x", "Nam"), "Tý")).toBe(true);
    expect(ruleMatchesPalace(duongNam, tuoi("Ất Sửu - x", "Nam"), "Tý")).toBe(false);
    expect(ruleMatchesPalace(duongNam, tuoi("Giáp Tý - x", "Nữ"), "Tý")).toBe(false);
    expect(ruleMatchesPalace(amNu, tuoi("Ất Sửu - x", "Nữ"), "Tý")).toBe(true);
    expect(ruleMatchesPalace(amNu, tuoi("Giáp Tý - x", "Nữ"), "Tý")).toBe(false);
  });
  it("evidence nêu tuổi, địa chi, âm dương nam nữ", () => {
    const a = tuoi("Ất Sửu - x", "Nữ");
    const lines = explainRuleMatch(r({ gender: "female", year_yin_yang: "am", year_stems: ["Ất", "Tân"], year_branches: ["Sửu"] }), a, "Tý").lines;
    expect(lines).toContain("tuổi Ất (thiên can năm sinh), là tuổi ứng hợp của cách (Ất, Tân)");
    expect(lines).toContain("tuổi Sửu (địa chi năm sinh), là tuổi ứng hợp của cách (Sửu)");
    expect(lines).toContain("Âm nữ: nữ mệnh, can Ất thuộc âm");
    expect(explainRuleMatch(r({ gender: "male" }), tuoi("Canh Ngọ - x", "Nam"), "Tý").lines).toContain("nam mệnh (cách chỉ ứng với nam mệnh)");
    expect(explainRuleMatch(r({ year_yin_yang: "duong" }), tuoi("Canh Ngọ - x", "Nam"), "Tý").lines).toContain("can năm sinh Canh thuộc dương (cách ứng với tuổi can dương)");
  });
});
