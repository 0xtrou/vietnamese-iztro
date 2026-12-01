#!/usr/bin/env node
/**
 * Gắn `tier` + `cach_type` cho mọi dòng content/cach_cuc.jsonl (idempotent).
 *   node scripts/content/tag-cach-cuc.mjs            # in bảng gắn, không ghi
 *   node scripts/content/tag-cach-cuc.mjs --write    # ghi đè content/cach_cuc.jsonl
 *   node scripts/content/tag-cach-cuc.mjs --table out.tsv   # ghi bảng gắn ra file
 *
 * tier:
 *   kinh_dien  cách có tên truyền thống trong Tân Biên / phú / cổ thư (hiện trên ô cung của bản đồ)
 *   phu        phối hợp mô tả: vòng Tràng Sinh + sao, vòng Thái Tuế, độ sáng + sao, đào hoa phối... (chỉ hiện ở trang cung)
 * cach_type:
 *   ky_cach          cách đẹp
 *   phan_vi_ky_cach  sao hãm / sát tinh gặp điều kiện hóa đẹp (hãm gặp Hóa cát, Tuần, Triệt; Hỏa Tham, Mã đầu đới kiếm...)
 *   pha_cach         cách đẹp bị phá (gặp Tuần, Triệt, sát tinh, Kỵ)
 *   cach             trung tính / mô tả
 *
 * Luật gắn nằm ở hàm tagOf(); dòng mới thêm vào cach_cuc.jsonl phải tự mang tier/cach_type (lint kiểm).
 */
import fs from "node:fs";
import path from "node:path";

const REPO = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const FILE = path.join(REPO, "content/cach_cuc.jsonl");
const args = process.argv.slice(2);

const HOA_CAT = ["Hóa Lộc", "Hóa Quyền", "Hóa Khoa"];
const CAT_TINH = ["Tả Phù", "Hữu Bật", "Văn Xương", "Văn Khúc", "Thiên Khôi", "Thiên Việt", "Lộc Tồn"];
const SAT = ["Hỏa Tinh", "Linh Tinh", "Kình Dương", "Đà La", "Địa Không", "Địa Kiếp", "Hóa Kỵ"];

/** Cách có tên truyền thống nhưng không thuộc authored_by classic: tier kinh_dien. */
const KINH_DIEN_EXTRA = new Set([
  "Tu Phu Vu Tuong", // Tử Phủ Vũ Tướng
  "Tu Phu Vu Tuong Mieu Hoi Menh", // Tân Biên 17.4 Phi thường cách
  "Tu Phu Dong Cung", // phú Phủ Vi đồng cung
  "Co Nguyet Dong Luong", // Cơ Nguyệt Đồng Lương
  "Nhat Nguyet Giap Menh", // Nhật Nguyệt giáp Mệnh
  "Nhat Nguyet Tinh Minh", // Nhật Nguyệt tịnh minh
  "Nhat Nguyet Phan Boi", // Nhật Nguyệt phản bối
  "Cu Nhat", // Cự Nhật
  "Cu Nhat Dong Cung Tai Menh",
  "La Vong Tai Thin Tuat", // La Võng
  "Tuan An Ngu Menh", "Triet An Ngu Menh", "Tuan Triet Dong Cung", "Tuan Triet Giap Menh", // Tuần, Triệt án ngữ
  "Tuan Che Tu Vi", "Triet Cat Tu Vi", // Tân Biên 3.1: Tử Vi kỵ Tuần Triệt
  "Hỏa Tham", "Linh Tham", "Tham Hoa Tuong Phung", // Hỏa Tham, Linh Tham
  "Mã đầu đới kiếm", "Kinh Duong Nhap Mieu",
  "Binh Hinh Tuong An", "Hinh Tu Giap An",
  "Lộc Mã giao trì", "Song Lộc", "Khoa Quyền Lộc tại Mệnh", "Tam hóa liên châu", "Tả Hữu giáp Lộc",
  "Ma Lac Khong Vong",
  "Menh VCD Tuan Triet An Ngu", "Dien Trach VCD Tuan Triet An Ngu TB", "Phuc Duc VCD Tam Khong TB",
]);

/** Tag riêng từng dòng khi luật chung không đủ. [tier|null, cach_type] (tier null = theo luật chung). */
const OVERRIDE = {
  // phản vi kỳ cách đã có tên trong kho / Tân Biên
  "Hỏa Tham": [null, "phan_vi_ky_cach"],
  "Linh Tham": [null, "phan_vi_ky_cach"],
  "Tham Hoa Tuong Phung": [null, "phan_vi_ky_cach"],
  "Mã đầu đới kiếm": [null, "phan_vi_ky_cach"],
  "Kinh Duong Nhap Mieu": [null, "phan_vi_ky_cach"],
  "Thach Trung An Ngoc": [null, "phan_vi_ky_cach"],
  "Anh Tinh Nhap Mieu": [null, "phan_vi_ky_cach"],
  "Đào Hoa độc tọa": [null, "pha_cach"],
  "Tuế Phá Hóa Lộc": [null, "cach"],
  "tue_pha_hoa_loc": [null, "cach"],
  "Đào Hồng Tuần": [null, "phan_vi_ky_cach"],
  "Thái Dương Hãm vực Đào Hồng": [null, "phan_vi_ky_cach"],
  "dao_khong_sat_triet": [null, "phan_vi_ky_cach"],
  // phá cách: cách đẹp bị Tuần, Triệt, sát tinh cắt
  "Tuan Che Tu Vi": [null, "pha_cach"],
  "Triet Cat Tu Vi": [null, "pha_cach"],
  "Tuan Che Hoa Loc": [null, "pha_cach"],
  "Triet Cat Hoa Loc": [null, "pha_cach"],
  "Hóa Lộc gặp Triệt": [null, "pha_cach"],
  "Ma Lac Khong Vong": [null, "pha_cach"],
  "Hinh Tu Giap An": [null, "pha_cach"],
  "duc_tinh_tuan_triet": [null, "pha_cach"],
  "Truong Sinh Gap Tuan": [null, "pha_cach"],
  "De Vuong Gap Triet": [null, "pha_cach"],
  "Triet Cat Hoa Ky": [null, "phan_vi_ky_cach"],
  "Triet Cat Sat Tinh": [null, "phan_vi_ky_cach"],
  // thế Tuần/Triệt đơn thuần: mô tả
  "Tuan An Ngu Menh": [null, "cach"],
  "Triet An Ngu Menh": [null, "cach"],
  "Tuan Triet Dong Cung": [null, "dac_biet"], // Cách đặc biệt (trường phái ẩn danh, 2026-12-01)
  "Tuan Triet Giap Menh": [null, "cach"],
  "La Vong Tai Thin Tuat": [null, "cach"],
  // Sát Phá Tham là bộ sao, không phải cách cổ thư (TTL-DECISIONS A.1)
  "Sat Pha Tham Liem": ["phu", "cach"],
  "Sat Pha Tham Liem Mieu Hoi Menh": ["phu", "ky_cach"],
  "Sat Pha Lang Hoa": ["phu", "cach"],
  "Sát Phá Lang Hỏa": ["phu", "cach"],
  "Tử Vi gặp Sát Phá Lang": ["phu", "cach"],
  // cách đẹp có tên
  "Co Nguyet Dong Luong": [null, "cach"],
  "Nhat Nguyet Phan Boi": [null, "cach"],
  "Cu Nhat Dong Cung Tai Menh": [null, "ky_cach"],
  "Tu Phu Dong Cung": [null, "ky_cach"],
  "Nhat Nguyet Chieu Hu Khong": [null, "ky_cach"],
  // cách đẹp có tên (Tân Biên, phú)
  "Phu Tuong Trieu Vien": [null, "ky_cach"],
  "Nhat Chieu Loi Mon": [null, "ky_cach"],
  "Nguyet Lang Thien Mon": [null, "ky_cach"],
  "Minh Chau Xuat Hai": [null, "ky_cach"],
  "Kim Du Phu Gia": [null, "ky_cach"],
  "Kim Du Phu Gia Thieu": [null, "ky_cach"],
  "Quan Than Khanh Hoi": [null, "ky_cach"],
  "Phu Bat Cung Chu": [null, "ky_cach"],
  "Tu Phu Trieu Vien": [null, "ky_cach"],
  "That Sat Trieu Dau": [null, "ky_cach"],
  "Tu Phu Vu Tuong": [null, "ky_cach"],
  "Tham Vu Dong Hanh": [null, "ky_cach"],
  "Toa Quy Huong Quy": [null, "ky_cach"],
  "Van Que Van Hoa": [null, "ky_cach"],
  "Binh Hinh Tuong An": [null, "ky_cach"],
  "Vu Khuc Thu Vien": [null, "ky_cach"],
  "Nhat Nguyet Chieu Bich": [null, "ky_cach"],
  "Kim San Quang Huy": [null, "ky_cach"],
  "Nhat Nguyet Tinh Minh": [null, "ky_cach"],
  "Nhat Nguyet Giap Menh": [null, "ky_cach"],
  "Cu Nhat": [null, "ky_cach"],
  // vô chính diệu đắc Tam Không (Sơn Chu, lyso.vn; Tân Biên bổ sung): đắc là cách đẹp, kiến Không chỉ mô tả
  "Menh VCD Dac Tam Khong TB": [null, "ky_cach"],
  "Menh VCD Dac Tam Khong Song Loc TB": [null, "ky_cach"],
  "Phuc Duc VCD Tam Khong TB": [null, "ky_cach"],
  "Menh VCD Dac Tam Khong": [null, "ky_cach"],
  "Menh VCD Dac Tam Khong Tam Hop": [null, "ky_cach"],
  "Cung VCD Dac Tam Khong": [null, "ky_cach"],
  "Cung VCD Dac Tam Khong Tam Hop": [null, "ky_cach"],
  "Menh VCD Kien Khong": [null, "cach"],
  "Cung VCD Kien Khong": [null, "cach"],
  "Menh VCD Tuan Triet An Ngu": [null, "cach"],
};

const reqOf = (r) => r.required_stars ?? [];
const has = (r, ...ss) => ss.every((s) => reqOf(r).includes(s));
const anyOf = (r, list) => list.some((s) => reqOf(r).includes(s));
const brightVals = (r) => Object.values(r.brightness_conditions ?? {}).flat();

function tagOf(r) {
  const o = OVERRIDE[r.name];
  const classic = r.authored_by === "classic-2026-11" || /^rewrite-2026-12/.test(r.authored_by ?? "") && r.category === "la_vong_tuan_triet";
  let tier = KINH_DIEN_EXTRA.has(r.name) || classic ? "kinh_dien" : "phu";
  let type;

  // --- cach_type theo luật chung ---
  const hamStar = brightVals(r).includes("Hãm");
  const tuanTriet = anyOf(r, ["Tuần", "Triệt"]);
  if (r.category === "brightness_mod") {
    if (hamStar) {
      if (tuanTriet || anyOf(r, HOA_CAT) || anyOf(r, CAT_TINH.filter((s) => s !== "Lộc Tồn")) || has(r, "Lộc Tồn") || (has(r, "Đào Hoa") && has(r, "Thái Dương"))) type = "phan_vi_ky_cach";
      else type = "cach"; // hãm + Kỵ, sát tinh, Đào Hồng: mô tả
    } else if (anyOf(r, [...HOA_CAT, ...CAT_TINH, "Thiên Khôi"]) || (reqOf(r).length >= 2 && !anyOf(r, SAT))) type = "ky_cach";
    else type = "cach"; // một sao sáng đứng riêng
  } else if (r.category === "chinh_tinh_bo" || r.category === "chinh_tinh_doi") {
    type = "cach";
  } else if (r.category === "tai_loc") type = "ky_cach";
  else if (r.category === "phu_tinh_giap") {
    type = anyOf(r, ["Địa Không", "Địa Kiếp", "Kình Dương", "Đà La", "Hỏa Tinh", "Linh Tinh", "Thiên Khốc", "Thiên Hư", "Cô Thần", "Quả Tú"]) ? "cach" : "ky_cach";
  } else if (r.category === "sat_chinh_tinh") type = "cach";
  else if (r.category === "dao_hoa") type = "cach";
  else if (r.category === "la_vong_tuan_triet") type = tuanTriet || r.name.includes("VCD") ? "cach" : "cach";
  else if (r.category === "vong_truong_sinh" || r.category === "vong_thai_tue") {
    const good = anyOf(r, HOA_CAT) || anyOf(r, ["Lộc Tồn", "Tả Phù", "Hữu Bật"]);
    const GOOD_NAMES = new Set(["tam_duc_hoi_tu", "long_duc_thien_duc_cong_huong", "duc_tinh_giap_menh", "phuc_duc_hoa_loc", "thien_duc_hoa_khoa"]);
    const stage = ["Tràng Sinh", "Đế Vượng", "Lâm Quan"].some((s) => reqOf(r).includes(s));
    const okStar = anyOf(r, ["Tử Vi", "Thiên Phủ", "Vũ Khúc", "Thiên Đồng"]) || (anyOf(r, ["Thái Dương", "Thái Âm"]) && brightVals(r).includes("Miếu"));
    const bad = anyOf(r, [...SAT, "Triệt", "Tuần"]);
    if (GOOD_NAMES.has(r.name) || (good && !bad)) type = "ky_cach";
    else if (stage && okStar) type = "ky_cach";
    else type = "cach";
  } else type = "cach";

  // --- ngoại lệ ---
  if (o) {
    if (o[0]) tier = o[0];
    type = o[1];
  }
  if (r.category === "chinh_tinh_bo" || r.category === "chinh_tinh_doi") {
    // cặp chính tinh đồng cung thuần túy (không có tên cổ riêng) chỉ mô tả
    const pair = r.position_type === "dong_cung" && r.branch_constraints?.branches && reqOf(r).length === 2;
    if (pair && !KINH_DIEN_EXTRA.has(r.name) && !classic) tier = "phu";
  }
  return [tier, type];
}

/** Chip loại đã hiện cạnh tên cách, nên bỏ hậu tố loại khỏi vi_label (giữ "(theo Tân Biên)"). */
export function stripTypeSuffix(label) {
  return label
    .replace(/\s*\([^()]*(?:phản vi kỳ cách|phản cách|phá cách)[^()]*\)/g, "")
    .replace(/\s+—\s+phản cách$/, "")
    .trim();
}

const lines = fs.readFileSync(FILE, "utf8").split("\n").filter(Boolean);
const rows = lines.map((l) => JSON.parse(l));
const table = [];
const out = rows.map((r) => {
  // Luật bien-cach-* đã tự mang tier / cach_type (viết tay cùng nguồn): giữ nguyên.
  const [tier, cach_type] = /^bien-cach-/.test(r.authored_by ?? "") && r.tier && r.cach_type ? [r.tier, r.cach_type] : tagOf(r);
  table.push([r.name, r.vi_label, r.category, tier, cach_type].join("\t"));
  const { tier: _t, cach_type: _c, ...rest } = r;
  return { ...rest, vi_label: stripTypeSuffix(r.vi_label), tier, cach_type };
});

const count = {};
for (const r of out) count[`${r.tier}/${r.cach_type}`] = (count[`${r.tier}/${r.cach_type}`] ?? 0) + 1;
if (args.includes("--table")) fs.writeFileSync(args[args.indexOf("--table") + 1], table.join("\n") + "\n");
else if (!args.includes("--write")) console.log(table.join("\n"));
console.error(`${rows.length} dòng`, JSON.stringify(count));
if (args.includes("--write")) {
  fs.writeFileSync(FILE, out.map((r) => JSON.stringify(r)).join("\n") + "\n");
  console.error("đã ghi", path.relative(REPO, FILE));
}
