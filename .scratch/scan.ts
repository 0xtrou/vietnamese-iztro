import { computeAstrolabe } from "../src/lib/iztro-service";
const a:any = computeAstrolabe({name:"x",gender:"male",calendar:"solar",date:"1990-05-05",timeIndex:3} as any);
for (const p of a.palaces) console.log(p.name,p.earthlyBranch,p.majorStars.map((s:any)=>s.name).join(","),"|",p.adjectiveStars.map((s:any)=>s.name).filter((n:string)=>/Tuần|Triệt|Không/.test(n)).join(","),"|",p.minorStars.map((s:any)=>s.name).filter((n:string)=>/Không/.test(n)).join(","));
