import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { computeAstrolabe } from "@/lib/iztro-service";
import { explainRuleMatch, palaceStarPool, ruleMatchesPalace, type AstrolabeLike } from "@/lib/cach-cuc-engine";
import { bodyPalaceOf } from "@/lib/than-cung";

const ROWS = readFileSync(resolve(__dirname, "../content/cach_cuc.jsonl"), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
const RULE = (n: string) => ROWS.find((r) => r.name === n)!;
const BR = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];
const triad = (b: string) => { const i = BR.indexOf(b); return [b, BR[(i + 4) % 12], BR[(i + 8) % 12]]; };
const has = (p: unknown, n: string) => palaceStarPool(p as never).some((s) => s.name === n);

describe("đắc cách vòng Thái Tuế / vòng Lộc Tồn (chủ dự án chốt 2026-12-01)", () => {
  it("cả hai là đắc cách kinh điển, xét Mệnh và Thân, tam hợp", () => {
    for (const n of ["tue_ho_phu_hoi_menh", "Menh Dac Vong Loc Ton"]) {
      expect([RULE(n).tier, RULE(n).cach_type, RULE(n).position_type]).toEqual(["kinh_dien", "ky_cach", "tam_hop"]);
    }
    expect(RULE("tue_ho_phu_hoi_menh").required_stars).toEqual(["Thái Tuế", "Quan Phù", "Bạch Hổ"]);
    expect(RULE("Menh Dac Vong Loc Ton").required_stars).toEqual(["Lộc Tồn", "Tướng Quân", "Quốc Ấn"]);
  });

  it("quét lá số: khớp đúng khi Mệnh / Thân nằm trong tam hợp chi năm sinh (Tuế Hổ Phù) và tam hợp Lộc Tồn (Lộc Tướng Ấn)", () => {
    let tue = 0, loc = 0;
    for (const y of [1984, 1990, 1996, 2001]) for (let m = 1; m <= 12; m += 2) for (let h = 0; h < 12; h += 3) {
      const astro = computeAstrolabe({ name: "x", gender: "male", calendar: "solar", date: `${y}-${m}-15`, timeIndex: h });
      const a = astro as unknown as AstrolabeLike;
      const thaiTue = a.palaces.find((p) => has(p, "Thái Tuế"))!.earthlyBranch;
      const locTon = a.palaces.find((p) => has(p, "Lộc Tồn"))!.earthlyBranch;
      const menh = astro.palaces.find((p) => p.name === "Mệnh")!.earthlyBranch;
      const than = bodyPalaceOf(astro)!.branch;
      for (const b of BR) {
        const target = b === menh || b === than;
        const t = ruleMatchesPalace(RULE("tue_ho_phu_hoi_menh"), a, b);
        const l = ruleMatchesPalace(RULE("Menh Dac Vong Loc Ton"), a, b);
        expect(t, `${y}-${m} ${h} ${b} Tuế`).toBe(target && triad(thaiTue).includes(b));
        expect(l, `${y}-${m} ${h} ${b} Lộc`).toBe(target && triad(locTon).includes(b));
        if (t) { tue++; expect(explainRuleMatch(RULE("tue_ho_phu_hoi_menh"), a, b).lines.join(" ")).toMatch(/Quan Phù/); }
        if (l) loc++;
      }
    }
    expect(tue).toBeGreaterThan(0);
    expect(loc).toBeGreaterThan(0);
  });
});
