/**
 * Phản vi kỳ cách đợt 2 (2026-12): luật mới trong content/cach_cuc.jsonl (authored_by "phan-vi-2-2026-12") và detector mới trong
 * src/lib/interpretation/bien-cach.ts (chính tinh hãm gặp nhiều sao sáng, Phá hãm gặp sát tinh đắc địa, Tân nhân tối ái Cự Môn,
 * tuyệt xứ phùng sinh, Thái Dương hãm Tý tuổi Bính Đinh). Lá số mẫu tìm bằng quét ngày sinh (computeAstrolabe, cùng đường an sao với app).
 * Mỗi bộ có lá số thật khớp đúng cung, lá số không khớp, và quét ngày sinh đối chiếu điều kiện viết lại độc lập.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { computeAstrolabe, type BirthInput } from "@/lib/iztro-service";
import { palaceStarPool, ruleMatchesPalace, type AstrolabeLike, type CachCucRule, type PalaceLike } from "@/lib/cach-cuc-engine";
import { detectBienCach, detectBienCachChart } from "@/lib/interpretation/bien-cach";
import { buildChartCenterInfo } from "@/lib/chart-center-info";
import { normalizeBrightness } from "@/lib/interpretation/annotations";
import { detectSpecialPatterns } from "@/lib/interpretation/special-patterns";
import { buildChartFrameSynthesisUserPrompt } from "@/lib/server/synthesis-prompt";
import type { CachCucMatch } from "@/lib/server/cach-cuc-matcher";

type Row = CachCucRule & { vi_label: string; name: string; tier?: string; cach_type?: string; authored_by?: string; ly_do_loai?: string; modifiers?: { ghi_chu?: string } };
const ROWS: Row[] = readFileSync(resolve(__dirname, "../content/cach_cuc.jsonl"), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
const NEW = ROWS.filter((r) => r.authored_by === "phan-vi-2-2026-12");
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
const hits = (name: string, a: AstrolabeLike) => a.palaces.filter((p) => ruleMatchesPalace(RULE(name), a, p.earthlyBranch)).map((p) => `${p.earthlyBranch}/${p.name}`);

const BR = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];
const at = (a: AstrolabeLike, p: PalaceLike, off: number) => a.palaces.find((x) => x.earthlyBranch === BR[(BR.indexOf(p.earthlyBranch) + off + 12) % 12])!;
const pool = (p: PalaceLike) => palaceStarPool(p);
const has = (p: PalaceLike, n: string) => pool(p).some((s) => s.name === n);
const bright = (p: PalaceLike, n: string) => normalizeBrightness(pool(p).find((s) => s.name === n)?.brightness ?? null);
/** tam phương tứ chính: cung, xung chiếu, hai cung tam hợp */
const tp = (a: AstrolabeLike, p: PalaceLike) => [p, at(a, p, 6), at(a, p, 4), at(a, p, 8)];
const anyTp = (a: AstrolabeLike, p: PalaceLike, n: string) => tp(a, p).some((q) => has(q, n));

/** Điều kiện của từng luật, viết lại độc lập với engine. */
const PRED: Record<string, (a: AstrolabeLike, p: PalaceLike) => boolean> = {
  "Tam Minh Cuu Nhat Ham": (a, p) => bright(p, "Thái Dương") === "Hãm" && ["Đào Hoa", "Hồng Loan", "Thiên Hỷ"].every((n) => anyTp(a, p, n)),
  "Tam Minh Cuu Nguyet Ham": (a, p) => bright(p, "Thái Âm") === "Hãm" && ["Đào Hoa", "Hồng Loan", "Thiên Hỷ"].every((n) => anyTp(a, p, n)),
  "Nhat Ham Dao Hong Hy": (a, p) => bright(p, "Thái Dương") === "Hãm" && ["Đào Hoa", "Hồng Loan", "Thiên Hỷ"].some((n) => anyTp(a, p, n)),
  "Nguyet Ham Dao Hong Hy": (a, p) => bright(p, "Thái Âm") === "Hãm" && ["Đào Hoa", "Hồng Loan", "Thiên Hỷ"].some((n) => anyTp(a, p, n)),
  "Pha Quan Thin Tuat Khoa Tuan": (_a, p) => p.name === "Mệnh" && ["Thìn", "Tuất"].includes(p.earthlyBranch) && has(p, "Phá Quân") && has(p, "Hóa Khoa") && has(p, "Tuần"),
  "Hoa Linh Suu Mui Tham Vu Viet": (_a, p) => p.name === "Mệnh" && ["Sửu", "Mùi"].includes(p.earthlyBranch) && has(p, "Tham Lang") && has(p, "Vũ Khúc") && has(p, "Thiên Việt") && (has(p, "Hỏa Tinh") || has(p, "Linh Tinh")),
  "Ky Ngo Khoa Hoi Ty": (a, p) => p.name === "Mệnh" && ["Hợi", "Tý"].includes(p.earthlyBranch) && has(p, "Hóa Kỵ") && (has(p, "Hóa Khoa") || has(at(a, p, 6), "Hóa Khoa")),
  "Loc Mo Trung Tang Tham Vu": (_a, p) => p.name === "Mệnh" && ["Sửu", "Mùi"].includes(p.earthlyBranch) && has(p, "Hóa Lộc") && has(p, "Tham Lang") && has(p, "Vũ Khúc"),
  "Ky Nhap Nhat Nguyet Suu Mui": (_a, p) => ["Sửu", "Mùi"].includes(p.earthlyBranch) && has(p, "Hóa Kỵ") && has(p, "Thái Dương") && has(p, "Thái Âm"),
  "Kiep Khong Ty Hoi Dong Vi": (_a, p) => p.name === "Mệnh" && ["Tỵ", "Hợi"].includes(p.earthlyBranch) && bright(p, "Địa Kiếp") === "Đắc" && bright(p, "Địa Không") === "Đắc",
  "Cu Mon Ham Hoa Khoa": (_a, p) => bright(p, "Cự Môn") === "Hãm" && has(p, "Hóa Khoa"),
  "Pha Quan Ham Luong Hy": (a, p) => bright(p, "Phá Quân") === "Hãm" && (anyTp(a, p, "Thiên Lương") || anyTp(a, p, "Thiên Hỷ")),
  "Liem Ham Ty Hoi Hoa Ky": (_a, p) => ["Tỵ", "Hợi"].includes(p.earthlyBranch) && bright(p, "Liêm Trinh") === "Hãm" && has(p, "Hóa Kỵ") && !has(p, "Văn Xương") && !has(p, "Văn Khúc"),
  "Nhat Ham Duong Cung Menh": (_a, p) => p.name === "Mệnh" && ["Thân", "Tuất", "Tý"].includes(p.earthlyBranch) && bright(p, "Thái Dương") === "Hãm",
  "Nguyet Ham Am Cung Menh": (_a, p) => p.name === "Mệnh" && ["Mão", "Tỵ"].includes(p.earthlyBranch) && bright(p, "Thái Âm") === "Hãm",
  "Hoa Ky Dac Dia": (_a, p) => ["Thìn", "Tuất", "Sửu", "Mùi"].includes(p.earthlyBranch) && has(p, "Hóa Kỵ"),
  "Loc Phung Luong Sat Tuan Triet": (_a, p) => p.name === "Mệnh" && has(p, "Địa Không") && has(p, "Địa Kiếp") && (has(p, "Lộc Tồn") || has(p, "Hóa Lộc")) && (has(p, "Tuần") || has(p, "Triệt")),
};

/** [năm, tháng, ngày, giờ, giới, "chi/cung"] — lá số thật khớp đúng cung (quét ngày sinh). */
const POS: Record<string, [...Born, string]> = {
  "Tam Minh Cuu Nhat Ham": [1951, 3, 21, 2, "male", "Tý/Huynh Đệ"],
  "Tam Minh Cuu Nguyet Ham": [1950, 1, 21, 0, "male", "Dần/Phụ Mẫu"],
  "Nhat Ham Dao Hong Hy": [1950, 1, 8, 0, "male", "Thân/Tài Bạch"],
  "Nguyet Ham Dao Hong Hy": [1950, 1, 8, 0, "male", "Ngọ/Thiên Di"],
  "Pha Quan Thin Tuat Khoa Tuan": [1956, 10, 21, 6, "male", "Thìn/Mệnh"],
  "Hoa Linh Suu Mui Tham Vu Viet": [1954, 11, 21, 4, "female", "Mùi/Mệnh"],
  "Ky Ngo Khoa Hoi Ty": [1950, 7, 8, 6, "male", "Tý/Mệnh"],
  "Loc Mo Trung Tang Tham Vu": [1958, 3, 8, 1, "male", "Sửu/Mệnh"],
  "Ky Nhap Nhat Nguyet Suu Mui": [1951, 6, 8, 9, "male", "Sửu/Quan Lộc"],
  "Kiep Khong Ty Hoi Dong Vi": [1950, 11, 21, 0, "male", "Hợi/Mệnh"],
  "Cu Mon Ham Hoa Khoa": [1951, 3, 8, 6, "male", "Tuất/Phụ Mẫu"],
  "Pha Quan Ham Luong Hy": [1950, 1, 8, 3, "male", "Thân/Huynh Đệ"],
  "Liem Ham Ty Hoi Hoa Ky": [1953, 2, 8, 2, "male", "Tỵ/Thiên Di"],
  "Nhat Ham Duong Cung Menh": [1950, 1, 21, 1, "male", "Tý/Mệnh"],
  "Nguyet Ham Am Cung Menh": [1950, 2, 21, 9, "male", "Tỵ/Mệnh"],
  "Hoa Ky Dac Dia": [1950, 1, 8, 0, "male", "Thìn/Quan Lộc"],
  "Loc Phung Luong Sat Tuan Triet": [1956, 11, 8, 6, "male", "Tỵ/Mệnh"],
};

describe("luật phản vi kỳ cách đợt 2 trong content/cach_cuc.jsonl", () => {
  it("có đủ luật mới, đúng tier / cach_type / ly_do_loai / nguồn Tân Biên", () => {
    expect(NEW.length).toBe(Object.keys(PRED).length);
    for (const r of NEW) {
      expect(r.cach_type, r.name).toBe("phan_vi_ky_cach");
      expect(["kinh_dien", "phu"], r.name).toContain(r.tier);
      expect(r.ly_do_loai ?? "", r.name).toMatch(/phản vi kỳ cách/);
      expect(r.ly_do_loai ?? "", r.name).toMatch(/Tân Biên/);
      expect(r.modifiers?.ghi_chu ?? "", r.name).toMatch(/Tân Biên/);
    }
    const tier = (n: string) => RULE(n).tier;
    expect(tier("Tam Minh Cuu Nhat Ham")).toBe("kinh_dien");
    expect(tier("Tam Minh Cuu Nguyet Ham")).toBe("kinh_dien");
    expect(tier("Nhat Ham Dao Hong Hy")).toBe("phu"); // một hai sao: sách không đặt tên
    expect(tier("Hoa Ky Dac Dia")).toBe("phu");
    expect(tier("Loc Mo Trung Tang Tham Vu")).toBe("kinh_dien"); // phú 'Hóa Lộc hoàn vi hảo, hưu hướng Mộ trung tàng'
  });

  it("không dùng từ cấm của khung phản chiếu (sẽ, bạn, chắc chắn, câu hỏi, emoji)", () => {
    for (const r of NEW as unknown as Record<string, string>[]) {
      for (const f of ["description", "light_side", "shadow_side", "outcome_summary", "archetype"]) {
        const t = r[f];
        expect(t, `${r.name}.${f}`).not.toMatch(/\b(sẽ|bạn|chắc chắn)\b|\?|\p{Extended_Pictographic}/iu);
      }
    }
  });

  for (const [name, pos] of Object.entries(POS)) {
    it(`${name}: lá số thật khớp đúng cung, lá số khác không khớp`, () => {
      const b = pos.slice(0, 5) as Born;
      const a = chartOf(b);
      expect(hits(name, a)).toContain(pos[5]);
      // điều kiện viết lại độc lập cũng đúng tại cung đó
      const p = a.palaces.find((x) => `${x.earthlyBranch}/${x.name}` === pos[5])!;
      expect(PRED[name](a, p), "điều kiện độc lập").toBe(true);
      // lá số không có điều kiện: 1978-04-18 giờ 11 nữ
      const neg = chartOf([1978, 4, 18, 11, "female"]);
      for (const q of neg.palaces) expect(ruleMatchesPalace(RULE(name), neg, q.earthlyBranch), `${name} @ ${q.earthlyBranch}`).toBe(PRED[name](neg, q));
    });
  }

  it("quét ngày sinh: engine khớp khi và chỉ khi điều kiện độc lập đúng, có cả khớp lẫn không khớp", () => {
    const seen: Record<string, { yes: number; no: number }> = {};
    for (const n of Object.keys(PRED)) seen[n] = { yes: 0, no: 0 };
    let n = 0;
    for (let y = 1948; y < 2008; y += 2) for (let m = 1; m <= 12; m += 2) for (const h of [0, 3, 6, 9]) {
      n++;
      const b: Born = [y, m, ((y * 5 + m) % 27) + 1, (h + y) % 12, (y + h) % 2 ? "male" : "female"];
      const a = chartOf(b);
      for (const name of Object.keys(PRED)) for (const p of a.palaces) {
        const eng = ruleMatchesPalace(RULE(name), a, p.earthlyBranch);
        const ind = PRED[name](a, p);
        expect(eng, `${name} ${JSON.stringify(b)} ${p.earthlyBranch}/${p.name}`).toBe(ind);
        if (ind) seen[name].yes++;
        else seen[name].no++;
      }
    }
    expect(n).toBeGreaterThan(300);
    for (const [name, c] of Object.entries(seen)) expect(c.no, name).toBeGreaterThan(0);
    // các luật phổ biến phải có cả khớp
    for (const name of ["Tam Minh Cuu Nhat Ham", "Tam Minh Cuu Nguyet Ham", "Nhat Ham Dao Hong Hy", "Hoa Ky Dac Dia", "Ky Nhap Nhat Nguyet Suu Mui"]) expect(seen[name].yes, name).toBeGreaterThan(0);
  }, 240000);
});

describe("detector mới trong bien-cach.ts", () => {
  const WIT: Record<string, [...Born, string, string]> = {
    "ham-nhieu-sao-sang|Cự Môn": [1950, 1, 8, 2, "male", "Tuất/Mệnh", "kinh Cự"],
    "ham-nhieu-sao-sang|Thái Dương": [1950, 3, 8, 6, "male", "Thân/Mệnh", ""],
    "ham-nhieu-sao-sang|Thiên Đồng": [1950, 5, 8, 0, "male", "Thìn/Mệnh", ""],
    "ham-nhieu-sao-sang|Thái Âm": [1950, 5, 8, 2, "male", "Dần/Mệnh", ""],
    "ham-nhieu-sao-sang|Vũ Khúc": [1952, 7, 8, 8, "male", "Hợi/Mệnh", ""],
    "pha-ham-sat-tinh-dac": [1950, 5, 8, 5, "male", "Hợi/Mệnh", ""],
    "tan-nhan-cu-mon-ta-huu": [1951, 3, 8, 2, "male", "Sửu/Mệnh", ""],
    "tuyet-xu-phung-sinh": [1950, 3, 8, 6, "male", "Thân/Mệnh", ""],
    "nhat-ham-ty-binh-dinh": [1976, 5, 8, 5, "male", "Tý/Mệnh", ""],
  };
  const EXPECT: Record<string, ["kinh_dien" | "phu", string]> = {
    "ham-nhieu-sao-sang": ["phu", "phan_vi_ky_cach"],
    "pha-ham-sat-tinh-dac": ["phu", "phan_vi_ky_cach"],
    "tan-nhan-cu-mon-ta-huu": ["kinh_dien", "phan_vi_ky_cach"],
    "tuyet-xu-phung-sinh": ["kinh_dien", "phan_vi_ky_cach"],
    "nhat-ham-ty-binh-dinh": ["kinh_dien", "phan_vi_ky_cach"],
  };

  for (const [key, w] of Object.entries(WIT)) {
    const [id, star] = key.split("|");
    it(`${key}: lá số thật khớp đúng cung, đúng tier và cachType, có evidence và lý do`, () => {
      const b = w.slice(0, 5) as Born;
      const [br, pal] = (w[5] as string).split("/");
      const m = detectBienCach(astroOf(b) as never, br).find((x) => x.id === id && (!star || x.name.startsWith(star)));
      expect(m, key).toBeTruthy();
      expect(m!.palaceName).toBe(pal);
      expect([m!.tier, m!.cachType]).toEqual(EXPECT[id]);
      expect(m!.evidence.length).toBeGreaterThanOrEqual(3);
      expect(m!.lyDoLoai).toMatch(/phản vi kỳ cách/);
      expect(m!.lyDoLoai).toMatch(/Tân Biên/);
      expect(m!.source).toMatch(/Tân Biên/);
      for (const layer of ["truyenthong", "tamly", "tamlinh"] as const) {
        const body = m!.layers[layer]?.body ?? "";
        expect(body.length, `${key}.${layer}`).toBeGreaterThan(40);
        expect(body, `${key}.${layer}`).not.toMatch(/\b(sẽ|bạn|chắc chắn)\b|\?|\p{Extended_Pictographic}/iu);
      }
    });
  }

  it("quét ngày sinh: điều kiện viết lại độc lập khớp đúng với detector", () => {
    const LISTS: Record<string, { list: string[]; dacLinh?: boolean }> = {
      "Thái Dương": { list: ["Văn Xương", "Văn Khúc", "Thiên Khôi", "Thiên Việt", "Tả Phù", "Hữu Bật", "Hóa Khoa", "Hóa Quyền", "Hóa Lộc", "Lộc Tồn", "Đào Hoa", "Hồng Loan", "Thiên Hỷ"], dacLinh: true },
      "Thái Âm": { list: ["Văn Xương", "Văn Khúc", "Thiên Khôi", "Thiên Việt", "Tả Phù", "Hữu Bật", "Hóa Khoa", "Hóa Quyền", "Hóa Lộc", "Lộc Tồn", "Đào Hoa", "Hồng Loan", "Thiên Hỷ"] },
      "Thiên Đồng": { list: ["Văn Xương", "Văn Khúc", "Thiên Khôi", "Thiên Việt", "Tả Phù", "Hữu Bật", "Hóa Khoa", "Hóa Quyền", "Hóa Lộc", "Lộc Tồn"] },
      "Cự Môn": { list: ["Văn Xương", "Văn Khúc", "Thiên Khôi", "Thiên Việt", "Tả Phù", "Hữu Bật", "Hóa Khoa", "Hóa Quyền", "Hóa Lộc", "Lộc Tồn"] },
      "Vũ Khúc": { list: ["Văn Xương", "Văn Khúc", "Thiên Khôi", "Thiên Việt", "Tả Phù", "Hữu Bật", "Hóa Khoa", "Hóa Quyền", "Hóa Lộc", "Lộc Tồn"] },
    };
    const TUYET: Record<string, string> = { Kim: "Dần", Mộc: "Thân", Hỏa: "Hợi", Thủy: "Tỵ", Thổ: "Tỵ" };
    const HANH: Record<string, string> = { "Tử Vi": "Thổ", "Liêm Trinh": "Hỏa", "Thiên Đồng": "Thủy", "Vũ Khúc": "Kim", "Thái Dương": "Hỏa", "Thiên Cơ": "Mộc", "Thiên Phủ": "Thổ", "Thái Âm": "Thủy", "Tham Lang": "Thủy", "Cự Môn": "Thủy", "Thiên Tướng": "Thủy", "Thiên Lương": "Mộc", "Thất Sát": "Kim", "Phá Quân": "Thủy" };
    const SINH: Record<string, string> = { Kim: "Thủy", Thủy: "Mộc", Mộc: "Hỏa", Hỏa: "Thổ", Thổ: "Kim" };
    const c = { hamSang: [0, 0], phaSat: [0, 0], tanCu: [0, 0], tuyet: [0, 0] };
    let n = 0;
    for (let y = 1948; y < 2008; y += 2) for (let m = 1; m <= 12; m++) for (const h of [1, 5, 9]) {
      n++;
      const b: Born = [y, m, ((y * 3 + m) % 27) + 1, (h + y) % 12, (y + m) % 2 ? "male" : "female"];
      const ast = astroOf(b);
      const a = ast as unknown as AstrolabeLike;
      const found = detectBienCachChart(ast as never);
      const info = buildChartCenterInfo(ast as never);
      const stem = String(ast.chineseDate).split(/\s+/)[0];
      for (const p of a.palaces) {
        const menh = p.name === "Mệnh";
        // ham-nhieu-sao-sang
        for (const [star, cfg] of Object.entries(LISTS)) {
          let want = menh && bright(p, star) === "Hãm" && cfg.list.filter((s) => anyTp(a, p, s)).length >= 3 && true;
          if (menh && bright(p, star) === "Hãm" && cfg.dacLinh) {
            const dac = ["Hỏa Tinh", "Linh Tinh"].filter((s) => tp(a, p).some((q) => has(q, s) && ["Miếu", "Vượng", "Đắc"].includes(bright(q, s) ?? ""))).length;
            want = cfg.list.filter((s) => anyTp(a, p, s)).length + dac >= 3;
          }
          const got = found.some((f) => f.id === "ham-nhieu-sao-sang" && f.palaceBranch === p.earthlyBranch && f.name.startsWith(star));
          expect(got, `ham-nhieu-sao-sang ${star} ${JSON.stringify(b)} ${p.earthlyBranch}`).toBe(want);
          c.hamSang[want ? 0 : 1]++;
        }
        // pha-ham-sat-tinh-dac
        const wantSat = menh && bright(p, "Phá Quân") === "Hãm" && ["Kình Dương", "Đà La", "Địa Không", "Địa Kiếp"].some((s) => tp(a, p).some((q) => has(q, s) && ["Miếu", "Vượng", "Đắc"].includes(bright(q, s) ?? "")));
        expect(found.some((f) => f.id === "pha-ham-sat-tinh-dac" && f.palaceBranch === p.earthlyBranch), `pha-ham-sat ${JSON.stringify(b)}`).toBe(wantSat);
        c.phaSat[wantSat ? 0 : 1]++;
        // tan-nhan-cu-mon-ta-huu
        const wantTan = menh && ["Thìn", "Tuất", "Sửu", "Mùi"].includes(p.earthlyBranch) && stem === "Tân" && has(p, "Cự Môn") && anyTp(a, p, "Tả Phù") && anyTp(a, p, "Hữu Bật");
        expect(found.some((f) => f.id === "tan-nhan-cu-mon-ta-huu" && f.palaceBranch === p.earthlyBranch), `tan-nhan ${JSON.stringify(b)}`).toBe(wantTan);
        c.tanCu[wantTan ? 0 : 1]++;
        // tuyet-xu-phung-sinh
        const wantTuyet = menh && !!info && TUYET[info.menhNapAmElement] === p.earthlyBranch && p.majorStars.some((s) => HANH[s.name] && SINH[HANH[s.name]] === info.menhNapAmElement);
        expect(found.some((f) => f.id === "tuyet-xu-phung-sinh" && f.palaceBranch === p.earthlyBranch), `tuyet-xu ${JSON.stringify(b)}`).toBe(wantTuyet);
        c.tuyet[wantTuyet ? 0 : 1]++;
      }
    }
    expect(n).toBeGreaterThan(500);
    expect(c.hamSang[0]).toBeGreaterThan(0);
    expect(c.hamSang[1]).toBeGreaterThan(0);
    expect(c.phaSat[0]).toBeGreaterThan(0);
    expect(c.tuyet[0]).toBeGreaterThan(0);
    expect(c.tuyet[1]).toBeGreaterThan(0);
    expect(c.tanCu[1]).toBeGreaterThan(0);
  }, 300000);

  it("Thái Dương hãm Tý tuổi Bính Đinh: chỉ khi đủ Nhật hãm tại Tý và thiên can Bính hoặc Đinh", () => {
    const yes = astroOf([1976, 5, 8, 5, "male"]);
    expect(String(yes.chineseDate).split(/\s+/)[0]).toBe("Bính");
    expect(detectBienCach(yes as never, "Tý").some((m) => m.id === "nhat-ham-ty-binh-dinh")).toBe(true);
    // cùng cung Mệnh Tý có Nhật hãm nhưng tuổi khác Bính Đinh thì không khớp
    for (let y = 1950; y < 2000; y++) for (const h of [0, 5, 6, 7]) {
      const ast = astroOf([y, 5, 8, h, "male"]);
      const stem = String(ast.chineseDate).split(/\s+/)[0];
      const f = detectBienCach(ast as never, "Tý").some((m) => m.id === "nhat-ham-ty-binh-dinh");
      const p = (ast as unknown as AstrolabeLike).palaces.find((q) => q.earthlyBranch === "Tý")!;
      const want = p.name === "Mệnh" && bright(p, "Thái Dương") === "Hãm" && (stem === "Bính" || stem === "Đinh");
      expect(f, `${y} h${h}`).toBe(want);
    }
  }, 120000);
});

describe("payload LLM: dòng tổng combo ở khối cách cục", () => {
  const fake = (tier: "kinh_dien" | "phu", cach_type: CachCucMatch["cach_type"], name: string): CachCucMatch =>
    ({ name, vi_label: name, category: "brightness_mod", required_stars: ["Thái Dương"], position_type: "toa_thu", tier, cach_type, description: "d", light_side: null, shadow_side: null, outcome_summary: null, ly_do_loai: "l" } as unknown as CachCucMatch);

  it("Toàn lá số: Đắc cách ×N · Phản vi kỳ cách ×M, chỉ đếm cách kinh điển (kho + detector), nêu hướng dẫn combo khi từ ×2", () => {
    const ast = astroOf([1953, 8, 3, 1, "male"]);
    const center = buildChartCenterInfo(ast as never)!;
    const period = { kind: "natal", label: "Bản Mệnh", palaceNamesByBranchIndex: ast.palaces.map((p) => p.name) } as never;
    let dac = 0, phanvi = 0;
    for (const p of ast.palaces) for (const sp of detectSpecialPatterns(ast as never, p.earthlyBranch)) {
      if (sp.tier && sp.tier !== "kinh_dien") continue;
      if (sp.cachType === "ky_cach") dac++;
      else if (sp.cachType === "phan_vi_ky_cach") phanvi++;
    }
    const base = buildChartFrameSynthesisUserPrompt(center, ast as never, period, null, []);
    expect(base).toContain(`Toàn lá số: Đắc cách ×${dac} · Phản vi kỳ cách ×${phanvi}`);

    // thêm 2 đắc cách kinh điển + 3 phản vi kỳ cách (1 kinh điển, 2 phối hợp phụ không đếm) từ kho
    const withKho = buildChartFrameSynthesisUserPrompt(center, ast as never, period, null, [
      fake("kinh_dien", "ky_cach", "A"), fake("kinh_dien", "ky_cach", "B"),
      fake("kinh_dien", "phan_vi_ky_cach", "C"), fake("phu", "phan_vi_ky_cach", "D"), fake("phu", "phan_vi_ky_cach", "E"),
    ]);
    expect(withKho).toContain(`Toàn lá số: Đắc cách ×${dac + 2} · Phản vi kỳ cách ×${phanvi + 1}`);
    expect(withKho).toMatch(/Có nhóm từ ×2 trở lên \(combo\)/);

    // không có gì từ kho và không có nhóm nào từ ×2 thì dùng câu "dưới ×2"
    if (dac < 2 && phanvi < 2) expect(base).toContain("Mỗi nhóm dưới ×2");
  });
});
