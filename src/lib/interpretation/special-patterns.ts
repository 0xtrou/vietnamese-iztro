import type { Astrolabe } from "../iztro-service";
import { resolveTrietTuanPairs } from "../iztro-service";
import type { Layer, NarrativeBlock, SpecialPatternMatch } from "./types";
import { buildChartStars, starsAt } from "./chart-stars";
import { describeTamKhong, detectTamKhong, tamKhongEvidenceLines, tamKhongLyDoLoai, tamKhongMainLabel, tamKhongTanBienLabel } from "./tam-khong";
import { placementLines, placementsInTamPhuong } from "./placement";
import { detectBienCach } from "./bien-cach";
import { normalizeBrightness } from "./annotations";

interface PatternBundle {
  id: string;
  name: string;
  scope: "chart" | "palace" | "axis" | "triangle";
  layers: Partial<Record<Layer, NarrativeBlock>>;
}

const PATTERNS: Record<string, PatternBundle> = {
  laVong: {
    id: "la-vong",
    name: "Trục La Võng (Thìn – Tuất)",
    scope: "axis",
    layers: {
      truyenthong: {
        title: "Thiên La, Địa Võng",
        body: "Thìn là Thiên La, Tuất là Địa Võng, hai sao Thổ cố định ở hai cung này. Tân Biên (Thái Thứ Lang) mô tả cặp sao này là kìm hãm, gây rắc rối và ngăn trở công việc, nghĩa gốc là bắt bớ, giam cầm. Đọc theo hướng phản chiếu, lĩnh vực của cung nằm ở Thìn hoặc Tuất hay có những quãng như bị giữ lại: càng dùng sức đẩy càng chậm, kiên nhẫn gỡ từng mối thì dễ thông hơn.",
      },
      tamly: {
        title: "Cảm giác bị cấu trúc giữ lại",
        body: "Trong lĩnh vực của cung này, người ta dễ thấy như có những sợi dây vô hình: nghĩa vụ gia đình, hoàn cảnh, niềm tin được truyền lại. Phản ứng tự nhiên là vùng ra, nhưng càng vùng càng thấy chặt. Điều thường giúp được là gọi đúng tên từng ràng buộc, phân biệt cái nào thật sự phải giữ, cái nào chỉ còn là thói quen.",
      },
      tamlinh: {
        title: "Vùng ràng buộc khó gỡ",
        body: "Trục La Võng có thể đọc như một bài học về sức lực. Có những nút thắt không mở bằng lực, chỉ mở khi đủ chậm để thấy nó được thắt thế nào. Tu tâm ở đây là bớt giằng co, kiên nhẫn chờ duyên đến lúc nút tự lỏng. Lưới chỉ chặt với người đang giằng co.",
      },
    },
  },
  tamKhongDac: {
    id: "tam-khong-dac",
    name: "Mệnh vô chính diệu đắc Tam Không",
    scope: "palace",
    layers: {
      truyenthong: {
        title: "Vô chính diệu đắc Tam Không",
        body: "Mệnh không có chính tinh tọa thủ mà đủ Tam Không: hoặc Tuần, Triệt án ngữ tại Mệnh và hai sao Không còn lại hội chiếu về, hoặc Thiên Không tọa thủ và Tuần, Triệt tam hợp chiếu. Tam Không gồm Tuần, Triệt, Thiên Không; Địa Không không tính. Đắc Tam Không thì không mượn chính tinh xung chiếu an vào, Mệnh được đọc bằng chính nó. Cổ thư luận cách này bạo phát bạo tàn: ứng vào đời sống là những giai đoạn lên nhanh rồi thu lại, có thay đổi bất ngờ. Mệnh Hỏa hoặc Mệnh Kim được nói là hưởng mạnh, Hỏa đẹp hơn Kim.",
      },
      tamly: {
        title: "Cung trống được ba sao Không giữ",
        body: "Mệnh không chính tinh thường để hoàn cảnh quanh người ấy tô màu lên. Khi ba sao Không cùng giữ và chiếu về Mệnh, người mang cách hay nhìn ra vấn đề nhanh, dám buông cái đã dựng để dựng cái khác. Khi nghịch, trong lòng thường có cảm giác nền chưa bao giờ đủ chắc để nghỉ, đời có những khúc rẽ lớn.",
      },
      tamlinh: {
        title: "Ba sao Không như ba lần buông",
        body: "Tuần, Triệt, Thiên Không cùng tụ có thể đọc như ba lần buông: buông cái bị che, buông cái bị cắt, buông cái vốn không có chỗ bám. Cung trống ở đây ít bị lấp bằng vai có sẵn, nên có nhiều chỗ để thấy cái mình muốn nắm và cái tự rơi đi.",
      },
    },
  },
  tamKhongKien: {
    id: "tam-khong-kien",
    name: "Mệnh vô chính diệu kiến Không",
    scope: "palace",
    layers: {
      truyenthong: {
        title: "Vô chính diệu, đủ ba sao Không nhưng chưa tọa thủ đúng thế",
        body: "Mệnh không có chính tinh, đủ Tuần, Triệt, Thiên Không trong tam phương tứ chính nhưng Tuần, Triệt không án ngữ Mệnh, cũng không phải Thiên Không tọa thủ với Tuần, Triệt tam hợp chiếu (vd một sao Không chiếu từ xung chiếu). Đây là kiến Không, chưa phải đắc Tam Không.",
      },
      tamly: {
        title: "Sức nén chiếu từ xa",
        body: "Ba sao Không không dồn lên một cung mà chiếu về từ nhiều hướng. Người mang thế này hay thấy mình bị kéo theo những chuyển biến từ ngoài vào hơn là tự mở ra. Khi có một trục riêng, những chuyển biến ấy thành chất liệu; khi chưa có, Mệnh dễ trôi theo hoàn cảnh.",
      },
      tamlinh: {
        title: "Ba sao Không chiếu từ ba hướng",
        body: "Ba sao Không chiếu về từ nhiều hướng có thể đọc như những lời nhắc rằng không điều gì ở đây đứng yên mãi, nên bớt bám vào cái đang có. Mệnh không bị Tuần, Triệt án ngữ nên vẫn để ngỏ: thấy được cái đến và cái đi mà chưa bị chặn bởi một vai nào.",
      },
    },
  },
  tamKhongCungDac: {
    id: "tam-khong-cung-dac",
    name: "Cung vô chính diệu đắc Tam Không",
    scope: "palace",
    layers: {
      truyenthong: {
        title: "Cung vô chính diệu đắc Tam Không",
        body: "Cung không có chính tinh tọa thủ mà đủ Tam Không: hoặc Tuần, Triệt án ngữ tại cung và hai sao Không còn lại hội chiếu về, hoặc Thiên Không tọa thủ và Tuần, Triệt tam hợp chiếu. Cổ thư viết cách này cho Mệnh; ở cung khác là luận rộng ra. Đắc Tam Không thì không mượn chính tinh xung chiếu an vào.",
      },
      tamly: {
        title: "Phần đời của cung được Không bao quanh",
        body: "Phần đời thuộc cung này ít có khuôn sẵn, đổi theo từng giai đoạn. Ba sao Không tụ về làm cho việc gì ở đây cũng có thể đầy rồi trống, và người mang cung thường học cách không bám.",
      },
      tamlinh: {
        title: "Chỗ trống có Không bao quanh",
        body: "Cung trống được ba sao Không chiếu có thể đọc như một chỗ để thực hành buông, trong đúng phần đời mà cung ấy đại diện.",
      },
    },
  },
  tamKhongCungKien: {
    id: "tam-khong-cung-kien",
    name: "Cung vô chính diệu kiến Không",
    scope: "palace",
    layers: {
      truyenthong: {
        title: "Cung vô chính diệu kiến Không",
        body: "Cung không có chính tinh, đủ Tuần, Triệt, Thiên Không trong tam phương tứ chính nhưng Tuần, Triệt không án ngữ cung, cũng không phải Thiên Không tọa thủ với Tuần, Triệt tam hợp chiếu (vd một sao Không chiếu từ xung chiếu): kiến Không, chưa phải đắc Tam Không. Cổ thư viết cách này cho Mệnh; ở cung khác là luận rộng ra.",
      },
      tamly: {
        title: "Không chiếu từ nhiều hướng",
        body: "Ba sao Không chiếu về từ nhiều hướng nên phần đời thuộc cung này hay bị kéo theo chuyển biến từ ngoài vào, ít có chỗ để tự định hình.",
      },
      tamlinh: {
        title: "Không từ nhiều hướng",
        body: "Cung trống không bị Không giữ chặt tại chỗ nên vẫn để ngỏ, thấy được cái đến và cái đi.",
      },
    },
  },
  tamKhongTanBien: {
    id: "tam-khong-tan-bien",
    name: "Đắc Tam Không theo Tân Biên",
    scope: "palace",
    layers: {
      truyenthong: {
        title: "Tuần, Triệt án ngữ và Thiên Không, Địa Không hội hợp",
        body: "Tân Biên ghi Mệnh vô chính diệu rất cần có Tuần, Triệt án ngữ và Thiên Không, Địa Không hội hợp, và chép phú Mệnh vô chính diệu hoan ngộ Tam Không, hựu Song Lộc; có Lộc Tồn, Hóa Lộc hội hợp thì hưởng giàu sang nhưng chẳng được lâu bền. Ở Phúc Đức (6.1.61) vô chính diệu có Tam Không hội hợp thì luận là hưởng phúc, sống lâu. Ở luật này Địa Không được tính vào hội hợp.",
      },
      tamly: {
        title: "Trống mà được Không lấp",
        body: "Theo cách bổ sung của Tân Biên, cung trống có Tuần hoặc Triệt giữ và hai sao Không hội hợp thường sắc sảo, ít bị khuôn cũ giữ chân; khi nghịch, họ thấy nền chưa bao giờ đủ chắc để nghỉ.",
      },
      tamlinh: {
        title: "Nhiều lần buông",
        body: "Tuần hoặc Triệt cùng Thiên Không, Địa Không hội hợp có thể đọc như nhiều lần buông, mỗi lần dọn một chỗ để lúc sau nhìn rõ hơn.",
      },
    },
  },
  tuPhuVuTuong: {
    id: "tu-phu-vu-tuong",
    name: "Tử Vũ Phủ Tướng",
    scope: "chart",
    layers: {
      truyenthong: {
        title: "Tử, Phủ, Vũ, Tướng cùng vòng tam hợp",
        body: "Tử Vi, Thiên Phủ, Vũ Khúc, Thiên Tướng cùng đi trong một vòng tam hợp (hoặc Tử Vi tọa thủ gặp đủ ba sao kia trong tam phương tứ chính); Liêm Trinh cùng vòng thì gọi đủ là Tử Vũ Phủ Tướng Liêm. Phân biệt với Tử Vũ Liêm Sát Phá Tham: ở đây Tử, Vũ, Liêm đi cùng Phủ (kho) và Tướng (ấn) nên thiên về giữ nền, tổ chức, quản trị; vòng tam hợp còn lại của lá số là Sát Phá Tham thuần. Có đủ bộ này thì không tách thêm thẻ Phủ Tướng hay Phủ Tướng triều viên. Tân Biên luận cách này cho cung Mệnh; ở cung khác là luận rộng ra cho việc của cung ấy. Tân Biên nêu Tử Vi gặp Phủ, Vũ, Tướng cùng nhiều sao sáng sủa là cách uy quyền (quân thần khánh hội), nhưng có Kình, Kiếp hội hợp thì khó dựng nghiệp lớn trong thời loạn; Tử Vi và Thiên Phủ đều kỵ Tuần, Triệt án ngữ. Trong bộ này Tử Vi chủ định hướng, Thiên Phủ giữ kho, Vũ Khúc là tài tinh, Thiên Tướng là quyền tinh. Đọc theo hướng phản chiếu, đây là nhóm sao thiên về tổ chức và gánh vác.",
      },
      tamly: {
        title: "Sức tự chủ mạnh",
        body: "Người có cách này khó bị hoàn cảnh kéo lệch. Họ biết mình đứng ở đâu, ôm được nhiều việc, làm đến nơi đến chốn và giữ nguyên tắc. Khi nghịch, họ dễ tự lo hết mọi thứ, khó mở lời nhờ giúp, và đôi khi coi việc nhận hỗ trợ là yếu.",
      },
      tamlinh: {
        title: "Gánh vác mà không đứng một mình",
        body: "Cách cục này có thể đọc như một sức gánh vác lớn. Bài học đi kèm là làm chủ mà không tự cô lập mình trên chỗ cao. Người đứng mũi chịu sào vẫn cần có người đứng bên cạnh.",
      },
    },
  },
  satPhaThamTrieuMenh: {
    id: "sat-pha-tham-hoi-menh",
    name: "Bộ Sát Phá Tham hội Mệnh",
    scope: "chart",
    layers: {
      truyenthong: {
        title: "Sát Phá Tham hội Mệnh",
        body: "Thất Sát, Phá Quân, Tham Lang luôn đứng trên cùng một vòng tam hợp nên thường được gọi chung là một bộ sao (Tân Biên nhắc nhóm Sát, Phá, Liêm, Tham, và không đặt tên đây là một cách cục). Khi bộ ba này có mặt trong tam phương tứ chính của Mệnh, cách đọc hiện đại thường thấy là đời sống ít đứng yên lâu, hay đổi hướng, làm lại nhiều lần. Lực mạnh của cách này là dám mở đường; chỗ dễ hụt là sự bền bỉ.",
      },
      tamly: {
        title: "Đổi mới liên tục",
        body: "Người có cách này thường khó chịu với sự ổn định kéo dài. Họ hay coi khủng hoảng là dịp làm lại, và thật sự lớn lên qua mỗi lần đổi hướng. Khi nghịch, họ dễ nhầm phá bỏ với đổi mới: không phải biến động nào cũng có ý nghĩa, có khi đó chỉ là chạy khỏi sự nhàm chán.",
      },
      tamlinh: {
        title: "Chu kỳ kết thúc và làm lại",
        body: "Cách cục này có thể đọc như một đời sống nhiều lần đổi hướng: kết thúc, sắp xếp lại, rồi bắt đầu. Điều giữ cho chu kỳ ấy có nghĩa là một trục yên ở bên trong, để không biến mọi khủng hoảng thành lý do đập bỏ. Đổi việc, đổi nơi nhiều lần mà bản thân vẫn là một người; giữ được kinh nghiệm và quan hệ tốt từ cái cũ thì cái mới mới có nền.",
      },
    },
  },
  trietOMenh: {
    id: "triet-o-menh",
    name: "Triệt ở cung Mệnh",
    scope: "palace",
    layers: {
      truyenthong: {
        title: "Triệt tại Mệnh",
        body: "Triệt án ngữ Mệnh. Theo Tân Biên, Triệt chỉ có ảnh hưởng mạnh từ lúc sinh đến khoảng 30 tuổi, sau đó kém dần. Cách luận của sách còn tuỳ chính tinh: sao sáng gặp Triệt thì ánh sáng bị che bớt, sao mờ (hãm) gặp Triệt lại thành sáng, còn Mệnh vô chính diệu thì sách coi Tuần, Triệt là cần có. Vì thế Triệt ở Mệnh không đọc một chiều tốt hay xấu; phải xem Mệnh có chính tinh nào, sáng hay mờ. Những quãng chững ở nửa đầu đời cũng là lúc người này dần định ra hướng riêng của mình.",
      },
      tamly: {
        title: "Hay bị ngắt giữa chừng",
        body: "Mỗi khi người này sắp nhập vai quá sâu vào một hình ảnh về mình, thường có điều gì đó cắt ngang. Những lúc ấy dễ hoang mang, không rõ mình là ai. Nhưng cũng chính những lần ngắt ấy cho họ cơ hội lùi lại nhìn, thay vì đồng nhất hẳn với một vai.",
      },
      tamlinh: {
        title: "Khoảng lùi trong cách tự nhận diện",
        body: "Triệt tại Mệnh có thể đọc như những lần bị chặn ngang khi đang định hình mình là ai. Biết nhìn ra, đó là dịp lùi lại trước khi bám quá chặt vào một vai diễn. Mỗi lần bị ngắt là một lần buông bớt chấp vào hình ảnh của mình, không phải mất mát, mà là chỗ để tu tâm và nhìn mình rõ hơn.",
      },
    },
  },
  tuanTrietOTat: {
    id: "tuan-triet-o-tat",
    name: "Tuần, Triệt án ngữ cung Tật Ách",
    scope: "palace",
    layers: {
      truyenthong: {
        title: "Tuần hoặc Triệt tại Tật Ách",
        body: "Tuần hoặc Triệt án ngữ Tật Ách. Tân Biên (mục 11.1.10) xếp Tuần, Triệt án ngữ ở Tật Ách vào nhóm sao cứu giải (sách viết: suốt đời mạnh khỏe, không đáng lo ngại nhiều về bệnh nạn). Cổ thư xếp vào cách cứu giải: thân thể ít bệnh nạn, có sức hồi phục theo xu hướng. Ở cung này Tuần, Triệt được đọc như một lớp che chắn chứ không phải dấu hiệu hao tổn, và chính tinh sáng gặp Tuần, Triệt ở Tật Ách không bị tính là phá cách. Cung vô chính diệu thì vai cứu giải trọn vẹn hơn. Đây là cách luận cổ về xu hướng chung; việc chăm sóc cơ thể vẫn cần như với mọi người.",
      },
      tamly: {
        title: "Cắt ngang vòng xoáy bên trong",
        body: "Khi lo âu hay những suy nghĩ nặng nề bắt đầu cuốn đi, người có Tuần hoặc Triệt ở Tật Ách thường dừng lại được khá nhanh, như thoát ra giữa cơn bão. Đó là một lối tự giữ mình có ích khi được nhận ra. Khi nghịch, đôi khi họ dừng quá sớm, cắt ngang cảm xúc trước khi kịp hiểu nó.",
      },
      tamlinh: {
        title: "Biết dừng trước cơn cuốn",
        body: "Tuần hoặc Triệt tại Tật Ách có thể đọc như phúc đức che chở thân tâm: khi sự việc quá rối, người này dễ tách ra khỏi cơn cuốn và giữ được lòng bình thản. Sự lùi lại ấy đến tự nhiên, không cần gắng sức, và là một dịp tu tâm.",
      },
    },
  },
  phiHoaHoiTu: {
    id: "phi-hoa-hoi-tu",
    name: "Phi hóa hội tụ",
    scope: "palace",
    layers: {
      truyenthong: {
        title: "Cung hội tụ Tứ Hóa",
        body: "Cung này nhận từ hai Hóa trở lên trong cùng giai đoạn đang xem: Lộc, Quyền, Khoa hay Kỵ cùng đổ về một chỗ. Đó là điểm nóng của giai đoạn. Lĩnh vực của cung này là nơi nhiều việc diễn ra, khó đứng ngoài.",
      },
      tamly: {
        title: "Tâm điểm chú ý của giai đoạn",
        body: "Sự chú ý của người này dồn nhiều vào lĩnh vực của cung trong giai đoạn ấy. Nó có thể là cơ hội, là áp lực, hoặc cả hai cùng lúc. Khó mà lờ nó đi; điều còn chọn được là bước vào bằng cách nào.",
      },
      tamlinh: {
        title: "Điểm tập trung của giai đoạn",
        body: "Nhiều Hóa cùng nhập một cung có thể đọc như một lời gọi chú tâm. Mỗi Hóa mang một sắc riêng: Lộc là được và cho dễ dàng, Quyền là muốn nắm, Khoa là được nhìn thấy, Kỵ là chỗ vướng. Đọc riêng từng Hóa giúp thấy đâu là cơ hội, đâu là sức ép, đâu là điều đang chờ được buông bỏ.",
      },
    },
  },
};

/** Hạng (tier) và loại (cachType) của từng special pattern; khớp 2 cột content/cach_cuc.jsonl. */
const PATTERN_TAGS: Record<string, Pick<SpecialPatternMatch, "tier" | "cachType">> = {
  "la-vong": { tier: "kinh_dien", cachType: "cach" },
  "tam-khong-dac": { tier: "kinh_dien", cachType: "phan_vi_ky_cach" },
  "tam-khong-cung-dac": { tier: "kinh_dien", cachType: "phan_vi_ky_cach" },
  "tam-khong-kien": { tier: "kinh_dien", cachType: "cach" },
  "tam-khong-cung-kien": { tier: "kinh_dien", cachType: "cach" },
  "tam-khong-tan-bien": { tier: "kinh_dien", cachType: "phan_vi_ky_cach" },
  "tu-phu-vu-tuong": { tier: "kinh_dien", cachType: "cach" }, // cách của chính tinh, không phải đắc cách (chủ dự án chốt 2026-12-01)
  "sat-pha-tham-hoi-menh": { tier: "phu", cachType: "cach" }, // bộ sao, không phải cách cổ thư (TTL-DECISIONS A.1)
  "triet-o-menh": { tier: "phu", cachType: "cach" },
  "tuan-triet-o-tat": { tier: "kinh_dien", cachType: "ky_cach" }, // Tân Biên 11.1.10: Tuần, Triệt án ngữ ở Tật Ách là cứu giải (TTL-DECISIONS E)
  "phi-hoa-hoi-tu": { tier: "phu", cachType: "cach" },
};
/** Vì sao thuộc loại đó — cho các mẫu không tự mang `lyDoLoai` (tam-khong và bien-cach tự trả). */
const PATTERN_LY_DO: Record<string, string> = {
  "la-vong": "Thìn là Thiên La, Tuất là Địa Võng, hai cung cố định của lưới La Võng; cung nằm trên trục này chịu thế bị giữ lại, chiều thuận nghịch tùy các sao hội chiếu nên chỉ ghi là cách (Tân Biên).",
  "tu-phu-vu-tuong": "Tử Vi, Thiên Phủ, Vũ Khúc, Thiên Tướng đủ trong một vòng tam hợp (Tân Biên luận cho Mệnh, xét rộng ra mọi cung): là cách của chính tinh, chiều thuận nghịch tùy độ sáng và các sao hội hợp nên ghi là cách.",
  "sat-pha-tham-hoi-menh": "Thất Sát, Phá Quân, Tham Lang luôn cùng một vòng tam hợp; hội đủ ba sao ở Mệnh là một bộ sao chứ Tân Biên không đặt tên thành cách cổ nên chỉ ghi là cách.",
  "triet-o-menh": "Triệt án ngữ Mệnh là thế cắt ngang: chính tinh sáng bị che bớt, chính tinh hãm lại sáng lên, nên chiều thuận nghịch tùy chính tinh và chỉ ghi là cách.",
  "tuan-triet-o-tat": "Tân Biên 11.1.10 xếp Tuần, Triệt án ngữ ở Tật Ách vào nhóm sao cứu giải: sao Không ở cung này chặn bớt phần nặng của bệnh nạn nên là kỳ cách; chính tinh sáng gặp Tuần, Triệt ở Tật Ách không bị tính là phá cách.",
  "phi-hoa-hoi-tu": "Hai Hóa trở lên cùng đổ về một cung trong giai đoạn đang xem là điểm nóng của giai đoạn, không nghiêng hẳn về thuận hay nghịch nên chỉ ghi là cách.",
};
const tagged = (p: SpecialPatternMatch): SpecialPatternMatch => {
  const withTag = p.tier ? p : { ...p, ...(PATTERN_TAGS[p.id] ?? {}) };
  return {
    ...withTag,
    lyDoLoai: withTag.lyDoLoai ?? PATTERN_LY_DO[withTag.id],
    evidenceLines: withTag.evidenceLines ?? (withTag.evidence ? [withTag.evidence] : undefined),
  };
};

/** Tử Vi, Thiên Phủ, Vũ Khúc, Thiên Tướng cùng nằm trong tam phương tứ chính (không tính Liêm Trinh). */
export function matchTuPhuVuTuong(starsInTamPhuong: Set<string>): boolean {
  return ["Tử Vi", "Thiên Phủ", "Vũ Khúc", "Thiên Tướng"].every((n) => starsInTamPhuong.has(n));
}

/** Thất Sát, Phá Quân, Tham Lang luôn đứng cùng một vòng tam hợp; "hội Mệnh" = đủ cả ba trong tam phương tứ chính. */
export function matchSatPhaTham(starsInTamPhuong: Set<string>): boolean {
  return ["Thất Sát", "Phá Quân", "Tham Lang"].every((n) => starsInTamPhuong.has(n));
}

export function detectSpecialPatterns(astrolabe: Astrolabe, palaceBranch: string): SpecialPatternMatch[] {
  const result: SpecialPatternMatch[] = [];

  // Helper: sao trong một cung, đã chuẩn hoá tên (Phượng Các, Thái Tuế, Bạch Hổ, Triệt cặp 2 cung…)
  const chart = buildChartStars(astrolabe);
  const allStarsAt = (branch: string): string[] => [...starsAt(chart, branch)];

  const palace = astrolabe.palaces.find((p) => p.earthlyBranch === palaceBranch);
  if (!palace) return result;

  // ---- Pattern: La Võng axis ----
  if (palaceBranch === "Thìn" || palaceBranch === "Tuất") {
    result.push({
      ...PATTERNS.laVong,
      evidence: `Cung ${palace.name} tại ${palaceBranch} (${palaceBranch === "Thìn" ? "Thiên La" : "Địa Võng"}), thuộc trục La Võng Thìn – Tuất.`,
      evidenceLines: [
        `cung ${palace.name} (${palaceBranch}), nơi ${palaceBranch === "Thìn" ? "Thiên La" : "Địa Võng"} đóng cố định`,
        `trục La Võng là hai cung Thìn (Thiên La) và Tuất (Địa Võng); cung này nằm trên trục ấy`,
      ],
    });
  }

  // ---- Pattern: Triệt ở Mệnh; Tuần, Triệt ở Tật Ách ----
  // Phái Việt: Tuần, Triệt án ngữ CẶP 2 cung kề nhau (iztro: Triệt Lộ + Không Vong).
  // Cung đang xem thuộc một trong hai cung đó là có Tuần / Triệt.
  const starsHere = allStarsAt(palaceBranch);
  const { triet: trietPair, tuan: tuanPair } = resolveTrietTuanPairs(astrolabe);
  const hasTriet = trietPair
    ? trietPair.branches.includes(palaceBranch)
    : starsHere.includes("Triệt Lộ") || starsHere.includes("Triệt");
  const hasTuan = tuanPair ? tuanPair.branches.includes(palaceBranch) : starsHere.includes("Tuần Không") || starsHere.includes("Tuần");
  const pairText = (x: { branches: string[] } | null | undefined) => (x ? ` (đóng cặp ${x.branches.join("–")})` : "");
  const majorLines = palace.majorStars.map((st: { name: string; brightness?: string }) => {
    const br = normalizeBrightness(st.brightness);
    return `${st.name}${br ? ` ${br.toLowerCase()} địa` : ""} tọa thủ`;
  });
  if (hasTriet && palace.name === "Mệnh") {
    const vo = palace.majorStars.length === 0;
    result.push({
      ...PATTERNS.trietOMenh,
      evidence: vo
        ? "Triệt án ngữ cung Mệnh; Mệnh vô chính diệu (Tân Biên: Mệnh vô chính diệu rất cần Tuần, Triệt án ngữ)."
        : `Triệt án ngữ cung Mệnh có chính tinh ${palace.majorStars.map((st: { name: string }) => st.name).join(", ")} (sao sáng bị Triệt che bớt, sao hãm gặp Triệt thành sáng).`,
      evidenceLines: [
        `cung Mệnh (${palaceBranch})${vo ? " vô chính diệu" : ""}`,
        ...majorLines,
        `Triệt án ngữ cung này${pairText(trietPair)}`,
        vo ? "Mệnh vô chính diệu rất cần Tuần, Triệt án ngữ (Tân Biên)" : "chính tinh sáng gặp Triệt bị che bớt, chính tinh hãm gặp Triệt thành sáng (Tân Biên)",
      ],
    });
  }
  if ((hasTriet || hasTuan) && palace.name === "Tật Ách") {
    const vo = palace.majorStars.length === 0;
    const cover = [hasTuan && "Tuần", hasTriet && "Triệt"].filter(Boolean).join(" và ");
    result.push({
      ...PATTERNS.tuanTrietOTat,
      evidence: `${cover} án ngữ cung Tật Ách${vo ? ", Tật Ách vô chính diệu" : ""} (Tân Biên 11.1.10 xếp vào nhóm cứu giải).`,
      evidenceLines: [
        `cung Tật Ách (${palaceBranch})${vo ? " vô chính diệu" : ""}`,
        ...majorLines,
        ...(hasTuan ? [`Tuần án ngữ cung này${pairText(tuanPair)}`] : []),
        ...(hasTriet ? [`Triệt án ngữ cung này${pairText(trietPair)}`] : []),
        "Tuần, Triệt án ngữ Tật Ách thuộc nhóm sao cứu giải (Tân Biên 11.1.10)",
      ],
    });
  }

  // ---- Pattern: Vô chính diệu đắc Tam Không / kiến Không / gặp Tam Không , bổ sung theo Tân Biên ----
  const tamKhong = detectTamKhong(astrolabe, palaceBranch);
  if (tamKhong) {
    const evidenceLines = describeTamKhong(tamKhong);
    if (tamKhong.main) {
      const isMenh = tamKhong.palaceName === "Mệnh";
      const bundle = tamKhong.main.kind === "dac" ? (isMenh ? PATTERNS.tamKhongDac : PATTERNS.tamKhongCungDac) : isMenh ? PATTERNS.tamKhongKien : PATTERNS.tamKhongCungKien;
      result.push({ ...bundle, name: tamKhongMainLabel(tamKhong)!, evidence: evidenceLines.join(" "), evidenceLines: tamKhongEvidenceLines(tamKhong, "main"), lyDoLoai: tamKhongLyDoLoai(tamKhong, "main") });
    }
    if (tamKhong.tanBien) {
      result.push({ ...PATTERNS.tamKhongTanBien, name: tamKhongTanBienLabel(tamKhong)!, evidence: evidenceLines.join(" "), evidenceLines: tamKhongEvidenceLines(tamKhong, "tanBien"), lyDoLoai: tamKhongLyDoLoai(tamKhong, "tanBien") });
    }
  }

  // ---- Cách "biến" theo Tân Biên: chính tinh + độ sáng + Tuần/Triệt án ngữ, ứng hợp tuổi (bien-cach.ts) ----
  for (const m of detectBienCach(astrolabe, palaceBranch)) {
    result.push({ id: m.id, name: m.name, scope: m.scope, layers: m.layers, evidence: m.evidence.join("; "), evidenceLines: m.evidence, lyDoLoai: m.lyDoLoai, tier: m.tier, cachType: m.cachType, ...(m.stars?.length ? { stars: m.stars } : {}) });
  }

  // ---- Pattern: Tử Phủ Vũ Tướng (Tử Vi tọa Mệnh, gặp Phủ Vũ Tướng) + Sát Phá Tham trong tam phương tứ chính Mệnh ----
  // Tam hợp = current palace + (current + 4) + (current + 8) by branch index
  const branchOrder = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];
  const idx = branchOrder.indexOf(palaceBranch);
  const triBranches = idx >= 0
    ? [branchOrder[idx], branchOrder[(idx + 4) % 12], branchOrder[(idx + 8) % 12]]
    : [];
  const oppBranch = idx >= 0 ? branchOrder[(idx + 6) % 12] : null;

  const starsInTri = new Set<string>();
  triBranches.forEach((b) => allStarsAt(b).forEach((s) => starsInTri.add(s)));
  if (oppBranch) allStarsAt(oppBranch).forEach((s) => starsInTri.add(s));

  // Tử Phủ Vũ Tướng (Liêm) — chủ dự án chốt 2026-12-01: là bộ chính tinh, xét ở mọi cung theo tam hợp.
  //  (a) đủ Tử Vi, Thiên Phủ, Vũ Khúc, Thiên Tướng trong vòng tam hợp của cung (cả ba cung của vòng đều mang bộ này), hoặc
  //  (b) Tử Vi tọa thủ, gặp đủ Phủ, Vũ, Tướng trong tam phương tứ chính (lời Tân Biên cho Mệnh, có tính xung chiếu).
  //  Liêm Trinh cùng vòng thì gọi đủ là Tử Vũ Phủ Tướng Liêm (phân biệt với Tử Vũ Liêm Sát Phá Tham).
  const starsTamHop = new Set<string>();
  triBranches.forEach((b) => allStarsAt(b).forEach((s) => starsTamHop.add(s)));
  const tpvtTamHop = matchTuPhuVuTuong(starsTamHop);
  if (tpvtTamHop || (starsHere.includes("Tử Vi") && matchTuPhuVuTuong(starsInTri))) {
    const pool = tpvtTamHop ? starsTamHop : starsInTri;
    const liem = pool.has("Liêm Trinh");
    const where = placementsInTamPhuong(astrolabe, palaceBranch, ["Tử Vi", "Thiên Phủ", "Vũ Khúc", "Thiên Tướng", ...(liem ? ["Liêm Trinh"] : [])]);
    const lines = placementLines(where);
    const set = `Tử Vi, Thiên Phủ, Vũ Khúc, Thiên Tướng${liem ? ", Liêm Trinh" : ""}`;
    const scopeText = tpvtTamHop ? `trong vòng tam hợp ${triBranches.join(" – ")}` : "trong tam phương tứ chính";
    result.push({
      ...PATTERNS.tuPhuVuTuong,
      name: liem ? "Tử Vũ Phủ Tướng Liêm" : PATTERNS.tuPhuVuTuong.name,
      evidence: `${tpvtTamHop ? "" : `Tử Vi tọa thủ cung ${palace.name}; `}đủ ${set} ${scopeText} (${lines.join("; ")}).`,
      evidenceLines: [`cung ${palace.name} (${palaceBranch})${tpvtTamHop ? ` thuộc vòng tam hợp ${triBranches.join(" – ")}` : ""}`, ...lines, `đủ ${set} ${scopeText}`],
    });
  }

  if (palace.name === "Mệnh") {
    if (matchSatPhaTham(starsInTri)) {
      const lines = placementLines(placementsInTamPhuong(astrolabe, palaceBranch, ["Thất Sát", "Phá Quân", "Tham Lang"]));
      result.push({
        ...PATTERNS.satPhaThamTrieuMenh,
        evidence: `Tam phương tứ chính của Mệnh có đủ Thất Sát, Phá Quân, Tham Lang (${lines.join("; ")}).`,
        evidenceLines: [`cung Mệnh (${palaceBranch})`, ...lines, "đủ ba sao Sát, Phá, Tham trong tam phương tứ chính"],
      });
    }
  }

  // ---- Pattern: Phi hóa hội tụ — defer to composer (since it has phiHoa) ----

  return result.map(tagged);
}

export function detectPhiHoaHoiTu(palaceBranch: string, phiHoaCount: number): SpecialPatternMatch | null {
  if (phiHoaCount >= 2) {
    return tagged({
      ...PATTERNS.phiHoaHoiTu,
      evidence: `Cung này nhận ${phiHoaCount} Hóa trong cùng giai đoạn.`,
    });
  }
  return null;
}
