/**
 * Foreword — explains the "phản chiếu, không phải bói" frame.
 * Static content; no inputs. Adds page break before so caller doesn't manage it.
 */
import type { PdfContent } from "../types";

export function buildForeword(): PdfContent[] {
  return [
    { text: "Lời mở", style: "h1", pageBreak: "before" },
    {
      text: [
        "Báo cáo này đọc lá số Tử Vi Đẩu Số như ",
        { text: "gợi ý quan sát", bold: true },
        ", không phải lời tiên đoán. Mỗi cung, sao và phi hóa chỉ là một góc nhìn về khuynh hướng sống: chỗ thuận, chỗ vướng, chỗ nên nuôi dưỡng và chỗ cần tiết chế.",
      ],
      style: "body",
      margin: [0, 0, 0, 8],
    },
    {
      text: [
        "Báo cáo cố ý dùng ngôn ngữ ",
        { text: "quan sát", italics: true },
        " thay vì ",
        { text: "phán quyết", italics: true },
        ". Những chữ như ",
        { text: "thuận", italics: true },
        ", ",
        { text: "nặng", italics: true },
        " chỉ nói về độ nổi bật của một khuynh hướng, không phải nhãn số phận. Đọc lá số là nhìn lại thế mạnh, điểm dễ mắc kẹt và lựa chọn có thể thay đổi.",
      ],
      style: "body",
      margin: [0, 0, 0, 8],
    },
    {
      text: "Cấu trúc báo cáo",
      style: "h3",
    },
    {
      ul: [
        {
          text: [
            { text: "Khung lá số", bold: true },
            " — nạp âm, Mệnh-Cục, Thân vị, Mệnh chủ và Thân chủ",
          ],
        },
        {
          text: [
            { text: "12 cung chi tiết", bold: true },
            " — sao, độ sáng, phi hóa xuất/nhập, tam phương tứ chính",
          ],
        },
        {
          text: [
            { text: "Bốn khía cạnh tổng hợp", bold: true },
            " — Nội tâm, Xã hội, Sự nghiệp - Gia đình, Di sản",
          ],
        },
        {
          text: [
            { text: "Đại Hạn", bold: true },
            " và lưu niên hiện tại",
          ],
        },
        {
          text: [
            { text: "Phụ lục", bold: true },
            " — thuật ngữ, các sao, độ sáng, phi hóa",
          ],
        },
      ],
      style: "body",
      margin: [0, 0, 0, 10],
    },
    {
      text: "Đọc chậm. Mỗi cung là một câu hỏi; mỗi phi hóa là một hướng cần quan sát.",
      style: "mutedItalic",
      margin: [0, 4, 0, 0],
    },
  ];
}
