#!/usr/bin/env node
/**
 * Lint văn phong content theo content/STYLE.md.
 *   node scripts/content/lint.mjs <file.jsonl|table> [--table phi_hoa_emit] [--max 50]
 * Exit 1 nếu có lỗi (ERROR). WARN chỉ in ra.
 */
import fs from "node:fs";
import path from "node:path";

const REPO = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const args = process.argv.slice(2);
let target = args[0];
const tableArg = args.includes("--table") ? args[args.indexOf("--table") + 1] : null;
const max = args.includes("--max") ? Number(args[args.indexOf("--max") + 1]) : 80;
if (!target.endsWith(".jsonl")) target = path.join(REPO, `content/${target}.jsonl`);
const table = tableArg ?? (target.match(/content\/(?:_work\/)?([a-z_]+)/)?.[1]);

const TEXT_FIELDS = {
  stars: ["archetype", "description", "light_side", "shadow_side"],
  palaces: ["essence", "domain", "psychological", "spiritual"],
  mutagens: ["description", "outgoing_meaning", "self_meaning", "landing_meaning", "light_side", "shadow_side"],
  brightness: ["description", "meaning"],
  branch_relations: ["archetype", "tendencies", "nhi_hop_meaning", "luc_xung_meaning", "luc_hai_meaning"],
  frames: ["description"],
  layer_frames: ["description"],
  phi_hoa_emit: ["meaning"],
  phi_hoa_receive: ["meaning"],
  cach_cuc: ["vi_label", "description", "light_side", "shadow_side", "outcome_summary", "archetype", "ly_do_loai"],
  trang_sinh: ["title", "essence", "description", "light_side", "shadow_side"],
  than_cu: ["title", "essence", "description", "light_side", "shadow_side"],
  lai_nhan: ["title", "essence", "description", "light_side", "shadow_side"],
  bo_mon: ["essence", "description", "light_side", "shadow_side"],
  can_xuong_nu: ["observation_text", "light_side", "shadow_side", "observation_hint"],
  can_xuong_interpretations: ["observation_text", "light_side", "shadow_side", "observation_hint", "safety_note", "band_label_vi"],
}[table];
if (!TEXT_FIELDS) throw new Error(`Không biết bảng: ${table}`);

const ERRORS = [
  [/\b(pattern|energy|flow|shadow|light side|mindset|vibe|focus|insight|trigger|core|frame|level|stress)\b/i, "tiếng Anh"],
  [/\bvs\.?\b|→|↔|=>|(?<![\p{L}\d])=(?![\p{L}\d])/u, "ký hiệu trong văn xuôi"],
  [/\bsẽ (giàu|nghèo|ốm|cưới|thành công|đổ vỡ|phát|gặp)|chắc chắn sẽ|tất sẽ|không thể tránh/i, "dự đoán"],
  [/(^|[^\p{L}])(phú quý|bần tiện|đại cát|đại hung|xui xẻo|may mắn|tai họa|điều cần tránh)([^\p{L}]|$)/iu, "nhãn tốt–xấu"],
  [/(^|[^\p{L}])(?<!(nhóm|kết|người|một|những|các|làm|nhiều|vài|mấy|tình|chọn|hội) )bạn(?! (bè|đời|thân|học|đồng|bè|cùng|đường|hàng|tri kỷ|làm ăn|trăm năm|chí cốt|ngang hàng|cũ|thuở nhỏ))([^\p{L}]|$)/iu, "\"bạn\" (ngôi thứ hai) trong nội dung tĩnh"],
  [/\?\s*$/, "kết bằng câu hỏi"],
  [/kiếp trước|linh hồn đã chọn|phái Bắc|phái Trung|iztro/i, "khẳng định linh hồn / lộ so sánh phái"],
  [/khí tô danh|vay tiếng|pha vực|tinh diệu|phận Mệnh/i, "cụm dịch máy đã biết"],
];
// Ba bộ môn có bảng từ riêng: content/TU-VUNG.md
if (table === "bo_mon") ERRORS.push([/đi lùi|giao điểm (bắc|nam)|ở nhà mình|tam giác lớn|số trội|số nợ|sao chủ/i, "từ ngoài bảng TU-VUNG.md"]);
const WARNS = [
  [/bản thể/g, 2, "lạm dụng \"bản thể\""],
  [/(^|[^\p{L}])khí([^\p{L}]|$)/gu, 3, "lạm dụng \"khí\""],
  [/biểu hiện thành/g, 2, "lặp \"biểu hiện thành\""],
  [/cốt cách/g, 1, "\"cốt cách\" (Hán-Việt thừa)"],
];
const STAR_NAMES = ["Tử Vi", "Thiên Cơ", "Thái Dương", "Vũ Khúc", "Thiên Đồng", "Liêm Trinh", "Thiên Phủ", "Thái Âm", "Tham Lang", "Cự Môn", "Thiên Tướng", "Thiên Lương", "Thất Sát", "Phá Quân", "Văn Xương", "Văn Khúc", "Tả Phù", "Hữu Bật"];

const rows = fs.readFileSync(target, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
let errors = 0, warns = 0;
const out = [];
const openers = new Map();
rows.forEach((r, i) => {
  const id = r.name ?? r.key ?? r.branch ?? r.total_chi ?? [r.source_palace, r.target_palace, r.mutagen_key].join("/");
  const texts = table === "bo_mon" ? { ...r, ...r.notes } : r;
  for (const f of [...TEXT_FIELDS, ...(table === "bo_mon" ? Object.keys(r.notes ?? {}) : [])]) {
    const v = texts[f];
    if (typeof v !== "string" || !v || f === "verse") continue; // verse: câu cổ chép nguyên văn
    for (const [re, msg] of ERRORS) if (re.test(v)) { errors++; out.push(`ERROR ${id}.${f}: ${msg} — "${v.match(re)?.[0]}"`); }
    for (const [re, limit, msg] of WARNS) { const n = (v.match(re) || []).length; if (n > limit) { warns++; out.push(`WARN  ${id}.${f}: ${msg} (${n})`); } }
  }
  if (table === "trang_sinh") {
    const STAGES = ["Tràng Sinh", "Mộc Dục", "Quan Đới", "Lâm Quan", "Đế Vượng", "Suy", "Bệnh", "Tử", "Mộ", "Tuyệt", "Thai", "Dưỡng"];
    const TRIADS = { sinh_vuong_mo: [0, 4, 8], duc_suy_tuyet: [1, 5, 9], doi_benh_thai: [2, 6, 10], quan_tu_duong: [3, 7, 11] };
    const GROUPS = ["chung", "menh_tai_quan", "phu_di_phuc", "huynh_tat_dien", "tu_no_phu"];
    const NOTE_KEYS = ["Mệnh", "Thân", "Tài Bạch", "Quan Lộc"];
    const err = (m) => { errors++; out.push(`ERROR ${id}: ${m}`); };
    if (r.kind === "star") {
      if (!STAGES.includes(r.key)) err(`key "${r.key}" không phải sao vòng Tràng Sinh`);
      const n = r.palace_notes;
      if (!n || typeof n !== "object" || Array.isArray(n)) err("star thiếu palace_notes (object)");
      else {
        for (const k of NOTE_KEYS) if (typeof n[k] !== "string" || !n[k]) err(`palace_notes thiếu "${k}"`);
        for (const k of Object.keys(n)) {
          if (!NOTE_KEYS.includes(k)) err(`palace_notes có khoá lạ "${k}"`);
          const v = n[k];
          if (typeof v !== "string") continue;
          for (const [re, msg] of ERRORS) if (re.test(v)) { errors++; out.push(`ERROR ${id}.palace_notes.${k}: ${msg} — "${v.match(re)?.[0]}"`); }
          for (const [re, limit, msg] of WARNS) { const c = (v.match(re) || []).length; if (c > limit) { warns++; out.push(`WARN  ${id}.palace_notes.${k}: ${msg} (${c})`); } }
        }
      }
      if (r.stars != null) err("star không có stars (phải null)");
    } else if (r.kind === "triad") {
      const [t, g] = String(r.key).split("|");
      if (!TRIADS[t] || !GROUPS.includes(g)) err(`key "${r.key}" phải dạng <triad>|<chung|nhóm cung>`);
      if (!Array.isArray(r.stars) || r.stars.length !== 3) err("triad cần stars = mảng 3 tên sao");
      else if (TRIADS[t] && r.stars.some((x, j) => x !== STAGES[TRIADS[t][j]])) err(`stars ${JSON.stringify(r.stars)} không khớp bộ ${t}`);
      if (r.palace_notes != null) err("triad không có palace_notes (phải null)");
    } else err(`kind "${r.kind}" không hợp lệ (star | triad)`);
  }
  if (table === "cach_cuc") {
    if (!["kinh_dien", "phu"].includes(r.tier)) { errors++; out.push(`ERROR ${id}: tier "${r.tier}" phải là kinh_dien | phu`); }
    if (!["ky_cach", "phan_vi_ky_cach", "pha_cach", "dac_biet", "cach"].includes(r.cach_type)) { errors++; out.push(`ERROR ${id}: cach_type "${r.cach_type}" phải là ky_cach | phan_vi_ky_cach | pha_cach | dac_biet | cach`); }
    if (r.tier === "kinh_dien" && !(typeof r.ly_do_loai === "string" && r.ly_do_loai.trim().length >= 20)) { errors++; out.push(`ERROR ${id}: cách kinh điển thiếu ly_do_loai (1 câu vì sao là kỳ cách / phản vi kỳ cách / phá cách / cách)`); }
    if (/\((?:[^()]*)(phản vi kỳ cách|phản cách|phá cách)/.test(r.vi_label ?? "") || /— phản cách$/.test(r.vi_label ?? "")) { warns++; out.push(`WARN  ${id}: vi_label còn hậu tố loại (đã có chip cach_type)`); }
  }
  if (table === "than_cu") {
    const THAN_KEYS = ["Mệnh", "Phúc Đức", "Quan Lộc", "Thiên Di", "Tài Bạch", "Phu Thê"];
    if (!THAN_KEYS.includes(r.key)) { errors++; out.push(`ERROR ${id}: key "${r.key}" không thuộc 6 cung Thân cư`); }
    for (const f of TEXT_FIELDS) if (typeof r[f] !== "string" || !r[f]) { errors++; out.push(`ERROR ${id}: thiếu ${f}`); }
  }
  if (table.startsWith("phi_hoa")) {
    const m = r.meaning ?? "";
    if (!/\*\*Thuận:\*\*/.test(m) || !/\*\*Nghịch:\*\*/.test(m)) { errors++; out.push(`ERROR ${id}: thiếu đoạn **Thuận:** / **Nghịch:**`); }
    if (/Tự xét|Cách đắc khí|Cách lệch hướng/.test(m)) { errors++; out.push(`ERROR ${id}: còn cấu trúc 4 phần cũ`); }
    const star = STAR_NAMES.find((s) => m.includes(s));
    if (star) { errors++; out.push(`ERROR ${id}: nêu tên sao cụ thể (${star}) trong phi hoá chung`); }
    const words = m.replace(/\*\*/g, "").split(/\s+/).length;
    if (words < 80 || words > 160) { warns++; out.push(`WARN  ${id}: ${words} từ (chuẩn 90–140)`); }
    // khung câu lặp: 6 từ đầu sau tiêu đề
    const body = m.split("—")[1]?.trim().split(/\s+/).slice(0, 5).join(" ");
    if (body) openers.set(body, (openers.get(body) ?? 0) + 1);
  }
});
for (const [k, n] of openers) if (n >= 4) { warns++; out.push(`WARN  khung mở đầu lặp ${n} lần: "${k} ..."`); }
console.log(out.slice(0, max).join("\n"));
if (out.length > max) console.log(`... (+${out.length - max} dòng)`);
console.log(`${path.relative(REPO, target)}: ${rows.length} dòng, ${errors} ERROR, ${warns} WARN`);
process.exit(errors ? 1 : 0);
