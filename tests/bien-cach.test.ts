/**
 * Cách "biến" theo Tân Biên: detector bien-cach.ts (Tuần/Triệt + độ sáng, ứng hợp tuổi) và các luật mới trong
 * content/cach_cuc.jsonl (phản vi kỳ cách, phá cách, vô chính diệu), cùng 2 cột tier / cach_type ở mọi dòng.
 * Lá số mẫu tìm bằng quét ngày sinh (computeAstrolabe, cùng đường an sao với app); phụ thuộc bảng độ sáng hiện hành.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { computeAstrolabe, resolveTrietTuanPairs, type BirthInput } from "@/lib/iztro-service";
import { ruleMatchesPalace, type AstrolabeLike, type CachCucRule } from "@/lib/cach-cuc-engine";
import { detectBienCach, detectBienCachChart, yearStemOf } from "@/lib/interpretation/bien-cach";
import { normalizeBrightness } from "@/lib/interpretation/annotations";

type Row = CachCucRule & { vi_label: string; name: string; tier?: string; cach_type?: string; modifiers?: { ghi_chu?: string } };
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
const astroOf = (b: Born) => computeAstrolabe(input(b));
const chartOf = (b: Born) => astroOf(b) as unknown as AstrolabeLike;
const matches = (name: string, a: AstrolabeLike) =>
  a.palaces.filter((p) => ruleMatchesPalace(RULE(name), a, p.earthlyBranch)).map((p) => `${p.earthlyBranch}/${p.name}`);

const NEG: Born = [1978, 4, 18, 11, "female"];

describe("tier / cach_type ở mọi dòng cach_cuc", () => {
  const TIERS = new Set(["kinh_dien", "phu"]);
  const TYPES = new Set(["ky_cach", "phan_vi_ky_cach", "pha_cach", "dac_biet", "cach"]);
  it("mọi dòng có tier và cach_type hợp lệ", () => {
    const bad = ROWS.filter((r) => !TIERS.has(r.tier ?? "") || !TYPES.has(r.cach_type ?? "")).map((r) => r.name);
    expect(bad).toEqual([]);
  });
  it("có đủ cả hai tier và cả bốn loại", () => {
    for (const t of TIERS) expect(ROWS.some((r) => r.tier === t)).toBe(true);
    for (const t of TYPES) expect(ROWS.some((r) => r.cach_type === t)).toBe(true);
  });
  it("vi_label không còn hậu tố loại (đã có chip loại)", () => {
    const bad = ROWS.filter((r) => /\((?:[^()]*)(phản vi kỳ cách|phản cách|phá cách)/.test(r.vi_label) || /— phản cách$/.test(r.vi_label)).map((r) => r.vi_label);
    expect(bad).toEqual([]);
  });
  it("cách kinh điển nổi tiếng gắn đúng", () => {
    const t = (n: string) => [RULE(n).tier, RULE(n).cach_type];
    expect(t("Phu Tuong Trieu Vien")).toEqual(["kinh_dien", "ky_cach"]);
    expect(t("Thach Trung An Ngoc")).toEqual(["kinh_dien", "phan_vi_ky_cach"]);
    expect(t("Tham Lang Mieu Hoa Tinh")[0]).toBe("phu");
    expect(t("Sat Pha Tham Liem")).toEqual(["kinh_dien", "cach"]); // bộ sao hội tam hợp: hiện trên lá số, loại "cách" (không phải cách cổ có tên; TTL-DECISIONS A.1, mục L)
    expect(t("Ma Lac Khong Vong")).toEqual(["kinh_dien", "pha_cach"]);
    expect(t("Tuan Che Tu Vi")).toEqual(["kinh_dien", "pha_cach"]);
    expect(t("Truong Sinh Hoa Loc")[0]).toBe("phu");
  });
});

describe("detector Tuần/Triệt + độ sáng (bien-cach.ts)", () => {
  // [năm, tháng, ngày, giờ, giới, "chi/cung"]
  const POS: Record<string, [...Born, string]> = {
    "tuan-triet-ham-sang": [1925, 1, 10, 1, "male", "Dậu/Tử Nữ"],
    "tuan-triet-mieu-che": [1996, 9, 21, 0, "male", "Thân/Huynh Đệ"],
    "nhat-nguyet-dac-tuan-triet": [1925, 3, 23, 9, "male", "Mùi/Phụ Mẫu"],
  };
  for (const [id, pos] of Object.entries(POS)) {
    it(`${id}: lá số thật khớp đúng cung`, () => {
      const b = pos.slice(0, 5) as Born;
      const got = detectBienCachChart(astroOf(b) as never).filter((m) => m.id === id).map((m) => `${m.palaceBranch}/${m.palaceName}`);
      expect(got).toContain(pos[5]);
    });
  }

  it("quét 400 lá số: mỗi kết quả đúng điều kiện độc lập, có cả khớp lẫn không khớp", () => {
    let withHam = 0, withoutAny = 0, withChe = 0, n = 0;
    for (let y = 1950; y < 2010 && n < 400; y++) for (let m = 1; m <= 12 && n < 400; m += 3) for (const h of [1, 7]) {
      n++;
      const b: Born = [y, m, ((y * 3 + m) % 27) + 1, h, (y + h) % 2 ? "male" : "female"];
      const a = astroOf(b) as never;
      const { tuan, triet } = resolveTrietTuanPairs(a);
      const cover = (br: string) => !!(tuan?.branches.includes(br) || triet?.branches.includes(br));
      const found = detectBienCachChart(a);
      for (const p of (a as { palaces: AstrolabeLike["palaces"] }).palaces) {
        const mj = p.majorStars.map((s) => ({ n: s.name, b: normalizeBrightness(s.brightness) }));
        const covered = cover(p.earthlyBranch);
        const at = (id: string) => found.find((f) => f.id === id && f.palaceBranch === p.earthlyBranch);
        const hamCover = covered && mj.some((s) => s.b === "Hãm" && s.n !== "Thiên Tướng");
        expect(!!at("tuan-triet-ham-sang")).toBe(hamCover);
        const che = covered && p.name !== "Tật Ách" && mj.some((s) => s.b === "Miếu" || s.b === "Vượng" || (s.b === "Đắc" && ["Thiên Cơ", "Thiên Lương", "Thiên Tướng"].includes(s.n)) || (s.n === "Thiên Tướng" && s.b === "Hãm"));
        expect(!!at("tuan-triet-mieu-che")).toBe(che);
        const dac = covered && mj.some((s) => s.b === "Đắc" && (s.n === "Thái Dương" || s.n === "Thái Âm"));
        expect(!!at("nhat-nguyet-dac-tuan-triet")).toBe(dac);
        if (hamCover) withHam++;
        if (che) withChe++;
        if (!hamCover && !che && !dac) withoutAny++;
      }
    }
    expect(withHam).toBeGreaterThan(0);
    expect(withChe).toBeGreaterThan(0);
    expect(withoutAny).toBeGreaterThan(0);
  }, 120000);

  it("evidence nêu sao, độ sáng, Tuần/Triệt; tier/cachType đúng", () => {
    const a = astroOf([1925, 1, 10, 1, "male"]) as never;
    const m = detectBienCach(a, "Dậu").find((x) => x.id === "tuan-triet-ham-sang")!;
    expect(m.tier).toBe("kinh_dien");
    expect(m.cachType).toBe("phan_vi_ky_cach");
    expect(m.evidence.join(" ")).toMatch(/Tham Lang hãm địa tọa thủ cung [^;]*\(Dậu\).*Triệt án ngữ/);
    expect(m.layers.truyenthong?.body).toContain("phản vi kỳ cách");
    const c = detectBienCachChart(astroOf([1996, 9, 21, 0, "male"]) as never).find((x) => x.id === "tuan-triet-mieu-che")!;
    expect(c.tier).toBe("kinh_dien");
    expect(c.cachType).toBe("pha_cach");
  });

  it("Thiên Tướng hãm gặp Tuần/Triệt thuộc phá cách, không thuộc phản vi kỳ cách (Tân Biên 4.2.11)", () => {
    let seen = 0;
    for (let y = 1930; y < 2020 && seen < 3; y++) for (const h of [0, 3, 6, 9]) {
      const a = astroOf([y, 6, 15, h, "male"]) as never;
      for (const m of detectBienCachChart(a)) {
        if (m.id !== "tuan-triet-ham-sang") continue;
        expect(m.evidence.join(" ")).not.toContain("Thiên Tướng");
      }
      for (const m of detectBienCachChart(a)) if (m.id === "tuan-triet-mieu-che" && m.evidence.some((e) => e.startsWith("Thiên Tướng hãm"))) seen++;
    }
    expect(seen).toBeGreaterThan(0);
  });
});

describe("detector ứng hợp tuổi (Thiên can năm sinh)", () => {
  const POS: Record<string, [...Born, string, string]> = {
    "dong-ham-tuat-ngo-dinh": [1957, 12, 12, 5, "male", "Ngọ/Mệnh", "Đinh"],
    "cu-ham-thin-tuat-quy-tan": [1941, 6, 18, 8, "female", "Tuất/Mệnh", "Tân"],
    "cu-ham-suu-mui-at-binh-tan": [1935, 7, 2, 6, "female", "Sửu/Mệnh", "Ất"],
    "cu-ham-thin-tuat-dinh-canh-khac": [1930, 9, 29, 5, "male", "Thìn/Mệnh", "Canh"],
    "sat-ham-mao-dau-at-tan": [1925, 12, 9, 2, "female", "Dậu/Mệnh", "Ất"],
    "pha-ham-mao-dau-at-tan-quy": [1931, 3, 10, 11, "male", "Mão/Mệnh", "Tân"],
    "pha-ham-dan-than-giap-canh-dinh-ky": [1937, 2, 15, 0, "female", "Dần/Mệnh", "Đinh"],
  };
  for (const [id, pos] of Object.entries(POS)) {
    it(`${id}: lá số thật khớp, đúng can năm sinh`, () => {
      const b = pos.slice(0, 5) as Born;
      const a = astroOf(b) as never;
      expect(yearStemOf(a)).toBe(pos[6]);
      const got = detectBienCachChart(a).filter((m) => m.id === id);
      expect(got.map((m) => `${m.palaceBranch}/${m.palaceName}`)).toContain(pos[5]);
      expect(got[0].evidence.join(" ")).toContain(`tuổi ${pos[6]}`);
      expect(got[0].layers.truyenthong?.body).toContain("Tân Biên");
    });
  }

  it("cùng cung, cùng sao hãm nhưng khác can: không khớp", () => {
    // Cự Môn hãm Thìn/Tuất: tuổi Quý Tân hợp, tuổi Đinh Canh khắc, các can khác không có luật
    let hop = 0, khac = 0, none = 0;
    scan: for (let k = 0; k < 4000; k++) {
      if (hop >= 2 && khac >= 2 && none >= 2) break scan;
      const y = 1925 + (k % 95), h = (k * 5) % 12, mo = ((k * 7) % 12) + 1, dd = ((k * 11) % 27) + 1;
      const a = astroOf([y, mo, dd, h, k % 2 ? "male" : "female"]) as never;
      const p = (a as { palaces: AstrolabeLike["palaces"] }).palaces.find((x) => x.name === "Mệnh")!;
      const cu = p.majorStars.find((s) => s.name === "Cự Môn" && normalizeBrightness(s.brightness) === "Hãm");
      if (!cu || !["Thìn", "Tuất"].includes(p.earthlyBranch)) continue;
      const ids = detectBienCach(a, p.earthlyBranch).map((m) => m.id);
      const stem = yearStemOf(a);
      if (stem === "Quý" || stem === "Tân") { expect(ids).toContain("cu-ham-thin-tuat-quy-tan"); hop++; }
      else if (stem === "Đinh" || stem === "Canh") { expect(ids).toContain("cu-ham-thin-tuat-dinh-canh-khac"); expect(ids).not.toContain("cu-ham-thin-tuat-quy-tan"); khac++; }
      else { expect(ids.filter((i) => i.startsWith("cu-ham-thin-tuat"))).toEqual([]); none++; }
    }
    expect(hop).toBeGreaterThan(0);
    expect(khac).toBeGreaterThan(0);
    expect(none).toBeGreaterThan(0);
  }, 240000);

  it("chỉ xét cung Mệnh", () => {
    const a = astroOf([1957, 12, 12, 5, "male"]) as never;
    for (const m of detectBienCachChart(a)) if (m.id.endsWith("-dinh") || m.id.includes("-at-") || m.id.includes("quy-tan")) expect(m.palaceName).toBe("Mệnh");
  });

  it("tier / cachType khai báo", () => {
    const a = astroOf([1941, 6, 18, 8, "female"] as Born) as never;
    const m = detectBienCach(a, "Tuất").find((x) => x.id === "cu-ham-thin-tuat-quy-tan")!;
    expect([m.tier, m.cachType]).toEqual(["kinh_dien", "phan_vi_ky_cach"]);
    const k = detectBienCachChart(astroOf([1930, 9, 29, 5, "male"]) as never).find((x) => x.id === "cu-ham-thin-tuat-dinh-canh-khac")!;
    expect([k.tier, k.cachType]).toEqual(["phu", "pha_cach"]);
  });
});

// ---------------------------------------------------------------------------
// Luật mới trong content/cach_cuc.jsonl

const NEW_RULES: Record<string, { pos: [...Born, string]; tier: string; type: string }> = {
  "Nhat Nguyet Chieu Hu Khong Tuan Triet": { pos: [1925, 1, 1, 0, "female", "Dậu/Tài Bạch"], tier: "kinh_dien", type: "ky_cach" },
  "Nhat Nguyet Chieu Hu Khong Cung Khac": { pos: [1925, 1, 1, 0, "female", "Dậu/Tài Bạch"], tier: "kinh_dien", type: "ky_cach" },
  "Nhat Nguyet Suu Mui Tuan Triet": { pos: [1931, 1, 15, 5, "male", "Mùi/Mệnh"], tier: "kinh_dien", type: "phan_vi_ky_cach" },
  "Nhat Nguyet Thin Tuat Khong Dieu": { pos: [1928, 11, 5, 0, "female", "Tuất/Mệnh"], tier: "kinh_dien", type: "phan_vi_ky_cach" },
  "Menh VCD Tu Mo Tuan Triet": { pos: [1926, 1, 14, 6, "female", "Mùi/Mệnh"], tier: "kinh_dien", type: "phan_vi_ky_cach" },
  "Quan Tai VCD Tuan Triet": { pos: [1925, 1, 1, 0, "female", "Dậu/Tài Bạch"], tier: "kinh_dien", type: "phan_vi_ky_cach" },
  "Cu Mon Ty Ngo Ngoc Lo": { pos: [1933, 6, 6, 6, "female", "Tý/Mệnh"], tier: "kinh_dien", type: "ky_cach" },
  "Cu Mon Ty Ngo Ngoc Chim": { pos: [1925, 6, 12, 6, "female", "Tý/Mệnh"], tier: "kinh_dien", type: "pha_cach" },
  "Cu Mon Loc Ton Ngoc Chim": { pos: [1932, 3, 4, 3, "male", "Hợi/Mệnh"], tier: "kinh_dien", type: "pha_cach" },
  "Tu Phu Dong Cung Tuan Triet Pha Cach": { pos: [1928, 12, 2, 3, "male", "Thân/Mệnh"], tier: "kinh_dien", type: "pha_cach" },
  "Thien Phu Tuan Triet Pha Cach": { pos: [1925, 3, 23, 9, "male", "Ngọ/Mệnh"], tier: "kinh_dien", type: "pha_cach" },
  "Tham Dao Tuan Triet": { pos: [1925, 8, 14, 1, "male", "Ngọ/Mệnh"], tier: "kinh_dien", type: "phan_vi_ky_cach" },
  "Tham Ty Tuan Triet": { pos: [1928, 5, 9, 4, "female", "Tý/Mệnh"], tier: "kinh_dien", type: "phan_vi_ky_cach" },
  "Kinh Duong Ham Tuan Triet": { pos: [1940, 3, 25, 6, "female", "Dậu/Mệnh"], tier: "kinh_dien", type: "phan_vi_ky_cach" },
  "Phuc Duc Da La Doc Thu": { pos: [1925, 6, 3, 5, "male", "Dần/Phúc Đức"], tier: "kinh_dien", type: "ky_cach" },
  "Nhat Ty Cu Hoi Thuc Loc": { pos: [1925, 4, 10, 11, "male", "Tỵ/Mệnh"], tier: "kinh_dien", type: "ky_cach" },
  "Nhat Hoi Cu Ty Phan Vi Bat Gia": { pos: [1927, 8, 4, 9, "male", "Hợi/Mệnh"], tier: "kinh_dien", type: "pha_cach" },
  "Nhat My Huy Thien": { pos: [1925, 4, 10, 11, "male", "Tỵ/Mệnh"], tier: "kinh_dien", type: "ky_cach" },
  "Nhat Tram Thuy De": { pos: [1927, 8, 4, 9, "male", "Hợi/Mệnh"], tier: "kinh_dien", type: "cach" },
  "Tham Hoi Ty Quyen Vuong": { pos: [1929, 3, 20, 3, "male", "Tý/Mệnh"], tier: "kinh_dien", type: "phan_vi_ky_cach" },
};

describe("luật mới (phản vi kỳ cách, phá cách, vô chính diệu)", () => {
  for (const [name, c] of Object.entries(NEW_RULES)) {
    it(`${name}: có nguồn, tier/cach_type đúng, lá số thật khớp`, () => {
      const r = RULE(name);
      expect([r.tier, r.cach_type]).toEqual([c.tier, c.type]);
      expect(r.modifiers?.ghi_chu ?? "").toMatch(/Tân Biên/);
      const b = c.pos.slice(0, 5) as Born;
      expect(matches(name, chartOf(b))).toContain(c.pos[5]);
    });
  }

  it("lá số tham chiếu NEG không khớp các luật hiếm", () => {
    const a = chartOf(NEG);
    for (const n of ["Tham Dao Tuan Triet", "Tham Ty Tuan Triet", "Nhat Hoi Cu Ty Phan Vi Bat Gia", "Nhat My Huy Thien", "Nhat Ty Cu Hoi Thuc Loc", "Tham Hoi Ty Quyen Vuong", "Phuc Duc Da La Doc Thu"]) {
      expect(matches(n, a)).toEqual([]);
    }
  });

  it("quét lá số: điều kiện độc lập khớp đúng từng luật", () => {
    const seen: Record<string, [number, number]> = {};
    const tally = (k: string, got: boolean, want: boolean) => { expect(got, k).toBe(want); (seen[k] ??= [0, 0])[want ? 0 : 1]++; };
    let n = 0;
    for (let y = 1930; y < 2010; y++) for (const h of [0, 4, 8]) {
      n++;
      const a = chartOf([y, ((y * 5) % 12) + 1, ((y * 7) % 27) + 1, h, (y + h) % 2 ? "male" : "female"]);
      const covered = (p: AstrolabeLike["palaces"][number]) => p.adjectiveStars.some((s) => ["Tuần", "Triệt", "Tuần Không", "Triệt Lộ"].includes(s.name));
      for (const p of a.palaces) {
        const br = p.earthlyBranch;
        const hit = (name: string) => ruleMatchesPalace(RULE(name), a, br);
        const major = (n2: string) => p.majorStars.find((s) => s.name === n2);
        // Kình hãm + Tuần/Triệt tại Mệnh
        const kinh = [...p.minorStars].find((s) => s.name === "Kình Dương");
        tally("kinh", hit("Kinh Duong Ham Tuan Triet"), p.name === "Mệnh" && !!kinh && normalizeBrightness(kinh.brightness) === "Hãm" && covered(p));
        // Thiên Phủ + Tuần/Triệt tại Mệnh
        tally("phu", hit("Thien Phu Tuan Triet Pha Cach"), p.name !== "Tật Ách" && !!major("Thiên Phủ") && covered(p));
        // Tham cư Tý + Tuần/Triệt tại Mệnh
        tally("tham-ty", hit("Tham Ty Tuan Triet"), p.name === "Mệnh" && br === "Tý" && !!major("Tham Lang") && covered(p));
        // Mệnh vô chính diệu Tứ Mộ + Tuần/Triệt
        tally("vcd-tu-mo", hit("Menh VCD Tu Mo Tuan Triet"), p.name === "Mệnh" && ["Thìn", "Tuất", "Sửu", "Mùi"].includes(br) && p.majorStars.length === 0 && covered(p));
        // Cự Môn Tý/Ngọ: ngọc lộ khi có Tuần/Triệt hoặc Hóa Lộc đồng cung; ngọc chìm khi không
        if (p.name === "Mệnh" && ["Tý", "Ngọ"].includes(br) && major("Cự Môn")) {
          const loc = [...p.majorStars, ...p.minorStars, ...p.adjectiveStars].some((s) => s.mutagen === "Lộc" || s.mutagen === "禄");
          const lo = covered(p) || loc;
          expect(hit("Cu Mon Ty Ngo Ngoc Lo")).toBe(lo);
          expect(hit("Cu Mon Ty Ngo Ngoc Chim")).toBe(!lo);
          tally("cu", hit("Cu Mon Ty Ngo Ngoc Lo"), lo);
        }
        // Đà La độc thủ Phúc Đức vô chính diệu Dần/Thân, không Tuần/Triệt
        const da = [...p.minorStars].find((s) => s.name === "Đà La");
        tally("da-la", hit("Phuc Duc Da La Doc Thu"), p.name === "Phúc Đức" && ["Dần", "Thân"].includes(br) && p.majorStars.length === 0 && !!da && !covered(p));
      }
    }
    expect(n).toBeGreaterThan(200);
    // mỗi vế (khớp / không khớp) phải gặp ít nhất ở các luật đủ phổ biến
    for (const k of ["kinh", "phu", "vcd-tu-mo", "cu", "da-la"]) expect(seen[k]?.[0], `khớp ${k}`).toBeGreaterThan(0);
    for (const k of ["kinh", "phu", "tham-ty", "vcd-tu-mo", "da-la"]) expect(seen[k]?.[1], `không khớp ${k}`).toBeGreaterThan(0);
    expect(seen.cu?.[1]).toBeGreaterThan(0);
  }, 120000);

  it("lời văn đúng thuật ngữ phái Việt, không tiên đoán, không 'bạn'", () => {
    const newRows = ROWS.filter((r) => Object.keys(NEW_RULES).includes(r.name));
    expect(newRows).toHaveLength(Object.keys(NEW_RULES).length);
    for (const r of newRows) {
      const t = `${r.vi_label} ${(r as unknown as { description: string }).description}`;
      expect(t).not.toMatch(/\bbạn\b|chắc chắn|\bsẽ\b/i);
      expect(t).not.toMatch(/\?/);
    }
  });
});

describe("nối vào special patterns (payload LLM, UI)", () => {
  it("cách biến và pattern cũ đều mang tier + cachType", async () => {
    const { detectSpecialPatterns } = await import("@/lib/interpretation/special-patterns");
    const a = astroOf([1925, 1, 10, 1, "male"]) as never;
    const got = detectSpecialPatterns(a, "Dậu");
    const m = got.find((p) => p.id === "tuan-triet-ham-sang");
    expect(m).toBeTruthy();
    expect([m!.tier, m!.cachType]).toEqual(["kinh_dien", "phan_vi_ky_cach"]);
    expect(m!.evidence).toContain("Tham Lang hãm địa tọa thủ");
    let sawLaVong = false;
    for (const br of ["Thìn", "Tuất"]) {
      const lv = detectSpecialPatterns(a, br).find((p) => p.id === "la-vong");
      if (lv) { sawLaVong = true; expect([lv.tier, lv.cachType]).toEqual(["kinh_dien", "cach"]); }
    }
    expect(sawLaVong).toBe(true);
    for (const br of ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"]) {
      for (const p of detectSpecialPatterns(a, br)) {
        expect(["kinh_dien", "phu"]).toContain(p.tier);
        expect(["ky_cach", "phan_vi_ky_cach", "pha_cach", "cach"]).toContain(p.cachType);
      }
    }
  });
});
