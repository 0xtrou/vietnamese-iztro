import { computeAstrolabe } from "../src/lib/iztro-service";
import { detectTamKhong } from "../src/lib/interpretation/tam-khong";
const found: Record<string,string[]> = {};
let n=0, c={dacMenh:0,kienMenh:0,dacOther:0,menhVCD:0,menhTuanTriet:0};
for (let y=1950;y<2010;y++) for (let m=1;m<=12;m++) for (const d of [3,17]) for (let h=0;h<12;h+=1) for (const g of ["male","female"] as const) {
  n++;
  const a:any = computeAstrolabe({name:"x",gender:g,calendar:"solar",date:`${y}-${m}-${d}`,timeIndex:h} as any);
  for (const p of a.palaces) {
    const r = detectTamKhong(a,p.earthlyBranch);
    const vcd = p.majorStars.length===0;
    if (p.name==="Mệnh"&&vcd) c.menhVCD++;
    if (!r) continue;
    const key = r.kind+"/"+p.name;
    if (r.kind==="dac"&&p.name==="Mệnh") c.dacMenh++; else if (r.kind==="kien") c.kienMenh++; else c.dacOther++;
    (found[key] ??= []).length<4 && found[key].push(`[${y},${m},${d},${h},"${g}"] ${p.earthlyBranch} thu=${r.thu} ${r.placements.map(x=>x.star+"@"+x.branch).join(" ")}`);
  }
}
console.log(n,c); console.log(found);
