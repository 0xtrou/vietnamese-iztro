export type Element = "kim" | "moc" | "thuy" | "hoa" | "tho";

export const ELEMENT_LABELS: Record<Element, string> = {
  kim: "Kim",
  moc: "Mộc",
  thuy: "Thủy",
  hoa: "Hỏa",
  tho: "Thổ",
};

export const ELEMENT_VARS: Record<Element, string> = {
  kim: "var(--el-kim)",
  moc: "var(--el-moc)",
  thuy: "var(--el-thuy)",
  hoa: "var(--el-hoa)",
  tho: "var(--el-tho)",
};

// Ngũ hành theo Vân Đằng Thái Thứ Lang, Tử Vi Đẩu Số Tân Biên (Sài Gòn 1956), mục 3 "Đặc tính các sao".
// Hành chính (đứng đầu); phần "đới X" không mã hoá ở đây.
const STAR_ELEMENTS: Record<string, Element> = {
  "Tử Vi": "tho",
  "Thiên Cơ": "moc",
  "Thái Dương": "hoa",
  "Vũ Khúc": "kim",
  "Thiên Đồng": "thuy",
  "Liêm Trinh": "hoa",
  "Thiên Phủ": "tho",
  "Thái Âm": "thuy",
  "Tham Lang": "thuy",
  "Cự Môn": "thuy",
  "Thiên Tướng": "thuy",
  "Thiên Lương": "moc",
  "Thất Sát": "kim",
  "Phá Quân": "thuy",

  "Tả Phù": "tho",
  "Hữu Bật": "thuy",
  "Văn Xương": "kim",
  "Văn Khúc": "thuy",
  "Thiên Khôi": "hoa",
  "Thiên Việt": "hoa",
  "Hỏa Tinh": "hoa",
  "Linh Tinh": "hoa",
  "Kình Dương": "kim",
  "Đà La": "kim",
  "Địa Không": "hoa",
  "Địa Kiếp": "hoa",
  "Lộc Tồn": "tho",
  "Thiên Mã": "hoa",

  "Tam Thai": "thuy",
  "Bát Tọa": "moc",
  "Ân Quang": "moc",
  "Thiên Quý": "tho",
  "Thiên Quan": "hoa",
  "Thiên Phúc": "tho",
  "Long Trì": "thuy",
  "Phượng Các": "moc",
  "Hồng Loan": "thuy",
  "Thiên Hỷ": "thuy",
  "Cô Thần": "tho",
  "Quả Tú": "tho",
  "Hoa Cái": "kim",
  "Đài Phụ": "kim",
  "Phong Cáo": "tho",
  "Phá Toái": "hoa",
  "Hàm Trì": "moc",
  "Thiên Thương": "tho",
  "Thiên Sứ": "thuy",
  "Thiên Hình": "hoa",
  "Thiên Riêu": "thuy",
  "Thiên Diêu": "thuy",
  "Thiên Nguyệt": "hoa",
  "Thiên Tài": "tho",
  "Thiên Thọ": "tho",
  "Phi Liêm": "hoa",
  "Thiên Đức": "hoa",
  "Nguyệt Đức": "hoa",
  "Thiên Khốc": "thuy",
  "Thiên Hư": "thuy",
  "Giải Thần": "moc",
  "Thai Phụ": "kim",
  "Đại Hao": "hoa",
  "Tiểu Hao": "hoa",
  "Quan Phù": "hoa",
  "Tướng Quân": "moc",
  "Hỉ Thần": "hoa",
  "Tấu Thư": "kim",
  "Tang Môn": "moc",
  "Bạch Hổ": "kim",
  "Long Đức": "thuy",
  "Phúc Đức": "tho",
  "Thiếu Dương": "hoa",
  "Thiếu Âm": "thuy",
  "Triệt Lộ": "kim",
  "Tuần Không": "kim",
  "Không Vong": "tho",
  "Lưu Hà": "thuy",

  // Vòng Thái Tuế (suiqian12) — bổ sung các sao chưa có
  // Vòng Thái Tuế phái Việt (TTL §3.58-3.64): Tử Phù / Tuế Phá / Trực Phù đều Hỏa
  "Tử Phù": "hoa",
  "Tuế Phá": "hoa",
  "Trực Phù": "hoa",
  "Điếu Khách": "hoa",
  "Bệnh Phù": "tho",
  "Tuế Kiện": "tho",
  "Hối Khí": "tho",
  "Quán Tác": "kim",

  // Vòng Tướng Tiền (jiangqian12)
  "Tuế Dịch": "hoa",
  "Tức Thần": "thuy",
  "Kiếp Sát": "hoa",
  "Tai Sát": "hoa",
  "Thiên Sát": "hoa",
  "Chỉ Bối": "moc",
  "Nguyệt Sát": "tho",
  "Vong Thần": "thuy",
  "Tướng Tinh": "moc",
  "Phan Án": "tho",

  // Vòng Bác Sĩ (boshi12) — bổ sung
  "Phục Binh": "hoa",
  "Quan Phủ": "hoa",
  "Bác Sỹ": "thuy",
  "Bác Sĩ": "thuy",
  "Lực Sỹ": "hoa",
  "Lực Sĩ": "hoa",
  "Thanh Long": "thuy",

  // Phái Việt — bổ sung cho khớp content/stars.jsonl (sao lẻ)
  "Âm Sát": "thuy",
  "Niên Giải": "moc",
  "Thái Tuế": "hoa",
  "Thiên Không": "hoa",
  "Thiên Trù": "tho",
  "Thiên Vu": "moc",
  "Quốc Ấn": "tho",
  // Tên phái Việt (sau vietnamize) — cùng hành với tên iztro tương ứng
  "Đào Hoa": "moc",
  "Triệt": "kim",
  "Tuần": "kim",
  "Đường Phù": "moc",

  // Vòng Tràng Sinh (changsheng12) — không có ngũ hành theo lý thuyết, skip
};

export function elementOf(starName: string): Element | null {
  return STAR_ELEMENTS[starName] ?? null;
}
