import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { computeAstrolabe, type BirthInput } from "@/lib/iztro-service";
import { buildChartStars, starsAt, tamPhuongBranches } from "@/lib/interpretation/chart-stars";
import { detectSpecialPatterns } from "@/lib/interpretation/special-patterns";
import { ruleMatchesPalace, type CachCucRule } from "@/lib/cach-cuc-engine";
import { meaningOf, originOf } from "@/lib/palace-meanings";

// Các quyết định đối chiếu Thái Thứ Lang — xem docs/TTL-DECISIONS.md.

const ROOT = path.resolve(__dirname, "..");
const jsonl = (f: string) =>
  fs.readFileSync(path.join(ROOT, "content", f), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
const input = (date: string, timeIndex: number, gender: "male" | "female" = "male"): BirthInput =>
  ({ name: "x", gender, calendar: "solar", date, timeIndex });

let cache: ReturnType<typeof computeAstrolabe>[] | null = null;
function sampleCharts() {
  if (cache) return cache;
  const out: ReturnType<typeof computeAstrolabe>[] = [];
  for (let y = 1950; y < 2010; y++) {
    for (let h = 0; h < 12; h += 2) out.push(computeAstrolabe(input(`${y}-${(y % 12) + 1}-${(y % 27) + 1}`, h, y % 2 ? "male" : "female")));
  }
  return (cache = out);
}

describe("điểm 2 — Tử Phủ Vũ Tướng (chốt lại 2026-12-01: bộ chính tinh, xét mọi cung trong vòng tam hợp)", () => {
  it("special-pattern khớp khi đủ Tử, Phủ, Vũ, Tướng trong vòng tam hợp, hoặc Tử Vi tọa thủ gặp đủ bộ trong tam phương tứ chính", () => {
    const BR = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];
    const triad = (b: string) => { const i = BR.indexOf(b); return [b, BR[(i + 4) % 12], BR[(i + 8) % 12]]; };
    let hit = 0, tamHopOnly = 0;
    for (const a of sampleCharts()) {
      const menh = a.palaces.find((p) => p.name === "Mệnh")!;
      const chart = buildChartStars(a);
      const tri = new Set<string>();
      for (const b of tamPhuongBranches(menh.earthlyBranch)) starsAt(chart, b).forEach((s) => tri.add(s));
      const th = new Set<string>();
      for (const b of triad(menh.earthlyBranch)) starsAt(chart, b).forEach((s) => th.add(s));
      const here = starsAt(chart, menh.earthlyBranch);
      const four = ["Tử Vi", "Thiên Phủ", "Vũ Khúc", "Thiên Tướng"];
      const inTamHop = four.every((s) => th.has(s));
      const expected = inTamHop || (here.has("Tử Vi") && four.every((s) => tri.has(s)));
      const ids = detectSpecialPatterns(a, menh.earthlyBranch).map((m) => m.id);
      expect(ids.includes("tu-phu-vu-tuong")).toBe(expected);
      if (expected) hit++;
      if (inTamHop && !here.has("Tử Vi")) tamHopOnly++;
    }
    expect(hit).toBeGreaterThan(0);
    // có Mệnh không có Tử Vi tọa thủ nhưng đủ bộ trong vòng tam hợp → vẫn ghi cách (cả ba cung của vòng)
    expect(tamHopOnly).toBeGreaterThan(0);
  }, 60_000);

  it("luật Tu Phu Vu Tuong (cách chính) trong cach_cuc.jsonl đòi Tử Vi tọa thủ Mệnh (self_stars), không có Liêm", () => {
    const base = jsonl("cach_cuc.jsonl").find((r) => r.name === "Tu Phu Vu Tuong")!;
    expect(base.branch_constraints).toEqual({ palace: "Mệnh", self_stars: ["Tử Vi"] });
    expect(base.required_stars).toEqual(["Tử Vi", "Thiên Phủ", "Vũ Khúc", "Thiên Tướng"]);
  });

  it("engine: self_stars bắt buộc sao tọa thủ chính cung dù position_type là tam phương", () => {
    const base = jsonl("cach_cuc.jsonl").find((r) => r.name === "Tu Phu Vu Tuong")! as CachCucRule;
    let withTuVi = 0, without = 0;
    for (const a of sampleCharts()) {
      const menh = a.palaces.find((p) => p.name === "Mệnh")!;
      const chart = buildChartStars(a);
      const tuViInMenh = starsAt(chart, menh.earthlyBranch).has("Tử Vi");
      const loose = { ...base, branch_constraints: { palace: "Mệnh" } };
      const strict = ruleMatchesPalace(base, a as never, menh.earthlyBranch);
      const noSelf = ruleMatchesPalace(loose, a as never, menh.earthlyBranch);
      if (strict) { expect(tuViInMenh).toBe(true); withTuVi++; }
      if (noSelf && !tuViInMenh) { expect(strict).toBe(false); without++; }
    }
    expect(withTuVi).toBeGreaterThan(0);
    expect(without).toBeGreaterThan(0);
  }, 60_000);
});

describe("điểm 1 — Sát Phá Tham là bộ sao, không phải cách cổ thư", () => {
  it("pattern Sát Phá Tham không còn nhãn cổ thư / 'triều Mệnh'", () => {
    const src = fs.readFileSync(path.join(ROOT, "src/lib/interpretation/special-patterns.ts"), "utf8");
    const a = src.indexOf("satPhaThamTrieuMenh: {");
    const block = src.slice(a, src.indexOf("trietOMenh: {"));
    expect(block).not.toMatch(/cổ thư/i);
    expect(block).not.toContain("triều Mệnh");
    expect(block).toContain("bộ sao");
  });
});

describe("điểm 3 — nghĩa cung: nghĩa gốc Tân Biên trước, mở rộng hiện đại có nhãn", () => {
  const NAMES = ["Mệnh", "Phụ Mẫu", "Phúc Đức", "Điền Trạch", "Quan Lộc", "Nô Bộc", "Thiên Di", "Tật Ách", "Tài Bạch", "Tử Nữ", "Phu Thê", "Huynh Đệ"];
  it("mọi cung có origin 'Tân Biên'; palaces.jsonl nêu nghĩa gốc + 'cách đọc hiện đại'", () => {
    const rows = jsonl("palaces.jsonl");
    for (const n of NAMES) {
      expect(originOf(n)).toMatch(/Tân Biên/);
      const row = rows.find((r) => r.name === n)!;
      expect(row.domain).toMatch(/Tân Biên/);
      if (n !== "Mệnh") expect(row.domain).toContain("cách đọc hiện đại");
    }
  });
  it("mở rộng hiện đại được gắn cờ; nghĩa gốc không bị gắn cờ", () => {
    const dim = (p: string, name: string) => meaningOf(p)!.dimensions.find((d) => d.name === name)!;
    expect(dim("Phụ Mẫu", "Cha mẹ ruột").modern).toBeUndefined();
    expect(dim("Phụ Mẫu", "Cấp trên / sếp").modern).toBe(true);
    expect(dim("Phụ Mẫu", "Bằng cấp / học vị / công nhận chính thức").modern).toBe(true);
    expect(dim("Điền Trạch", "Nhà cửa").modern).toBeUndefined();
    expect(dim("Điền Trạch", "Văn phòng / nơi làm việc").modern).toBe(true);
    expect(dim("Nô Bộc", "Bạn bè (mạng lưới rộng)").modern).toBeUndefined();
    expect(dim("Nô Bộc", "Khách hàng / đối tượng phục vụ").modern).toBe(true);
    expect(dim("Huynh Đệ", "Anh chị em ruột").modern).toBeUndefined();
    expect(dim("Huynh Đệ", "Đồng sáng lập / người đồng hành ngang vai").modern).toBe(true);
    expect(dim("Tử Nữ", "Con cái sinh học").modern).toBeUndefined();
    expect(dim("Tử Nữ", "Sản phẩm / dự án 'sinh ra từ mình'").modern).toBe(true);
  });
});

describe("điểm 4 — Hỏa Tinh / Linh Tinh", () => {
  const rows = jsonl("stars.jsonl");
  const clusters = fs.readFileSync(path.join(ROOT, "src/lib/interpretation/clusters.ts"), "utf8");
  const descs = fs.readFileSync(path.join(ROOT, "src/lib/star-descriptions.ts"), "utf8");
  it("stars.jsonl: không tả riêng 'bùng'/'âm ỉ' như sự thật chung, không nói tuổi thọ, ghi 'một số sách'", () => {
    for (const n of ["Hỏa Tinh", "Linh Tinh"]) {
      const r = rows.find((x) => x.name === n)!;
      expect(r.description).toContain("Tân Biên");
      expect(r.description).toContain("Một số sách");
      expect(r.description).not.toMatch(/đoản thọ|giảm thọ|ngọn lửa bùng|cháy âm ỉ/i);
      expect(r.description).toContain("Dần, Mão, Thìn, Tỵ, Ngọ");
    }
  });
  it("clusters.ts / star-descriptions.ts: không còn 'lửa bùng ... lửa âm ỉ' như tả chắc chắn", () => {
    const i = clusters.indexOf('id: "hoa-linh"');
    const block = clusters.slice(i, clusters.indexOf('id: "kinh-da"'));
    expect(block).not.toContain("Hỏa Tinh là lửa bùng");
    expect(block).not.toContain("Linh Tinh là lửa âm ỉ");
    expect(block).toContain("Một số sách");
    const h = descs.indexOf('"Hỏa Tinh": {');
    const hl = descs.slice(h, descs.indexOf('"Kình Dương": {'));
    expect(hl).not.toMatch(/đoản thọ|giảm thọ/i);
    expect(hl).toContain("Một số sách");
  });
});

describe("điểm 5 — tên cung giữ 'Tử Nữ' (iztro vi-VN), 'Tử Tức' chỉ là tên gọi trong sách", () => {
  it("lá số vẫn dùng khoá 'Tử Nữ'; palaces.jsonl có đúng 1 cung Tử Nữ và không có cung Tử Tức", () => {
    const a = computeAstrolabe(input("1995-8-16", 2));
    expect(a.palaces.map((p) => p.name)).toContain("Tử Nữ");
    expect(a.palaces.map((p) => p.name)).not.toContain("Tử Tức");
    const names = jsonl("palaces.jsonl").map((r) => r.name);
    expect(names).toContain("Tử Nữ");
    expect(names).not.toContain("Tử Tức");
    expect(originOf("Tử Nữ")).toContain("Tử Tức");
  });
});

describe("điểm 6 — Quan Phủ (vòng Bác Sĩ) ≠ Quan Phù (vòng Thái Tuế)", () => {
  it("mỗi lá số có đúng một Quan Phủ (boshi12) và một Quan Phù (suiqian12), ở hai cung khác nhau hoặc cùng cung nhưng hai sao riêng", () => {
    for (const a of sampleCharts().slice(0, 60)) {
      const bs = a.palaces.filter((p) => (p as { boshi12?: string }).boshi12 === "Quan Phủ");
      const sq = a.palaces.filter((p) => (p as { suiqian12?: string }).suiqian12 === "Quan Phù");
      expect(bs).toHaveLength(1);
      expect(sq).toHaveLength(1);
      expect(a.palaces.some((p) => (p as { boshi12?: string }).boshi12 === "Quan Phù")).toBe(false);
    }
  }, 60_000);
  it("stars.jsonl có hai sao riêng Quan Phủ và Quan Phù", () => {
    const names = jsonl("stars.jsonl").map((r) => r.name);
    expect(names).toContain("Quan Phủ");
    expect(names).toContain("Quan Phù");
  });
});
