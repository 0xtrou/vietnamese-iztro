#!/usr/bin/env -S npx tsx
/**
 * Kiểm tra logic content/cach_cuc.jsonl trên N lá số iztro sinh tự động.
 *
 *   npx tsx scripts/content/cach-cuc-check.ts            # tóm tắt + danh sách dòng chết / quá rộng
 *   npx tsx scripts/content/cach-cuc-check.ts --json     # toàn bộ tần suất
 *   npx tsx scripts/content/cach-cuc-check.ts --name "Song Lộc"   # chi tiết 1 dòng
 *
 * "Tần suất" = % lá số có ít nhất một cung thành lập cách cục.
 * Dòng chết (0%) gần như chắc chắn là điều kiện bất khả (vd Kình Đà đồng cung).
 * TOO_BROAD (>=60%) = cách gần như lá số nào cũng khớp, thường do thiếu ràng buộc cung (vd "tại Mệnh" mà dùng toa_thu).
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { astro } from "iztro";
import { addVietStars, vietnamize } from "../../src/lib/viet-stars";
import { applyKnownCorrections } from "../../src/lib/iztro-corrections";
import { ruleMatchesPalace, KNOWN_POSITION_TYPES, canonicalStarName, type CachCucRule, type AstrolabeLike } from "../../src/lib/cach-cuc-engine";

const args = process.argv.slice(2);
const rows: (CachCucRule & { vi_label?: string })[] = readFileSync(resolve(__dirname, "../../content/cach_cuc.jsonl"), "utf8")
  .split("\n").filter(Boolean).map((l) => JSON.parse(l));

const charts: AstrolabeLike[] = [];
// Đủ 12 giờ: các cách đòi Xương Khúc / Khôi Việt / Hỏa Linh phụ thuộc giờ sinh; thiếu giờ thì luật hiếm bị báo DEAD oan.
// 12 tháng × 4 giờ lệch nhau 3 canh giờ: Tả Hữu phụ thuộc tháng, Xương Khúc / Hỏa Linh phụ thuộc giờ.
for (let y = 1930; y < 2015; y++) for (let m = 1; m <= 12; m++) for (const h of [0, 3, 6, 9].map((k) => (y * 5 + m * 7 + k) % 12)) {
  // Cùng đường an sao với app: iztro → phái Việt (tên sao, độ sáng, Tuần/Triệt) → sao phái Việt bổ sung.
  const raw = astro.bySolar(`${y}-${m}-${((y * 7 + m) % 27) + 1}`, h, (y + h) % 2 ? "male" : "female", true, "vi-VN");
  charts.push(addVietStars(vietnamize(applyKnownCorrections(raw))) as unknown as AstrolabeLike);
}

// Tập tên sao iztro thực sự sinh ra (để bắt tên sai chính tả)
const known = new Set<string>();
for (const a of charts.slice(0, 400)) for (const p of a.palaces) {
  for (const s of [...p.majorStars, ...p.minorStars, ...p.adjectiveStars]) known.add(s.name);
  for (const k of ["changsheng12", "boshi12", "jiangqian12"] as const) if (p[k]) known.add(p[k]!);
}
["Thái Tuế", "Thiếu Dương", "Tang Môn", "Thiếu Âm", "Quan Phù", "Tử Phù", "Tuế Phá", "Long Đức", "Bạch Hổ", "Phúc Đức", "Điếu Khách", "Trực Phù",
 "Hóa Lộc", "Hóa Quyền", "Hóa Khoa", "Hóa Kỵ"].forEach((n) => known.add(n));

// Cách có điều kiện cực hiếm (<0.1% lá số): mẫu quét không chắc gặp. Mỗi cách ghi 1 lá số THẬT khớp (tìm bằng quét ngày sinh) để chứng minh không phải điều kiện bất khả.
const RARE_WITNESS: Record<string, [number, number, number, number, "male" | "female"]> = {
  "Thach Trung An Ngoc": [1911, 2, 28, 2, "male"],
  // Phản vi kỳ cách đợt 2 (2026-12): điều kiện đồng cung nhiều sao + Tuần/Triệt, quét ngày sinh tìm được lá số thật
  "Pha Quan Thin Tuat Khoa Tuan": [1956, 10, 21, 6, "male"],
  "Hoa Linh Suu Mui Tham Vu Viet": [1954, 11, 21, 4, "female"],
  "Loc Phung Luong Sat Tuan Triet": [1956, 11, 8, 6, "male"],
  // Engine mở rộng (2026-12): tuổi + giới tính + Tuần/Triệt đồng cung nhiều sao
  "Phu Vu Ty Tuan Triet Canh Nham": [1920, 5, 21, 5, "male"],
  "Xuong Khuc Suu Mui Giap Duong Nu": [1904, 11, 3, 3, "female"],
  "Vu Hoi Hoa Giap Ky Nham": [1902, 9, 9, 10, "male"],
};

const freq = new Map<string, { charts: number; palaces: Record<string, number> }>();
for (const r of rows) freq.set(r.name, { charts: 0, palaces: {} });
for (const a of charts) {
  for (const r of rows) {
    let hit = false;
    for (const p of a.palaces) if (ruleMatchesPalace(r, a, p.earthlyBranch)) {
      hit = true;
      const f = freq.get(r.name)!;
      f.palaces[p.name] = (f.palaces[p.name] ?? 0) + 1;
    }
    if (hit) freq.get(r.name)!.charts++;
  }
}

const pct = (n: number) => Math.round((n / charts.length) * 1000) / 10;
if (args[0] === "--json") {
  console.log(JSON.stringify(Object.fromEntries([...freq].map(([k, v]) => [k, { pct: pct(v.charts), palaces: v.palaces }])), null, 1));
  process.exit(0);
}
if (args[0] === "--name") {
  const r = rows.find((x) => x.name === args[1]);
  console.log(JSON.stringify(r, null, 1), "\n", { pct: pct(freq.get(args[1])?.charts ?? 0), palaces: freq.get(args[1])?.palaces });
  process.exit(0);
}

function witnessMatches(r: CachCucRule & { name: string }): boolean {
  const w = RARE_WITNESS[r.name];
  if (!w) return false;
  const [y, m, d, h, g] = w;
  const a = addVietStars(vietnamize(applyKnownCorrections(astro.bySolar(`${y}-${m}-${d}`, h, g, true, "vi-VN")))) as unknown as AstrolabeLike;
  return a.palaces.some((p) => ruleMatchesPalace(r, a, p.earthlyBranch));
}

const problems: string[] = [];
const info: string[] = []; // chỉ in ra, không làm fail
for (const r of rows) {
  const names = [...(r.required_stars ?? []), ...(r.excluded_stars ?? []), ...Object.keys(r.brightness_conditions ?? {})];
  const unknown = names.map(canonicalStarName).filter((n) => !known.has(n));
  if (unknown.length) problems.push(`UNKNOWN_STAR  ${r.name}: ${unknown.join(", ")}`);
  if (!KNOWN_POSITION_TYPES.has(r.position_type)) problems.push(`BAD_POSITION  ${r.name}: ${r.position_type}`);
  const p = pct(freq.get(r.name)!.charts);
  if (p === 0 && witnessMatches(r)) info.push(`RARE_OK    ${r.name}: 0 trong mẫu quét nhưng có lá số thật khớp ${JSON.stringify(RARE_WITNESS[r.name])}`);
  else if (p === 0) problems.push(`DEAD          ${r.name} [${r.position_type}] ${JSON.stringify(r.required_stars)} ${JSON.stringify(r.brightness_conditions ?? {})} ${JSON.stringify(r.branch_constraints ?? {})}`);
  else if (p >= 60) problems.push(`TOO_BROAD ${p}% ${r.name} [${r.position_type}] ${JSON.stringify(r.required_stars)}`);
  else if (p >= 40) info.push(`BROAD_40+ ${p}% ${r.name} [${r.position_type}] ${JSON.stringify(r.required_stars)}`);
}
console.log(`${rows.length} cách cục × ${charts.length} lá số`);
console.log(problems.join("\n") || "OK — không có dòng chết / quá rộng / tên lạ");
if (info.length) console.log(`\nGhi chú (cách cấu trúc, đọc theo từng cung nên không tính là lỗi):\n${info.join("\n")}`);
process.exit(problems.some((l) => l.startsWith("DEAD") || l.startsWith("UNKNOWN") || l.startsWith("BAD")) ? 1 : 0);
