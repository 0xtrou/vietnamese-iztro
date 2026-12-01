/**
 * Cát tinh — để xếp sao trong ô cung thành hai cột ngầm: trái là cát tinh, phải là các sao còn lại
 * (sát tinh, hung tinh, bại tinh, ám tinh và sao trung tính). Chính tinh không chia, luôn đứng hàng đầu.
 *
 * Nhóm theo cách gọi quen của Tử Vi Việt: lục cát (Tả Hữu, Xương Khúc, Khôi Việt), Lộc Tồn, Thiên Mã;
 * nhóm quý tinh, văn tinh (Ân Quang, Thiên Quý, Tam Thai, Bát Tọa, Thai Phụ, Phong Cáo, Long Trì, Phượng Các, Hoa Cái,
 * Thiên Quan, Thiên Phúc, Quốc Ấn, Đường Phù, Lưu Niên Văn Tinh); tứ đức và giải tinh (Thiên Đức, Nguyệt Đức, Long Đức,
 * Phúc Đức, Thiên Giải, Địa Giải, Giải Thần); hỷ tinh (Hồng Loan, Thiên Hỷ, Hỉ Thần, Đào Hoa) và phúc thọ tinh
 * (Thiên Tài, Thiên Thọ, Thiên Y, Thiên Trù); sao tốt của vòng Bác Sĩ, Thái Tuế (Bác Sĩ, Thanh Long, Tấu Thư, Thiếu Dương, Thiếu Âm).
 */
export const CAT_TINH: ReadonlySet<string> = new Set([
  "Tả Phù", "Hữu Bật", "Văn Xương", "Văn Khúc", "Thiên Khôi", "Thiên Việt", "Lộc Tồn", "Thiên Mã",
  "Ân Quang", "Thiên Quý", "Tam Thai", "Bát Tọa", "Thai Phụ", "Phong Cáo", "Long Trì", "Phượng Các", "Hoa Cái",
  "Thiên Quan", "Thiên Phúc", "Quốc Ấn", "Đường Phù", "Lưu Niên Văn Tinh",
  "Thiên Đức", "Nguyệt Đức", "Long Đức", "Phúc Đức", "Thiên Giải", "Địa Giải", "Giải Thần",
  "Hồng Loan", "Thiên Hỷ", "Hỉ Thần", "Đào Hoa",
  "Thiên Tài", "Thiên Thọ", "Thiên Y", "Thiên Trù",
  "Bác Sĩ", "Thanh Long", "Tấu Thư", "Thiếu Dương", "Thiếu Âm",
]);

export const isCatTinh = (name: string): boolean => CAT_TINH.has(name);

/** Chia danh sách theo cát tinh / không phải cát tinh, giữ nguyên thứ tự. */
export function splitCat<T>(items: readonly T[], nameOf: (x: T) => string): { cat: T[]; other: T[] } {
  const cat: T[] = [];
  const other: T[] = [];
  for (const x of items) (isCatTinh(nameOf(x)) ? cat : other).push(x);
  return { cat, other };
}
