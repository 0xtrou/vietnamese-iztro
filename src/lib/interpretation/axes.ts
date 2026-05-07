import type { AxisMatch, Layer, NarrativeBlock } from "./types";

interface AxisDef {
  id: string;
  name: string;
  pair: [string, string];
  layers: Partial<Record<Layer, NarrativeBlock>>;
  questions: string[];
}

const AXES: AxisDef[] = [
  {
    id: "menh-thiendi",
    name: "Mệnh ↔ Thiên Di",
    pair: ["Mệnh", "Thiên Di"],
    layers: {
      truyenthong: {
        title: "Bản thể ↔ Thế giới ngoài",
        body: "Mệnh là cách bạn nhìn mình từ bên trong. Thiên Di là cách bạn vận hành khi rời khỏi vùng quen thuộc — đi xa, gặp người mới, va chạm môi trường lạ. Hai cung đối xung nhau cho thấy: căn tính nội tại và năng lực thích ứng ngoài luôn ảnh hưởng lẫn nhau.",
      },
      tamly: {
        title: "Bản ngã hiện ra rõ nhất khi rời nhà",
        body: "Khi ở nhà, các vai trò xã hội che một phần con người thật. Đi xa lột bỏ những lớp đó — bạn thấy mình ngoài cấu trúc cũ. Mâu thuẫn giữa Mệnh và Thiên Di chính là khoảng cách giữa con người bạn nghĩ mình là, và con người xuất hiện khi không ai biết bạn.",
      },
      tamlinh: {
        title: "Bản thể đi qua nhiều bối cảnh",
        body: "Bối cảnh thay đổi làm lộ ra các phiên bản khác nhau của mình. Điểm cần quan sát là phần nào vẫn nhất quán dù vai trò và môi trường thay đổi.",
      },
    },
    questions: [
      "Bạn ở phiên bản nào của mình khi đi xa nhà? Phiên bản đó có thật hơn phiên bản ở nhà không?",
      "Có lần nào bạn về sau một chuyến đi và cảm thấy 'không vừa' với cuộc sống cũ?",
    ],
  },
  {
    id: "phu-tat",
    name: "Phụ Mẫu ↔ Tật Ách",
    pair: ["Phụ Mẫu", "Tật Ách"],
    layers: {
      truyenthong: {
        title: "Cha mẹ ↔ Sức khỏe",
        body: "Cách cha mẹ đối xử (Phụ Mẫu) ảnh hưởng trực tiếp đến cơ thể và sức khỏe (Tật Ách). Áp lực truyền đời không chỉ đi qua dòng máu mà còn qua khuôn mẫu phản ứng. Bệnh tật cơ thể nhiều khi là tiếng nói của sang chấn không kịp xử lý.",
      },
      tamly: {
        title: "Khuôn mẫu từ người lớn → phản ứng thân tâm",
        body: "Phụ Mẫu cho thấy niềm tin, kỳ vọng và áp lực được trao từ người lớn. Tật Ách cho thấy cơ thể và bản năng đáp lại các khuôn mẫu đó ra sao.",
      },
      tamlinh: {
        title: "Cổng nối bối cảnh được trao và phản ứng bên trong",
        body: "Phụ Mẫu là bối cảnh được trao: gia đình, quyền uy, niềm tin nền. Tật Ách là nơi cơ thể và vô thức phản ứng với bối cảnh ấy. Bài học của trục này là không oán trách điều được trao, cũng không để phản ứng cũ điều khiển mình.",
      },
    },
    questions: [
      "Có một dạng bệnh hoặc khó chịu cơ thể lặp lại mà bạn nghi ngờ nó liên quan đến cha mẹ — bạn đã thật sự nhìn vào chưa?",
      "Một niềm tin từ gia đình về 'cuộc đời nên thế nào' — bạn đang sống theo nó hay đang vô thức nổi loạn chống lại nó?",
    ],
  },
  {
    id: "phuc-tai",
    name: "Phúc Đức ↔ Tài Bạch",
    pair: ["Phúc Đức", "Tài Bạch"],
    layers: {
      truyenthong: {
        title: "Phước ngầm ↔ Tài hữu hình",
        body: "Phúc Đức là phước nền vô hình: cảm giác an, duyên được trợ lực, phần nâng đỡ không luôn đo được bằng tiền. Tài Bạch là tiền hữu hình. Hai cung đối nhau cho thấy: tiền không phải nguồn an toàn duy nhất, và phước không phải lúc nào cũng thành tiền.",
      },
      tamly: {
        title: "Cảm giác 'đủ' không tỉ lệ thuận với số dư tài khoản",
        body: "Người nặng cung Tài Bạch thường tính giá trị bản thân qua thu nhập. Người nặng Phúc Đức tính qua cảm giác bình an. Trục này tiết lộ: bạn đo 'giàu' bằng tiền hay bằng cảm giác — và cái đo đó có dẫn đến hạnh phúc thực sự không.",
      },
      tamlinh: {
        title: "Nền an ổn và dòng tiền cụ thể",
        body: "Phúc Đức nói về cảm giác đủ và nền nâng đỡ; Tài Bạch nói về dòng tiền cụ thể. Khi chỉ nhìn tiền, đương số dễ bỏ qua các nguồn an ổn không đo bằng số dư.",
      },
    },
    questions: [
      "Khi tài khoản tăng, cảm giác 'đủ' có tăng theo không, hay vẫn ở yên một chỗ?",
      "Có lần bạn nhận được tiền 'không xứng' với công sức — bạn thấy nó là phước hay là gánh?",
    ],
  },
  {
    id: "dien-tu",
    name: "Điền Trạch ↔ Tử Nữ",
    pair: ["Điền Trạch", "Tử Nữ"],
    layers: {
      truyenthong: {
        title: "Di sản ↔ Người kế thừa",
        body: "Điền Trạch là không gian/tài sản ổn định (nhà, đất, tổ ấm). Tử Nữ là con cái và những gì sinh ra từ bạn (sáng tạo, dự án). Trục này là đường truyền: bạn xây gì để truyền cho ai.",
      },
      tamly: {
        title: "Không gian trong và ngoài",
        body: "Điền Trạch là không gian vật lý phản ánh nội tâm. Tử Nữ là sự tiếp nối — biểu hiện rằng bạn không chỉ tồn tại cho mình. Mâu thuẫn ở trục này thường là: muốn giữ riêng vs muốn truyền lại.",
      },
      tamlinh: {
        title: "Di sản kiến tạo và sự tiếp nối tinh thần",
        body: "Điền Trạch là 'lãnh địa' bạn dựng trong đời sống vật chất. Tử Nữ là dấu vết bạn để lại sau khi bạn đi — không nhất thiết qua con sinh học, mà qua bất cứ ai bạn nuôi dưỡng. Hai cung này chỉ đầy đủ khi đi cùng: kiến tạo vì có ai đó sẽ bước vào.",
      },
    },
    questions: [
      "Không gian sống hiện tại của bạn — bạn xây nó cho riêng bạn, hay đã hình dung ai đó cùng ở?",
      "Một thứ bạn đang nuôi dưỡng (con người, dự án, ý tưởng) — bạn có sẵn sàng để nó vượt khỏi tầm tay khi đến lúc?",
    ],
  },
  {
    id: "quan-phu",
    name: "Quan Lộc ↔ Phu Thê",
    pair: ["Quan Lộc", "Phu Thê"],
    layers: {
      truyenthong: {
        title: "Sự nghiệp ↔ Hôn nhân",
        body: "Quan Lộc là cách bạn hành động trong vai trò công cộng (nghề nghiệp, danh phận). Phu Thê là cách bạn hành động trong vai trò thân mật (vợ chồng, người yêu). Hai cung đối nhau cho thấy: phong cách của bạn ngoài đời và ở nhà có khớp không.",
      },
      tamly: {
        title: "Bạn có dùng cùng một phong cách ở cả hai sân?",
        body: "Một số người ngoài cứng cỏi, ở nhà mềm; ngược lại có người ngoài hiền, về nhà bùng. Trục này soi cách bạn phân chia lực sống — và liệu sự phân chia đó là cân bằng lành mạnh hay là mặt nạ tiêu hao.",
      },
      tamlinh: {
        title: "Hai dạng hành động — công và mật",
        body: "Hành động ngoài (Quan Lộc) là cách khí của bạn ảnh hưởng lên đời sống chung. Hành động trong (Phu Thê) là cách khí ấy cộng hưởng với một người khác trong quan hệ thân mật. Cả hai đều là sự thực thi — và tính chân thật phải đồng nhất ở cả hai.",
      },
    },
    questions: [
      "Bạn ngoài đời và bạn ở nhà — có giống một người không, hay là hai phiên bản?",
      "Trong quan hệ thân mật, bạn có dẫn dắt như ngoài công việc, hay đảo ngược vai trò hoàn toàn?",
    ],
  },
  {
    id: "huynh-no",
    name: "Huynh Đệ ↔ Nô Bộc",
    pair: ["Huynh Đệ", "Nô Bộc"],
    layers: {
      truyenthong: {
        title: "Quan hệ tình nghĩa gốc ↔ mạng lưới vận hành ngoài xã hội",
        body: "Huynh Đệ là vòng tình nghĩa gốc: anh chị em ruột, bạn cốt cán cùng tầng, những người tạo cảm giác có gốc. Nô Bộc là mạng lưới vận hành ngoài xã hội: cộng sự, cấp trên, cấp dưới, quý nhân và người cùng làm việc. Hai cung thường tạo thế bù trừ: Huynh vững mà Nô rối thì nên chọn quan hệ ít nhưng chắc; Nô rộng mà Huynh thiếu gốc thì dễ 'ra ngoài mà nên', nhưng cần giữ ranh giới để không lệ thuộc vào người ngoài.",
      },
      tamly: {
        title: "Có gốc tình nghĩa ↔ có mạng lưới vận hành",
        body: "Hai cung mang hai tính chất tâm lý đối lập. **Huynh Đệ** là chỗ dựa cảm xúc nguyên thủy, an toàn nội tâm, 'cùng tầng cùng gốc' — vững nhưng không tự mở rộng. **Nô Bộc** mở cơ hội, tạo duyên xã hội và khả năng hợp tác — rộng nhưng nhiều biến động. Khuôn mẫu quan hệ với anh chị em từ nhỏ thường lan ra cách xây mạng lưới sau này: Huynh cạnh tranh ngầm → Nô dễ thành môi trường so bì và đề phòng; Huynh hỗ trợ → Nô dễ thành cộng đồng nuôi dưỡng. Khi thiếu gốc mà mạng lưới rộng, nội tâm dễ cô đơn giữa đám đông. Khi có gốc nhưng mạng lưới rối, vùng cần tỉnh táo là phân biệt tình nghĩa với vai trò vận hành.",
      },
      tamlinh: {
        title: "Vòng thân thuộc ↔ vòng quan hệ xã hội",
        body: "Huynh Đệ là vòng gần, bền và giàu tình nghĩa. Nô Bộc là vòng rộng, nhiều cơ hội nhưng biến động hơn. Trục này giúp đọc cách đương số chọn người để dựa, hợp tác và giữ ranh giới.",
      },
    },
    questions: [
      "Khi gặp khó khăn lớn, ai là người bạn gọi đầu tiên — anh em ruột/bạn từ thuở nhỏ, hay đối tác/quý nhân ngoài xã hội? Câu trả lời cho biết bạn đang dựa nhiều hơn vào vòng Huynh hay vòng Nô.",
      "Trong các lần hợp tác/làm chung gần nhất — bạn được nâng đỡ hay bị chiếm công nhiều hơn? Khuôn mẫu đó nói gì về cung Nô Bộc của bạn?",
      "Mạng lưới hiện tại nuôi dưỡng đôi bên hay là sân khấu so bì? Khuôn mẫu này có liên quan đến quan hệ với anh chị em từ nhỏ không?",
    ],
  },
];

export function detectAxis(palaceName: string): AxisMatch | null {
  for (const def of AXES) {
    if (def.pair[0] === palaceName) {
      return {
        id: def.id,
        name: def.name,
        selfPalace: palaceName,
        oppositePalace: def.pair[1],
        layers: def.layers,
        questions: def.questions,
      };
    }
    if (def.pair[1] === palaceName) {
      return {
        id: def.id,
        name: def.name,
        selfPalace: palaceName,
        oppositePalace: def.pair[0],
        layers: def.layers,
        questions: def.questions,
      };
    }
  }
  return null;
}
