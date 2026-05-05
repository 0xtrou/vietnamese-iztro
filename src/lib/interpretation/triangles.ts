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
        title: "Bộ ba thực thi của Tín hiệu",
        body: "Tín hiệu (Mệnh) phóng chiếu ra hành động (Quan Lộc), thế giới phản hồi bằng dòng tài (Tài Bạch). Cả ba phải đồng tần. Khi lệch, vũ trụ gửi tín hiệu chỉnh — thường qua khủng hoảng nghề nghiệp hoặc tài chính. Đó không phải hình phạt, là feedback.",
      },
    },
    questions: [
      "Mệnh - Quan - Tài của bạn có khớp không, hay có một cái đang lệch tone với hai cái còn lại?",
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
        title: "Dòng chảy nghiệp quả thế hệ",
        body: "Bạn là một mắt xích trong dòng chảy linh hồn rộng. Những gì cha mẹ chưa giải quyết được giao cho bạn. Những gì bạn không giải sẽ giao cho thế hệ sau. Bài học cao: nhận ra bạn có quyền chọn cắt đứt vòng lặp tổn thương.",
      },
    },
    questions: [
      "Một khuôn mẫu từ cha mẹ → bạn → con cái (hoặc người bạn cố vấn) — nó đang truyền tốt hay xấu?",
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
        title: "Trường nghiệp quả tương tác",
        body: "Cảm giác 'đủ' (Phúc) → cách bạn cởi mở khi gặp người mới (Thiên Di) → kiểu đối tác bạn thu hút (Phu Thê). Khi Phúc đứt, di chuyển thành chạy trốn, thân mật thành bám víu. Khi Phúc đầy, di chuyển là cuộc khám phá, thân mật là sự cộng hưởng.",
      },
      tamlinh: {
        title: "Trường gặp gỡ của các linh hồn",
        body: "Phúc Đức + Thiên Di + Phu Thê = nơi gia đình linh hồn (Soulmates, karmic, twinflame) tìm thấy nhau. Bạn không 'tìm' người đúng — bạn ở đúng tần số, người đúng tự đến. Ai đến đời bạn = phản chiếu trạng thái tần số bạn lúc đó.",
      },
    },
    questions: [
      "Người bạn đời gần nhất xuất hiện khi bạn đang ở trạng thái nào — đủ, hay thiếu?",
      "Có chuyến đi nào dẫn bạn đến một mối quan hệ định mệnh? Bạn đang ở 'tần số' gì trước chuyến đi đó?",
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
        title: "Hệ sinh thái linh hồn",
        body: "Tật Ách là khẩu độ (nơi bạn quan sát). Huynh Đệ là gia đình linh hồn (soulmate, karmic, twinflame) — những mảnh ghép được lập trình để mài giũa bạn. Điền Trạch là di sản kiến tạo — vương quốc bạn xây trên màn hình 3D. Cả ba tạo thành một hệ sinh thái khép kín cho linh hồn trải nghiệm sự sáng tạo. Bạn không thể có Điền sạch nếu Tật còn nhiễu, hoặc nếu liên tục lao vào quan hệ nghiệp quả ở Huynh.",
      },
    },
    questions: [
      "Không gian sống của bạn có phản chiếu trạng thái nội tâm không, hay đang lệch tone?",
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
