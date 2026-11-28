/**
 * Tên sao phái Việt. iztro (vi-VN) dịch từ bộ tên phái Trung Hoa; app đổi sang tên phái Việt NGAY sau khi an sao
 * (computeAstrolabe → vietnamize), nên mọi nơi phía sau (UI, payload LLM, cách cục, MCP, llm.md, PDF) chỉ thấy tên Việt.
 * KHÔNG đổi file này mà không cập nhật content/*.jsonl + seed D1 cho khớp.
 */

/** Tên sao (major/minor/adjective) và giá trị vòng changsheng12/boshi12/jiangqian12: iztro → phái Việt. */
export const VIET_STAR_NAME: Record<string, string> = {
  "Hàm Trì": "Đào Hoa",        // 咸池 — an theo tam hợp chi năm (Thân Tý Thìn → Dậu …), phái Việt gọi Đào Hoa
  "Thiên Diêu": "Thiên Riêu",
  "Phụng Các": "Phượng Các",
  "Đài Phụ": "Thai Phụ",
  "Triệt Lộ": "Triệt",         // iztro tách Triệt thành Triệt Lộ + Không Vong ở 2 cung kề; phái Việt: cả cặp là Triệt
  "Không Vong": "Triệt",
  "Tuần Không": "Tuần",
  "Bác Sỹ": "Bác Sĩ",
  "Lực Sỹ": "Lực Sĩ",
  "Hỉ Thần": "Hỷ Thần",
  "Trường Sinh": "Tràng Sinh",
  "Mục Dục": "Mộc Dục",
};

/**
 * Vòng Thái Tuế (suiqian12) — phái Việt: Thái Tuế, Thiếu Dương, Tang Môn, Thiếu Âm, Quan Phù, Tử Phù, Tuế Phá,
 * Long Đức, Bạch Hổ, Phúc Đức, Điếu Khách, Trực Phù. Chỉ áp cho field suiqian12 (vì Tiểu Hao / Đại Hao / Bệnh Phù
 * cũng là tên sao vòng Bác Sĩ, Thiên Đức là sao lẻ).
 */
export const VIET_SUIQIAN_NAME: Record<string, string> = {
  "Tuế Kiện": "Thái Tuế",
  "Tuế Kiến": "Thái Tuế",
  "Hối Khí": "Thiếu Dương",
  "Quán Tác": "Thiếu Âm",
  "Tiểu Hao": "Tử Phù",
  "Đại Hao": "Tuế Phá",
  "Thiên Đức": "Phúc Đức",
  "Bệnh Phù": "Trực Phù",
};

export function vietStarName(name: string): string {
  return VIET_STAR_NAME[name] ?? name;
}

export function vietSuiqianName(name: string): string {
  return VIET_SUIQIAN_NAME[name] ?? name;
}

/** Mọi tên cũ (iztro) đã được thay — dùng cho test "không còn tên cũ". */
export const IZTRO_ONLY_NAMES = [...Object.keys(VIET_STAR_NAME)];
