import { computeAstrolabe } from "@/lib/iztro-service";
import { palaceStarPool } from "@/lib/cach-cuc-engine";
const a:any = computeAstrolabe({ name:"x", gender:"male", calendar:"solar", date:"1990-05-05", timeIndex:3 } as any);
const names = new Map<string,Set<string>>();
for (let y=1950;y<2005;y+=3) for (const h of [0,4,8]) {
  const c:any = computeAstrolabe({ name:"x", gender:"male", calendar:"solar", date:`${y}-0${1+(y%9)}-1${h%9}`, timeIndex:h } as any);
  for (const p of c.palaces) for (const s of palaceStarPool(p)) { if(!names.has(s.name)) names.set(s.name,new Set()); names.get(s.name)!.add(String(s.brightness)); }
}
for (const n of ["Thiên Hỷ","Hồng Loan","Đào Hoa","Kình Dương","Đà La","Hỏa Tinh","Linh Tinh","Địa Không","Địa Kiếp","Thiên Hình","Thiên Riêu","Hóa Kỵ","Thiên Việt","Thiên Khôi","Tả Phù","Hữu Bật","Văn Xương","Văn Khúc","Tuần","Triệt","Lộc Tồn","Thiên Mã"]) console.log(n, names.has(n)?[...names.get(n)!].join("/"):"MISSING");
console.log(a.chineseDate, a.fiveElementsClass, Object.keys(a).slice(0,40).join(","));
