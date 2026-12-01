/**
 * Mệnh vô chính diệu đắc Tam Không — theo đúng Tân Biên (docs/TTL-DECISIONS.md mục C).
 * Mệnh: vô chính diệu, Tuần hoặc Triệt án ngữ tại cung, Thiên Không và Địa Không hội hợp (đồng cung hoặc chiếu trong tam phương tứ chính).
 * Địa Không ĐƯỢC TÍNH. Lá số mẫu tìm bằng quét ngày sinh, qua computeAstrolabe (cùng đường an sao với app).
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { computeAstrolabe, resolveTrietTuanPairs, type BirthInput } from "@/lib/iztro-service";
import { buildChartStars, starsAt, tamPhuongBranches } from "@/lib/interpretation/chart-stars";
import { buildTamKhongBlock, detectTamKhong, TAM_KHONG_BORROW_RULE } from "@/lib/interpretation/tam-khong";
import { detectSpecialPatterns } from "@/lib/interpretation/special-patterns";
import { ruleMatchesPalace, type AstrolabeLike, type CachCucRule } from "@/lib/cach-cuc-engine";
import { buildPalaceSynthesisSystemPrompt, buildChartFrameSynthesisUserPrompt } from "@/lib/server/synthesis-prompt";
import { buildChartCenterInfo } from "@/lib/chart-center-info";

type Row = CachCucRule & Record<string, unknown> & { name: string };
const ROWS: Row[] = readFileSync(resolve(__dirname, "../content/cach_cuc.jsonl"), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
const RULE = (name: string): Row => {
  const r = ROWS.find((x) => x.name === name);
  if (!r) throw new Error(`thiếu luật ${name}`);
  return r;
};
const DAC = "Menh VCD Dac Tam Khong";
const LOC = "Menh VCD Dac Tam Khong Song Loc";
const NEN = "Menh VCD Tuan Triet An Ngu";
const PHUC = "Phuc Duc VCD Tam Khong";
const DIEN = "Dien Trach VCD Tuan Triet An Ngu";

const FORBIDDEN = /không mượn|kiến Không|Hỏa|(^|[^\p{L}])Kim([^\p{L}]|$)|Sơn Chu|lyso|Thiên Lương|không tính Địa Không/iu;

type Born = [number, number, number, number];
const chartOf = ([y, m, d, h]: Born) => {
  const input: BirthInput = { name: "x", gender: "male", calendar: "solar", date: `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`, timeIndex: h };
  return computeAstrolabe(input);
};
type Chart = ReturnType<typeof chartOf>;
const like = (a: Chart) => a as unknown as AstrolabeLike;
const palaceOf = (a: Chart, name: string) => a.palaces.find((p) => p.name === name)!;
const hit = (rule: string, a: Chart, palaceName: string) => ruleMatchesPalace(RULE(rule), like(a), palaceOf(a, palaceName).earthlyBranch);
const poolStars = (a: Chart, branch: string) => {
  const chart = buildChartStars(a);
  const s = new Set<string>();
  tamPhuongBranches(branch).forEach((b) => starsAt(chart, b).forEach((x) => s.add(x)));
  return s;
};
const hereStars = (a: Chart, name: string) => starsAt(buildChartStars(a), palaceOf(a, name).earthlyBranch);

describe("Mệnh vô chính diệu đắc Tam Không (Tân Biên)", () => {
  it("Tuần thủ Mệnh, Thiên Không và Địa Không hội hợp: khớp; Địa Không được tính", () => {
    const a = chartOf([1953, 8, 3, 1]);
    const menh = palaceOf(a, "Mệnh");
    expect(menh.majorStars).toHaveLength(0);
    const here = hereStars(a, "Mệnh");
    expect(here.has("Tuần") && !here.has("Triệt")).toBe(true);
    const s = poolStars(a, menh.earthlyBranch);
    expect(s.has("Thiên Không") && s.has("Địa Không")).toBe(true);
    expect(hit(DAC, a, "Mệnh")).toBe(true);
    const m = detectTamKhong(a, menh.earthlyBranch)!;
    expect(m.kind).toBe("menh");
    expect(m.placements.map((p) => p.star)).toEqual(expect.arrayContaining(["Tuần", "Thiên Không", "Địa Không"]));
  });

  it("Triệt thủ Mệnh (không Tuần thủ): khớp", () => {
    const a = chartOf([1959, 6, 3, 9]);
    const here = hereStars(a, "Mệnh");
    expect(here.has("Triệt") && !here.has("Tuần")).toBe(true);
    expect(hit(DAC, a, "Mệnh")).toBe(true);
  });

  it("Tuần án ngữ cặp 2 cung: Mệnh ở cung THỨ HAI của cặp vẫn tính là thủ", () => {
    const a = chartOf([1950, 4, 3, 8]);
    const menh = palaceOf(a, "Mệnh");
    const pair = resolveTrietTuanPairs(a).tuan!.branches;
    expect(pair[1]).toBe(menh.earthlyBranch);
    expect(hereStars(a, "Mệnh").has("Tuần")).toBe(true);
    expect(hit(DAC, a, "Mệnh")).toBe(true);
  });

  it("thiếu Địa Không thì không khớp (chỉ Thiên Không)", () => {
    const a = chartOf([1950, 2, 3, 5]);
    const menh = palaceOf(a, "Mệnh");
    const s = poolStars(a, menh.earthlyBranch);
    expect(menh.majorStars).toHaveLength(0);
    expect(s.has("Thiên Không") && !s.has("Địa Không")).toBe(true);
    expect(hereStars(a, "Mệnh").has("Tuần") || hereStars(a, "Mệnh").has("Triệt")).toBe(true);
    expect(hit(DAC, a, "Mệnh")).toBe(false);
    expect(detectTamKhong(a, menh.earthlyBranch)).toBeNull();
  });

  it("thiếu Thiên Không thì không khớp (chỉ Địa Không)", () => {
    const a = chartOf([1951, 3, 17, 8]);
    const menh = palaceOf(a, "Mệnh");
    const s = poolStars(a, menh.earthlyBranch);
    expect(menh.majorStars).toHaveLength(0);
    expect(!s.has("Thiên Không") && s.has("Địa Không")).toBe(true);
    expect(hit(DAC, a, "Mệnh")).toBe(false);
    expect(detectTamKhong(a, menh.earthlyBranch)).toBeNull();
  });

  it("Tuần/Triệt chỉ chiếu, không án ngữ tại Mệnh: không khớp dù đủ Thiên Không, Địa Không", () => {
    const a = chartOf([1951, 3, 17, 7]);
    const menh = palaceOf(a, "Mệnh");
    const here = hereStars(a, "Mệnh");
    const s = poolStars(a, menh.earthlyBranch);
    expect(menh.majorStars).toHaveLength(0);
    expect(here.has("Tuần") || here.has("Triệt")).toBe(false);
    expect(s.has("Tuần") || s.has("Triệt")).toBe(true);
    expect(s.has("Thiên Không") && s.has("Địa Không")).toBe(true);
    expect(hit(DAC, a, "Mệnh")).toBe(false);
    expect(detectTamKhong(a, menh.earthlyBranch)).toBeNull();
  });

  it("Mệnh có chính tinh thì không khớp dù Tuần/Triệt thủ và đủ Thiên Không, Địa Không", () => {
    const a = chartOf([1950, 6, 3, 10]);
    const menh = palaceOf(a, "Mệnh");
    expect(menh.majorStars.length).toBeGreaterThan(0);
    expect(hit(DAC, a, "Mệnh")).toBe(false);
    expect(hit(LOC, a, "Mệnh")).toBe(false);
    expect(detectTamKhong(a, menh.earthlyBranch)).toBeNull();
  });

  it("lớp nền: Tuần hoặc Triệt thủ mà thiếu Thiên Không, Địa Không chỉ khớp luật nền", () => {
    const a = chartOf([1950, 1, 3, 3]);
    expect(palaceOf(a, "Mệnh").majorStars).toHaveLength(0);
    expect(hit(NEN, a, "Mệnh")).toBe(true);
    expect(hit(DAC, a, "Mệnh")).toBe(false);
  });
});

describe("ngộ Song Lộc (Lộc Tồn + Hóa Lộc hội hợp)", () => {
  it("đắc Tam Không có cả Lộc Tồn và Hóa Lộc trong tam phương tứ chính: khớp luật Song Lộc", () => {
    const a = chartOf([1958, 8, 3, 2]);
    const menh = palaceOf(a, "Mệnh");
    const s = poolStars(a, menh.earthlyBranch);
    expect(s.has("Lộc Tồn") && s.has("Hóa Lộc")).toBe(true);
    expect(hit(DAC, a, "Mệnh")).toBe(true);
    expect(hit(LOC, a, "Mệnh")).toBe(true);
    const m = detectTamKhong(a, menh.earthlyBranch)!;
    expect(m.songLoc).toBe(true);
    const sp = detectSpecialPatterns(a, menh.earthlyBranch).find((x) => x.id === "tam-khong-dac")!;
    expect(sp.name).toBe("Mệnh vô chính diệu đắc Tam Không ngộ Song Lộc");
    expect(sp.evidence).toContain("chẳng được lâu bền");
  });

  it("đắc Tam Không chỉ có một trong hai Lộc: không khớp Song Lộc", () => {
    const a = chartOf([1950, 4, 3, 8]);
    const menh = palaceOf(a, "Mệnh");
    const s = poolStars(a, menh.earthlyBranch);
    expect(s.has("Lộc Tồn")).not.toBe(s.has("Hóa Lộc"));
    expect(hit(DAC, a, "Mệnh")).toBe(true);
    expect(hit(LOC, a, "Mệnh")).toBe(false);
    expect(detectTamKhong(a, menh.earthlyBranch)!.songLoc).toBe(false);
  });
});

describe("Phúc Đức vô chính diệu có Tam Không hội hợp (Tân Biên 6.1.61)", () => {
  it("Tuần hoặc Triệt cùng Thiên Không, Địa Không hội hợp (kể cả chỉ chiếu): khớp", () => {
    const a = chartOf([1950, 2, 3, 1]);
    const p = palaceOf(a, "Phúc Đức");
    expect(p.majorStars).toHaveLength(0);
    expect(hit(PHUC, a, "Phúc Đức")).toBe(true);
    expect(detectTamKhong(a, p.earthlyBranch)!.kind).toBe("phuc_duc");
  });
  it("thiếu Địa Không, thiếu Tuần/Triệt, hoặc có chính tinh: không khớp", () => {
    const miss = chartOf([1950, 2, 17, 1]);
    const sMiss = poolStars(miss, palaceOf(miss, "Phúc Đức").earthlyBranch);
    expect(sMiss.has("Địa Không")).toBe(false);
    expect(hit(PHUC, miss, "Phúc Đức")).toBe(false);
    const noTT = chartOf([1950, 4, 3, 8]);
    const sNo = poolStars(noTT, palaceOf(noTT, "Phúc Đức").earthlyBranch);
    expect(sNo.has("Tuần") || sNo.has("Triệt")).toBe(false);
    expect(hit(PHUC, noTT, "Phúc Đức")).toBe(false);
    const major = chartOf([1950, 2, 3, 5]);
    expect(palaceOf(major, "Phúc Đức").majorStars.length).toBeGreaterThan(0);
    expect(hit(PHUC, major, "Phúc Đức")).toBe(false);
  });
});

describe("Điền Trạch vô chính diệu có Tuần hoặc Triệt án ngữ (Tân Biên 7.63, không Tam Không)", () => {
  it("Tuần/Triệt thủ Điền Trạch vô chính diệu: khớp, không đòi Thiên Không, Địa Không", () => {
    const a = chartOf([1950, 1, 3, 6]);
    expect(palaceOf(a, "Điền Trạch").majorStars).toHaveLength(0);
    expect(hit(DIEN, a, "Điền Trạch")).toBe(true);
    expect(detectTamKhong(a, palaceOf(a, "Điền Trạch").earthlyBranch)).toBeNull();
  });
  it("Tuần/Triệt chỉ chiếu, hoặc có chính tinh: không khớp", () => {
    const chieu = chartOf([1950, 1, 3, 1]);
    expect(palaceOf(chieu, "Điền Trạch").majorStars).toHaveLength(0);
    expect(hit(DIEN, chieu, "Điền Trạch")).toBe(false);
    const major = chartOf([1950, 1, 3, 7]);
    expect(palaceOf(major, "Điền Trạch").majorStars.length).toBeGreaterThan(0);
    expect(hit(DIEN, major, "Điền Trạch")).toBe(false);
  });
  it("không còn luật cho Phu Thê hay kiến Không", () => {
    expect(ROWS.some((r) => r.name === "Menh VCD Kien Khong" || r.name === "Cung VCD Dac Tam Khong")).toBe(false);
    for (const r of ROWS.filter((x) => x.name.includes("VCD"))) expect(JSON.stringify(r.branch_constraints ?? {})).not.toContain("Phu Thê");
  });
});

describe("đồng nhất giữa luật cách cục và detectTamKhong", () => {
  it("trên mẫu lá số, mọi cung: luật khớp khi và chỉ khi detectTamKhong cùng loại", () => {
    for (let y = 1950; y < 2010; y++) for (let h = 0; h < 12; h += 3) {
      const a = chartOf([y, (y % 12) + 1, (y % 27) + 1, h]);
      for (const p of a.palaces) {
        const m = detectTamKhong(a, p.earthlyBranch);
        const r = (n: string) => ruleMatchesPalace(RULE(n), like(a), p.earthlyBranch);
        expect(r(DAC)).toBe(m?.kind === "menh");
        expect(r(LOC)).toBe(m?.kind === "menh" && m.songLoc);
        expect(r(PHUC)).toBe(m?.kind === "phuc_duc");
      }
    }
  }, 120_000);
});

describe("payload LLM", () => {

  it("special pattern có chi tiết và lệ mượn chính tinh xung chiếu như chính tinh tọa thủ, không có ý ngoài Tân Biên", () => {
    const a = chartOf([1953, 8, 3, 1]);
    const b = palaceOf(a, "Mệnh").earthlyBranch;
    const sp = detectSpecialPatterns(a, b).find((s) => s.id === "tam-khong-dac")!;
    expect(sp.name).toBe("Mệnh vô chính diệu đắc Tam Không");
    expect(sp.evidence).toContain("Tuần tọa thủ chính cung");
    expect(sp.evidence).toMatch(/Thiên Không (xung chiếu|tam hợp) từ cung|Thiên Không tọa thủ/);
    expect(sp.evidence).toContain("Địa Không");
    expect(sp.evidence).toContain(TAM_KHONG_BORROW_RULE);
    expect(sp.evidence).toContain("coi chính tinh xung chiếu như chính tinh tọa thủ");
    expect(sp.evidence).not.toMatch(FORBIDDEN);
    for (const l of Object.values(sp.layers)) expect(`${l!.title} ${l!.body}`).not.toMatch(FORBIDDEN);
  });

  it("Phúc Đức có special pattern riêng", () => {
    const a = chartOf([1950, 2, 3, 1]);
    const sp = detectSpecialPatterns(a, palaceOf(a, "Phúc Đức").earthlyBranch).find((s) => s.id === "tam-khong-phuc-duc")!;
    expect(sp.name).toBe("Phúc Đức vô chính diệu có Tam Không hội hợp");
    expect(sp.evidence).not.toMatch(FORBIDDEN);
  });

  it("lá số không có cách thì không có special pattern và không có khối prompt", () => {
    const a = chartOf([1950, 6, 3, 10]);
    const ids = detectSpecialPatterns(a, palaceOf(a, "Mệnh").earthlyBranch).map((s) => s.id);
    expect(ids).not.toContain("tam-khong-dac");
    expect(buildTamKhongBlock(a, [palaceOf(a, "Mệnh").earthlyBranch])).toEqual([]);
  });

  it("khối prompt và khung lá số có lệ mượn chính tinh xung chiếu", () => {
    const a = chartOf([1953, 8, 3, 1]);
    const block = buildTamKhongBlock(a, a.palaces.map((p) => p.earthlyBranch)).join("\n");
    expect(block).toContain(TAM_KHONG_BORROW_RULE);
    expect(block).not.toMatch(FORBIDDEN);
    const center = buildChartCenterInfo(a)!;
    const period = { kind: "natal", label: "Bản Mệnh", palaceNamesByBranchIndex: a.palaces.map((p) => p.name) } as never;
    const text = buildChartFrameSynthesisUserPrompt(center, a, period, null);
    expect(text).toContain("Mệnh vô chính diệu đắc Tam Không");
    expect(text).toContain("coi chính tinh xung chiếu như chính tinh tọa thủ");
  });

  it("system prompt không dặn bỏ mượn chính tinh", () => {
    const sys = buildPalaceSynthesisSystemPrompt("truyenthong", "nature" as never, { frameLabel: "x", layerLabel: "y" });
    expect(sys).toContain("coi chính tinh xung chiếu như chính tinh tọa thủ");
    expect(sys).not.toMatch(/không mượn|kiến Không/i);
  });
});

describe("nội dung luật", () => {
  it("các luật Tam Không đủ field, theo Thái Thứ Lang, chỉ dẫn Tân Biên, không có ý ngoài sách", () => {
    for (const n of [DAC, LOC, NEN, PHUC, DIEN]) {
      const r = RULE(n);
      for (const f of ["description", "light_side", "shadow_side", "outcome_summary", "archetype", "viet_source"]) expect(r[f], `${n}.${f}`).toBeTruthy();
      expect(r.phai_authority).toBe("thai_thu_lang");
      expect(String(r.viet_source)).toContain("Tân Biên");
      expect(r.branch_constraints?.no_major).toBe(true);
      const text = [r.description, r.light_side, r.shadow_side, r.outcome_summary, r.archetype, JSON.stringify(r.modifiers), r.viet_source].join(" ");
      expect(text, n).not.toMatch(FORBIDDEN);
    }
    expect(RULE(DAC).required_stars).toEqual(["Thiên Không", "Địa Không"]);
    expect(RULE(LOC).required_stars).toEqual(["Thiên Không", "Địa Không", "Lộc Tồn", "Hóa Lộc"]);
  });
});
