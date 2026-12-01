import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { computeAstrolabe } from "@/lib/iztro-service";
import { explainRuleMatch, palaceStarPool, ruleMatchesPalace, type AstrolabeLike } from "@/lib/cach-cuc-engine";
// Bộ luật dựng thẳng từ content/cach_cuc.jsonl (cùng hàm sinh public/data), không đọc tệp tĩnh public/data:
// tệp ấy nằm trong .gitignore, chỉ sinh ở predev / prebuild — đọc nó thì bản clone mới lỗi ENOENT, còn máy có tệp cũ thì
// test chạy với bộ luật cũ và báo hỏng sai.
// @ts-expect-error — script .mjs thuần, không có kiểu
import { buildCachCucRows } from "../scripts/content/build-cach-cuc-static.mjs";

const ROWS = readFileSync(resolve(__dirname, "../content/cach_cuc.jsonl"), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
const RULE = (n: string) => ROWS.find((r) => r.name === n)!;
const BR = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];
const triad = (b: string) => { const i = BR.indexOf(b); return [b, BR[(i + 4) % 12], BR[(i + 8) % 12]]; };
const has = (p: unknown, n: string) => palaceStarPool(p as never).some((s) => s.name === n);

describe("đắc cách vòng Thái Tuế / vòng Lộc Tồn (chủ dự án chốt 2026-12-01)", () => {
  it("cả hai là đắc cách kinh điển, xét mọi cung, tam hợp", () => {
    for (const n of ["tue_ho_phu_hoi_menh", "Menh Dac Vong Loc Ton"]) {
      expect([RULE(n).tier, RULE(n).cach_type, RULE(n).position_type]).toEqual(["kinh_dien", "ky_cach", "tam_hop"]);
    }
    expect(RULE("tue_ho_phu_hoi_menh").required_stars).toEqual(["Thái Tuế", "Quan Phù", "Bạch Hổ"]);
    expect(RULE("Menh Dac Vong Loc Ton").required_stars).toEqual(["Lộc Tồn", "Tướng Quân", "Quốc Ấn"]);
  });

  it("quét lá số: khớp đúng ở mọi cung nằm trong tam hợp chi năm sinh (Tuế Hổ Phù) và tam hợp Lộc Tồn (Lộc Tướng Ấn)", () => {
    let tue = 0, loc = 0;
    for (const y of [1984, 1990, 1996, 2001]) for (let m = 1; m <= 12; m += 2) for (let h = 0; h < 12; h += 3) {
      const astro = computeAstrolabe({ name: "x", gender: "male", calendar: "solar", date: `${y}-${m}-15`, timeIndex: h });
      const a = astro as unknown as AstrolabeLike;
      const thaiTue = a.palaces.find((p) => has(p, "Thái Tuế"))!.earthlyBranch;
      const locTon = a.palaces.find((p) => has(p, "Lộc Tồn"))!.earthlyBranch;
      for (const b of BR) {
        const target = true;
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
  }, 60_000);
});

describe("lá số 1996-09-21 Tý sớm nam: Điền Trạch Tý, Tật Ách Thìn", async () => {
  const { resolvePeriod } = await import("@/lib/iztro-service");
  const { computeChartCachCuc } = await import("@/lib/cach-cuc-compute");
  const rules = buildCachCucRows();
  const a = computeAstrolabe({ name: "x", gender: "male", calendar: "solar", date: "1996-9-21", timeIndex: 0 });
  const rows = computeChartCachCuc(a, resolvePeriod(a, "natal", new Date(2026, 5, 1)), rules);
  const at = (b: string) => rows.find((r) => r.branch === b)!;
  const names = (b: string) => [...at(b).specialPatterns.map((s) => s.name), ...at(b).cachCuc.map((c) => c.label)];
  it("Điền Trạch Tý: Tử Vũ Phủ Tướng Liêm + đắc vòng Thái Tuế", () => {
    expect(names("Tý")).toContain("Tử Vũ Phủ Tướng Liêm");
    expect(names("Tý")).toContain("Đắc vòng Thái Tuế (Tuế Hổ Phù)");
  });
  it("Tật Ách Thìn: Tứ Linh chầu (đắc cách, gặp Triệt án ngữ nên là đắc cách hạn chế)", () => {
    const c = at("Thìn").cachCuc.find((x) => x.name === "Tu Linh Trieu");
    expect(c).toBeTruthy();
    expect(c!.cachType).toBe("dac_cach_bi_pha");
  });
});

describe("bộ chính tinh xét theo tam hợp ở mọi cung (chốt 2026-12-01)", async () => {
  const { resolvePeriod } = await import("@/lib/iztro-service");
  const { computeChartCachCuc } = await import("@/lib/cach-cuc-compute");
  const rules = buildCachCucRows();
  const rowsOf = (date: string, h: number) => {
    const a = computeAstrolabe({ name: "x", gender: "male", calendar: "solar", date, timeIndex: h });
    return computeChartCachCuc(a, resolvePeriod(a, "natal", new Date(2026, 5, 1)), rules);
  };
  const labels = (r: ReturnType<typeof rowsOf>[number]) => [...r.cachCuc.map((c) => c.label), ...r.specialPatterns.map((s) => s.name)];

  it("1996-09-21: Sát Phá Tham hiện ở cả ba cung Dần, Ngọ, Tuất (không chỉ Mệnh)", () => {
    const rows = rowsOf("1996-9-21", 0);
    for (const b of ["Dần", "Ngọ", "Tuất"]) {
      const l = labels(rows.find((r) => r.branch === b)!);
      expect(l.some((x) => /^Sát Phá Tham/.test(x) || x === "Tử Vũ Liêm Sát Phá Tham"), b).toBe(true);
    }
  });

  it("quét lá số: có Tử Vũ Liêm Sát Phá Tham thì không còn thẻ Sát Phá Tham / Sát Phá Tham Liêm cùng cung", () => {
    let seen = 0;
    for (const y of [1980, 1985, 1990, 1995, 2000]) for (let m = 1; m <= 12; m += 3) for (let h = 0; h < 12; h += 2) {
      for (const r of rowsOf(`${y}-${m}-10`, h)) {
        const l = labels(r);
        if (!l.includes("Tử Vũ Liêm Sát Phá Tham")) continue;
        seen++;
        expect(l).not.toContain("Sát Phá Tham");
        expect(l).not.toContain("Sát Phá Tham Liêm");
      }
    }
    expect(seen).toBeGreaterThan(0);
  }, 60_000);
});

describe("mọi cung đều có cách của chính tinh theo vòng tam hợp (8 bộ, chốt 2026-12-01)", async () => {
  const { readdirSync } = await import("node:fs");
  const { resolvePeriod } = await import("@/lib/iztro-service");
  const { computeChartCachCuc } = await import("@/lib/cach-cuc-compute");
  const { isChinhTinhRule, isChinhTinhSpecial } = await import("@/lib/cach-cuc-order");
  const f = readdirSync(resolve(__dirname, "../public/data")).find((x) => x.startsWith("cach-cuc."))!;
  const raw = JSON.parse(readFileSync(resolve(__dirname, "../public/data", f), "utf8"));
  const rules = Array.isArray(raw) ? raw : raw.rules ?? raw.rows;
  const rowsOf = (date: string, h: number, g: "male" | "female" = "male") => {
    const a = computeAstrolabe({ name: "x", gender: g, calendar: "solar", date, timeIndex: h });
    return computeChartCachCuc(a, resolvePeriod(a, "natal", new Date(2026, 5, 1)), rules);
  };
  const names = (r: ReturnType<typeof rowsOf>[number]) => [...r.specialPatterns.map((s) => s.name), ...r.cachCuc.map((c) => c.label)];

  it("1996-09-21: Thân–Tý–Thìn Tử Vũ Phủ Tướng Liêm; Tỵ–Dậu–Sửu Âm Dương Lương; Hợi–Mão–Mùi Cơ Cự Đồng; Dần–Ngọ–Tuất Sát Phá Tham", () => {
    const rows = rowsOf("1996-9-21", 0);
    const at = (b: string) => names(rows.find((r) => r.branch === b)!);
    for (const b of ["Thân", "Tý", "Thìn"]) expect(at(b), b).toContain("Tử Vũ Phủ Tướng Liêm");
    for (const b of ["Tỵ", "Dậu", "Sửu"]) expect(at(b), b).toContain("Âm Dương Lương");
    for (const b of ["Hợi", "Mão", "Mùi"]) expect(at(b), b).toContain("Cơ Cự Đồng");
    for (const b of ["Dần", "Ngọ", "Tuất"]) expect(at(b).some((x) => /^Sát Phá Tham/.test(x)), b).toBe(true);
    // cách chính tinh đứng đầu danh sách của cung
    const ty = rows.find((r) => r.branch === "Tý")!;
    expect(ty.specialPatterns[0]?.id).toBe("tu-phu-vu-tuong");
  });

  it("quét lá số: cung nào cũng có ít nhất một thẻ cách của chính tinh", () => {
    for (const y of [1975, 1983, 1991, 1999, 2007]) for (let m = 1; m <= 12; m += 2) for (const h of [0, 5, 9]) {
      for (const r of rowsOf(`${y}-${m}-12`, h, h % 2 ? "female" : "male")) {
        const has = r.cachCuc.some(isChinhTinhRule) || r.specialPatterns.some(isChinhTinhSpecial);
        expect(has, `${y}-${m} ${h} ${r.branch}`).toBe(true);
      }
    }
  });
});

describe("phân biệt Tử Vũ Phủ Tướng Liêm / Phủ Tướng / Tử Vũ Liêm Sát Phá Tham / Sát Phá Tham (chốt 2026-12-01)", async () => {
  const { readdirSync } = await import("node:fs");
  const { resolvePeriod } = await import("@/lib/iztro-service");
  const { computeChartCachCuc } = await import("@/lib/cach-cuc-compute");
  const f = readdirSync(resolve(__dirname, "../public/data")).find((x) => x.startsWith("cach-cuc."))!;
  const raw = JSON.parse(readFileSync(resolve(__dirname, "../public/data", f), "utf8"));
  const rules = Array.isArray(raw) ? raw : raw.rules ?? raw.rows;
  const BO = ["Tử Vũ Phủ Tướng Liêm", "Phủ Tướng", "Phủ Tướng triều viên", "Tử Phủ triều viên", "Tử Phủ Vũ Tướng sáng", "Tử Vũ Liêm Sát Phá Tham", "Sát Phá Tham", "Sát Phá Tham Liêm", "Sát Phá Tham Liêm sáng"];
  it("mỗi vòng chỉ một thẻ bộ: TVPTL không kèm Phủ Tướng; TVLSPT không kèm Sát Phá Tham; Phủ Tướng / Sát Phá Tham thuần khi không có Tử Vũ Liêm", () => {
    for (const y of [1980, 1984, 1988, 1992, 1996, 2000]) for (let m = 1; m <= 12; m += 2) for (const h of [0, 4, 8]) {
      const a = computeAstrolabe({ name: "x", gender: "male", calendar: "solar", date: `${y}-${m}-12`, timeIndex: h });
      for (const r of computeChartCachCuc(a, resolvePeriod(a, "natal", new Date(2026, 5, 1)), rules)) {
        const names = [...r.specialPatterns.map((s) => s.name), ...r.cachCuc.map((c) => c.label)].filter((n) => BO.includes(n));
        const tag = `${y}-${m} ${h} ${r.branch}: ${names.join(", ")}`;
        if (names.includes("Tử Vũ Phủ Tướng Liêm")) {
          for (const n of ["Phủ Tướng", "Phủ Tướng triều viên", "Tử Phủ triều viên", "Tử Phủ Vũ Tướng sáng", "Tử Vũ Liêm Sát Phá Tham"]) expect(names, tag).not.toContain(n);
        }
        if (names.includes("Tử Vũ Liêm Sát Phá Tham")) {
          for (const n of ["Sát Phá Tham", "Sát Phá Tham Liêm", "Sát Phá Tham Liêm sáng"]) expect(names, tag).not.toContain(n);
        }
      }
    }
  }, 60_000);
});
