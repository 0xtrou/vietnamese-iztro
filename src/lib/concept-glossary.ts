/**
 * Glossary các thuật ngữ Tử Vi quan trọng — explain "khái niệm là gì",
 * không phải mô tả từng instance.
 *
 * Frame: định nghĩa cơ chế + mục đích, không phán xét tốt-xấu.
 */

export interface ConceptDef {
  term: string;
  short: string;     // 1 dòng định nghĩa
  detail: string;    // 2-4 câu giải thích cơ chế + ý nghĩa
}

const CONCEPTS: Record<string, ConceptDef> = {
  "tam-phuong-tu-chinh": {
    term: "Tam phương tứ chính",
    short: "4 cung tương ảnh hưởng — gồm cung đối + 2 cung tam hợp.",
    detail:
      "Một cung không tồn tại độc lập — nó luôn nhận năng lượng từ 4 cung khác trong hệ tọa độ 12. 'Tam phương' = 2 cung tam hợp (cách nhau 120°). 'Tứ chính' = cung đối diện 180° + chính nó. Khi luận giải, phải xét cả 4 cung này. Ví dụ Mệnh ở Dậu thì tam phương tứ chính = Sửu (tam hợp) + Tỵ (tam hợp) + Mão (đối diện).",
  },
  "xung-doi": {
    term: "Xung đối (cung đối diện)",
    short: "Cung cách 180° — gương phản chiếu, đối tác hoặc đối thủ.",
    detail:
      "Cung đối là chiều ngược lại — nếu cung này 'tôi', cung đối là 'không-phải-tôi'. Năng lượng từ cung đối luôn dội về. Thường là vùng bạn cần học hỏi/đối mặt. Ví dụ Mệnh ↔ Thiên Di: bản thể nội tại đối với cách bạn vận hành ngoài.",
  },
  "tam-hop": {
    term: "Tam hợp",
    short: "3 chi cách nhau 120° — vòng cộng hưởng năng lượng.",
    detail:
      "12 chi tạo thành 4 vòng tam hợp: Thân-Tý-Thìn (Thủy), Dần-Ngọ-Tuất (Hỏa), Tỵ-Dậu-Sửu (Kim), Hợi-Mão-Mùi (Mộc). Cung trong cùng tam hợp 'cộng hưởng' — năng lượng hỗ trợ lẫn nhau, ngầm chứ không nhìn thấy như xung đối.",
  },
  "nhi-hop": {
    term: "Nhị hợp (lục hợp)",
    short: "Cặp 2 chi cộng hưởng tự nhiên — quan hệ nâng đỡ ngầm.",
    detail:
      "6 cặp cố định: Tý-Sửu, Dần-Hợi, Mão-Tuất, Thìn-Dậu, Tỵ-Thân, Ngọ-Mùi. Hai chi trong cặp 'hợp' với nhau theo nghĩa cộng hưởng nhẹ — không mạnh như tam hợp, nhưng có quan hệ nâng đỡ ngầm. Khi cung Mệnh nhị hợp với cung X, lĩnh vực X có sự kết nối tinh tế với bản thể.",
  },
  "luc-xung": {
    term: "Lục xung",
    short: "6 cặp đối diện 180° — đối pha, va chạm.",
    detail:
      "6 cặp cố định: Tý-Ngọ, Sửu-Mùi, Dần-Thân, Mão-Dậu, Thìn-Tuất (La Võng), Tỵ-Hợi. Hai chi đối nhau 180°. Năng lượng đối pha — không hợp, dễ va chạm. Tuy nhiên không phải 'xấu' — đối pha là cơ chế sinh ra động lực để thay đổi, mài giũa.",
  },
  "luc-hai": {
    term: "Lục hại",
    short: "6 cặp gây trở ngại tinh tế — không xung dữ nhưng vướng.",
    detail:
      "6 cặp: Tý-Mùi, Sửu-Ngọ, Dần-Tỵ, Mão-Thìn, Thân-Hợi, Dậu-Tuất. Khác lục xung (đối pha trực diện), lục hại là 'kẹt mềm' — gây trở ngại nhỏ, khó nói rõ, kéo dài. Thường biểu hiện qua hiểu lầm, vướng mắc nhỏ liên tục.",
  },
  "la-vong": {
    term: "Trục La Võng (Thìn-Tuất)",
    short: "Trục Thiên La - Địa Võng — ma trận nghiệp quả đậm đặc.",
    detail:
      "Thìn là 'Thiên La' (lưới trời), Tuất là 'Địa Võng' (lưới đất). Trục Thìn-Tuất tạo không gian bị giới hạn — nơi nghiệp lực hội tụ dày. Cung quan trọng (Mệnh, Quan, Tài, Tật) đặt trên trục này thường có cảm thức 'bị trói', 'lưới giăng'. Bài học: ngừng vùng vẫy, lùi về quan sát.",
  },
  "menh-cuc": {
    term: "Mệnh cục (五行局)",
    short: "Cấu trúc ngũ hành cốt lõi của lá số — quyết định nhịp đi của đời.",
    detail:
      "5 cục: Thủy Nhị (2), Mộc Tam (3), Kim Tứ (4), Thổ Ngũ (5), Hỏa Lục (6). Số trong cục = tốc độ vòng đại hạn (10 năm/đại hạn cộng số cục). Hỏa Lục Cục = đại hạn đầu 6-15 tuổi. Thủy Nhị = 2-11 tuổi. Mệnh cục cũng quyết định vị trí an Tử Vi.",
  },
  "dai-han": {
    term: "Đại hạn",
    short: "Giai đoạn 10 năm — vòng vận chính.",
    detail:
      "12 đại hạn liên tiếp, mỗi đại hạn ~10 năm. Khi đại hạn đến cung nào, cung đó trở thành 'Mệnh đại hạn' — căn tính của bạn trong 10 năm đó được đọc qua sao tại cung. Năm bắt đầu phụ thuộc Mệnh cục.",
  },
  "luu-nien": {
    term: "Lưu niên",
    short: "Vận năm — cung Mệnh thay đổi theo từng năm.",
    detail:
      "Mỗi năm, cung Mệnh 'lưu' đến một chi mới (chi của năm). Tử vi đẩu số dùng can chi năm để xác định Mệnh lưu niên. Ngắn hạn hơn đại hạn — đọc 'năm này tôi đang ở vai gì'.",
  },
  "tieu-han": {
    term: "Tiểu hạn",
    short: "Vận năm theo tuổi — khác lưu niên.",
    detail:
      "Tiểu hạn dùng tuổi mụ + giới tính để tính (không dùng can chi năm). Một số phái coi trọng tiểu hạn hơn lưu niên cho dự đoán biến cố. App này có cả 2 tùy chọn.",
  },
  "tu-hoa": {
    term: "Tứ hóa (Phi hóa)",
    short: "4 mutagen — Lộc, Quyền, Khoa, Kỵ — biến đổi sao.",
    detail:
      "Mỗi can có 4 sao chính bị 'hóa' thành 1 trong 4 trạng thái: Lộc (lợi/thuận), Quyền (quyền lực), Khoa (danh/khoa cử), Kỵ (vướng/lo). Hóa thay đổi 'phase' của sao — không thêm/bớt sao mà thay đổi cách sao biểu hiện.",
  },
};

export function explain(key: string): ConceptDef | null {
  return CONCEPTS[key] ?? null;
}

export const ALL_CONCEPTS = Object.values(CONCEPTS);
