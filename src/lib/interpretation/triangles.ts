import type { Layer, NarrativeBlock, TriangleMatch } from "./types";

interface TriangleDef {
  id: string;
  name: string;
  palaces: [string, string, string];
  layers: Partial<Record<Layer, NarrativeBlock>>;
  questions: string[];
}

const TRIANGLES: TriangleDef[] = [
  {
    id: "identity",
    name: "Tam hợp Bản thể (Mệnh - Tài - Quan)",
    palaces: ["Mệnh", "Tài Bạch", "Quan Lộc"],
    layers: {
      truyenthong: {
        title: "Bản thể - Tài lộc - Sự nghiệp",
        body: "Vòng tam hợp đầu tiên: bạn là ai (Mệnh), bạn kiếm/tiêu thế nào (Tài Bạch), bạn hành động ra sao trong vai trò công cộng (Quan Lộc). Ba cung này tạo nên 'cách bạn xuất hiện trong đời sống vật chất'.",
      },
      tamly: {
        title: "Vòng lặp căn tính",
        body: "Mệnh nói bạn nghĩ mình là ai. Quan Lộc nói bạn hành động ra sao. Tài Bạch nói thế giới phản hồi bạn thế nào. Khi ba cái khớp = an. Khi lệch = cảm giác 'không phải mình'. Trục này là chỗ đầu tiên cần soi khi thấy đời 'không đúng'.",
      },
      tamlinh: {
        title: "Bộ ba đưa bản thể vào đời sống",
        body: "Mệnh đặt khí bản thể, Quan Lộc đưa khí ấy thành hành động, Tài Bạch cho thấy đời sống phản hồi ra sao. Khi ba cung lệch nhịp, thường xuất hiện khủng hoảng nghề nghiệp hoặc tiền bạc để buộc đương số chỉnh lại hướng đi.",
      },
    },
    questions: [
      "Mệnh - Quan - Tài của bạn có khớp không, hay có một phần đang lệch nhịp với hai cái còn lại?",
      "Khi nghề và tiền cùng đến nhưng bạn vẫn không cảm thấy 'là mình' — bạn nghĩ Mệnh đang nói gì?",
    ],
  },
  {
    id: "lineage",
    name: "Tam hợp Truyền thừa (Phụ Mẫu - Nô Bộc - Tử Nữ)",
    palaces: ["Phụ Mẫu", "Nô Bộc", "Tử Nữ"],
    layers: {
      truyenthong: {
        title: "Cha mẹ - Bạn bè - Con cái",
        body: "Vòng tam hợp này trải dài qua các thế hệ và các vòng quan hệ: bạn học từ ai (Phụ Mẫu), bạn đi cùng ai (Nô Bộc), bạn nuôi ai (Tử Nữ). Đây là chuỗi truyền thừa.",
      },
      tamly: {
        title: "Khuôn mẫu được nhận, dùng, trao",
        body: "Cách cha mẹ đối xử với bạn → trở thành mẫu mực vô thức cách bạn đối xử với bạn bè → và cách bạn nuôi con (sinh học hoặc tinh thần). Vòng này có thể truyền tổn thương hoặc truyền chữa lành. Bạn ở giữa — quyết định gì đi qua, gì dừng lại.",
      },
      tamlinh: {
        title: "Dòng khuôn mẫu qua các thế hệ",
        body: "Những gì cha mẹ chưa xử lý có thể thành khuôn mẫu đương số tiếp nhận. Phần cần đọc là điều gì nên được giữ, điều gì nên dừng lại trước khi truyền sang thế hệ sau.",
      },
    },
    questions: [
      "Một khuôn mẫu từ cha mẹ → bạn → con cái (hoặc người bạn cố vấn) — nó đang nâng đỡ hay đang lặp lại điều cần dừng?",
      "Bạn của bạn hôm nay có giống cha mẹ bạn ngày nhỏ không? Bạn đang lặp lại quan hệ cũ hay đang sửa nó?",
    ],
  },
  {
    id: "movement",
    name: "Tam hợp Trường Nghiệp (Phúc Đức - Thiên Di - Phu Thê)",
    palaces: ["Phúc Đức", "Thiên Di", "Phu Thê"],
    layers: {
      truyenthong: {
        title: "Phước - Đi xa - Hôn nhân",
        body: "Phước báu (Phúc Đức) ảnh hưởng cách bạn di chuyển (Thiên Di) và cách bạn yêu (Phu Thê). Đi đúng nơi gặp đúng người. Người đời gọi đó là 'duyên', cấu trúc gọi là tam hợp.",
      },
      tamly: {
        title: "Trạng thái bên trong khi gặp người",
        body: "Phúc Đức cho thấy nền an ổn, Thiên Di là cách mở ra với môi trường mới, Phu Thê là kiểu thân mật được thu hút. Khi nền an ổn yếu, di chuyển dễ thành chạy trốn, thân mật dễ thành bám víu.",
      },
      tamlinh: {
        title: "Cách đương số bước vào các mối duyên",
        body: "Tam hợp này đọc trạng thái bên trong trước khi gặp người và đi xa. Người đến thường phản chiếu nhịp sống, nhu cầu tình cảm và mức an ổn của đương số ở thời điểm đó.",
      },
    },
    questions: [
      "Người bạn đời gần nhất xuất hiện khi bạn đang ở trạng thái nào — đủ, hay thiếu?",
      "Có chuyến đi nào dẫn bạn đến một mối duyên sâu? Trước chuyến đi đó, trạng thái bên trong của bạn là gì?",
    ],
  },
  {
    id: "manifestation",
    name: "Tam hợp Kiến tạo (Điền Trạch - Tật Ách - Huynh Đệ)",
    palaces: ["Điền Trạch", "Tật Ách", "Huynh Đệ"],
    layers: {
      truyenthong: {
        title: "Đất - Sức khỏe - Anh em",
        body: "Vòng tam hợp này gắn không gian sống (Điền Trạch), cơ thể (Tật Ách), và quan hệ máu mủ (Huynh Đệ). Sức khỏe phụ thuộc vào không gian và mạng lưới gần. Đó không chỉ là môi trường vật lý mà cả 'môi trường người'.",
      },
      tamly: {
        title: "Vô thức - Tấm gương - Vật chất hóa",
        body: "Tật Ách là vô thức của bạn. Huynh Đệ là tấm gương phản chiếu vô thức đó qua người khác. Điền Trạch là kết quả vật chất hóa từ vô thức. Vòng này: nội tâm bạn → người xung quanh phản chiếu → kết tinh thành không gian.",
      },
      tamlinh: {
        title: "Không gian sống, cơ thể và quan hệ gần",
        body: "Tật Ách cho thấy phản ứng thân tâm; Huynh Đệ cho thấy người gần phản chiếu điều đó; Điền Trạch là không gian sống kết tinh từ nhịp sống bên trong.",
      },
    },
    questions: [
      "Không gian sống của bạn có phản chiếu trạng thái nội tâm không, hay đang lệch nhịp?",
      "Một người 'tấm gương' đã đến đời bạn để buộc bạn nhìn thấy điều gì trong vô thức?",
    ],
  },
];

export function detectTriangle(palaceName: string): TriangleMatch | null {
  for (const def of TRIANGLES) {
    if (def.palaces.includes(palaceName)) {
      return {
        id: def.id,
        name: def.name,
        palaces: def.palaces,
        layers: def.layers,
        questions: def.questions,
      };
    }
  }
  return null;
}
