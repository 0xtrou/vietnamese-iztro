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
        "Lá số Tử Vi Đẩu Số trong báo cáo này được trình bày như ",
        { text: "tấm gương phản chiếu", bold: true },
        ", không phải lời tiên đoán. Mỗi sao, mỗi cung, mỗi phi hóa là một lát cắt của cấu hình năng lượng bản mệnh — lát cắt nào cũng có chiều cát, chiều khảo, chiều phát, chiều nén.",
      ],
      style: "body",
      margin: [0, 0, 0, 8],
    },
    {
      text: [
        "Báo cáo cố tình giữ ngôn ngữ ",
        { text: "quan sát", italics: true },
        " thay vì ",
        { text: "phán quyết", italics: true },
        ". Khi sách phú dùng chữ ",
        { text: "đại quý", italics: true },
        ", ",
        { text: "đại hung", italics: true },
        " — đây là dấu chỉ chiều mạnh của cấu hình, không phải nhãn số phận. Đọc một bản mệnh là đọc bản đồ tiềm năng + khảo nghiệm: đất nào thuận dòng, đất nào nén lại; chiều nào cần nuôi, chiều nào cần buông.",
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
            " — Linh hồn, Xã hội, Sự nghiệp - Gia đình, Di sản",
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
            " — thuật ngữ, tinh diệu, độ sáng, phi hóa",
          ],
        },
      ],
      style: "body",
      margin: [0, 0, 0, 10],
    },
    {
      text: "Đọc chậm. Mỗi cung là một lớp học. Mỗi phi hóa là một dòng chảy.",
      style: "mutedItalic",
      margin: [0, 4, 0, 0],
    },
  ];
}
