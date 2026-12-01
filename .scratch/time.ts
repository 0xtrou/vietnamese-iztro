import { computeAstrolabe } from "../src/lib/iztro-service";
const t=Date.now(); for(let i=0;i<50;i++) computeAstrolabe({name:"x",gender:"male",calendar:"solar",date:`1990-0${1+i%9}-1${i%9}`,timeIndex:i%12} as any); console.log((Date.now()-t)/50,"ms");
