import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlShapes } from "@/components/book/curl";

const area = (p: [number, number][]) =>
  Math.abs(p.reduce((s, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return s + x * v - u * y; }, 0)) / 2;

describe("lật trang sách", () => {
  it("bắt đầu còn nguyên trang, kết thúc bóc hết", () => {
    expect(area(curlShapes(1000, 600, 0).front)).toBeCloseTo(600_000);
    expect(curlShapes(1000, 600, 1).front).toHaveLength(0);
  });

  it.each([0.1, 0.35, 0.6, 0.9])("tại %f: phần phẳng + phần nhấc đủ một trang, phần nhấc soi gương đúng cỡ", (t) => {
    for (const [w, h] of [[1100, 640], [350, 560]]) {
      const s = curlShapes(w, h, t);
      expect(area(s.front) + area(s.cut)).toBeCloseTo(w * h, 3);
      expect(area(s.flap)).toBeCloseTo(area(s.cut), 3);
    }
  });

  it("bóc từ góc dưới bên phải: góc đó rời trang trước, góc trên bên trái rời sau cùng", () => {
    const has = (t: number, x: number, y: number) => curlShapes(1000, 600, t).front.some((p) => p[0] === x && p[1] === y);
    expect(has(0.05, 1000, 600)).toBe(false);
    expect(has(0.05, 0, 600) && has(0.05, 1000, 0)).toBe(true);
    expect(has(0.95, 0, 0)).toBe(true);
  });

  it("tờ giấy luôn có nền đục, để lúc lật không thấy chữ trang dưới xuyên qua", () => {
    const css = readFileSync("src/app/globals.css", "utf8");
    const rules = css.match(/[^{}]*\.book-sheet[^{}]*\{[^}]*\}/g) ?? [];
    expect(rules.length).toBeGreaterThan(3);
    expect(rules.filter((r) => /background:\s*(transparent|none)/.test(r))).toEqual([]);
  });
});
