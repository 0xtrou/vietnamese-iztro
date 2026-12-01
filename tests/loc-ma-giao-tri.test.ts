/**
 * Lộc Mã giao trì (Tân Biên 3.30 + phú "Lộc, Mã tối hỷ giao tri"): cung Mệnh có Lộc Tồn tọa thủ, Thiên Mã xung chiếu,
 * hoặc Thiên Mã tọa thủ, Lộc Tồn xung chiếu. Trước đây luật khớp ở bất kỳ cung nào có hai sao rải trong tam phương tứ chính
 * (vd Tật Ách chỉ có Thiên Tướng, Phượng Các… vẫn bị gắn). Lá số thật qua computeAstrolabe.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { computeAstrolabe } from "@/lib/iztro-service";
import { ruleMatchesPalace, type AstrolabeLike, type CachCucRule } from "@/lib/cach-cuc-engine";

type Row = CachCucRule & { vi_label: string; description: string };
const ROWS: Row[] = readFileSync(resolve(__dirname, "../content/cach_cuc.jsonl"), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
const RULE = ROWS.find((r) => r.name === "Lộc Mã giao trì")!;

const chart = (y: number, m: number, h: number) =>
  computeAstrolabe({ name: "x", gender: "male", calendar: "solar", date: `${y}-${String(m).padStart(2, "0")}-15`, timeIndex: h }) as unknown as AstrolabeLike;
const matches = (a: AstrolabeLike) => a.palaces.filter((p) => ruleMatchesPalace(RULE, a, p.earthlyBranch)).map((p) => `${p.earthlyBranch}/${p.name}`);

describe("Lộc Mã giao trì", () => {
  it("nhãn không còn phần điều kiện, điều kiện nằm ở cấu trúc", () => {
    expect(RULE.vi_label).toBe("Lộc Mã giao trì");
    expect(RULE.branch_constraints?.palace).toBe("Mệnh");
    expect(RULE.branch_constraints?.self_any_of).toEqual(["Lộc Tồn", "Thiên Mã"]);
  });

  it("Lộc Tồn tọa Mệnh, Thiên Mã xung chiếu → khớp ở Mệnh", () => {
    expect(matches(chart(1954, 2, 0))).toEqual(["Dần/Mệnh"]);
  });

  it("Thiên Mã tọa Mệnh, Lộc Tồn xung chiếu → khớp ở Mệnh", () => {
    expect(matches(chart(1954, 2, 6))).toEqual(["Thân/Mệnh"]);
  });

  it("hai sao chỉ rải trong tam phương, cung (Tật Ách) không có sao nào → KHÔNG khớp", () => {
    const a = chart(1950, 2, 6);
    const tat = a.palaces.find((p) => p.name === "Tật Ách")!;
    const names = tat.majorStars.concat(tat.minorStars).map((s) => s.name);
    expect(names).not.toContain("Lộc Tồn");
    expect(names).not.toContain("Thiên Mã");
    expect(matches(a)).not.toContain(`${tat.earthlyBranch}/Tật Ách`);
    expect(matches(a).every((x) => x.endsWith("/Mệnh"))).toBe(true);
  });

  it("Lộc Tồn và Thiên Mã đồng cung ở Mệnh là thế khác → KHÔNG khớp", () => {
    expect(matches(chart(1950, 8, 0))).toEqual([]);
  });
});
