/**
 * Sao lưu (Tân Biên, Phần 3 mục 4) + các lớp vận gặp nhau (src/lib/interpretation/period-layers.ts).
 */
import { describe, expect, it } from "vitest";
import { computeAstrolabe, resolvePeriod, resolveYearlyExtras, type Astrolabe, type BirthInput, type PeriodKind } from "@/lib/iztro-service";
import { BRANCHES, luuSao } from "@/lib/viet-stars";
import { buildPeriodLayers } from "@/lib/interpretation/period-layers";
import { buildPeriodKnowledgePack } from "@/lib/interpretation/period-pack";
import { buildPeriodSynthesisUserPrompt } from "@/lib/server/synthesis-prompt";
import { buildCacheKey, type ValidatedParams } from "@/lib/server/build-payload";
import { PROMPT_VERSION } from "@/lib/llm-cache";

const STEMS = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"];
const chart = (date: string, gender: BirthInput["gender"] = "male", timeIndex = 2) => computeAstrolabe({ name: "t", date, timeIndex, gender, calendar: "solar" });
const layers = (a: Astrolabe, kind: PeriodKind, year: number) => buildPeriodLayers(a, resolvePeriod(a, kind, new Date(`${year}-06-15`)));
const at = (stem: string, branch: string) => Object.fromEntries(luuSao(stem, branch).map((s) => [s.name, s.branch]));

describe("sao lưu theo Tân Biên", () => {
  it("đúng 9 sao và khớp các thí dụ trong sách", () => {
    const at2 = at("Ất", "Mùi");
    expect(Object.keys(at2)).toEqual(["Thái Tuế", "Tang Môn", "Bạch Hổ", "Thiên Khốc", "Thiên Hư", "Lộc Tồn", "Kình Dương", "Đà La", "Thiên Mã"]);
    expect(at2).toMatchObject({ "Thái Tuế": "Mùi", "Tang Môn": "Dậu", "Bạch Hổ": "Mão", "Thiên Khốc": "Hợi", "Thiên Hư": "Sửu", "Lộc Tồn": "Mão", "Kình Dương": "Thìn", "Đà La": "Dần" });
    expect(at("Giáp", "Tý")["Thiên Mã"]).toBe("Dần");
  });

  it("đủ 60 năm: sao lưu của năm sinh trùng chỗ sao cố định cùng tên trên lá số", () => {
    for (let y = 1960; y < 2020; y++) {
      const a = chart(`${y}-06-15`);
      const luu = luuSao(STEMS[(y - 4) % 10], BRANCHES[(y - 4) % 12]);
      expect(luu).toHaveLength(9);
      for (const s of luu) {
        const p = a.palaces.find((x) => x.earthlyBranch === s.branch)!;
        const names = [...p.minorStars, ...p.adjectiveStars].map((x) => x.name as string).concat(String((p as { suiqian12?: string }).suiqian12));
        expect(names, `${y} ${s.name} ${s.branch}`).toContain(s.name);
      }
    }
  });

  it("lá số Lưu niên hiện đủ 9 sao, tên Việt, không còn tên iztro", () => {
    const all = [...resolveYearlyExtras(chart("1990-06-15"), new Date("2026-06-15")).values()].flatMap((x) => x.luuSao);
    expect(all).toHaveLength(9);
    expect(all).toContain("Thái Tuế");
    expect(all).not.toContain("Tuế Kiện");
  });
});

describe("các lớp vận gặp nhau", () => {
  const a = chart("1990-06-15"); // Canh Ngọ: Lộc Tồn + Thiên Mã ở Thân, Kình Dương Dậu, Đà La Mùi

  it("năm cùng can (2030 Canh Tuất): Lộc, Mã, Kình, Đà lưu gặp lại sao cố định", () => {
    const t = layers(a, "yearly", 2030).meetings;
    const find = (title: string) => t.find((m) => m.title === title);
    expect(find("Lưu Lộc Tồn gặp Lộc Tồn, Thiên Mã")).toMatchObject({ branch: "Thân", palace: "Quan Lộc", tone: "nang" });
    expect(find("Lưu Thiên Mã gặp Thiên Mã, Lộc Tồn")).toMatchObject({ branch: "Thân", tone: "nang" });
    expect(find("Lưu Thiên Mã gặp Lưu Lộc Tồn")).toMatchObject({ branch: "Thân", tone: "nang" });
    expect(find("Lưu Kình Dương gặp Kình Dương")).toMatchObject({ branch: "Dậu", tone: "nen" });
    expect(find("Lưu Đà La gặp Đà La")).toMatchObject({ branch: "Mùi", tone: "nen" });
    // Cùng can Canh: Thiên Đồng hóa Kỵ ở cả hai lớp.
    expect(t.find((m) => m.title.includes("Hóa Kỵ Lưu niên (Thiên Đồng)"))).toMatchObject({ branch: "Sửu", tone: "nen" });
  });

  it("Hóa của năm gặp cả Hóa Bản Mệnh lẫn Hóa Đại hạn; xem Đại hạn thì chỉ so với Bản Mệnh", () => {
    const seen = { yearly: "", decadal: "" };
    for (let y = 2024; y < 2034; y++) seen.yearly += layers(a, "yearly", y).meetings.map((m) => m.title).join("|");
    for (let y = 1994; y < 2070; y += 10) seen.decadal += layers(a, "decadal", y).meetings.map((m) => m.title).join("|");
    expect(seen.yearly).toMatch(/Lưu niên \([^)]+\) gặp .*Đại hạn/);
    expect(seen.yearly).toMatch(/Lưu niên \([^)]+\) gặp .*Bản Mệnh/);
    expect(seen.decadal).toMatch(/Đại hạn \([^)]+\) gặp .*Bản Mệnh/);
    expect(seen.decadal).not.toContain("Lưu ");
  });

  it("chưa tới tuổi khởi hạn thì không có lớp Đại hạn; Bản Mệnh thì rỗng", () => {
    const kid = chart("2024-06-15"); // Thổ/Mộc cục: Đại hạn đầu bắt đầu từ 3 tuổi
    expect(Math.min(...kid.palaces.map((p) => p.decadal.range[0]))).toBeGreaterThan(2);
    expect(JSON.stringify(layers(kid, "yearly", 2025))).not.toContain("Đại hạn");
    expect(layers(a, "natal", 2026)).toEqual({ luuSao: [], meetings: [] });
  });

  it("mỗi luật sao lưu đều có lá số thật để khớp (không luật nào chết vì sai tên sao)", () => {
    const want = ["Tang Môn>Tang Môn", "Bạch Hổ>Bạch Hổ", "Thiên Khốc>Thiên Khốc", "Thiên Hư>Thiên Hư", "Kình Dương>Kình Dương", "Đà La>Đà La", "Kình Dương>Thất Sát", "Đà La>Thất Sát",
      "Lộc Tồn>Lộc Tồn", "Lộc Tồn>Thiên Mã", "Lộc Tồn>Địa Không", "Lộc Tồn>Địa Kiếp", "Lộc Tồn>Đại Hao", "Lộc Tồn>Tiểu Hao", "Thiên Mã>Thiên Mã", "Thiên Mã>Lộc Tồn", "Thiên Mã>Tuần", "Thiên Mã>Triệt", "Thiên Mã>Lưu Lộc Tồn"];
    const left = new Set(want.map((w) => `Lưu ${w}`));
    // Dừng ngay khi đủ, để test không chạm hạn 5 giây lúc máy bận.
    for (let y = 1960; y < 2000 && left.size; y++) for (const v of [2026, 2030, 2033]) for (const m of layers(chart(`${y}-06-15`, "male", y % 12), "yearly", v).meetings) {
      const [luu, met] = m.title.split(" gặp ");
      for (const s of (met ?? "").split(", ")) left.delete(`${luu}>${s}`);
    }
    expect([...left]).toEqual([]);
  });

  it("quét nhiều lá số: Kỵ gặp Kỵ luôn là Nén, không Hóa Kỵ luôn là Nâng, mọi cung đều có tên", () => {
    for (let y = 1950; y < 2010; y += 3) {
      const c = chart(`${y}-0${(y % 9) + 1}-11`, y % 2 ? "male" : "female");
      for (const kind of ["decadal", "yearly", "ageYearly"] as const) {
        for (const m of layers(c, kind, 2027).meetings) {
          expect(m.palace).toBeTruthy();
          if (!m.title.startsWith("Hóa")) continue;
          const ky = m.title.split("Hóa Kỵ").length - 1;
          expect(m.tone).toBe(ky >= 2 ? "nen" : ky ? "hai-chieu" : "nang");
        }
      }
    }
  });
});

describe("dữ liệu gửi đi để viết bài Vận hạn", () => {
  const a = chart("1990-06-15");
  const prompt = (kind: PeriodKind, year: number) => {
    const period = resolvePeriod(a, kind, new Date(`${year}-06-15`));
    return buildPeriodSynthesisUserPrompt(buildPeriodKnowledgePack({ astrolabe: a, period }), a, period);
  };

  it("Lưu niên có đủ 9 sao lưu và mọi chỗ gặp nhau", () => {
    const p = prompt("yearly", 2030);
    for (const s of luuSao("Canh", "Tuất")) expect(p).toMatch(new RegExp(`Lưu ${s.name} tại \\[[^|]+\\|${s.branch}\\]`));
    for (const m of layers(a, "yearly", 2030).meetings) expect(p).toContain(m.title);
  });

  it("Đại hạn không có khối sao lưu", () => {
    expect(prompt("decadal", 2030)).not.toContain("═══ SAO LƯU");
    expect(prompt("decadal", 2030)).toContain("═══ CÁC LỚP VẬN GẶP NHAU ═══");
  });

  it("chỉ bài Vận hạn đổi khoá lưu, bài cung và khía cạnh giữ khoá cũ", () => {
    const key = (scope: string) => buildCacheKey({ scope, frame: "nature", layer: "tamly", periodKind: "yearly" } as ValidatedParams, "c", "x").split("|")[0];
    expect(key("period-synthesis")).not.toBe(PROMPT_VERSION);
    for (const s of ["palace-synthesis", "overview-synthesis", "chart-frame-synthesis", "star"]) expect(key(s)).toBe(PROMPT_VERSION);
  });
});
