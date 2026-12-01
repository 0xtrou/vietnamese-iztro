/**
 * Tuần Triệt đồng cung = "Cách đặc biệt" (cach_type dac_biet) theo trường phái ẩn danh, chốt 2026-12-01:
 * Tuần thu vào, Triệt mở ra → con đường độc đạo; nhịp cả đời (Triệt trội nửa đầu, Tuần đậm dần về sau).
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { computeAstrolabe, type BirthInput } from "@/lib/iztro-service";
import { ruleMatchesPalace, type AstrolabeLike, type CachCucRule } from "@/lib/cach-cuc-engine";
import { CACH_TYPE_GLOSSARY } from "@/lib/cach-type-glossary";
import { CACH_TYPE_LABEL } from "@/components/cach-cuc/useCachCuc";

type Row = CachCucRule & { name: string; cach_type: string; description: string; ly_do_loai: string; phai_authority?: string | null };
const ROWS: Row[] = readFileSync(resolve(__dirname, "../content/cach_cuc.jsonl"), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
const RULE = ROWS.find((r) => r.name === "Tuan Triet Dong Cung")!;

const chart = (date: string, timeIndex: number, gender: "male" | "female") =>
  computeAstrolabe({ name: "x", gender, calendar: "solar", date, timeIndex } as BirthInput) as unknown as AstrolabeLike;
const hits = (a: AstrolabeLike) => a.palaces.filter((p) => ruleMatchesPalace(RULE, a, p.earthlyBranch)).map((p) => p.earthlyBranch);

describe("Tuần Triệt đồng cung — Cách đặc biệt", () => {
  it("luật là dac_biet, không gán cho Thái Thứ Lang, ghi trường phái ẩn danh", () => {
    expect(RULE.cach_type).toBe("dac_biet");
    expect(RULE.phai_authority ?? null).toBeNull();
    expect(RULE.ly_do_loai).toContain("trường phái ẩn danh");
    expect(RULE.description).toMatch(/con đường độc đạo/);
    expect(RULE.description).toMatch(/bản thể gốc/);
    expect(RULE.description).not.toMatch(/gột sạch/);
  });

  it("nhãn chip là 'Cách đặc biệt' (không lẫn với 'Đắc cách')", () => {
    expect(CACH_TYPE_LABEL.dac_biet).toBe("Cách đặc biệt");
    expect(CACH_TYPE_GLOSSARY.dac_biet.title).toBe("Cách đặc biệt");
    expect(CACH_TYPE_GLOSSARY.dac_biet.body.join(" ")).toContain("trường phái ẩn danh");
  });

  it("tuổi Giáp Tuất: Tuần và Triệt cùng ở Thân, Dậu → khớp đúng hai cung đó", () => {
    expect(hits(chart("1994-06-15", 3, "male")).sort()).toEqual(["Dậu", "Thân"]);
  });

  it("tuổi Mậu Ngọ: Tuần và Triệt cùng ở Tý, Sửu → khớp", () => {
    expect(hits(chart("1978-04-18", 11, "female")).sort()).toEqual(["Sửu", "Tý"]);
  });

  it("tuổi Canh Ngọ: Tuần (Tuất Hợi) và Triệt (Ngọ Mùi) không trùng → không khớp", () => {
    expect(hits(chart("1990-08-10", 5, "male"))).toEqual([]);
  });
});
