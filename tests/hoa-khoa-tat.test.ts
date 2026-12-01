import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { computeAstrolabe } from "@/lib/iztro-service";
import { explainRuleMatch, ruleMatchesPalace, type AstrolabeLike } from "@/lib/cach-cuc-engine";

const ROWS = readFileSync(resolve(__dirname, "../content/cach_cuc.jsonl"), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
const RULE = ROWS.find((r) => r.name === "Hoa Khoa Cu Tat Ach");

describe("Hóa Khoa cư Tật Ách (chủ dự án chốt 2026-12-01: đắc cách)", () => {
  it("là đắc cách kinh điển, chỉ xét cung Tật Ách", () => {
    expect(RULE).toBeTruthy();
    expect([RULE.tier, RULE.cach_type]).toEqual(["kinh_dien", "ky_cach"]);
    expect(RULE.branch_constraints).toEqual({ palace: "Tật Ách" });
  });

  it("quét lá số: khớp đúng khi Hóa Khoa tọa thủ Tật Ách, không khớp ở cung khác", () => {
    let hit = 0;
    for (let m = 1; m <= 12; m++) {
      for (let h = 0; h < 12; h++) {
        const a = computeAstrolabe({ name: "x", gender: "male", calendar: "solar", date: `1990-${m}-15`, timeIndex: h }) as unknown as AstrolabeLike;
        for (const p of a.palaces) {
          const ok = ruleMatchesPalace(RULE, a, p.earthlyBranch);
          const hasKhoa = [...p.majorStars, ...p.minorStars].some((s) => s.mutagen === "Khoa" || s.mutagen === "科");
          expect(ok).toBe(p.name === "Tật Ách" && hasKhoa);
          if (ok) {
            hit++;
            expect(explainRuleMatch(RULE, a, p.earthlyBranch).lines.join(" ")).toMatch(/Hóa Khoa tọa thủ/);
          }
        }
      }
    }
    expect(hit).toBeGreaterThan(0);
  }, 60_000);
});
