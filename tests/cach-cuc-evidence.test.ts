/**
 * "Vì sao thành cách" (evidence cụ thể theo lá số) + lý do xếp loại + Tuần, Triệt tại Tật Ách (cứu giải, Tân Biên 11.1.10).
 * Lá số mẫu: 1996-09-21 giờ Tý nam (Quan Lộc vô chính diệu đắc Tam Không (Thiên Không tọa thủ, Tuần Triệt tam hợp chiếu); Tài Bạch Thái Âm hãm gặp Triệt;
 * Tật Ách Liêm Trinh miếu + Thiên Phủ vượng gặp Triệt). Các lá số Tật Ách khác tìm bằng quét ngày sinh (qua computeAstrolabe).
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { FakeD1 } from "./_d1";

let db: FakeD1;
vi.mock("@/lib/db/d1", async (orig) => ({
  ...(await orig<typeof import("@/lib/db/d1")>()),
  getDB: () => db,
}));

import { computeAstrolabe, type BirthInput } from "@/lib/iztro-service";
import { explainRuleMatch, ruleMatchesPalace, type AstrolabeLike, type CachCucRule } from "@/lib/cach-cuc-engine";
import { detectBienCach } from "@/lib/interpretation/bien-cach";
import { detectSpecialPatterns } from "@/lib/interpretation/special-patterns";
import { findMatchingCachCucForPalace, invalidateCachCucCache } from "@/lib/server/cach-cuc-matcher";
import { KNOWLEDGE_VERSION } from "@/lib/server/knowledge-db";
import { PROMPT_VERSION } from "@/lib/llm-cache";

type Row = CachCucRule & Record<string, unknown> & { name: string; vi_label: string; tier: string; cach_type: string; ly_do_loai?: string };
const ROWS: Row[] = readFileSync(resolve(__dirname, "../content/cach_cuc.jsonl"), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
const RULE = (name: string): Row => {
  const r = ROWS.find((x) => x.name === name);
  if (!r) throw new Error(`thiếu luật ${name}`);
  return r;
};

const chartOf = (date: string, timeIndex: number) => computeAstrolabe({ name: "x", gender: "male", calendar: "solar", date, timeIndex } satisfies BirthInput);
type Chart = ReturnType<typeof chartOf>;
const like = (a: Chart) => a as unknown as AstrolabeLike;
const palaceOf = (a: Chart, name: string) => a.palaces.find((p) => p.name === name)!;
const hit = (rule: string, a: Chart, palaceName: string) => ruleMatchesPalace(RULE(rule), like(a), palaceOf(a, palaceName).earthlyBranch);

const A1996 = chartOf("1996-09-21", 0);
const TAT_VCD_TUAN = chartOf("1960-03-15", 5); // Tật Ách Tỵ, vô chính diệu, Tuần
const TAT_VCD_TRIET = chartOf("1960-03-15", 3); // Tật Ách Mùi, vô chính diệu, Triệt
const TAT_VCD_TRONG = chartOf("1960-03-15", 7); // Tật Ách Mão, vô chính diệu, không Tuần Triệt
const TAT_HAM_TUAN = chartOf("1960-09-15", 11); // Tật Ách Thìn, Thái Âm hãm, Tuần
const TAT_SANG_TRIET = A1996; // Tật Ách Thìn, Liêm Trinh miếu + Thiên Phủ vượng, Triệt
const TAT_CO_CHINH_TINH_KHONG_COVER = chartOf("1960-03-15", 8); // Tật Ách Dần, có chính tinh, không Tuần Triệt

const TAT = "Tat Ach Tuan Triet An Ngu";
const TAT_VCD = "Tat Ach VCD Tuan Triet An Ngu";

describe("explainRuleMatch — vì sao đắc cách, cụ thể theo lá số", () => {
  it("Quan Lộc 1996-09-21 giờ Tý nam: vô chính diệu, Thiên Không thủ, Triệt từ Tài Bạch (Tỵ), Tuần từ Mệnh (Dậu)", () => {
    expect(hit("Cung VCD Dac Tam Khong Tam Hop", A1996, "Quan Lộc")).toBe(true);
    const lines = explainRuleMatch(RULE("Cung VCD Dac Tam Khong Tam Hop"), like(A1996), palaceOf(A1996, "Quan Lộc").earthlyBranch).lines;
    expect(lines.slice(0, 4)).toEqual([
      "cung Quan Lộc (Sửu) vô chính diệu",
      "Thiên Không tọa thủ",
      "Triệt chiếu từ Tài Bạch (Tỵ, tam hợp)",
      "Tuần chiếu từ Mệnh (Dậu, tam hợp)",
    ]);
    expect(lines.join("; ")).toContain("Tuần, Triệt không án ngữ cung này");
    expect(RULE("Cung VCD Dac Tam Khong Tam Hop").ly_do_loai).toContain("Một Không tinh tọa thủ, hai Không tinh kia tam hợp chiếu");
  });

  it("special pattern đắc Tam Không cùng dữ kiện, kèm dòng kết thế Thiên Không tọa thủ và lý do loại", () => {
    const sp = detectSpecialPatterns(A1996, palaceOf(A1996, "Quan Lộc").earthlyBranch).find((x) => x.id === "tam-khong-cung-dac")!;
    expect(sp.evidenceLines).toEqual([
      "cung Quan Lộc (Sửu) vô chính diệu",
      "Thiên Không tọa thủ",
      "Triệt chiếu từ Tài Bạch (Tỵ, tam hợp)",
      "Tuần chiếu từ Mệnh (Dậu, tam hợp)",
      "đủ Tam Không: Thiên Không tọa thủ, Tuần và Triệt tam hợp chiếu về",
    ]);
    expect(sp.lyDoLoai).toContain("lyso.vn 2010");
  });

  it("Tài Bạch: Thái Âm hãm địa gặp Triệt án ngữ là phản vi kỳ cách, nêu Tân Biên 3.8", () => {
    const m = detectBienCach(A1996, palaceOf(A1996, "Tài Bạch").earthlyBranch).find((x) => x.id === "tuan-triet-ham-sang")!;
    expect(m.cachType).toBe("phan_vi_ky_cach");
    expect(m.evidence[0]).toBe("Thái Âm hãm địa tọa thủ cung Tài Bạch (Tỵ)");
    expect(m.evidence[1]).toMatch(/^Triệt án ngữ cung này/);
    expect(m.lyDoLoai).toContain("đảo lại thành sáng");
    expect(m.lyDoLoai).toContain("phản vi kỳ cách");
    expect(m.lyDoLoai).toContain("Tân Biên 3.8");
  });

  it("luật có giáp, nhị hợp, độ sáng, sao loại trừ: dòng nêu cung kề / nhị hợp / độ sáng / vắng mặt", () => {
    // Nhật Nguyệt phản bối: cả hai hãm, Thái Dương tọa Mệnh Dậu, Thái Âm chiếu từ Tài Bạch Tỵ
    const lines = explainRuleMatch(RULE("Nhat Nguyet Phan Boi"), like(A1996), "Dậu").lines;
    expect(lines).toContain("Thái Dương hãm địa tọa thủ");
    expect(lines).toContain("Thái Âm hãm địa chiếu từ Tài Bạch (Tỵ, tam hợp)");
    expect(lines.some((l) => l.startsWith("độ sáng hợp cách") && l.includes("cách lấy hãm địa"))).toBe(true);
    // Tuần án ngữ Mệnh: động từ án ngữ, không nói tọa thủ
    expect(explainRuleMatch(RULE("Tuan An Ngu Menh"), like(A1996), "Dậu").lines).toEqual(["cung Mệnh (Dậu)", "Tuần án ngữ cung này"]);
  });

  it("mọi luật kinh điển khớp trên một quét lá số đều có dòng dữ kiện không rỗng và không văng lỗi", () => {
    let explained = 0;
    for (let y = 1950; y < 2010; y += 3) for (const h of [0, 4, 8]) {
      const a = chartOf(`${y}-0${(y % 9) + 1}-1${(y % 8) + 1}`, h);
      for (const p of a.palaces) for (const r of ROWS) {
        if (!ruleMatchesPalace(r, like(a), p.earthlyBranch)) continue;
        const { lines } = explainRuleMatch(r, like(a), p.earthlyBranch);
        expect(lines.length, `${r.name} @ ${p.name}`).toBeGreaterThan(0);
        expect(lines[0]).toContain(`cung ${p.name} (${p.earthlyBranch})`);
        explained++;
      }
    }
    expect(explained).toBeGreaterThan(100);
  }, 120_000);
});

describe("ly_do_loai", () => {
  it("mọi luật tier kinh_dien có ly_do_loai (một câu, giọng Tử Vi)", () => {
    const kd = ROWS.filter((r) => r.tier === "kinh_dien");
    expect(kd.length).toBeGreaterThan(80);
    for (const r of kd) {
      expect(typeof r.ly_do_loai, r.name).toBe("string");
      expect((r.ly_do_loai ?? "").length, r.name).toBeGreaterThanOrEqual(20);
      expect(r.ly_do_loai, r.name).not.toMatch(/\?\s*$/);
    }
  });
  it("lý do nêu đúng loại: phản vi kỳ cách và phá cách dẫn lý do đảo chiều / bị phá", () => {
    expect(RULE("Menh VCD Tu Mo Tuan Triet").ly_do_loai).toContain("phản vi kỳ cách");
    expect(RULE("Thien Phu Tuan Triet Pha Cach").ly_do_loai).toContain("phá cách");
    expect(RULE("Tuan Che Tu Vi").ly_do_loai).toContain("phá cách");
  });
});

describe("Tuần, Triệt tại Tật Ách (Tân Biên 11.1.10: nhóm cứu giải)", () => {
  it("luật Tuần/Triệt án ngữ Tật Ách: khớp khi có Tuần hoặc Triệt, không khớp khi không", () => {
    expect(hit(TAT, TAT_VCD_TUAN, "Tật Ách")).toBe(true);
    expect(hit(TAT, TAT_VCD_TRIET, "Tật Ách")).toBe(true);
    expect(hit(TAT, TAT_HAM_TUAN, "Tật Ách")).toBe(true);
    expect(hit(TAT, TAT_SANG_TRIET, "Tật Ách")).toBe(true);
    expect(hit(TAT, TAT_VCD_TRONG, "Tật Ách")).toBe(false);
    expect(hit(TAT, TAT_CO_CHINH_TINH_KHONG_COVER, "Tật Ách")).toBe(false);
    // chỉ xét ở Tật Ách: Triệt ở Quan Lộc... (A1996 Tài Bạch có Triệt) không kích hoạt
    expect(hit(TAT, A1996, "Tài Bạch")).toBe(false);
    // Tuần/Triệt án ngữ Tật Ách: kỳ cách (cứu giải); Tật Ách vô chính diệu có Tuần/Triệt: phản vi kỳ cách (cung trống gặp Tuần Triệt, chốt 2026-12-01)
    expect([RULE(TAT).tier, RULE(TAT).cach_type]).toEqual(["kinh_dien", "ky_cach"]);
    expect([RULE(TAT_VCD).tier, RULE(TAT_VCD).cach_type]).toEqual(["kinh_dien", "phan_vi_ky_cach"]);
  });

  it("luật Tật Ách vô chính diệu: chỉ khớp khi cung trống VÀ có Tuần hoặc Triệt", () => {
    expect(hit(TAT_VCD, TAT_VCD_TUAN, "Tật Ách")).toBe(true);
    expect(hit(TAT_VCD, TAT_VCD_TRIET, "Tật Ách")).toBe(true);
    expect(hit(TAT_VCD, TAT_VCD_TRONG, "Tật Ách")).toBe(false); // trống nhưng không Tuần Triệt
    expect(hit(TAT_VCD, TAT_SANG_TRIET, "Tật Ách")).toBe(false); // có Triệt nhưng có chính tinh
    expect(hit(TAT_VCD, TAT_HAM_TUAN, "Tật Ách")).toBe(false);
    const lines = explainRuleMatch(RULE(TAT_VCD), like(TAT_VCD_TUAN), palaceOf(TAT_VCD_TUAN, "Tật Ách").earthlyBranch).lines;
    expect(lines).toEqual(["cung Tật Ách (Tỵ) vô chính diệu", "Tuần án ngữ cung này"]);
  });

  it("nội dung nêu 11.1.10, trích đúng nguyên văn, không hứa 'không bao giờ ốm'", () => {
    for (const r of [RULE(TAT), RULE(TAT_VCD)]) {
      expect(r.description).toContain("11.1.10");
      expect(r.description).toContain("Suốt đời mạnh khỏe, không đáng lo ngại nhiều về bệnh nạn.");
      expect(r.description).toContain("không phải lời hứa không bao giờ ốm");
      expect(r.description).toContain("cứu giải");
    }
    expect(RULE(TAT_VCD).description).toContain("đậm hơn");
  });

  it("Tật Ách không còn phá cách do Tuần Triệt: chính tinh sáng gặp Triệt (1996) không ra 'tuan-triet-mieu-che'", () => {
    const branch = palaceOf(TAT_SANG_TRIET, "Tật Ách").earthlyBranch;
    expect(detectBienCach(TAT_SANG_TRIET, branch).map((m) => m.id)).not.toContain("tuan-triet-mieu-che");
    // cùng lá số, cung khác (Huynh Đệ: Vũ Khúc vượng + Thiên Tướng miếu gặp Tuần) vẫn là phá cách
    const hd = palaceOf(TAT_SANG_TRIET, "Huynh Đệ").earthlyBranch;
    expect(detectBienCach(TAT_SANG_TRIET, hd).map((m) => m.id)).toContain("tuan-triet-mieu-che");
    // không có mẫu kinh điển nào ở Tật Ách mang loại phá cách
    const sps = detectSpecialPatterns(TAT_SANG_TRIET, branch).filter((s) => (s.tier ?? "kinh_dien") === "kinh_dien");
    expect(sps.filter((s) => s.cachType === "pha_cach")).toEqual([]);
    // luật kho kinh điển phá cách (Triệt cắt Tử Vi, Tuần che Tử Vi) không xét ở Tật Ách
    for (const name of ["Triet Cat Tu Vi", "Tuan Che Tu Vi"]) {
      const bc = RULE(name).branch_constraints as { palaces?: string[] };
      expect(bc.palaces).not.toContain("Tật Ách");
      expect(bc.palaces).toContain("Mệnh");
    }
    // toàn bộ kho kinh điển: không luật pha_cach nào do Tuần/Triệt khớp ở cung Tật Ách của các lá số mẫu
    for (const a of [TAT_SANG_TRIET, TAT_HAM_TUAN, TAT_VCD_TUAN, TAT_VCD_TRIET]) {
      const b = palaceOf(a, "Tật Ách").earthlyBranch;
      const bad = ROWS.filter((r) => r.tier === "kinh_dien" && r.cach_type === "pha_cach" && ruleMatchesPalace(r, like(a), b));
      expect(bad.map((r) => r.name)).toEqual([]);
    }
  });

  it("chính tinh hãm gặp Tuần ở Tật Ách vẫn là phản vi kỳ cách (kèm ghi chú cứu giải)", () => {
    const branch = palaceOf(TAT_HAM_TUAN, "Tật Ách").earthlyBranch;
    const m = detectBienCach(TAT_HAM_TUAN, branch).find((x) => x.id === "tuan-triet-ham-sang")!;
    expect(m.cachType).toBe("phan_vi_ky_cach");
    expect(m.lyDoLoai).toContain("cứu giải");
    expect(m.lyDoLoai).toContain("11.1.10");
  });

  it("mẫu đặc biệt Tật Ách: Tuần hoặc Triệt (không chỉ Triệt), kinh điển, kỳ cách, đọc là cứu giải", () => {
    for (const a of [TAT_VCD_TUAN, TAT_VCD_TRIET, TAT_HAM_TUAN, TAT_SANG_TRIET]) {
      const b = palaceOf(a, "Tật Ách").earthlyBranch;
      const sp = detectSpecialPatterns(a, b).find((s) => s.id === "tuan-triet-o-tat")!;
      expect(sp, b).toBeTruthy();
      expect([sp.tier, sp.cachType]).toEqual(["kinh_dien", "ky_cach"]);
      expect(sp.name).toBe(RULE(TAT).vi_label); // trùng nhãn với luật để route chỉ hiện một thẻ
      expect(sp.layers.truyenthong!.body).toContain("cứu giải");
      expect(sp.layers.truyenthong!.body).not.toMatch(/sẽ (không|bao giờ)|không bao giờ ốm/);
      expect(sp.lyDoLoai).toContain("11.1.10");
      expect(sp.evidenceLines!.length).toBeGreaterThan(2);
    }
    const none = detectSpecialPatterns(TAT_VCD_TRONG, palaceOf(TAT_VCD_TRONG, "Tật Ách").earthlyBranch);
    expect(none.map((s) => s.id)).not.toContain("tuan-triet-o-tat");
    expect(detectSpecialPatterns(TAT_VCD_TUAN, palaceOf(TAT_VCD_TUAN, "Tật Ách").earthlyBranch).find((s) => s.id === "tuan-triet-o-tat")!.evidenceLines![0]).toBe("cung Tật Ách (Tỵ) vô chính diệu");
  });
});

describe("special patterns cũ: evidence cụ thể theo lá số", () => {
  it("La Võng nêu cung + Thiên La / Địa Võng; Triệt ở Mệnh nêu chi và cặp cung", () => {
    const la = detectSpecialPatterns(A1996, "Tuất").find((s) => s.id === "la-vong")!;
    expect(la.evidenceLines![0]).toBe("cung Phụ Mẫu (Tuất), nơi Địa Võng đóng cố định");
    expect(la.lyDoLoai).toContain("Thiên La");
    let found = false;
    for (let y = 1950; y < 2000 && !found; y++) for (let h = 0; h < 12 && !found; h++) {
      const a = chartOf(`${y}-06-15`, h);
      const menh = palaceOf(a, "Mệnh");
      const m = detectSpecialPatterns(a, menh.earthlyBranch).find((s) => s.id === "triet-o-menh");
      if (!m) continue;
      found = true;
      expect(m.evidenceLines![0]).toContain(`cung Mệnh (${menh.earthlyBranch})`);
      expect(m.evidenceLines!.join("; ")).toMatch(/Triệt án ngữ cung này \(đóng cặp [^)]+\)/);
      expect(m.lyDoLoai).toBeTruthy();
    }
    expect(found).toBe(true);
  }, 60_000);

  it("Tử Phủ Vũ Tướng nêu Tử Vi tọa thủ và từng sao Phủ, Vũ, Tướng ở cung nào", () => {
    let found = false;
    for (let y = 1930; y < 2010 && !found; y++) for (let m = 1; m <= 12 && !found; m++) for (let h = 0; h < 12 && !found; h += 2) {
      const a = chartOf(`${y}-${String(m).padStart(2, "0")}-10`, h);
      const menh = palaceOf(a, "Mệnh");
      const sp = detectSpecialPatterns(a, menh.earthlyBranch).find((s) => s.id === "tu-phu-vu-tuong");
      if (!sp) continue;
      found = true;
      const ls = sp.evidenceLines!;
      expect(ls[0]).toBe(`cung Mệnh (${menh.earthlyBranch})`);
      for (const star of ["Tử Vi", "Thiên Phủ", "Vũ Khúc", "Thiên Tướng"]) expect(ls.some((l) => l.includes(star) && /tọa thủ|chiếu từ/.test(l)), star).toBe(true);
      expect(ls.some((l) => l.startsWith("Tử Vi") && l.endsWith("tọa thủ"))).toBe(true);
    }
    expect(found).toBe(true);
  }, 120_000);
});

describe("matcher D1 + phiên bản", () => {
  beforeAll(() => {
    db = new FakeD1();
    db.exec(readFileSync(resolve(__dirname, "../migrations/0002_knowledge.sql"), "utf8"));
    invalidateCachCucCache();
  });

  it("D1 giữ ly_do_loai của mọi luật kinh điển; matcher trả kèm evidence và ly_do_loai", async () => {
    expect(db.get("select count(*) as n from tuvi_cach_cuc where tier = 'kinh_dien' and (ly_do_loai is null or length(ly_do_loai) < 20)")?.n).toBe(0);
    const got = await findMatchingCachCucForPalace(A1996, "Sửu");
    const m = got.find((x) => x.name === "Cung VCD Dac Tam Khong Tam Hop")!;
    expect(m).toBeTruthy();
    expect(m.branch).toBe("Sửu");
    expect(m.evidence.slice(0, 4)).toEqual([
      "cung Quan Lộc (Sửu) vô chính diệu",
      "Thiên Không tọa thủ",
      "Triệt chiếu từ Tài Bạch (Tỵ, tam hợp)",
      "Tuần chiếu từ Mệnh (Dậu, tam hợp)",
    ]);
    expect(m.ly_do_loai).toContain("lyso.vn 2010");
    const tat = await findMatchingCachCucForPalace(TAT_VCD_TUAN, palaceOf(TAT_VCD_TUAN, "Tật Ách").earthlyBranch);
    // Dạng vô chính diệu cụ thể hơn nên thay dạng thường (cach-cuc-dedup.ts); tên dạng thường nằm ở `merged`.
    const tatVcd = tat.find((x) => x.name === TAT_VCD)!;
    expect(tatVcd).toBeTruthy();
    expect(tat.map((x) => x.name)).not.toContain(TAT);
    expect(tatVcd.merged?.join(" ")).toContain("Tuần, Triệt án ngữ cung Tật Ách");
  });

  it("KNOWLEDGE_VERSION và PROMPT_VERSION đã tăng", () => {
    expect(KNOWLEDGE_VERSION).toBe("k29");
    expect(PROMPT_VERSION).toBe("p7.18-tam-khong-phan-vi");
  });
});
