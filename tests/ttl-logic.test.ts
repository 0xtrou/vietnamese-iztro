import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { computeAstrolabe, resolveTrietTuanPairs, type Astrolabe } from "@/lib/iztro-service";
import { buildChartStars, type ChartStars } from "@/lib/interpretation/chart-stars";
import { detectClusters } from "@/lib/interpretation/clusters";
import { detectAxis } from "@/lib/interpretation/axes";
import { detectTriangle } from "@/lib/interpretation/triangles";
import { detectSpecialPatterns, matchSatPhaTham, matchTuPhuVuTuong } from "@/lib/interpretation/special-patterns";
import { descriptionOf } from "@/lib/star-descriptions";

// Nguồn: Vân Đằng Thái Thứ Lang, Tử Vi Đẩu Số Tân Biên (Sài Gòn 1956):
// mục 3 "Đặc tính các sao", mục 4 (Mệnh Thân), 11.1.10 (Tuần Triệt ở Tật Ách), phần 3 mục 3.2.48 – 3.2.49 (Tuần, Triệt).

const BRANCHES = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];
const chartOf = (year: number, timeIndex = 3): Astrolabe =>
  computeAstrolabe({ date: `${year}-6-15`, timeIndex, gender: "male", calendar: "solar" } as never);

describe("Tử Phủ Vũ Tướng: bốn sao Tử Vi, Thiên Phủ, Vũ Khúc, Thiên Tướng (không Liêm)", () => {
  it("đủ bốn sao là khớp", () => {
    expect(matchTuPhuVuTuong(new Set(["Tử Vi", "Thiên Phủ", "Vũ Khúc", "Thiên Tướng"]))).toBe(true);
  });
  it("thiếu một sao trong bốn thì không khớp dù có Liêm Trinh (trước đây 4/5 có Liêm vẫn khớp)", () => {
    expect(matchTuPhuVuTuong(new Set(["Tử Vi", "Thiên Phủ", "Vũ Khúc", "Liêm Trinh"]))).toBe(false);
    expect(matchTuPhuVuTuong(new Set(["Tử Vi", "Thiên Phủ", "Thiên Tướng", "Liêm Trinh"]))).toBe(false);
  });
  it("trên lá số thật, mẫu bắt được khi đủ Tử Phủ Vũ Tướng trong vòng tam hợp, hoặc Tử Vi tọa Mệnh gặp đủ bộ trong tam phương tứ chính", () => {
    let hits = 0;
    for (let y = 1960; y < 2020; y++) {
      for (const t of [0, 3, 6, 9]) {
        const a = chartOf(y, t);
        const menh = a.palaces.find((p) => p.name === "Mệnh")!;
        const m = detectSpecialPatterns(a, menh.earthlyBranch).find((x) => x.id === "tu-phu-vu-tuong");
        if (m) {
          hits++;
          const tuToa = menh.majorStars.some((st: { name: string }) => st.name === "Tử Vi");
          expect(m.evidence.includes("trong vòng tam hợp") || (tuToa && m.evidence.includes("Tử Vi tọa thủ cung Mệnh"))).toBe(true);
        }
      }
    }
    expect(hits).toBeGreaterThan(0);
  }, 60_000);
});

describe("Sát Phá Tham triều Mệnh: cả ba sao trong tam phương tứ chính", () => {
  it("cần đủ ba", () => {
    expect(matchSatPhaTham(new Set(["Thất Sát", "Phá Quân", "Tham Lang"]))).toBe(true);
    expect(matchSatPhaTham(new Set(["Thất Sát", "Phá Quân"]))).toBe(false);
  });
});

describe("Tứ Linh theo Tân Biên: Hoa Cái gặp Hổ, Long, Phượng", () => {
  const mk = (stars: string[]): ChartStars => {
    const m: ChartStars = new Map(BRANCHES.map((b) => [b, new Set<string>()]));
    // Long Trì ở Dần (cung đang xem), ba sao còn lại rải trong tam phương tứ chính của Dần (Ngọ, Tuất, Thân).
    const where = ["Dần", "Ngọ", "Tuất", "Thân"];
    stars.forEach((s, i) => m.get(where[i])!.add(s));
    return m;
  };
  it("đủ bốn sao (Long Trì, Phượng Các, Bạch Hổ, Hoa Cái) thì nhận cụm", () => {
    const ids = detectClusters(mk(["Long Trì", "Phượng Các", "Bạch Hổ", "Hoa Cái"]), "Dần").map((c) => c.id);
    expect(ids).toContain("tu-linh");
  });
  it("thiếu Hoa Cái hoặc thiếu bất kỳ sao nào thì không (trước đây 3/4 vẫn nhận)", () => {
    expect(detectClusters(mk(["Long Trì", "Phượng Các", "Bạch Hổ"]), "Dần").map((c) => c.id)).not.toContain("tu-linh");
    expect(detectClusters(mk(["Long Trì", "Phượng Các", "Hoa Cái"]), "Dần").map((c) => c.id)).not.toContain("tu-linh");
  });
  it("không còn luật 'Tứ Linh chầu Thái Tuế' (Tân Biên không neo vào Thái Tuế)", () => {
    for (let y = 1960; y < 2000; y++) {
      const a = chartOf(y);
      for (const p of a.palaces) {
        expect(detectSpecialPatterns(a, p.earthlyBranch).map((x) => x.id)).not.toContain("tu-linh-chau-thai-tue");
      }
    }
  }, 60_000);
});

describe("Triệt ở Mệnh / Tật Ách theo Tân Biên", () => {
  it("Triệt ở Mệnh: evidence phân biệt Mệnh vô chính diệu và có chính tinh; văn bản nêu mốc 30 tuổi", () => {
    let vo = 0, co = 0;
    for (let y = 1950; y < 2030 && (vo === 0 || co === 0); y++) {
      for (let t = 0; t < 12; t++) {
        const a = chartOf(y, t);
        const menh = a.palaces.find((p) => p.name === "Mệnh")!;
        const m = detectSpecialPatterns(a, menh.earthlyBranch).find((x) => x.id === "triet-o-menh");
        if (!m) continue;
        expect(m.layers.truyenthong!.body).toContain("30 tuổi");
        if (menh.majorStars.length === 0) { vo++; expect(m.evidence).toContain("vô chính diệu"); }
        else { co++; expect(m.evidence).toContain("chính tinh"); expect(m.evidence).not.toContain("vô chính diệu"); }
      }
    }
    expect(vo).toBeGreaterThan(0);
    expect(co).toBeGreaterThan(0);
  }, 60_000);
  it("Tuần hoặc Triệt ở Tật Ách: đọc là cứu giải (11.1.10), không còn 'đến và đi đột ngột'", () => {
    let found = false;
    for (let y = 1950; y < 2030 && !found; y++) {
      for (let t = 0; t < 12 && !found; t++) {
        const a = chartOf(y, t);
        const tat = a.palaces.find((p) => p.name === "Tật Ách")!;
        const m = detectSpecialPatterns(a, tat.earthlyBranch).find((x) => x.id === "tuan-triet-o-tat");
        if (!m) continue;
        found = true;
        expect(m.layers.truyenthong!.body).toContain("cứu giải");
        expect(m.layers.truyenthong!.body).not.toContain("đột ngột");
      }
    }
    expect(found).toBe(true);
  }, 60_000);
  it("La Võng dùng nghĩa của Tân Biên: kìm hãm, ngăn trở công việc", () => {
    const a = chartOf(1990);
    const tuat = detectSpecialPatterns(a, "Tuất").find((x) => x.id === "la-vong")!;
    expect(tuat.layers.truyenthong!.body).toContain("ngăn trở");
    expect(tuat.evidence).toContain("Địa Võng");
  });
});

describe("Tuần / Triệt đặt đúng cặp cung theo bảng Tân Biên (8.37)", () => {
  // Triệt theo Can năm sinh; Tuần theo tuần Giáp của năm sinh.
  const TRIET: Record<string, [string, string]> = {
    Giáp: ["Thân", "Dậu"], Kỷ: ["Thân", "Dậu"], Ất: ["Ngọ", "Mùi"], Canh: ["Ngọ", "Mùi"],
    Bính: ["Thìn", "Tỵ"], Tân: ["Thìn", "Tỵ"], Đinh: ["Dần", "Mão"], Nhâm: ["Dần", "Mão"],
    Mậu: ["Tý", "Sửu"], Quý: ["Tý", "Sửu"],
  };
  const STEMS = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"];
  const TUAN = [["Tuất", "Hợi"], ["Thân", "Dậu"], ["Ngọ", "Mùi"], ["Thìn", "Tỵ"], ["Dần", "Mão"], ["Tý", "Sửu"]]; // Giáp Tý, Tuất, Thân, Ngọ, Thìn, Dần
  const sameSet = (a: string[], b: string[]) => [...a].sort().join() === [...b].sort().join();

  for (let i = 0; i < 60; i++) {
    const year = 1984 + i; // 1984 = Giáp Tý
    const stem = STEMS[i % 10];
    const tuanIdx = Math.floor((i % 60) / 10);
    it(`${stem} ${BRANCHES[i % 12]} (${year})`, () => {
      const { triet, tuan } = resolveTrietTuanPairs(chartOf(year));
      expect(sameSet(triet!.branches, TRIET[stem])).toBe(true);
      expect(sameSet(tuan!.branches, TUAN[tuanIdx])).toBe(true);
    });
  }
});

describe("Trục và tam hợp đúng hình học 12 cung", () => {
  const ORDER = ["Mệnh", "Phụ Mẫu", "Phúc Đức", "Điền Trạch", "Quan Lộc", "Nô Bộc", "Thiên Di", "Tật Ách", "Tài Bạch", "Tử Nữ", "Phu Thê", "Huynh Đệ"];
  it("tên cung của iztro khớp thứ tự Mệnh, Phụ Mẫu, Phúc Đức… theo chiều tăng của chi", () => {
    const a = chartOf(1990);
    const m = BRANCHES.indexOf(a.palaces.find((p) => p.name === "Mệnh")!.earthlyBranch);
    for (let k = 0; k < 12; k++) {
      const name = a.palaces.find((p) => p.earthlyBranch === BRANCHES[(m + k) % 12])!.name;
      expect(name).toBe(ORDER[k]);
    }
  });
  it("6 trục đối cung: cung đối cách 6 vị trí", () => {
    for (const name of ORDER) {
      const ax = detectAxis(name)!;
      expect(ORDER.indexOf(ax.oppositePalace)).toBe((ORDER.indexOf(name) + 6) % 12);
    }
  });
  it("4 vòng tam hợp: ba cung cách nhau 4 vị trí", () => {
    for (const name of ORDER) {
      const tri = detectTriangle(name)!;
      const idx = tri.palaces.map((p) => ORDER.indexOf(p)).sort((x, y) => x - y);
      const base = idx[0];
      expect(idx).toEqual([base, base + 4, base + 8]);
    }
  });
});

describe("Không còn nhánh phụ thuộc độ sáng phụ tinh trong cụm/trục/tam hợp", () => {
  for (const f of ["clusters", "axes", "triangles"]) {
    it(`${f}.ts không dùng thang Miếu/Vượng/Bình cho phụ tinh`, () => {
      const src = readFileSync(`src/lib/interpretation/${f}.ts`, "utf8");
      expect(src).not.toMatch(/\b(Miếu|Vượng|Bình hòa)\b/);
      expect(src).not.toMatch(/brightness/i);
    });
  }
  it("detectClusters chạy trên mọi cung của lá số mà không cần độ sáng", () => {
    const a = chartOf(1995);
    const chart = buildChartStars(a);
    for (const b of BRANCHES) expect(Array.isArray(detectClusters(chart, b))).toBe(true);
  });
});

describe("Mô tả sao (star-descriptions) theo Tân Biên", () => {
  it("có mô tả cho các sao phái Việt trước đây thiếu", () => {
    for (const n of [
      "Thiên Y", "Thiên Giải", "Địa Giải", "Lưu Niên Văn Tinh", "Đẩu Quân", "Thiên La", "Địa Võng", "Lưu Hà",
      "Thiếu Dương", "Thiếu Âm", "Tử Phù", "Tuế Phá", "Trực Phù", "Hoa Cái", "Kiếp Sát",
      "Bác Sĩ", "Lực Sĩ", "Hỷ Thần", "Nguyệt Đức", "Quốc Ấn", "Thiên Không", "Đường Phù",
    ]) expect(descriptionOf(n), n).not.toBeNull();
  });
  it("Tử Vi: Hợi Tý Mão Dậu là Bình hòa, không có Hãm", () => {
    const n = descriptionOf("Tử Vi")!.brightnessNote!;
    expect(n).toContain("Bình hòa (Hợi, Tý, Mão, Dậu)");
    expect(n).not.toMatch(/Hãm[^ ]*:/);
  });
  it("Thái Dương, Thái Âm, Thiên Lương: dải cung đúng mục 3.5, 3.8, 3.12", () => {
    expect(descriptionOf("Thái Dương")!.brightnessNote).toContain("Miếu (Tỵ, Ngọ)");
    expect(descriptionOf("Thái Dương")!.brightnessNote).toContain("Hãm (Thân, Dậu, Tuất, Hợi, Tý)");
    expect(descriptionOf("Thái Âm")!.brightnessNote).toContain("Miếu (Dậu, Tuất, Hợi)");
    expect(descriptionOf("Thái Âm")!.brightnessNote).toContain("Hãm (Dần, Mão, Thìn, Tỵ, Ngọ)");
    expect(descriptionOf("Thiên Lương")!.brightnessNote).toContain("Hãm (Dậu, Tỵ, Hợi)");
  });
  it("phụ tinh chỉ có Đắc/Hãm", () => {
    for (const n of ["Văn Xương", "Văn Khúc", "Hỏa Tinh", "Linh Tinh", "Kình Dương", "Đà La"]) {
      const note = descriptionOf(n)!.brightnessNote!;
      expect(note, n).toMatch(/Đắc \(/);
      expect(note, n).not.toMatch(/Miếu|Vượng|Bình/);
    }
  });
  it("sửa các câu sai thực tế: Điếu Khách, Lưu Hà, Hoa Cái, Thiên Tài", () => {
    expect(descriptionOf("Điếu Khách")!.tendencies).toContain("khoe khoang");
    expect(descriptionOf("Điếu Khách")!.tendencies).not.toContain("an ủi");
    expect(descriptionOf("Lưu Hà")!.tendencies).toContain("gây tai họa");
    expect(descriptionOf("Lưu Hà")!.tendencies).not.toContain("trợ ngầm");
    expect(descriptionOf("Hoa Cái")!.essence).toContain("uy nghi");
    expect(descriptionOf("Thiên Tài")!.tendencies).toContain("giảm bớt");
  });
});
