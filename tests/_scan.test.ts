import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { it } from "vitest";
import { computeAstrolabe } from "@/lib/iztro-service";
import { ruleMatchesPalace, type AstrolabeLike } from "@/lib/cach-cuc-engine";
const rows = readFileSync(resolve(__dirname, "../content/cach_cuc.jsonl"), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
const rule = rows.find((r: any) => r.name === "Lộc Mã giao trì");
it("scan", () => {
  let pos = 0, loose = 0;
  for (let y = 1950; y < 2020 && pos < 2; y++) for (const m of [2, 5, 8, 11]) for (let t = 0; t < 12; t += 3) {
    const a = computeAstrolabe({ name: "x", gender: "male", calendar: "solar", date: `${y}-${String(m).padStart(2, "0")}-15`, timeIndex: t }) as unknown as AstrolabeLike;
    const names = (p: any) => [...p.majorStars, ...p.minorStars].map((s: any) => s.name);
    for (const p of a.palaces as any[]) {
      const hit = ruleMatchesPalace(rule, a, p.earthlyBranch);
      const idx = a.palaces.indexOf(p as any);
      const opp = (a.palaces as any[])[(idx + 6) % 12];
      const all = (a.palaces as any[]).filter((_, i) => [0, 4, 6, 8].map((o) => (idx + o) % 12).includes(i));
      const flat = all.flatMap(names);
      const selfN = names(p), oppN = names(opp);
      const hasBoth = flat.includes("Lộc Tồn") && flat.includes("Thiên Mã");
      const selfOne = selfN.includes("Lộc Tồn") || selfN.includes("Thiên Mã");
      if (hit && pos < 3) { pos++; console.log("POS", y, m, t, p.earthlyBranch, p.name, selfN.join(","), "|", oppN.join(",")); }
      if (!hit && hasBoth && !selfOne && loose < 3) { loose++; console.log("LOOSE", y, m, t, p.earthlyBranch, p.name); }
    }
  }
}, 280000);
