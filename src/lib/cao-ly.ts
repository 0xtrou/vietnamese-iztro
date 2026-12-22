/** Cao Ly Đầu Hình: can năm sinh âm lịch của người nam gặp chi năm sinh âm lịch của người nữ, ra một trong năm ô. Nguồn: ADR 0016. */

/** Các can cách nhau năm và các chi cách nhau sáu dùng chung một cột, một hàng. */
export const STEM_PAIRS = ["Giáp, Kỷ", "Ất, Canh", "Bính, Tân", "Đinh, Nhâm", "Mậu, Quý"];
export const BRANCH_PAIRS = ["Tý, Ngọ", "Sửu, Mùi", "Dần, Thân", "Mão, Dậu", "Thìn, Tuất", "Tỵ, Hợi"];

/** Ô 1 đến 5: Phú Quý, Bần Tiện, Vinh Hiển, Đạt Đạo, Biệt Ly. `stem`: Giáp = 0; `branch`: Tý = 0. */
export const caoLyScene = (stem: number, branch: number) => ((7 - (stem % 5) - (branch % 6)) % 5 + 5) % 5 + 1;

/** Can và chi của một năm âm lịch, chỉ số tính từ Giáp và Tý. */
export const yearStem = (year: number) => (year + 6) % 10;
export const yearBranch = (year: number) => (year + 8) % 12;

/** Hai bản chép đủ 120 câu cổ, và sách Ngọc Hạp dùng để đối chiếu nghĩa (ADR 0019). */
export const VERSE_SOURCES = [
  { title: "Bản chép ở diễn đàn Lý số Việt Nam", url: "https://lyso.vn/co-ban/cach-thuc-tu-xem-ve-cuoi-ga-t7577/page20.html" },
  { title: "Bản chép ở blog Thanh Mai", url: "http://thanhmaivu1.blogspot.com/2015/07/xem-tuoi-vo-chong-phan-iii.html" },
  { title: "Ngọc Hạp Chính Tông", url: "http://www.phongthuychanthu.com/2017/12/ngoc-hap-chinh-tong29_44.html" },
];
