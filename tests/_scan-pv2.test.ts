import { it } from "vitest";
import { readFileSync, writeFileSync } from "node:fs";
import { computeAstrolabe } from "@/lib/iztro-service";
import { ruleMatchesPalace } from "@/lib/cach-cuc-engine";
const D = "/tmp/claude-0/-home-user-iztro/ebb2de44-225f-54c5-9dff-2be41698d130/scratchpad/pv2";
it("scan", () => {
  const rules = JSON.parse(readFileSync(D + "/cand.json", "utf8"));
  const res: Record<string, { n: number; ex: string[] }> = {};
  rules.forEach((r: any) => (res[r.name] = { n: 0, ex: [] }));
  let total = 0;
  for (let y = 1950; y <= 2005; y++) for (let m = 1; m <= 12; m++) for (const d of [8, 21]) for (let h = 0; h < 12; h++) for (const g of ["male", "female"] as const) {
    const a: any = computeAstrolabe({ name: "x", gender: g, calendar: "solar", date: `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`, timeIndex: h });
    total++;
    for (const r of rules) {
      const hit = a.palaces.filter((p: any) => ruleMatchesPalace(r, a, p.earthlyBranch)).map((p: any) => p.earthlyBranch + "/" + p.name);
      if (hit.length) { res[r.name].n++; if (res[r.name].ex.length < 3) res[r.name].ex.push(`${y}-${m}-${d} h${h} ${g[0]} ${hit.join(",")}`); }
    }
  }
  writeFileSync(D + "/scan.json", JSON.stringify({ total, res }, null, 1));
}, 1200000);
