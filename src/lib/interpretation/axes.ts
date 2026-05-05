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
        title: "Tín hiệu di chuyển qua các Màn hình",
        body: "Bản thể không thay đổi. Nhưng tín hiệu đi qua các bối cảnh khác nhau, bóng đổ xuống mỗi nơi một dạng. Nhận ra điểm bất biến đằng sau các vai diễn là cốt lõi của việc tu tập tự chứng.",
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
        body: "Cách cha mẹ đối xử (Phụ Mẫu) ảnh hưởng trực tiếp đến cơ thể và sức khỏe (Tật Ách). Stress di truyền không chỉ qua gen mà qua khuôn mẫu phản ứng. Bệnh tật cơ thể nhiều khi là tiếng nói của sang chấn không kịp xử lý.",
      },
      tamly: {
        title: "Input từ người lớn → Output trong vô thức",
        body: "Phụ Mẫu là dữ liệu đầu vào — niềm tin, kỳ vọng, tổn thương được truyền lại. Tật Ách là phản ứng vô thức — cơ thể và bản năng phản hồi như thế nào với dữ liệu đó. Trục này là đường ống nhân quả thế hệ.",
      },
      tamlinh: {
        title: "Cổng kết nối với Vũ trụ",
        body: "Phụ Mẫu = nguyên tắc vũ trụ (bối cảnh được lập trình sẵn). Tật Ách = khẩu độ nơi bản thể quan sát và phản ứng với bối cảnh đó. Trục này là cổng nơi nghiệp quả từ vũ trụ chảy vào và ra qua bạn. Bài học: không kẹt vào cả hai đầu — không oán trách input, không đồng hóa với phản ứng.",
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
        body: "Phúc Đức là phước báu vô hình (an, may, được trợ lực). Tài Bạch là tiền hữu hình. Hai cung đối nhau cho thấy: tiền không phải nguồn an toàn duy nhất, và phước không phải lúc nào cũng thành tiền.",
      },
      tamly: {
        title: "Cảm giác 'đủ' không tỉ lệ thuận với số dư tài khoản",
        body: "Người nặng cung Tài Bạch thường tính giá trị bản thân qua thu nhập. Người nặng Phúc Đức tính qua cảm giác bình an. Trục này tiết lộ: bạn đo 'giàu' bằng tiền hay bằng cảm giác — và cái đo đó có dẫn đến hạnh phúc thực sự không.",
      },
      tamlinh: {
        title: "Phước là dòng chảy, tiền là kết tinh tạm",
        body: "Phước là dòng năng lượng đang chảy. Tiền là một dạng kết tinh tạm thời của dòng đó trên màn hình 3D. Tập trung vào kết tinh sẽ làm tắc dòng. Tập trung vào dòng, kết tinh tự đến.",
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
        body: "Điền Trạch là 'vương quốc' bạn dựng trên màn hình 3D. Tử Nữ là dấu vết bạn để lại sau khi bạn đi — không nhất thiết qua con sinh học, mà qua bất cứ ai bạn nuôi dưỡng. Hai cung này chỉ đầy đủ khi đi cùng: kiến tạo vì có ai đó sẽ bước vào.",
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
        body: "Một số người ngoài cứng cỏi, ở nhà mềm; ngược lại có người ngoài hiền, về nhà bùng. Trục này soi cách bạn phân chia năng lượng — và liệu sự phân chia đó là cân bằng lành mạnh hay là mặt nạ tiêu hao.",
      },
      tamlinh: {
        title: "Hai dạng hành động — công và mật",
        body: "Hành động ngoài (Quan Lộc) là cách tín hiệu bạn ảnh hưởng lên màn hình tập thể. Hành động trong (Phu Thê) là cách tín hiệu bạn cộng hưởng với một tần số khác. Cả hai đều là sự thực thi — và tính chân thật phải đồng nhất ở cả hai.",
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
        title: "Đồng đẳng gốc (tình-nghĩa) ↔ Vận hành xã hội (dụng-lợi)",
        body: "Huynh Đệ = quan hệ tình-nghĩa-gốc rễ (anh chị em ruột, bạn cốt cán cùng tầng) — vững, ổn định, ít cô độc, nhưng giới hạn (không tự mở rộng). Nô Bộc = quan hệ dụng-lợi-vận hành (đối tác, cấp trên, cấp dưới, quý nhân ngoài xã hội) — mở rộng nhanh, lên cơ hội, nhưng biến động + rủi ro phản bội/chiếm đoạt cao. Trục này là 'lực hỗ trợ con người' trong khung 5 trục: Phúc-Tài (gốc/dòng) → **Nô-Huynh (tạo lực)** → Điền-Tử (kết quả/kế thừa). Quan trọng: hai cung XUNG CHIẾU 180° nên ÍT KHI cùng đẹp — số nhiều rơi vào pattern bù trừ. 4 cách cục thường gặp: (1) **cả 2 đẹp** = 'nhân hòa' lý tưởng, đi đâu cũng có người đỡ — hiếm gặp; (2) **cả 2 xấu** = cô lập, khó gặp người thật lòng, làm gì cũng thiếu lực đỡ; (3) **Huynh tốt-Nô xấu** = trong nhà có gốc, nhưng ra ngoài bị đối tác/cộng sự phản, cấp trên chiếm công, hợp tác sai người → 'ít mà chất' tốt hơn 'nhiều mà loạn', cẩn trọng chọn bạn + giữ nguyên tắc rõ ràng; (4) **Huynh xấu-Nô tốt** = 'ra ngoài mà nên', gia đình không phải điểm tựa (có khi áp lực) nhưng quý nhân/đồng nghiệp ngoài xã hội nâng đỡ → sớm độc lập, xây 'gia đình thứ hai' bên ngoài, vẫn giữ ranh giới tránh lệ thuộc.",
      },
      tamly: {
        title: "Tình-nghĩa (vững nhưng giới hạn) ↔ Lợi-dụng (mở nhưng biến động)",
        body: "Hai cung mang hai tính chất tâm lý đối lập. **Huynh Đệ** = chỗ dựa cảm xúc nguyên thủy, an toàn nội tâm, 'cùng tầng cùng gốc' — stable but limited. **Nô Bộc** = mở rộng cơ hội, dùng người được, hấp dẫn duyên xã hội — expand but volatile (lợi đến nhanh thì cũng đi nhanh, partnership tan nhanh, rủi ro phản bội cao). Khuôn mẫu quan hệ với anh chị em từ nhỏ thường lan ra cách xây mạng lưới sau này: Huynh là cạnh tranh ngầm → Nô dễ thành môi trường so bì + đề phòng; Huynh là hỗ trợ → Nô dễ thành cộng đồng nuôi dưỡng. Khi **Huynh yếu mà Nô mạnh** → nội tâm thường thiếu chỗ dựa kín, quan hệ rộng nhưng không sâu, dễ cô đơn giữa đám đông. Khi **Huynh mạnh mà Nô yếu** → có gốc cảm xúc nhưng dễ bị 'người ngoài' lừa do mặc định mọi quan hệ đều là tình nghĩa, cả nể → vùng cần tỉnh táo là phân biệt 'tình' với 'dụng'.",
      },
      tamlinh: {
        title: "Vòng trong Soul Group (contract cũ) ↔ Vòng ngoài (contract kiếp này)",
        body: "Huynh Đệ là Soul Group cốt lõi — linh hồn đi cùng nhiều kiếp, contract đã ký từ trước. Nô Bộc là vòng tương tác rộng — linh hồn cùng giai đoạn, contract cụ thể cho kiếp này (mài giũa, dạy bài, hoặc hoàn tất). Pattern bù trừ ở trục này phản ánh thiết kế linh hồn: kiếp này linh hồn cần học bài về 'gia đình ruột thịt' → Huynh nặng + Nô nhẹ; cần học bài 'tự lực, ra ngoài tìm nâng đỡ' → Huynh nhẹ + Nô nặng. Cả hai đều là tấm gương — không ngẫu nhiên trong việc gặp ai. Nhân hòa = trục **Nhân** trong Thiên-Địa-Nhân, quyết định cùng năng lực mà người đi nhanh người chậm.",
      },
    },
    questions: [
      "Khi gặp khó khăn lớn, ai là người bạn gọi đầu tiên — anh em ruột/bạn từ thuở nhỏ, hay đối tác/quý nhân ngoài xã hội? Câu trả lời cho biết bạn đang ở cách cục Huynh-trội hay Nô-trội.",
      "Trong các lần hợp tác/làm chung gần nhất — bạn được nâng đỡ hay bị chiếm công nhiều hơn? Pattern đó nói gì về cung Nô Bộc của bạn?",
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
