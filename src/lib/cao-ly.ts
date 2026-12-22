/** Cao Ly Đầu Hình: can năm sinh âm lịch của người nam gặp chi năm sinh âm lịch của người nữ, ra một trong năm ô. Nguồn: ADR 0016. */

/** Các can cách nhau năm và các chi cách nhau sáu dùng chung một cột, một hàng. */
export const STEM_PAIRS = ["Giáp, Kỷ", "Ất, Canh", "Bính, Tân", "Đinh, Nhâm", "Mậu, Quý"];
export const BRANCH_PAIRS = ["Tý, Ngọ", "Sửu, Mùi", "Dần, Thân", "Mão, Dậu", "Thìn, Tuất", "Tỵ, Hợi"];

/** Ô 1 đến 5: Phú Quý, Bần Tiện, Vinh Hiển, Đạt Đạo, Biệt Ly. `stem`: Giáp = 0; `branch`: Tý = 0. */
export const caoLyScene = (stem: number, branch: number) => ((7 - (stem % 5) - (branch % 6)) % 5 + 5) % 5 + 1;

/** Can và chi của một năm âm lịch, chỉ số tính từ Giáp và Tý. */
export const yearStem = (year: number) => (year + 6) % 10;
export const yearBranch = (year: number) => (year + 8) % 12;
