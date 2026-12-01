import type { Astrolabe } from "../iztro-service";
import { resolveTrietTuanPairs } from "../iztro-service";
import type { Layer, NarrativeBlock, SpecialPatternMatch } from "./types";
import { buildChartStars, starsAt } from "./chart-stars";
import { describeTamKhong, detectTamKhong, tamKhongLabel } from "./tam-khong";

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
        body: "Trục La Võng có thể đọc như một bài học về sức lực. Có những nút thắt không mở bằng lực, chỉ mở khi đủ chậm để thấy nó được thắt thế nào. Người Chứng Kiến nơi đây có dịp quan sát cái tôi muốn vùng thoát, và phần lặng hơn biết chờ. Lưới chỉ chặt với người đang giằng co.",
      },
    },
  },
  tamKhongDac: {
    id: "tam-khong-dac",
    name: "Vô chính diệu đắc Tam Không",
    scope: "palace",
    layers: {
      truyenthong: {
        title: "Vô chính diệu, Tuần hoặc Triệt án ngữ, đủ Tam Không",
        body: "Cung vô chính diệu có Tuần hoặc Triệt án ngữ tại cung, hội chiếu đủ Tuần, Triệt, Thiên Không trong tam phương tứ chính. Tam Không là Tuần, Triệt, Thiên Không; Địa Không không tính. Lệ thường của Mệnh vô chính diệu là coi chính tinh xung chiếu như chính tinh tọa thủ (Tân Biên), nhưng khi đắc Tam Không thì không mượn chính tinh xung chiếu an vào cung, đọc cung bằng chính nó. Cổ thư ghi cách này hay theo giai đoạn, phát mạnh rồi thu lại, có những khúc rẽ bất ngờ. Hành bản mệnh Hỏa hoặc Kim được nói là hưởng mạnh, Hỏa đẹp hơn Kim.",
      },
      tamly: {
        title: "Cung trống có Không thủ",
        body: "Cung không chính tinh thường để hoàn cảnh quanh người ấy tô màu lên. Khi Tuần hoặc Triệt án ngữ và hai sao Không còn lại hội chiếu, lĩnh vực của cung có xu hướng đi theo từng đợt: có lúc dồn sức mở ra, có lúc buông sạch để làm lại. Người mang cách này quen với việc bỏ cái đã dựng để dựng cái khác. Chỗ mạnh là không bám khuôn; chỗ dễ hụt là cảm giác nền chưa bao giờ đủ chắc để nghỉ.",
      },
      tamlinh: {
        title: "Ba sao Không như ba lần buông",
        body: "Tuần, Triệt, Thiên Không có thể đọc như ba lần buông: buông cái bị che, buông cái bị cắt, buông cái vốn không có chỗ bám. Cung trống ở đây ít bị lấp bằng vai có sẵn, nên có nhiều khoảng để quan sát cái muốn nắm và cái tự rơi đi. Cụ Thiên Lương ghi nhận có Mệnh đắc Tam Không mà đời vẫn bình thường, nên đây là hình dạng của cung, không phải lời hứa.",
      },
    },
  },
  tamKhongKien: {
    id: "tam-khong-kien",
    name: "Mệnh vô chính diệu kiến Không",
    scope: "palace",
    layers: {
      truyenthong: {
        title: "Vô chính diệu, đủ Tam Không nhưng không án ngữ",
        body: "Mệnh vô chính diệu, đủ Tuần, Triệt, Thiên Không trong tam phương tứ chính nhưng Tuần và Triệt không án ngữ tại cung (như Thiên Không thủ, Tuần Triệt chiếu về). Theo cách tính chặt của Sơn Chu đây là kiến Không, chưa phải đắc Tam Không. Theo cách đọc khác trên lyso.vn, một sao Không thủ Mệnh và hai sao Không còn lại chiếu tam hợp là thế tốt nhất. Bản luận nêu cả hai cách. Cũng như đắc Tam Không, không mượn chính tinh xung chiếu an vào Mệnh.",
      },
      tamly: {
        title: "Sức nén chiếu từ xa",
        body: "Ba sao Không không dồn lên một cung mà chiếu về từ nhiều hướng. Người mang thế này hay thấy mình bị kéo theo những chuyển biến từ ngoài vào hơn là tự mở ra. Khi có một trục riêng, những chuyển biến ấy thành chất liệu; khi chưa có, Mệnh dễ trôi theo hoàn cảnh.",
      },
      tamlinh: {
        title: "Ba sao Không chiếu từ ba hướng",
        body: "Ba sao Không chiếu về từ ba hướng có thể đọc như ba lời nhắc rằng không điều gì ở đây đứng yên mãi. Mệnh không bị Tuần Triệt án ngữ nên vẫn để ngỏ: thấy được cái đến và cái đi mà chưa bị chặn bởi một vai nào.",
      },
    },
  },
  tuPhuVuTuong: {
    id: "tu-phu-vu-tuong",
    name: "Tử Phủ Vũ Tướng",
    scope: "chart",
    layers: {
      truyenthong: {
        title: "Tử Vi tọa Mệnh, gặp Phủ, Vũ, Tướng",
        body: "Tử Vi tọa thủ cung Mệnh, và Thiên Phủ, Vũ Khúc, Thiên Tướng cùng có mặt trong tam phương tứ chính của Mệnh (Liêm Trinh không thuộc bộ này). Tân Biên nêu Tử Vi gặp Phủ, Vũ, Tướng cùng nhiều sao sáng sủa là cách uy quyền (quân thần khánh hội), nhưng có Kình, Kiếp hội hợp thì khó dựng nghiệp lớn trong thời loạn; Tử Vi và Thiên Phủ đều kỵ Tuần, Triệt án ngữ. Trong bộ này Tử Vi chủ định hướng, Thiên Phủ giữ kho, Vũ Khúc là tài tinh, Thiên Tướng là quyền tinh. Đọc theo hướng phản chiếu, đây là nhóm sao thiên về tổ chức và gánh vác.",
      },
      tamly: {
        title: "Sức tự chủ mạnh",
        body: "Người có cách này khó bị hoàn cảnh kéo lệch. Họ biết mình đứng ở đâu, ôm được nhiều việc, làm đến nơi đến chốn và giữ nguyên tắc. Mặt khuất là dễ tự lo hết mọi thứ, khó mở lời nhờ giúp, và đôi khi coi việc nhận hỗ trợ là yếu.",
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
        body: "Người có cách này thường khó chịu với sự ổn định kéo dài. Họ hay coi khủng hoảng là dịp làm lại, và thật sự lớn lên qua mỗi lần đổi hướng. Mặt khuất là dễ nhầm phá bỏ với đổi mới: không phải biến động nào cũng có ý nghĩa, có khi đó chỉ là chạy khỏi sự nhàm chán.",
      },
      tamlinh: {
        title: "Chu kỳ kết thúc và làm lại",
        body: "Cách cục này có thể đọc như một đời sống nhiều lần đổi mùa: kết thúc, sắp xếp lại, rồi bắt đầu. Điều giữ cho chu kỳ ấy có nghĩa là một trục yên ở bên trong, để không biến mọi khủng hoảng thành lý do đập bỏ. Thay áo nhiều lần mà người mặc vẫn là một.",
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
        title: "Một cơ chế tự ngắt",
        body: "Mỗi khi người này sắp nhập vai quá sâu vào một hình ảnh về mình, thường có điều gì đó cắt ngang. Những lúc ấy dễ hoang mang, không rõ mình là ai. Nhưng cũng chính những lần ngắt ấy cho họ cơ hội lùi lại nhìn, thay vì đồng nhất hẳn với một vai.",
      },
      tamlinh: {
        title: "Khoảng lùi trong cách tự nhận diện",
        body: "Triệt tại Mệnh có thể đọc như những lần ngắt nhịp trong câu hỏi mình là ai. Nếu dùng đúng, đó là khả năng lùi lại trước khi bám quá chặt vào một vai diễn. Khoảng trống sau mỗi lần ngắt không phải mất mát, mà là chỗ để nhìn rõ hơn.",
      },
    },
  },
  trietOTat: {
    id: "triet-o-tat",
    name: "Triệt ở cung Tật Ách",
    scope: "palace",
    layers: {
      truyenthong: {
        title: "Triệt tại Tật Ách",
        body: "Triệt án ngữ Tật Ách. Tân Biên xếp Tuần, Triệt án ngữ ở Tật Ách vào nhóm sao cứu giải (sách viết: suốt đời mạnh khỏe, không đáng lo ngại nhiều về bệnh nạn). Như vậy ở cung này Triệt được đọc như một lớp che chắn chứ không phải dấu hiệu hao tổn. Đây là cách luận cổ về xu hướng chung; việc chăm sóc cơ thể vẫn cần như với mọi người.",
      },
      tamly: {
        title: "Cắt ngang vòng xoáy bên trong",
        body: "Khi lo âu hay những suy nghĩ nặng nề bắt đầu cuốn đi, người có Triệt ở Tật Ách thường dừng lại được khá nhanh, như thoát ra giữa cơn bão. Đây là một cơ chế tự bảo vệ có ích khi được nhận ra. Mặt khuất là đôi khi dừng quá sớm, cắt ngang cảm xúc trước khi kịp hiểu nó.",
      },
      tamlinh: {
        title: "Chiếc phanh ở cửa ngõ vô thức",
        body: "Triệt tại Tật Ách có thể đọc như một chiếc phanh ở cửa ngõ vô thức. Khi sự việc quá nhiễu, nó giúp tách khỏi cơn cuốn và trở về chỗ đứng của người quan sát. Sự lùi lại ấy đến tự nhiên, không cần gắng sức.",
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
        body: "Nhiều Hóa cùng nhập một cung có thể đọc như một lời gọi chú tâm. Mỗi Hóa mang một sắc riêng: Lộc là dòng chảy, Quyền là muốn nắm, Khoa là được nhìn thấy, Kỵ là chỗ vướng. Đọc riêng từng Hóa giúp thấy đâu là cơ hội, đâu là sức ép, đâu là điều đang chờ được buông.",
      },
    },
  },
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
    });
  }

  // ---- Pattern: Triệt ở cung này ----
  // Phái Việt: Triệt án ngữ CẶP 2 cung kề nhau (iztro: Triệt Lộ + Không Vong).
  // Cung đang xem thuộc một trong hai cung đó là có Triệt.
  const starsHere = allStarsAt(palaceBranch);
  const trietPair = resolveTrietTuanPairs(astrolabe).triet;
  const hasTriet = trietPair
    ? trietPair.branches.includes(palaceBranch)
    : starsHere.includes("Triệt Lộ") || starsHere.includes("Triệt");
  if (hasTriet) {
    if (palace.name === "Mệnh") {
      const vo = palace.majorStars.length === 0;
      result.push({
        ...PATTERNS.trietOMenh,
        evidence: vo
          ? "Triệt án ngữ cung Mệnh; Mệnh vô chính diệu (Tân Biên: Mệnh vô chính diệu rất cần Tuần, Triệt án ngữ)."
          : `Triệt án ngữ cung Mệnh có chính tinh ${palace.majorStars.map((st: { name: string }) => st.name).join(", ")} (sao sáng bị Triệt che bớt, sao hãm gặp Triệt thành sáng).`,
      });
    } else if (palace.name === "Tật Ách") {
      result.push({ ...PATTERNS.trietOTat, evidence: "Triệt án ngữ cung Tật Ách (Tân Biên xếp vào nhóm cứu giải)." });
    }
  }

  // ---- Pattern: Vô chính diệu đắc Tam Không / kiến Không (Mệnh; mở rộng Phúc Đức, Điền Trạch, Phu Thê) ----
  const tamKhong = detectTamKhong(astrolabe, palaceBranch);
  if (tamKhong) {
    result.push({
      ...(tamKhong.kind === "dac" ? PATTERNS.tamKhongDac : PATTERNS.tamKhongKien),
      name: tamKhongLabel(tamKhong),
      evidence: describeTamKhong(tamKhong).join(" "),
    });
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

  if (palace.name === "Mệnh") {
    // Tân Biên: "Cung Mệnh có Tử tọa thủ, gặp Phủ, Vũ, Tướng…" — Tử Vi phải tọa thủ Mệnh; Liêm Trinh không thuộc bộ.
    if (starsHere.includes("Tử Vi") && matchTuPhuVuTuong(starsInTri)) {
      result.push({
        ...PATTERNS.tuPhuVuTuong,
        evidence: "Tử Vi tọa thủ Mệnh; Thiên Phủ, Vũ Khúc, Thiên Tướng đều có mặt trong tam phương tứ chính của Mệnh.",
      });
    }

    if (matchSatPhaTham(starsInTri)) {
      result.push({
        ...PATTERNS.satPhaThamTrieuMenh,
        evidence: "Tam phương tứ chính của Mệnh có đủ Thất Sát, Phá Quân, Tham Lang.",
      });
    }
  }

  // ---- Pattern: Phi hóa hội tụ — defer to composer (since it has phiHoa) ----

  return result;
}

export function detectPhiHoaHoiTu(palaceBranch: string, phiHoaCount: number): SpecialPatternMatch | null {
  if (phiHoaCount >= 2) {
    return {
      ...PATTERNS.phiHoaHoiTu,
      evidence: `Cung này nhận ${phiHoaCount} Hóa trong cùng giai đoạn.`,
    };
  }
  return null;
}
