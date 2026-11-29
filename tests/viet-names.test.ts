import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { computeAstrolabe, resolveTrietTuanPairs, type BirthInput } from "@/lib/iztro-service";
import { IZTRO_ONLY_NAMES } from "@/lib/viet-names";
import { VIET_BRIGHTNESS } from "@/lib/viet-brightness";

const BR = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];
const chart = (date: string, gender: "male" | "female", timeIndex: number): BirthInput =>
  ({ name: "x", gender, calendar: "solar", date, timeIndex });

const SAMPLES: ReturnType<typeof computeAstrolabe>[] = [];
for (let y = 1950; y <= 2010; y += 1) {
  for (const g of ["male", "female"] as const) {
    SAMPLES.push(computeAstrolabe(chart(`${y}-${(y % 12) + 1}-${(y % 27) + 1}`, g, y % 13)));
  }
}
const starsOf = (p: (typeof SAMPLES)[number]["palaces"][number]) => [...p.majorStars, ...p.minorStars, ...p.adjectiveStars];
type Rings = { changsheng12: string; boshi12: string; jiangqian12: string; suiqian12: string };

const CONTENT_STARS = new Set(
  fs.readFileSync(path.resolve(__dirname, "../content/stars.jsonl"), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l).name),
);

describe("Tên sao phái Việt", () => {
  it(`không lá số nào còn tên iztro cũ (${SAMPLES.length} lá số)`, () => {
    for (const a of SAMPLES) {
      for (const p of a.palaces) {
        const r = p as unknown as Rings;
        const names = [...starsOf(p).map((s) => s.name as string), r.changsheng12, r.boshi12, r.jiangqian12, r.suiqian12];
        for (const old of IZTRO_ONLY_NAMES) expect(names).not.toContain(old);
        expect(names).not.toContain("Tuế Kiện");
      }
    }
  });

  it("vòng Thái Tuế đủ 12 tên phái Việt, vòng Tràng Sinh và Bác Sĩ đúng tên", () => {
    const SUI = ["Thái Tuế", "Thiếu Dương", "Tang Môn", "Thiếu Âm", "Quan Phù", "Tử Phù", "Tuế Phá", "Long Đức", "Bạch Hổ", "Phúc Đức", "Điếu Khách", "Trực Phù"];
    const CS = ["Tràng Sinh", "Mộc Dục", "Quan Đới", "Lâm Quan", "Đế Vượng", "Suy", "Bệnh", "Tử", "Mộ", "Tuyệt", "Thai", "Dưỡng"];
    const BS = ["Bác Sĩ", "Lực Sĩ", "Thanh Long", "Tiểu Hao", "Tướng Quân", "Tấu Thư", "Phi Liêm", "Hỷ Thần", "Bệnh Phù", "Đại Hao", "Phục Binh", "Quan Phủ"];
    for (const a of SAMPLES) {
      const rings = a.palaces.map((p) => p as unknown as Rings);
      expect(rings.map((r) => r.suiqian12).sort()).toEqual([...SUI].sort());
      expect(rings.map((r) => r.changsheng12).sort()).toEqual([...CS].sort());
      expect(rings.map((r) => r.boshi12).sort()).toEqual([...BS].sort());
    }
  });

  it("Đào Hoa (iztro Hàm Trì) an theo tam hợp chi năm: Thân Tý Thìn → Dậu, Dần Ngọ Tuất → Mão, Tỵ Dậu Sửu → Ngọ, Hợi Mão Mùi → Tý", () => {
    const RULE: Record<string, string> = { Thân: "Dậu", Tý: "Dậu", Thìn: "Dậu", Dần: "Mão", Ngọ: "Mão", Tuất: "Mão", Tỵ: "Ngọ", Dậu: "Ngọ", Sửu: "Ngọ", Hợi: "Tý", Mão: "Tý", Mùi: "Tý" };
    for (let y = 1984; y < 1996; y++) {
      const a = computeAstrolabe(chart(`${y}-7-15`, "male", 2));
      const yearBranch = BR[(y - 1984 + 0) % 12];
      const where = a.palaces.filter((p) => p.adjectiveStars.some((s) => (s.name as string) === "Đào Hoa")).map((p) => p.earthlyBranch);
      expect(where).toEqual([RULE[yearBranch]]);
    }
  });

  it("Triệt và Tuần mỗi sao ở đúng 2 cung kề (cặp dương–âm), khớp resolveTrietTuanPairs", () => {
    for (const a of SAMPLES) {
      for (const name of ["Triệt", "Tuần"]) {
        const bs = a.palaces.filter((p) => p.adjectiveStars.some((s) => (s.name as string) === name)).map((p) => BR.indexOf(p.earthlyBranch)).sort((x, y) => x - y);
        expect(bs).toHaveLength(2);
        expect(bs[1] - bs[0]).toBe(1);
        expect(bs[0] % 2).toBe(0); // cặp bắt đầu ở chi dương: Tý-Sửu, Dần-Mão, …
      }
      const pairs = resolveTrietTuanPairs(a);
      expect(pairs.triet?.branches).toHaveLength(2);
      expect(pairs.tuan?.branches).toHaveLength(2);
    }
  });

  // Sao Tân Biên mới thêm ở viet-stars.ts (applyTtlAnSao) — CHƯA có bài trong content/stars.jsonl. Người tích hợp viết
  // nội dung (rồi `npm run content:build`) và XÓA danh sách này.
  const TTL_STARS_PENDING_CONTENT = new Set(["Thiên Y", "Thiên Giải", "Địa Giải", "Lưu Niên Văn Tinh", "Đẩu Quân", "Thiên La", "Địa Võng"]);
  it("mọi sao trên lá số đều có nội dung trong content/stars.jsonl", () => {
    const missing = new Set<string>();
    for (const a of SAMPLES) for (const p of a.palaces) for (const s of starsOf(p)) if (!CONTENT_STARS.has(s.name) && !TTL_STARS_PENDING_CONTENT.has(s.name)) missing.add(s.name);
    expect([...missing]).toEqual([]);
  });
});

describe("Độ sáng phái Việt", () => {
  it("Thiên Lương tại Dậu là Hãm (iztro phái Trung ghi Đắc)", () => {
    const a = SAMPLES.find((x) => x.palaces.some((p) => p.earthlyBranch === "Dậu" && p.majorStars.some((s) => s.name === "Thiên Lương")))!;
    expect(a).toBeTruthy();
    const s = a.palaces.find((p) => p.earthlyBranch === "Dậu")!.majorStars.find((x) => x.name === "Thiên Lương")!;
    expect(s.brightness).toBe("Hãm");
  });

  it("mọi chính tinh + phụ tinh chính mang đúng độ sáng bảng phái Việt; không còn thang 7 cấp (Lợi/Bất/Hạn)", () => {
    let checked = 0;
    for (const a of SAMPLES) {
      for (const p of a.palaces) {
        for (const s of [...p.majorStars, ...p.minorStars]) {
          const want = VIET_BRIGHTNESS[s.name]?.[p.earthlyBranch];
          if (want) { expect(s.brightness).toBe(want); checked++; }
          if (p.majorStars.includes(s)) expect(["Lợi", "Bất", "Hạn"]).not.toContain(s.brightness);
        }
      }
    }
    expect(checked).toBeGreaterThan(SAMPLES.length * 14);
  });

  it("bảng phái Việt có đủ 14 chính tinh × 12 chi", () => {
    const MAJOR = ["Tử Vi", "Thiên Cơ", "Thái Dương", "Vũ Khúc", "Thiên Đồng", "Liêm Trinh", "Thiên Phủ", "Thái Âm", "Tham Lang", "Cự Môn", "Thiên Tướng", "Thiên Lương", "Thất Sát", "Phá Quân"];
    for (const m of MAJOR) expect(Object.keys(VIET_BRIGHTNESS[m] ?? {}).sort()).toEqual([...BR].sort());
  });
});
