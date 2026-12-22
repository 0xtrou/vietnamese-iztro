import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { computeAstrolabe, resolvePeriod } from "@/lib/iztro-service";
import { buildChartCenterInfo } from "@/lib/chart-center-info";
import type { CanXuongPoem, CanXuongReading } from "@/lib/can-xuong-interpretation";
import { buildKnowledgeIndex, type KnowledgeDump, type LaiNhanRow } from "@/lib/interpretation/knowledge-types";
import { buildPalaceKnowledgePack } from "@/lib/interpretation/knowledge-pack";
import { buildChartFrameSynthesisUserPrompt, buildPalaceSynthesisUserPrompt } from "@/lib/server/synthesis-prompt";
import { laiNhanCung } from "@/lib/lai-nhan";
import { CAN_XUONG_CA } from "@/lib/can-xuong-ca";
import { calculateCanXuongFromBirthInput } from "@/lib/can-xuong";

describe("Lai Nhân cung + câu ca cân xương ở ô trung tâm", () => {
  it("1996-09-21 Tý sớm nam (Bính Tý): Lai Nhân cung ở Thân", () => {
    const a = computeAstrolabe({ name: "x", gender: "male", calendar: "solar", date: "1996-9-21", timeIndex: 0 });
    const l = laiNhanCung(a)!;
    expect(l.stem).toBe("Bính");
    expect(l.branch).toBe("Thân");
  });
  it("can năm lặp ở Tý/Sửu thì lấy cung chính (không phải Tý, Sửu); can cung luôn trùng can năm", () => {
    for (const y of [1990, 1991, 1992, 1993, 1994, 1995, 1996, 1997, 1998, 1999]) {
      const a = computeAstrolabe({ name: "x", gender: "female", calendar: "solar", date: `${y}-6-15`, timeIndex: 3 });
      const l = laiNhanCung(a)!;
      expect(a.palaces.find((p) => p.earthlyBranch === l.branch)!.heavenlyStem).toBe(l.stem);
      expect(["Tý", "Sửu"]).not.toContain(l.branch);
    }
  });
  it("mọi số chỉ trong bảng cân xương (21–71) đều có câu ca", () => {
    for (let c = 21; c <= 71; c++) {
      expect(CAN_XUONG_CA[c]?.ca.length, String(c)).toBeGreaterThan(10);
      expect(CAN_XUONG_CA[c].caNu.length, String(c)).toBeGreaterThan(10);
      expect(CAN_XUONG_CA[c].ca, `${c}: lời ca phải là tiếng Việt / Hán-Việt, không chữ Hán`).not.toMatch(/[\u4e00-\u9fff]/);
    }
    const r = calculateCanXuongFromBirthInput({ name: "x", gender: "male", calendar: "solar", date: "1996-9-21", timeIndex: 0 });
    expect(CAN_XUONG_CA[r.totalChi]).toBeTruthy();
  });
});

describe("kho bài ca và Lai Nhân + khối đưa vào prompt", () => {
  const rows = (f: string) => readFileSync(resolve(__dirname, `../content/${f}.jsonl`), "utf8").trim().split("\n").map((l) => JSON.parse(l));
  const poems = rows("can_xuong_poems") as CanXuongPoem[];
  const laiNhan = rows("lai_nhan") as LaiNhanRow[];
  const input = { name: "x", gender: "female", calendar: "solar", date: "1988-3-2", timeIndex: 7 } as const;
  const a = computeAstrolabe(input);
  const index = buildKnowledgeIndex({ laiNhan } as unknown as KnowledgeDump);
  const at = laiNhanCung(a)!;
  const row = laiNhan.find((r) => r.key === at.name)!;

  it("102 bài: 51 mức × nam / nữ, mỗi bài 4 câu 7 chữ có nghĩa, không chữ Hán", () => {
    expect(new Set(poems.map((p) => `${p.total_chi}|${p.gender}`)).size).toBe(102);
    for (const p of poems) {
      expect(p.lines_han_viet.map((l) => l.replace(/[,.;:!?]/g, "").trim().split(/\s+/).length), `${p.total_chi} ${p.gender}`).toEqual([7, 7, 7, 7]);
      expect(p.lines_vi.filter(Boolean)).toHaveLength(4);
      expect(JSON.stringify([p.lines_han_viet, p.lines_vi, p.summary_vi])).not.toMatch(/[\u4e00-\u9fff]/);
    }
  });
  it("51 bài đọc cho nữ: đủ mức, đúng độ dài, mở từ chính mức của mình, không lộ chữ Hán", () => {
    const nu = rows("can_xuong_nu") as Array<Record<"observation_text" | "light_side" | "shadow_side" | "observation_hint", string> & { total_chi: number; themes: string[] }>;
    expect(nu.map((r) => r.total_chi)).toEqual(Array.from({ length: 51 }, (_, i) => i + 21));
    const range = { observation_text: [500, 1200], light_side: [150, 600], shadow_side: [150, 600], observation_hint: [80, 300] } as const;
    for (const r of nu) {
      for (const [k, [min, max]] of Object.entries(range)) {
        const v = r[k as keyof typeof range];
        expect(v.length, `${r.total_chi}.${k}`).toBeGreaterThanOrEqual(min);
        expect(v.length, `${r.total_chi}.${k}`).toBeLessThanOrEqual(max);
        expect(v, `${r.total_chi}.${k}`).not.toMatch(/[\u4e00-\u9fff]|\?\s*$/);
      }
      expect(r.themes.length).toBeGreaterThanOrEqual(3);
      const [l, c] = [Math.floor(r.total_chi / 10), r.total_chi % 10];
      expect(r.observation_text, String(r.total_chi)).toContain(c ? `${l} lượng ${c}` : `${l} lượng`);
    }
  });
  it("Lai Nhân đủ 12 cung, trùng tên cung của lá số", () => {
    expect(laiNhan.map((r) => r.key).sort()).toEqual(a.palaces.map((p) => String(p.name)).sort());
  });
  it("bài khung lá số nhận Lai Nhân đầy đủ + bài ca đúng giới tính kèm rào; thiếu thì không có khối", () => {
    const result = calculateCanXuongFromBirthInput(input);
    const poem = poems.find((p) => p.total_chi === result.totalChi && p.gender === "female")!;
    const build = (cx: CanXuongReading | null) => buildChartFrameSynthesisUserPrompt(buildChartCenterInfo(a)!, a, resolvePeriod(a, "natal", new Date("2026-06-15")), index, [], cx);
    const t = build({ result, poem, interpretation: null });
    expect(t).toContain(row.description);
    expect(t).toContain(`Tổng cân lượng: ${result.totalWeight}`);
    expect(t).toContain("Bài ca nữ (nghĩa): " + poem.lines_vi[0]);
    expect(t).toContain("KHÔNG nhắc lại hay diễn ý các câu phán");
    expect(build(null)).not.toContain("═══ CÂN XƯƠNG");
  });
  it("chỉ cung là Lai Nhân mới có khối trong bài luận cung", () => {
    const has = a.palaces.filter((palace) => {
      const period = resolvePeriod(a, "natal", new Date("2026-06-15"));
      return buildPalaceSynthesisUserPrompt(buildPalaceKnowledgePack({ astrolabe: a, palace, period, index }), a, period, []).includes("═══ LAI NHÂN CUNG");
    });
    expect(has.map((p) => p.earthlyBranch)).toEqual([at.branch]);
  });
});
