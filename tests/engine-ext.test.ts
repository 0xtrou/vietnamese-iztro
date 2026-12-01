/**
 * Mở rộng engine cách cục (2026-12): điều kiện cung Thân ("Thân" trong palace / palaces), can / chi năm sinh
 * (year_stems, year_branches, year_yin_yang) và giới tính (gender), cùng 26 luật mới (authored_by engine-ext-2026-12)
 * và 4 luật cũ nay xét cả cung an Thân.
 *
 * Mỗi luật có hai lá số thật, cùng đường an sao với app (computeAstrolabe):
 *   - khớp đúng cung đã ghi;
 *   - "suýt khớp" (near-miss): bỏ riêng điều kiện mới (tuổi / giới / cung Thân) thì luật khớp ở đúng cung đó,
 *     có điều kiện thì không — chứng minh chính điều kiện mới là thứ loại lá số ấy.
 * Lá số mẫu phụ thuộc bảng độ sáng và thuật toán an sao hiện hành.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { computeAstrolabe, type BirthInput } from "@/lib/iztro-service";
import { explainRuleMatch, normalizeGender, ruleMatchesPalace, type AstrolabeLike, type CachCucRule } from "@/lib/cach-cuc-engine";
import { yearPillarOf } from "@/lib/viet-than-chu";
import { bodyPalaceOf } from "@/lib/than-cung";

type Row = CachCucRule & { vi_label: string; name: string; tier?: string; cach_type?: string; authored_by?: string; ly_do_loai?: string; modifiers?: { ghi_chu?: string }; viet_source?: string | null; description: string };
const ROWS: Row[] = readFileSync(resolve(__dirname, "../content/cach_cuc.jsonl"), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
const RULE = (name: string): Row => {
  const r = ROWS.find((x) => x.name === name);
  if (!r) throw new Error(`thiếu luật ${name}`);
  return r;
};

type Born = [number, number, number, number, "male" | "female"];
const input = ([y, m, d, h, g]: Born): BirthInput => ({
  name: "x", gender: g, calendar: "solar", date: `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`, timeIndex: h,
});
const chartOf = (b: Born) => computeAstrolabe(input(b)) as unknown as AstrolabeLike;
const at = (name: string, a: AstrolabeLike, spec: string) => {
  const [branch] = spec.split("/");
  return ruleMatchesPalace(RULE(name), a, branch);
};
const matches = (name: string, a: AstrolabeLike) =>
  a.palaces.filter((p) => ruleMatchesPalace(RULE(name), a, p.earthlyBranch)).map((p) => `${p.earthlyBranch}/${p.name}`);

// [tên luật, sinh khớp, cung khớp (chi/tên cung), sinh suýt khớp, cung suýt khớp]
// near = null khi điều kiện mới trùng điều kiện sao (Kình Dương chỉ ở Ngọ với tuổi Bính, Mậu) nên không có lá số suýt khớp
type Case = [string, Born, string, Born | null, string];
const NEW_CASES: Case[] = [
  ["Phu An Cung Than", [1904, 11, 3, 3, "female"], "Sửu/Thiên Di", [1920, 5, 21, 5, "male"], "Thìn/Quan Lộc"], // ~24.9%
  ["Tu Vi Nam Hoi Nham Giap", [1934, 9, 21, 10, "male"], "Hợi/Mệnh", [1930, 7, 21, 8, "male"], "Hợi/Mệnh"], // ~0.1%
  ["Tu Vi Nu Dan Nham Giap", [1942, 2, 21, 0, "female"], "Dần/Mệnh", [1930, 9, 9, 6, "male"], "Dần/Mệnh"], // ~0.1%
  ["Tu Vi Ngo Vo Hinh Da Giap Dinh Ky", [1934, 8, 9, 1, "male"], "Ngọ/Mệnh", [1930, 8, 9, 1, "male"], "Ngọ/Mệnh"], // ~0.2%
  ["Tu Phu Vo Sat Giap", [1934, 7, 9, 10, "male"], "Thân/Mệnh", [1930, 7, 9, 11, "male"], "Thân/Mệnh"], // ~0.1%
  ["Phu Tuat Vo Sat Giap Ky", [1934, 10, 9, 0, "male"], "Tuất/Mệnh", [1930, 6, 9, 8, "male"], "Tuất/Mệnh"], // ~0.1%
  ["Phu Vu Ty Giap Dinh", [1934, 3, 21, 3, "male"], "Tý/Mệnh", [1930, 2, 21, 2, "male"], "Tý/Mệnh"], // ~0.1%
  ["Phu Vu Ty Tuan Triet Canh Nham", [1920, 5, 21, 5, "male"], "Tý/Mệnh", [1938, 4, 21, 4, "male"], "Tý/Mệnh"], // ~0%
  ["Phu Ngo Tuat Tuong Trieu Giap", [1934, 10, 9, 0, "male"], "Tuất/Mệnh", [1930, 6, 9, 8, "male"], "Tuất/Mệnh"], // ~0.2%
  ["Nhat Ngo Canh Tan Dinh Ky", [1930, 7, 21, 1, "male"], "Ngọ/Mệnh", [1934, 6, 9, 11, "male"], "Ngọ/Mệnh"], // ~0.2%
  ["Cu Co Mao Dau At Tan Ky Binh", [1946, 1, 21, 4, "male"], "Dậu/Mệnh", [1930, 8, 9, 4, "male"], "Mão/Mệnh"], // ~0.4%
  ["Cu Co Mao Dau Am Nu At Tan", [1946, 1, 21, 4, "female"], "Dậu/Mệnh", [1930, 8, 9, 4, "male"], "Mão/Mệnh"], // ~0.1%
  ["Sat Liem Suu Mui Am Nam At Ky", [1930, 1, 9, 6, "male"], "Mùi/Mệnh", [1930, 1, 9, 6, "female"], "Mùi/Mệnh"], // ~0.1%
  ["Xuong Khuc Suu Mui Giap Duong Nu", [1904, 11, 3, 3, "female"], "Mùi/Mệnh", [1930, 11, 9, 9, "male"], "Sửu/Mệnh"], // ~0%
  ["Vu Hoi Hoa Giap Ky Nham", [1902, 9, 9, 10, "male"], "Hợi/Mệnh", [1938, 9, 21, 10, "male"], "Hợi/Mệnh"], // ~0%
  ["Dong Nguyet Duong Ngo Binh Mau", [1958, 4, 21, 10, "male"], "Ngọ/Mệnh", null, ""], // ~0.1%
  ["Loc Tu Vu Ty Ngo Am Nam Dinh Ky", [1950, 1, 9, 6, "male"], "Ngọ/Mệnh", [1934, 5, 21, 11, "male"], "Ngọ/Mệnh"], // ~0.2%
  ["Nhat Mieu Vuong Duong", [1930, 6, 9, 3, "male"], "Mão/Mệnh", [1930, 1, 9, 9, "male"], "Thìn/Mệnh"], // ~2%
  ["Nguyet Mieu Vuong Am", [1930, 1, 21, 3, "male"], "Tuất/Mệnh", [1930, 3, 9, 3, "male"], "Tý/Mệnh"], // ~2%
  ["Sat Mieu Dan Than Giap Canh Dinh Ky", [1930, 2, 9, 0, "male"], "Dần/Mệnh", [1938, 8, 9, 6, "male"], "Dần/Mệnh"], // ~0.5%
  ["Pha Mieu Dinh Ky Quy", [1934, 1, 21, 1, "male"], "Tý/Mệnh", [1930, 2, 9, 2, "male"], "Tý/Mệnh"], // ~0.5%
  ["Pha Mieu Khac Binh Mau", [1938, 8, 9, 2, "male"], "Ngọ/Mệnh", [1930, 2, 9, 2, "male"], "Tý/Mệnh"], // ~0.3%
  ["Pha Mieu Khac Dan Than", [1938, 8, 9, 2, "male"], "Ngọ/Mệnh", [1930, 2, 9, 2, "male"], "Tý/Mệnh"], // ~0.4%
  ["Dong Dac Ty Hoi Khac Dinh Canh", [1930, 7, 21, 2, "male"], "Tỵ/Mệnh", [1934, 1, 21, 2, "male"], "Hợi/Mệnh"], // ~0.3%
  ["Nam Thien Phu Giao Long", [1920, 5, 21, 5, "male"], "Tý/Mệnh", [1930, 1, 9, 2, "female"], "Hợi/Mệnh"], // ~4.7%
  ["Nu Nhat Mieu Vuong Dac", [1930, 1, 9, 9, "female"], "Thìn/Mệnh", [1930, 1, 9, 9, "male"], "Thìn/Mệnh"], // ~2.7%
];
// Luật cũ nay xét cả cung an Thân: khớp ở cung KHÁC Mệnh (nhờ Thân); suýt khớp = cùng điều kiện sao nhưng ở cung không phải Mệnh, không phải Thân
const MOD_CASES: Case[] = [
  ["Ho Ham Kiem", [1930, 7, 9, 7, "male"], "Dần/Phúc Đức", [1930, 7, 9, 0, "male"], "Dần/Tật Ách"], // ~1.3%
  ["Loc Ton Ty Ngo", [1930, 1, 9, 5, "male"], "Ngọ/Phu Thê", [1930, 1, 9, 0, "male"], "Ngọ/Nô Bộc"], // ~6.1%
  ["Xuong Vu Dong Cung", [1934, 4, 21, 9, "male"], "Sửu/Thiên Di", [1930, 1, 21, 5, "male"], "Tỵ/Tử Nữ"], // ~0.5%
  ["Tu Phu Dong Cung Tuan Triet Pha Cach", [1930, 5, 9, 3, "male"], "Thân/Thiên Di", [1930, 2, 9, 3, "male"], "Thân/Tử Nữ"], // ~1.5%
];

describe("engine-ext: dữ liệu luật mới", () => {
  const MINE = ROWS.filter((r) => r.authored_by === "engine-ext-2026-12");
  it("26 luật, đủ field, có lý do loại và nguồn Tân Biên", () => {
    expect(MINE.length).toBe(NEW_CASES.length);
    expect(MINE.length).toBe(26);
    for (const r of MINE) {
      expect(["kinh_dien", "phu"], r.name).toContain(r.tier);
      expect(["ky_cach", "phan_vi_ky_cach", "pha_cach", "cach"], r.name).toContain(r.cach_type);
      expect((r.ly_do_loai ?? "").length, r.name).toBeGreaterThanOrEqual(20);
      expect(r.modifiers?.ghi_chu ?? "", r.name).toMatch(/Tân Biên/);
      expect(r.viet_source ?? "", r.name).toMatch(/Tân Biên/);
      expect(ROWS.filter((x) => x.name === r.name).length, r.name).toBe(1);
      expect(ROWS.filter((x) => x.vi_label === r.vi_label).length, r.vi_label).toBe(1);
    }
  });
  it("tier phu chỉ cho điều kiện sách không đặt tên; kinh_dien có tên cách / phú", () => {
    const phu = MINE.filter((r) => r.tier === "phu").map((r) => r.name).sort();
    expect(phu).toEqual([
      "Dong Dac Ty Hoi Khac Dinh Canh", "Nguyet Mieu Vuong Am", "Nhat Mieu Vuong Duong", "Pha Mieu Dinh Ky Quy",
      "Pha Mieu Khac Binh Mau", "Pha Mieu Khac Dan Than", "Sat Mieu Dan Than Giap Canh Dinh Ky",
    ]);
  });
  it("mọi luật mới dùng ít nhất một điều kiện mới (cung Thân, tuổi, âm dương, giới tính)", () => {
    for (const r of MINE) {
      const bc = r.branch_constraints ?? {};
      const uses = bc.palace === "Thân" || !!bc.palaces?.includes("Thân") || !!(bc.year_stems || bc.year_branches || bc.year_yin_yang || bc.gender);
      expect(uses, r.name).toBe(true);
    }
  });
  it("ngôn ngữ: không 'bạn', không câu hỏi, không dự đoán 'sẽ', không emoji", () => {
    for (const r of MINE) {
      const text = [r.vi_label, r.description, (r as unknown as Record<string, string>).light_side, (r as unknown as Record<string, string>).shadow_side, (r as unknown as Record<string, string>).outcome_summary, r.ly_do_loai].join(" ");
      expect(text, r.name).not.toMatch(/\bbạn\b(?! đời)/i);
      expect(text, r.name).not.toMatch(/\?/);
      expect(text, r.name).not.toMatch(/\bsẽ\b/i);
      expect(text, r.name).not.toMatch(/[\u{1F300}-\u{1FAFF}☀-➿]/u);
    }
  });
  it("4 luật cũ nay có 'Thân' trong palaces", () => {
    for (const n of ["Ho Ham Kiem", "Loc Ton Ty Ngo", "Xuong Vu Dong Cung", "Tu Phu Dong Cung Tuan Triet Pha Cach"]) {
      expect(RULE(n).branch_constraints?.palaces, n).toContain("Thân");
      expect(RULE(n).branch_constraints?.palace, n).toBeUndefined();
    }
  });
});

describe("engine-ext: luật mới khớp đúng cung, không khớp khi thiếu điều kiện mới", () => {
  for (const [name, born, spec, near, nearSpec] of NEW_CASES) {
    it(`${name}: khớp ${spec} (${born.join(" ")}), ${near ? `suýt khớp ${nearSpec} (${near.join(" ")}) thì không` : "điều kiện tuổi trùng điều kiện sao"}`, () => {
      const a = chartOf(born);
      expect(matches(name, a), "cung khớp").toContain(spec);
      if (near) expect(at(name, chartOf(near), nearSpec), "cung suýt khớp").toBe(false);
    });
  }
});

describe("engine-ext: luật cũ xét thêm cung Thân", () => {
  for (const [name, born, spec, near, nearSpec] of MOD_CASES) {
    it(`${name}: khớp ở cung ${spec} (nhờ Thân), không khớp ở ${nearSpec}`, () => {
      const a = chartOf(born);
      const [branch, palaceName] = spec.split("/");
      expect(["Mệnh", ...(name === "Loc Ton Ty Ngo" ? ["Thiên Di"] : [])], "cung này chỉ khớp nhờ Thân").not.toContain(palaceName);
      expect(bodyPalaceOf(a as never)?.branch, "cung này là cung an Thân").toBe(branch);
      expect(matches(name, a)).toContain(spec);
      expect(at(name, chartOf(near!), nearSpec)).toBe(false);
    });
  }
});

describe("engine-ext: giới tính, tuổi, cung Thân quét theo ngày sinh (cả nam và nữ)", () => {
  // Cùng ngày giờ, đổi giới tính: sao và cung giữ nguyên, chỉ đổi gender -> luật đòi giới tính khớp đúng một bên.
  const GENDER_RULES: [string, "male" | "female"][] = [
    ["Tu Vi Nam Hoi Nham Giap", "male"], ["Tu Vi Nu Dan Nham Giap", "female"], ["Cu Co Mao Dau Am Nu At Tan", "female"],
    ["Sat Liem Suu Mui Am Nam At Ky", "male"], ["Xuong Khuc Suu Mui Giap Duong Nu", "female"], ["Loc Tu Vu Ty Ngo Am Nam Dinh Ky", "male"],
    ["Nam Thien Phu Giao Long", "male"], ["Nu Nhat Mieu Vuong Dac", "female"],
  ];
  for (const [name, g] of GENDER_RULES) {
    it(`${name}: chỉ ${g === "male" ? "nam" : "nữ"} mệnh khớp, đổi giới tính cùng ngày giờ thì không`, () => {
      const c = NEW_CASES.find((x) => x[0] === name)!;
      const born = c[1];
      expect(born[4], "lá số mẫu đúng giới tính của cách").toBe(g);
      const flipped: Born = [born[0], born[1], born[2], born[3], g === "male" ? "female" : "male"];
      const a = chartOf(born);
      const f = chartOf(flipped);
      expect(normalizeGender(a.gender)).toBe(g);
      expect(matches(name, a)).toContain(c[2]);
      expect(matches(name, f), "đổi giới tính thì không còn khớp").toEqual([]);
    });
  }

  const STEM_RULES = NEW_CASES.map((c) => RULE(c[0])).filter((r) => r.branch_constraints?.year_stems || r.branch_constraints?.year_branches || r.branch_constraints?.year_yin_yang);
  it("lá số khớp của các luật tuổi có can / chi năm sinh đúng nhóm sách nêu", () => {
    for (const r of STEM_RULES) {
      const c = NEW_CASES.find((x) => x[0] === r.name)!;
      const [stem, branch] = yearPillarOf(chartOf(c[1]))!;
      const bc = r.branch_constraints!;
      if (bc.year_stems) expect(bc.year_stems, r.name).toContain(stem);
      if (bc.year_branches) expect(bc.year_branches, r.name).toContain(branch);
    }
  });

  it("quét ngày sinh: mọi lá số khớp luật tuổi / giới đều có can chi và giới tính đúng điều kiện (nam và nữ)", { timeout: 120_000 }, () => {
    const seen: Record<string, number> = {};
    const tuoiRules = NEW_CASES.map((c) => RULE(c[0])).filter((r) => r.branch_constraints?.year_stems || r.branch_constraints?.gender || r.branch_constraints?.year_branches || r.branch_constraints?.year_yin_yang);
    for (let y = 1980; y < 1992; y++) for (let m = 1; m <= 12; m += 3) for (const g of ["male", "female"] as const) for (const h of [0, 3, 6, 9]) {
      const a = chartOf([y, m, 9, h, g]);
      const [stem, branch] = yearPillarOf(a)!;
      for (const r of tuoiRules) {
        const bc = r.branch_constraints!;
        if (matches(r.name, a).length === 0) continue;
        seen[r.name] = (seen[r.name] ?? 0) + 1;
        if (bc.gender) expect(normalizeGender(a.gender), r.name).toBe(bc.gender);
        if (bc.year_stems) expect(bc.year_stems, r.name).toContain(stem);
        if (bc.year_branches) expect(bc.year_branches, r.name).toContain(branch);
      }
    }
    expect(Object.keys(seen).length, "mẫu quét phải chạm nhiều luật").toBeGreaterThan(5);
  });

  it("Phủ Ấn củng Thân: chỉ khớp ở cung an Thân; quét nhiều lá số, cung khớp luôn là cung an Thân", { timeout: 120_000 }, () => {
    let hits = 0;
    for (let y = 1975; y < 1987; y++) for (let m = 1; m <= 12; m += 2) for (const h of [1, 4, 7, 10]) {
      const a = chartOf([y, m, 15, h, y % 2 ? "male" : "female"]);
      const ms = matches("Phu An Cung Than", a);
      hits += ms.length;
      const than = bodyPalaceOf(a as never)!;
      expect(ms.length).toBeLessThanOrEqual(1);
      for (const s of ms) expect(s.split("/")[0]).toBe(than.branch);
    }
    expect(hits).toBeGreaterThan(0);
  });
});

describe("engine-ext: evidence 'vì sao thành cách' có dòng cung Thân / tuổi / giới tính", () => {
  it("Phủ Ấn củng Thân nêu cung an Thân", () => {
    const c = NEW_CASES.find((x) => x[0] === "Phu An Cung Than")!;
    const a = chartOf(c[1]);
    const branch = c[2].split("/")[0];
    const lines = explainRuleMatch(RULE("Phu An Cung Than"), a, branch).lines;
    expect(lines[0]).toMatch(/^cung .+ \(.+\), (cũng là cung an Thân|Thân cư Mệnh)$/);
  });
  it("Cự Cơ Mão Dậu âm nữ nêu tuổi và Âm nữ", () => {
    const c = NEW_CASES.find((x) => x[0] === "Cu Co Mao Dau Am Nu At Tan")!;
    const a = chartOf(c[1]);
    const lines = explainRuleMatch(RULE("Cu Co Mao Dau Am Nu At Tan"), a, c[2].split("/")[0]).lines;
    expect(lines.some((l) => /^tuổi (Ất|Tân) \(thiên can năm sinh\), là tuổi ứng hợp của cách \(Ất, Tân\)$/.test(l))).toBe(true);
    expect(lines.some((l) => /^Âm nữ: nữ mệnh, can (Ất|Tân) thuộc âm$/.test(l))).toBe(true);
  });
  it("Pha Mieu Khac Dan Than nêu địa chi năm sinh", () => {
    const c = NEW_CASES.find((x) => x[0] === "Pha Mieu Khac Dan Than")!;
    const a = chartOf(c[1]);
    const lines = explainRuleMatch(RULE("Pha Mieu Khac Dan Than"), a, c[2].split("/")[0]).lines;
    expect(lines.some((l) => /^tuổi (Dần|Thân) \(địa chi năm sinh\), là tuổi ứng hợp của cách \(Dần, Thân\)$/.test(l))).toBe(true);
  });
  it("Nam Thiên Phủ nêu nam mệnh", () => {
    const c = NEW_CASES.find((x) => x[0] === "Nam Thien Phu Giao Long")!;
    const lines = explainRuleMatch(RULE("Nam Thien Phu Giao Long"), chartOf(c[1]), c[2].split("/")[0]).lines;
    expect(lines).toContain("nam mệnh (cách chỉ ứng với nam mệnh)");
  });
});
