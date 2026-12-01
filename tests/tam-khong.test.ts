/**
 * Vô chính diệu đắc Tam Không — Sơn Chu + lyso.vn làm chính, Tân Biên bổ sung (docs/TTL-DECISIONS.md mục C).
 * Chính: Tam Không = Tuần, Triệt, Thiên Không (không tính Địa Không). Đắc có hai thế: Tuần hoặc Triệt án ngữ + đủ ba sao trong
 * tam phương tứ chính (Sơn Chu); hoặc một sao Không tọa thủ + hai sao Không còn lại chiếu từ hai cung tam hợp (lyso.vn 2010).
 * Kiến Không: đủ ba sao trong tam phương tứ chính mà không thỏa thế nào ở trên. Cung khác Mệnh: cùng định nghĩa.
 * Tân Biên (hậu tố TB): Tuần/Triệt án ngữ + Thiên Không, Địa Không hội hợp (Địa Không được tính).
 * Lá số mẫu tìm bằng quét ngày sinh, qua computeAstrolabe (cùng đường an sao với app).
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { computeAstrolabe, resolveTrietTuanPairs, type BirthInput } from "@/lib/iztro-service";
import { buildChartStars, starsAt, tamPhuongBranches } from "@/lib/interpretation/chart-stars";
import { buildTamKhongBlock, detectTamKhong, TAM_KHONG_NO_BORROW_RULE, TAM_KHONG_TAN_BIEN_BORROW } from "@/lib/interpretation/tam-khong";
import { detectSpecialPatterns } from "@/lib/interpretation/special-patterns";
import { ruleMatchesPalace, type AstrolabeLike, type CachCucRule } from "@/lib/cach-cuc-engine";
import { buildPalaceSynthesisSystemPrompt, buildChartFrameSynthesisUserPrompt } from "@/lib/server/synthesis-prompt";
import { buildChartCenterInfo } from "@/lib/chart-center-info";

type Row = CachCucRule & Record<string, unknown> & { name: string; vi_label: string };
const ROWS: Row[] = readFileSync(resolve(__dirname, "../content/cach_cuc.jsonl"), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
const RULE = (name: string): Row => {
  const r = ROWS.find((x) => x.name === name);
  if (!r) throw new Error(`thiếu luật ${name}`);
  return r;
};
const DAC = "Menh VCD Dac Tam Khong";
const KIEN = "Menh VCD Kien Khong";
const DAC_B = "Menh VCD Dac Tam Khong Tam Hop";
const CUNG = "Cung VCD Dac Tam Khong";
const CUNG_B = "Cung VCD Dac Tam Khong Tam Hop";
const CUNG_KIEN = "Cung VCD Kien Khong";
const DAC_TB = "Menh VCD Dac Tam Khong TB";
const LOC_TB = "Menh VCD Dac Tam Khong Song Loc TB";
const PHUC_TB = "Phuc Duc VCD Tam Khong TB";
const DIEN_TB = "Dien Trach VCD Tuan Triet An Ngu TB";
const NEN = "Menh VCD Tuan Triet An Ngu";
const ALL = [DAC, KIEN, DAC_B, CUNG, CUNG_B, CUNG_KIEN, DAC_TB, LOC_TB, PHUC_TB, DIEN_TB, NEN];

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
const mainOf = (a: Chart, name: string) => detectTamKhong(a, palaceOf(a, name).earthlyBranch)?.main ?? null;
const tbOf = (a: Chart, name: string) => detectTamKhong(a, palaceOf(a, name).earthlyBranch)?.tanBien ?? null;

describe("Mệnh vô chính diệu đắc Tam Không (Sơn Chu, lyso.vn)", () => {
  it("Tuần thủ Mệnh, Triệt và Thiên Không trong tam phương tứ chính: khớp đắc, không phải kiến Không", () => {
    const a = chartOf([1958, 8, 3, 2]);
    expect(palaceOf(a, "Mệnh").majorStars).toHaveLength(0);
    const here = hereStars(a, "Mệnh");
    expect(here.has("Tuần") && !here.has("Triệt")).toBe(true);
    expect(hit(DAC, a, "Mệnh")).toBe(true);
    expect(hit(KIEN, a, "Mệnh")).toBe(false);
    expect(mainOf(a, "Mệnh")).toMatchObject({ kind: "dac", form: "a" });
  });

  it("đắc Tam Không vẫn tính Triệt đến từ xung chiếu (chốt 2026-12-01)", () => {
    const a = chartOf([1953, 8, 3, 1]);
    expect(hit(DAC, a, "Mệnh")).toBe(true);
    expect(mainOf(a, "Mệnh")).toMatchObject({ kind: "dac", form: "a" });
  });

  it("Triệt thủ Mệnh (không Tuần thủ): khớp đắc", () => {
    const a = chartOf([1959, 3, 3, 6]);
    const here = hereStars(a, "Mệnh");
    expect(here.has("Triệt") && !here.has("Tuần")).toBe(true);
    expect(hit(DAC, a, "Mệnh")).toBe(true);
  });

  it("Tuần án ngữ cặp 2 cung: Mệnh ở cung THỨ HAI của cặp vẫn tính là thủ", () => {
    const a = chartOf([1950, 2, 17, 7]);
    const menh = palaceOf(a, "Mệnh");
    expect(resolveTrietTuanPairs(a).tuan!.branches[1]).toBe(menh.earthlyBranch);
    expect(hereStars(a, "Mệnh").has("Tuần")).toBe(true);
    expect(hit(DAC, a, "Mệnh")).toBe(true);
  });

  it("Địa Không thay Thiên Không thì KHÔNG khớp luật chính (đắc lẫn kiến), dù Tuần/Triệt thủ", () => {
    const a = chartOf([1952, 3, 17, 0]);
    const menh = palaceOf(a, "Mệnh");
    const s = poolStars(a, menh.earthlyBranch);
    const here = hereStars(a, "Mệnh");
    expect(menh.majorStars).toHaveLength(0);
    expect(here.has("Tuần") || here.has("Triệt")).toBe(true);
    expect(s.has("Tuần") && s.has("Triệt") && s.has("Địa Không") && !s.has("Thiên Không")).toBe(true);
    expect(hit(DAC, a, "Mệnh")).toBe(false);
    expect(hit(KIEN, a, "Mệnh")).toBe(false);
    expect(mainOf(a, "Mệnh")).toBeNull();
    expect(hit(DAC_TB, a, "Mệnh")).toBe(false); // Tân Biên cũng đòi Thiên Không
  });

  it("Mệnh có chính tinh thì không khớp dù đủ ba sao Không", () => {
    const a = chartOf([1950, 1, 17, 10]);
    const menh = palaceOf(a, "Mệnh");
    expect(menh.majorStars.length).toBeGreaterThan(0);
    const s = poolStars(a, menh.earthlyBranch);
    expect(s.has("Tuần") && s.has("Triệt") && s.has("Thiên Không")).toBe(true);
    for (const r of [DAC, KIEN, DAC_TB, LOC_TB]) expect(hit(r, a, "Mệnh")).toBe(false);
    expect(detectTamKhong(a, menh.earthlyBranch)).toBeNull();
  });
});

describe("Mệnh vô chính diệu đắc Tam Không thế một Không tọa thủ, hai Không chiếu từ hai cung tam hợp (lyso.vn 2010)", () => {
  it("Thiên Không thủ Mệnh, Tuần và Triệt ở tam hợp: đắc Tam Không (Thiên Không tọa thủ), không phải kiến Không", () => {
    const a = chartOf([1950, 9, 3, 5]);
    const menh = palaceOf(a, "Mệnh");
    const here = hereStars(a, "Mệnh");
    expect(menh.majorStars).toHaveLength(0);
    expect(here.has("Thiên Không") && !here.has("Tuần") && !here.has("Triệt")).toBe(true);
    const m = mainOf(a, "Mệnh")!;
    expect(m).toMatchObject({ kind: "dac", form: "b" });
    expect(m.placements.filter((p) => p.star !== "Thiên Không").every((p) => p.relation === "tam hợp")).toBe(true);
    expect(hit(DAC_B, a, "Mệnh")).toBe(true);
    expect(hit(DAC, a, "Mệnh")).toBe(false);
    expect(hit(KIEN, a, "Mệnh")).toBe(false);
  });
});

describe("Mệnh vô chính diệu kiến Không (Sơn Chu): đủ ba sao Không nhưng không thỏa (a) hay (b)", () => {
  it("Thiên Không thủ nhưng Triệt chiếu từ xung chiếu: kiến Không", () => {
    const a = chartOf([1950, 1, 3, 10]);
    const m = mainOf(a, "Mệnh")!;
    expect(m.kind).toBe("kien");
    expect(m.placements.find((p) => p.star === "Triệt")!.relation).toBe("xung chiếu");
    expect(hit(KIEN, a, "Mệnh")).toBe(true);
    expect(hit(DAC, a, "Mệnh")).toBe(false);
    expect(hit(DAC_B, a, "Mệnh")).toBe(false);
    expect(hit(NEN, a, "Mệnh")).toBe(false);
  });

  it("Thiên Không thủ nhưng Tuần chiếu từ xung chiếu: kiến Không", () => {
    const a = chartOf([1957, 3, 17, 5]);
    const m = mainOf(a, "Mệnh")!;
    expect(m.kind).toBe("kien");
    expect(m.placements.find((p) => p.star === "Tuần")!.relation).toBe("xung chiếu");
    expect(hit(KIEN, a, "Mệnh")).toBe(true);
    expect(hit(DAC_B, a, "Mệnh")).toBe(false);
  });

  it("Thiên Không đến từ xung chiếu, không sao Không nào thủ: kiến Không", () => {
    const a = chartOf([1952, 4, 3, 5]);
    const m = mainOf(a, "Mệnh")!;
    expect(m.kind).toBe("kien");
    expect(m.placements.find((p) => p.star === "Thiên Không")!.relation).toBe("xung chiếu");
    expect(hit(KIEN, a, "Mệnh")).toBe(true);
  });

  it("đủ ba sao Không nhưng không sao nào thủ Mệnh: kiến Không", () => {
    const a = chartOf([1950, 8, 17, 9]);
    const here = hereStars(a, "Mệnh");
    expect(here.has("Tuần") || here.has("Triệt") || here.has("Thiên Không")).toBe(false);
    expect(hit(KIEN, a, "Mệnh")).toBe(true);
    expect(mainOf(a, "Mệnh")!.kind).toBe("kien");
  });
});

describe("Cung vô chính diệu đắc Tam Không / kiến Không (mọi cung khác Mệnh)", () => {
  it("Quan Lộc lá số 1996-09-21 giờ Tý nam: Thiên Không thủ, Triệt tam hợp từ Tỵ, Tuần tam hợp từ Dậu — ĐẮC Tam Không (Thiên Không tọa thủ, Tuần Triệt tam hợp chiếu)", () => {
    const a = chartOf([1996, 9, 21, 0]);
    const q = palaceOf(a, "Quan Lộc");
    expect(q.earthlyBranch).toBe("Sửu");
    expect(q.majorStars).toHaveLength(0);
    expect(hereStars(a, "Quan Lộc").has("Thiên Không")).toBe(true);
    expect(hit(CUNG_B, a, "Quan Lộc")).toBe(true);
    expect(hit(CUNG, a, "Quan Lộc")).toBe(false);
    expect(hit(CUNG_KIEN, a, "Quan Lộc")).toBe(false);
    const m = detectTamKhong(a, q.earthlyBranch)!.main!;
    expect(m).toMatchObject({ kind: "dac", form: "b" });
    expect(m.placements.find((p) => p.star === "Triệt")).toMatchObject({ branch: "Tỵ", palaceName: "Tài Bạch", relation: "tam hợp" });
    expect(m.placements.find((p) => p.star === "Tuần")).toMatchObject({ branch: "Dậu", palaceName: "Mệnh", relation: "tam hợp" });
    const sp = detectSpecialPatterns(a, q.earthlyBranch).find((s) => s.id === "tam-khong-cung-dac")!;
    expect(sp.name).toBe("Cung vô chính diệu đắc Tam Không (Thiên Không tọa thủ, Tuần Triệt tam hợp chiếu)");
    expect(sp.evidence).toContain("Thiên Không tọa thủ, Tuần Triệt tam hợp chiếu");
    expect(sp.evidence).not.toMatch(/lyso|Sơn Chu|dạng \(/);
    expect(sp.evidence).toContain("ở cung khác là luận rộng ra");
    expect(sp.evidence).toContain(TAM_KHONG_NO_BORROW_RULE);
  });

  it.each([
    ["Nô Bộc (Tuần/Triệt án ngữ)", "Nô Bộc", [1950, 2, 17, 0], CUNG],
    ["Tài Bạch (Tuần/Triệt án ngữ)", "Tài Bạch", [1950, 2, 17, 3], CUNG],
    ["Phúc Đức (Thiên Không tọa thủ)", "Phúc Đức", [1950, 2, 17, 1], CUNG_B],
    ["Điền Trạch (Thiên Không tọa thủ)", "Điền Trạch", [1950, 2, 17, 2], CUNG_B],
    ["Phúc Đức (kiến Không, không sao thủ)", "Phúc Đức", [1950, 2, 17, 5], CUNG_KIEN],
    ["Quan Lộc (kiến Không, Thiên Không thủ, Triệt xung chiếu)", "Quan Lộc", [1950, 1, 3, 2], CUNG_KIEN],
  ] as [string, string, Born, string][])("%s khớp đúng luật", (_l, name, born, rule) => {
    const a = chartOf(born);
    expect(palaceOf(a, name).majorStars).toHaveLength(0);
    for (const r of [CUNG, CUNG_B, CUNG_KIEN]) expect(hit(r, a, name), `${r}`).toBe(r === rule);
  });

  it("có chính tinh: không khớp; luật không áp cho Mệnh", () => {
    const major = chartOf([1950, 1, 3, 0]);
    expect(palaceOf(major, "Phúc Đức").majorStars.length).toBeGreaterThan(0);
    for (const r of [CUNG, CUNG_B, CUNG_KIEN]) expect(hit(r, major, "Phúc Đức")).toBe(false);
    const dac = chartOf([1958, 8, 3, 2]);
    for (const r of [CUNG, CUNG_B, CUNG_KIEN]) {
      expect(hit(r, dac, "Mệnh")).toBe(false);
      expect(RULE(r).branch_constraints?.palaces).not.toContain("Mệnh");
      expect(RULE(r).branch_constraints?.palaces).toHaveLength(11);
    }
  });
});

describe("bổ sung theo Tân Biên (hậu tố TB)", () => {
  it("Mệnh đắc Tam Không theo cả hai hệ khi có thêm Địa Không", () => {
    const a = chartOf([1950, 4, 3, 8]);
    expect(hit(DAC, a, "Mệnh")).toBe(true);
    expect(hit(DAC_TB, a, "Mệnh")).toBe(true);
    const d = detectTamKhong(a, palaceOf(a, "Mệnh").earthlyBranch)!;
    expect(d.main!.kind).toBe("dac");
    expect(d.tanBien!.kind).toBe("menh");
  });

  it("chỉ khớp Tân Biên: Tuần hoặc Triệt thủ + Thiên Không + Địa Không nhưng thiếu một sao trong Tuần, Triệt (không đắc theo Sơn Chu)", () => {
    const a = chartOf([1955, 8, 17, 3]);
    expect(hit(DAC_TB, a, "Mệnh")).toBe(true);
    expect(hit(DAC, a, "Mệnh")).toBe(false);
    expect(mainOf(a, "Mệnh")).toBeNull();
    expect(tbOf(a, "Mệnh")).not.toBeNull();
  });

  it("Song Lộc: Lộc Tồn và Hóa Lộc cùng hội hợp", () => {
    const a = chartOf([1958, 8, 3, 2]);
    expect(hit(LOC_TB, a, "Mệnh")).toBe(true);
    expect(tbOf(a, "Mệnh")!.songLoc).toBe(true);
    const b = chartOf([1950, 4, 3, 8]);
    expect(hit(LOC_TB, b, "Mệnh")).toBe(false);
    expect(tbOf(b, "Mệnh")!.songLoc).toBe(false);
  });

  it("Phúc Đức có Tam Không hội hợp (6.1.61): khớp; thiếu Địa Không hoặc có chính tinh thì không", () => {
    const a = chartOf([1950, 2, 3, 1]);
    expect(hit(PHUC_TB, a, "Phúc Đức")).toBe(true);
    expect(tbOf(a, "Phúc Đức")!.kind).toBe("phuc_duc");
    const miss = chartOf([1950, 2, 17, 1]);
    expect(poolStars(miss, palaceOf(miss, "Phúc Đức").earthlyBranch).has("Địa Không")).toBe(false);
    expect(hit(PHUC_TB, miss, "Phúc Đức")).toBe(false);
    const major = chartOf([1950, 1, 3, 0]);
    expect(hit(PHUC_TB, major, "Phúc Đức")).toBe(false);
  });

  it("Điền Trạch Tuần hoặc Triệt án ngữ (7.63, không Tam Không): khớp; chỉ chiếu thì không", () => {
    const a = chartOf([1950, 1, 3, 6]);
    expect(palaceOf(a, "Điền Trạch").majorStars).toHaveLength(0);
    expect(hit(DIEN_TB, a, "Điền Trạch")).toBe(true);
    const chieu = chartOf([1950, 1, 3, 1]);
    expect(hit(DIEN_TB, chieu, "Điền Trạch")).toBe(false);
  });

  it("lớp nền: Tuần hoặc Triệt thủ mà thiếu ba sao Không chỉ khớp luật nền", () => {
    const a = chartOf([1950, 1, 3, 3]);
    expect(hit(NEN, a, "Mệnh")).toBe(true);
    expect(hit(DAC, a, "Mệnh")).toBe(false);
  });
});

describe("đồng nhất giữa luật cách cục và detectTamKhong", () => {
  it("trên mẫu lá số, mọi cung: luật khớp khi và chỉ khi detectTamKhong cùng loại", () => {
    for (let y = 1950; y < 2010; y++) for (let h = 0; h < 12; h += 3) {
      const a = chartOf([y, (y % 12) + 1, (y % 27) + 1, h]);
      for (const p of a.palaces) {
        const d = detectTamKhong(a, p.earthlyBranch);
        const r = (n: string) => ruleMatchesPalace(RULE(n), like(a), p.earthlyBranch);
        const mn = d?.main;
        const menh = p.name === "Mệnh";
        expect(r(DAC)).toBe(menh && mn?.form === "a");
        expect(r(DAC_B)).toBe(menh && mn?.form === "b");
        expect(r(KIEN)).toBe(menh && mn?.kind === "kien");
        expect(r(CUNG)).toBe(!menh && mn?.form === "a");
        expect(r(CUNG_B)).toBe(!menh && mn?.form === "b");
        expect(r(CUNG_KIEN)).toBe(!menh && mn?.kind === "kien");
        expect(r(DAC_TB)).toBe(d?.tanBien?.kind === "menh");
        expect(r(LOC_TB)).toBe(d?.tanBien?.kind === "menh" && d.tanBien.songLoc);
        expect(r(PHUC_TB)).toBe(d?.tanBien?.kind === "phuc_duc");
      }
    }
  }, 120_000);
});

describe("payload LLM", () => {
  it("đắc Tam Không: lệ không lấy chính tinh xung chiếu làm tọa thủ là chính, kèm ghi chú Tân Biên, nạp âm, Hỏa/Kim, lời cổ thư", () => {
    const a = chartOf([1958, 8, 3, 2]);
    const b = palaceOf(a, "Mệnh").earthlyBranch;
    const sp = detectSpecialPatterns(a, b).find((s) => s.id === "tam-khong-dac")!;
    expect(sp.name).toBe("Mệnh vô chính diệu đắc Tam Không (Tuần hoặc Triệt án ngữ)");
    expect(sp.evidence).toContain("Tuần tọa thủ chính cung");
    expect(sp.evidence).toContain("Tuần hoặc Triệt án ngữ");
    expect(sp.evidence).toContain("Địa Không không tính");
    expect(sp.evidence).toContain(TAM_KHONG_NO_BORROW_RULE);
    expect(sp.evidence).toContain("KHÔNG mượn chính tinh xung chiếu an vào");
    expect(sp.evidence).toContain(TAM_KHONG_TAN_BIEN_BORROW);
    expect(sp.evidence).toContain("Theo Tân Biên, chính tinh xung chiếu được mượn an vào");
    expect(sp.evidence).toContain("bạo phát bạo tàn");
    expect(sp.evidence).toContain(buildChartCenterInfo(a)!.menhNapAm);
    expect(sp.evidence).toMatch(/Mệnh (Hỏa|Kim)|ngoài Hỏa và Kim|Thổ/);
    expect(sp.evidence).not.toMatch(/sẽ (giàu|phát|gặp)/);
  });

  it("kiến Không: pattern riêng, nói rõ chưa phải đắc Tam Không, nêu cách đọc lyso.vn 2010 và lệ chưa chắc áp", () => {
    const a = chartOf([1950, 1, 3, 10]);
    const ps = detectSpecialPatterns(a, palaceOf(a, "Mệnh").earthlyBranch);
    expect(ps.map((s) => s.id)).toContain("tam-khong-kien");
    expect(ps.map((s) => s.id)).not.toContain("tam-khong-dac");
    const ev = ps.find((s) => s.id === "tam-khong-kien")!.evidence;
    expect(ev).toContain("chưa phải đắc Tam Không");
    expect(ev).toContain("Thiên Không tọa thủ với Tuần Triệt tam hợp chiếu");
    expect(ev).toContain("chưa chắc theo lệ không mượn chính tinh xung chiếu an vào");
  });

  it("khớp cả hai hệ: cách chính đứng trước, phần bổ sung theo Tân Biên đứng sau, kèm nhãn hậu tố", () => {
    const a = chartOf([1950, 4, 3, 8]);
    const block = buildTamKhongBlock(a, [palaceOf(a, "Mệnh").earthlyBranch]).join("\n");
    expect(block.indexOf("CÁCH CHÍNH")).toBeGreaterThan(-1);
    expect(block.indexOf("BỔ SUNG THEO TÂN BIÊN")).toBeGreaterThan(block.indexOf("CÁCH CHÍNH"));
    expect(block).toContain("(theo Tân Biên)");
    const ids = detectSpecialPatterns(a, palaceOf(a, "Mệnh").earthlyBranch).map((s) => s.id);
    expect(ids).toEqual(expect.arrayContaining(["tam-khong-dac", "tam-khong-tan-bien"]));
  });

  it("lá số không có cách thì không có special pattern và không có khối prompt", () => {
    const a = chartOf([1950, 1, 17, 10]);
    const ids = detectSpecialPatterns(a, palaceOf(a, "Mệnh").earthlyBranch).map((s) => s.id);
    expect(ids.some((i) => i.startsWith("tam-khong"))).toBe(false);
    expect(buildTamKhongBlock(a, [palaceOf(a, "Mệnh").earthlyBranch])).toEqual([]);
  });

  it("khung lá số và system prompt có lệ không lấy chính tinh xung chiếu và ghi chú Tân Biên", () => {
    const a = chartOf([1958, 8, 3, 2]);
    const center = buildChartCenterInfo(a)!;
    const period = { kind: "natal", label: "Bản Mệnh", palaceNamesByBranchIndex: a.palaces.map((p) => p.name) } as never;
    const text = buildChartFrameSynthesisUserPrompt(center, a, period, null);
    expect(text).toContain("Mệnh vô chính diệu đắc Tam Không (");
    expect(text).toContain("KHÔNG mượn chính tinh xung chiếu an vào");
    const sys = buildPalaceSynthesisSystemPrompt("truyenthong", "nature" as never, { frameLabel: "x", layerLabel: "y" });
    expect(sys).toContain("KHÔNG mượn chính tinh xung chiếu an vào");
    expect(sys).toContain("Tân Biên thì chính tinh xung chiếu được mượn an vào");
    expect(sys).toContain("Địa Không không tính");
  });
});

describe("nội dung luật", () => {
  it("luật chính theo Sơn Chu, lyso.vn; luật Tân Biên có hậu tố; đủ field", () => {
    for (const n of ALL) {
      const r = RULE(n);
      for (const f of ["description", "light_side", "shadow_side", "outcome_summary", "archetype", "viet_source"]) expect(r[f], `${n}.${f}`).toBeTruthy();
      expect(r.phai_authority).toBe("thai_thu_lang");
      expect(r.branch_constraints?.no_major).toBe(true);
    }
    for (const n of [DAC, KIEN, DAC_B, CUNG, CUNG_B, CUNG_KIEN]) expect(String(RULE(n).viet_source)).toMatch(/Sơn Chu/);
    expect(RULE(DAC).required_stars).toEqual(["Tuần", "Triệt", "Thiên Không"]);
    expect(RULE(KIEN).required_stars).toEqual(["Tuần", "Triệt", "Thiên Không"]);
    for (const n of [KIEN, DAC_B, CUNG, CUNG_B, CUNG_KIEN]) expect(RULE(n).required_stars).toEqual(["Tuần", "Triệt", "Thiên Không"]);
    for (const n of [KIEN, DAC_B, CUNG_B, CUNG_KIEN]) expect(RULE(n).excluded_stars).toEqual(["Tuần", "Triệt"]);
    expect(RULE(DAC).branch_constraints?.self_any_of).toEqual(["Tuần", "Triệt"]);
    expect(RULE(DAC_B).branch_constraints?.where).toEqual({ "Thiên Không": "self", Tuần: "tam_hop", Triệt: "tam_hop" });
    expect(RULE(KIEN).branch_constraints?.not_all_where).toEqual({ "Thiên Không": "self", Tuần: "tam_hop", Triệt: "tam_hop" });
    expect(RULE(DAC).vi_label).toBe("Mệnh vô chính diệu đắc Tam Không (Tuần hoặc Triệt án ngữ)");
    expect(RULE(DAC_B).vi_label).toBe("Mệnh vô chính diệu đắc Tam Không (Thiên Không tọa thủ, Tuần Triệt tam hợp chiếu)");
    expect(RULE(CUNG).vi_label).toBe("Cung vô chính diệu đắc Tam Không (Tuần hoặc Triệt án ngữ)");
    expect(RULE(CUNG_B).vi_label).toBe("Cung vô chính diệu đắc Tam Không (Thiên Không tọa thủ, Tuần Triệt tam hợp chiếu)");
    expect(RULE(CUNG_KIEN).vi_label).toBe("Cung vô chính diệu kiến Không");
    expect(ROWS.some((r) => r.name === "Cung VCD Gap Tam Khong")).toBe(false);
    expect(RULE(DAC_TB).required_stars).toEqual(["Thiên Không", "Địa Không"]);
    for (const n of [DAC_TB, LOC_TB, PHUC_TB, DIEN_TB]) {
      expect(RULE(n).vi_label).toContain("(theo Tân Biên)");
      expect(String(RULE(n).viet_source)).toContain("Tân Biên");
    }
    expect(RULE(DAC).description).toContain("không mượn chính tinh xung chiếu an vào");
    expect(RULE(DAC).description).toMatch(/Hỏa hoặc Kim/);
    for (const n of [CUNG, CUNG_B, CUNG_KIEN]) {
      expect(RULE(n).description).toContain("ở cung khác là luận rộng ra");
    }
    expect(RULE(DAC_B).description).toContain("Thiên Không tọa thủ");
    for (const n of ALL) expect(RULE(n).description + RULE(n).light_side + RULE(n).shadow_side + RULE(n).outcome_summary, n).not.toMatch(/dạng \(|thế cân|nhẹ tay|Không thủ|lyso|Sơn Chu/);
  });
});
