/**
 * Vô chính diệu đắc Tam Không / kiến Không (docs/TTL-DECISIONS.md mục C).
 * Tam Không = Tuần, Triệt, Thiên Không; KHÔNG tính Địa Không.
 * Lá số mẫu tìm bằng quét ngày sinh (scratch), qua computeAstrolabe (cùng đường an sao với app).
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { computeAstrolabe, resolveTrietTuanPairs, type BirthInput } from "@/lib/iztro-service";
import { buildChartStars, starsAt, tamPhuongBranches } from "@/lib/interpretation/chart-stars";
import { buildTamKhongBlock, detectTamKhong, TAM_KHONG_READING_RULE } from "@/lib/interpretation/tam-khong";
import { detectSpecialPatterns } from "@/lib/interpretation/special-patterns";
import { ruleMatchesPalace, type AstrolabeLike, type CachCucRule } from "@/lib/cach-cuc-engine";
import { buildPalaceSynthesisSystemPrompt, buildChartFrameSynthesisUserPrompt } from "@/lib/server/synthesis-prompt";
import { buildChartCenterInfo } from "@/lib/chart-center-info";

type Row = CachCucRule & { name: string; vi_label: string; description: string; light_side: string; shadow_side: string; outcome_summary: string; archetype: string; citation: unknown; viet_source: string | null; phai_authority: string };
const ROWS: Row[] = readFileSync(resolve(__dirname, "../content/cach_cuc.jsonl"), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
const RULE = (name: string): Row => {
  const r = ROWS.find((x) => x.name === name);
  if (!r) throw new Error(`thiếu luật ${name}`);
  return r;
};
const DAC = "Menh VCD Dac Tam Khong";
const KIEN = "Menh VCD Kien Khong";
const CUNG = "Cung VCD Dac Tam Khong";
const NEN = "Menh VCD Tuan Triet An Ngu";

type Born = [number, number, number, number];
const chartOf = ([y, m, d, h]: Born) => {
  const input: BirthInput = { name: "x", gender: "male", calendar: "solar", date: `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`, timeIndex: h };
  return computeAstrolabe(input);
};
const like = (a: ReturnType<typeof chartOf>) => a as unknown as AstrolabeLike;
const palaceOf = (a: ReturnType<typeof chartOf>, name: string) => a.palaces.find((p) => p.name === name)!;
const hit = (rule: string, a: ReturnType<typeof chartOf>, palaceName: string) =>
  ruleMatchesPalace(RULE(rule), like(a), palaceOf(a, palaceName).earthlyBranch);
const poolStars = (a: ReturnType<typeof chartOf>, branch: string) => {
  const chart = buildChartStars(a);
  const s = new Set<string>();
  tamPhuongBranches(branch).forEach((b) => starsAt(chart, b).forEach((x) => s.add(x)));
  return s;
};

describe("Mệnh vô chính diệu đắc Tam Không", () => {
  it("Tuần thủ Mệnh (Triệt chiếu nơi khác), Thiên Không trong tam phương: khớp đắc Tam Không, không phải kiến Không", () => {
    const a = chartOf([1953, 8, 3, 1]);
    expect(palaceOf(a, "Mệnh").majorStars).toHaveLength(0);
    expect(starsAt(buildChartStars(a), palaceOf(a, "Mệnh").earthlyBranch).has("Tuần")).toBe(true);
    expect(hit(DAC, a, "Mệnh")).toBe(true);
    expect(hit(KIEN, a, "Mệnh")).toBe(false);
    const m = detectTamKhong(a, palaceOf(a, "Mệnh").earthlyBranch)!;
    expect(m.kind).toBe("dac");
    expect(m.thu).toContain("Tuần");
    expect(m.placements.map((p) => p.star)).toEqual(["Tuần", "Triệt", "Thiên Không"]);
  });

  it("Triệt thủ Mệnh (Tuần chiếu): khớp đắc Tam Không", () => {
    const a = chartOf([1954, 2, 3, 2]);
    expect(starsAt(buildChartStars(a), palaceOf(a, "Mệnh").earthlyBranch).has("Tuần")).toBe(false);
    expect(hit(DAC, a, "Mệnh")).toBe(true);
    expect(detectTamKhong(a, palaceOf(a, "Mệnh").earthlyBranch)!.thu).toContain("Triệt");
  });

  it("Tuần án ngữ cặp 2 cung: Mệnh ở cung THỨ HAI của cặp vẫn tính là thủ", () => {
    const a = chartOf([1958, 8, 3, 2]);
    const menh = palaceOf(a, "Mệnh");
    const pair = resolveTrietTuanPairs(a).tuan!.branches;
    expect(pair[1]).toBe(menh.earthlyBranch);
    expect(starsAt(buildChartStars(a), menh.earthlyBranch).has("Tuần")).toBe(true);
    expect(hit(DAC, a, "Mệnh")).toBe(true);
    expect(detectTamKhong(a, menh.earthlyBranch)!.kind).toBe("dac");
  });

  it("Địa Không thay Thiên Không thì KHÔNG khớp (cả đắc Tam Không lẫn kiến Không)", () => {
    const a = chartOf([1952, 3, 3, 8]);
    const menh = palaceOf(a, "Mệnh");
    const s = poolStars(a, menh.earthlyBranch);
    expect(menh.majorStars).toHaveLength(0);
    expect(s.has("Tuần") && s.has("Triệt")).toBe(true);
    expect(s.has("Địa Không")).toBe(true);
    expect(s.has("Thiên Không")).toBe(false);
    expect(hit(DAC, a, "Mệnh")).toBe(false);
    expect(hit(KIEN, a, "Mệnh")).toBe(false);
    expect(detectTamKhong(a, menh.earthlyBranch)).toBeNull();
    // thế Địa Không không có Tuần/Triệt thủ cũng không thành kiến Không
    const b = chartOf([1950, 8, 3, 9]);
    const sb = poolStars(b, palaceOf(b, "Phúc Đức").earthlyBranch);
    expect(sb.has("Thiên Không")).toBe(false);
    expect(hit(KIEN, b, "Mệnh")).toBe(false);
  });

  it("Mệnh có chính tinh thì không khớp dù đủ ba sao Không và Tuần/Triệt thủ", () => {
    const a = chartOf([1950, 6, 3, 10]);
    const menh = palaceOf(a, "Mệnh");
    expect(menh.majorStars.length).toBeGreaterThan(0);
    const s = poolStars(a, menh.earthlyBranch);
    expect(["Tuần", "Triệt", "Thiên Không"].every((x) => s.has(x))).toBe(true);
    expect(hit(DAC, a, "Mệnh")).toBe(false);
    expect(hit(KIEN, a, "Mệnh")).toBe(false);
    expect(detectTamKhong(a, menh.earthlyBranch)).toBeNull();
    const k = chartOf([1950, 2, 3, 11]); // thế kiến Không nhưng có chính tinh
    expect(hit(KIEN, k, "Mệnh")).toBe(false);
  });

  it("thiếu Thiên Không (chỉ Tuần hoặc Triệt thủ): không đắc Tam Không, chỉ khớp lớp nền Tuần/Triệt án ngữ", () => {
    const a = chartOf([1950, 1, 3, 5]);
    const menh = palaceOf(a, "Mệnh");
    expect(menh.majorStars).toHaveLength(0);
    expect(hit(DAC, a, "Mệnh")).toBe(false);
    expect(hit(NEN, a, "Mệnh")).toBe(true);
    expect(detectTamKhong(a, menh.earthlyBranch)).toBeNull();
  });
});

describe("Mệnh vô chính diệu kiến Không", () => {
  it("Thiên Không thủ Mệnh, Tuần Triệt chiếu về: kiến Không, khác đắc Tam Không", () => {
    const a = chartOf([1950, 1, 3, 10]);
    const menh = palaceOf(a, "Mệnh");
    expect(hit(KIEN, a, "Mệnh")).toBe(true);
    expect(hit(DAC, a, "Mệnh")).toBe(false);
    expect(hit(NEN, a, "Mệnh")).toBe(false);
    const m = detectTamKhong(a, menh.earthlyBranch)!;
    expect(m.kind).toBe("kien");
    expect(m.thu).toEqual(["Thiên Không"]);
  });

  it("đủ ba Không trong tam phương nhưng không sao nào thủ Mệnh: vẫn là kiến Không", () => {
    const a = chartOf([1951, 3, 3, 2]);
    const m = detectTamKhong(a, palaceOf(a, "Mệnh").earthlyBranch)!;
    expect(m.kind).toBe("kien");
    expect(m.thu).toEqual([]);
    expect(hit(KIEN, a, "Mệnh")).toBe(true);
  });
});

describe("Cung vô chính diệu đắc Tam Không (Phúc Đức, Điền Trạch, Phu Thê)", () => {
  it.each([
    ["Phúc Đức", [1950, 3, 3, 9]],
    ["Điền Trạch", [1950, 3, 3, 10]],
    ["Phu Thê", [1953, 4, 3, 1]],
  ] as [string, Born][])("%s khớp", (name, born) => {
    const a = chartOf(born);
    expect(palaceOf(a, name).majorStars).toHaveLength(0);
    expect(hit(CUNG, a, name)).toBe(true);
    expect(detectTamKhong(a, palaceOf(a, name).earthlyBranch)!.palaceName).toBe(name);
  });

  it.each([
    ["Phúc Đức", [1950, 2, 3, 1]],
    ["Điền Trạch", [1950, 1, 3, 1]],
    ["Phu Thê", [1950, 3, 3, 1]],
  ] as [string, Born][])("%s thế kiến Không (Tuần/Triệt không thủ) không khớp", (name, born) => {
    const a = chartOf(born);
    expect(palaceOf(a, name).majorStars).toHaveLength(0);
    expect(hit(CUNG, a, name)).toBe(false);
    expect(detectTamKhong(a, palaceOf(a, name).earthlyBranch)).toBeNull();
  });

  it("luật cung mở rộng không áp cho Mệnh, luật Mệnh không áp cho cung khác", () => {
    const a = chartOf([1953, 8, 3, 1]);
    expect(hit(DAC, a, "Mệnh")).toBe(true);
    expect(hit(CUNG, a, "Mệnh")).toBe(false);
    const b = chartOf([1950, 3, 3, 9]);
    expect(hit(DAC, b, "Phúc Đức")).toBe(false);
  });
});

describe("đồng nhất giữa luật cách cục và detectTamKhong", () => {
  it("trên mẫu lá số, mọi cung: luật khớp khi và chỉ khi detectTamKhong cùng loại", () => {
    let total = 0;
    for (let y = 1950; y < 2010; y++) for (let h = 0; h < 12; h += 3) {
      const a = chartOf([y, (y % 12) + 1, (y % 27) + 1, h]);
      for (const p of a.palaces) {
        const m = detectTamKhong(a, p.earthlyBranch);
        const r = (n: string) => ruleMatchesPalace(RULE(n), like(a), p.earthlyBranch);
        expect(r(DAC) || r(CUNG)).toBe(m?.kind === "dac");
        expect(r(KIEN)).toBe(m?.kind === "kien" && p.name === "Mệnh");
        total++;
      }
    }
    expect(total).toBe(60 * 4 * 12);
  }, 120_000);
});

describe("payload LLM", () => {
  it("special pattern mang chi tiết: sao thủ, sao chiếu từ cung nào, nạp âm, hướng dẫn không mượn chính tinh", () => {
    const a = chartOf([1953, 8, 3, 1]);
    const b = palaceOf(a, "Mệnh").earthlyBranch;
    const sp = detectSpecialPatterns(a, b).find((s) => s.id === "tam-khong-dac")!;
    expect(sp.name).toBe("Mệnh vô chính diệu đắc Tam Không");
    expect(sp.evidence).toContain("Tuần tọa thủ chính cung");
    expect(sp.evidence).toMatch(/Triệt (xung chiếu|tam hợp) từ cung/);
    expect(sp.evidence).toContain("Thiên Không");
    expect(sp.evidence).toContain("Hành bản mệnh");
    expect(sp.evidence).toContain("KHÔNG mượn chính tinh xung chiếu");
    expect(sp.evidence).toContain("Địa Không không tính");
    expect(sp.evidence).toContain("Thiên Lương");
    const center = buildChartCenterInfo(a)!;
    expect(sp.evidence).toContain(center.menhNapAm);
    expect(sp.evidence).toMatch(/Mệnh (Hỏa|Kim)|ngoài Hỏa và Kim|Thổ/);
  });

  it("kiến Không có special pattern riêng, nói rõ không phải đắc Tam Không và nêu cách đọc khác", () => {
    const a = chartOf([1950, 1, 3, 10]);
    const ids = detectSpecialPatterns(a, palaceOf(a, "Mệnh").earthlyBranch).map((s) => s.id);
    expect(ids).toContain("tam-khong-kien");
    expect(ids).not.toContain("tam-khong-dac");
    const ev = detectSpecialPatterns(a, palaceOf(a, "Mệnh").earthlyBranch).find((s) => s.id === "tam-khong-kien")!.evidence;
    expect(ev).toContain("kiến Không, không phải đắc Tam Không");
    expect(ev).toContain("lyso.vn");
  });

  it("lá số không có cách thì không có special pattern và không có khối prompt", () => {
    const a = chartOf([1950, 6, 3, 10]);
    const ids = detectSpecialPatterns(a, palaceOf(a, "Mệnh").earthlyBranch).map((s) => s.id);
    expect(ids).not.toContain("tam-khong-dac");
    expect(ids).not.toContain("tam-khong-kien");
    expect(buildTamKhongBlock(a, [palaceOf(a, "Mệnh").earthlyBranch])).toEqual([]);
  });

  it("khối prompt và khung lá số có hướng dẫn không mượn chính tinh xung chiếu", () => {
    const a = chartOf([1953, 8, 3, 1]);
    const block = buildTamKhongBlock(a, a.palaces.map((p) => p.earthlyBranch)).join("\n");
    expect(block).toContain("CÁCH TAM KHÔNG");
    expect(block).toContain(TAM_KHONG_READING_RULE);
    const center = buildChartCenterInfo(a)!;
    const period = { kind: "natal", label: "Bản Mệnh", palaceNamesByBranchIndex: a.palaces.map((p) => p.name) } as never;
    const text = buildChartFrameSynthesisUserPrompt(center, a, period, null);
    expect(text).toContain("Mệnh vô chính diệu đắc Tam Không");
    expect(text).toContain("KHÔNG mượn chính tinh xung chiếu");
  });

  it("system prompt dặn không mượn chính tinh xung chiếu khi đắc Tam Không, Tam Không không có Địa Không", () => {
    const sys = buildPalaceSynthesisSystemPrompt("truyenthong", "nature" as never, { frameLabel: "x", layerLabel: "y" });
    expect(sys).toContain("KHÔNG mượn chính tinh xung chiếu");
    expect(sys).toContain("không tính Địa Không");
  });
});

describe("nội dung luật", () => {
  it("bốn luật có đủ field, theo Thái Thứ Lang, kiến Không loại Tuần/Triệt thủ", () => {
    for (const n of [DAC, KIEN, CUNG, NEN]) {
      const r = RULE(n);
      for (const f of ["description", "light_side", "shadow_side", "outcome_summary", "archetype", "viet_source"] as const) expect(r[f], `${n}.${f}`).toBeTruthy();
      expect(r.phai_authority).toBe("thai_thu_lang");
      expect(r.branch_constraints?.no_major).toBe(true);
    }
    expect(RULE(KIEN).excluded_stars).toEqual(["Tuần", "Triệt"]);
    expect(RULE(DAC).required_stars).not.toContain("Địa Không");
    expect(RULE(CUNG).branch_constraints?.palaces).toEqual(["Phúc Đức", "Điền Trạch", "Phu Thê"]);
    expect(RULE(CUNG).description).toContain("vốn được viết cho cung Mệnh");
  });
});
