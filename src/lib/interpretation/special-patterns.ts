import type { Astrolabe } from "../iztro-service";
import { resolveTrietTuanPairs } from "../iztro-service";
import type { Layer, NarrativeBlock, SpecialPatternMatch } from "./types";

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
        body: "Thìn là Thiên La, Tuất là Địa Võng. Cung đặt tại một trong hai chi này nằm trên trục La Võng, cổ thư luận là vùng dễ vướng ràng buộc, trách nhiệm cũ, những việc không gỡ nhanh được. Lĩnh vực của cung ấy hay có những quãng như lưới giăng: càng dùng sức đẩy càng chậm, kiên nhẫn gỡ từng mối thì dễ thông hơn.",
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
  tuLinhChauThaiTue: {
    id: "tu-linh-chau-thai-tue",
    name: "Tứ Linh chầu Thái Tuế",
    scope: "chart",
    layers: {
      truyenthong: {
        title: "Long Phượng Hổ Cái quanh Thái Tuế",
        body: "Long Trì, Phượng Các, Bạch Hổ, Hoa Cái hợp thành bộ Tứ Linh. Ở đây ít nhất ba sao của bộ này đứng ở tam hợp hoặc đối cung của Thái Tuế, và Thái Tuế lại nằm trong tam hợp của cung đang xem. Cách này thường được đọc là thanh: người có nó giữ được nếp riêng, ít bị môi trường tạp kéo theo.",
      },
      tamly: {
        title: "Bộ lọc tự nhiên",
        body: "Người có cách này thường nhạy với những gì lệch chuẩn: một lời hứa suông, một môi trường thiếu ngay thẳng. Họ hay tự rút khỏi chỗ ồn ào, nhiều thị phi mà không cần lý lẽ dài. Mặt sáng là giữ được phẩm cách trước áp lực. Mặt khuất là dễ khắt khe, khó chấp nhận người chưa trọn vẹn, đôi khi rút lui trước cả khi kịp tìm hiểu.",
      },
      tamlinh: {
        title: "Phẩm cách được rèn lâu",
        body: "Cách cục này có thể đọc như dấu hiệu của một nếp sống được mài giũa qua thời gian: khó tự lừa mình, dễ nhận ra khi mình đi lệch. Giữa áp lực bên ngoài, người này có xu hướng giữ một trục riêng. Sự trong sạch ấy là chỗ dựa, khi nó không biến thành bức tường ngăn mình với người khác.",
      },
    },
  },
  tuPhuVuTuongLiem: {
    id: "tu-phu-vu-tuong-liem",
    name: "Bộ Tử Phủ Vũ Tướng Liêm",
    scope: "chart",
    layers: {
      truyenthong: {
        title: "Tử Phủ Vũ Tướng Liêm hội Mệnh",
        body: "Ít nhất bốn trong năm sao Tử Vi, Thiên Phủ, Vũ Khúc, Thiên Tướng, Liêm Trinh có mặt trong tam phương tứ chính của Mệnh. Đây là nhóm sao thiên về tổ chức và gánh vác: Tử Vi làm chủ, Thiên Phủ giữ kho, Vũ Khúc thực thi, Thiên Tướng giữ nguyên tắc, Liêm Trinh tạo động lực. Cổ thư luận nhóm này hợp với vai trò quản lý, đứng mũi chịu sào.",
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
    id: "sat-pha-tham-trieu-menh",
    name: "Sát Phá Tham triều Mệnh",
    scope: "chart",
    layers: {
      truyenthong: {
        title: "Sát Phá Tham hội Mệnh",
        body: "Thất Sát, Phá Quân, Tham Lang luôn đứng trên cùng một vòng tam hợp. Khi bộ ba này có mặt trong tam phương tứ chính của Mệnh, cổ thư luận là cách biến động: đời sống ít đứng yên lâu, hay đổi hướng, làm lại nhiều lần. Lực mạnh của cách này là dám mở đường; chỗ dễ hụt là sự bền bỉ.",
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
        body: "Triệt án ngữ Mệnh. Cổ thư luận Triệt tác động mạnh ở nửa đầu đời: thời trẻ dễ gập ghềnh, hướng đi chưa rõ, việc khởi sự hay bị ngắt quãng. Chính những quãng chững ấy cũng là lúc người này dần định ra hướng riêng của mình.",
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
        body: "Triệt án ngữ Tật Ách. Cách đọc truyền thống cho rằng chuyện sức khoẻ ở đây hay đến và đi đột ngột: mệt bất ngờ rồi cũng hồi lại nhanh, nhịp ăn ngủ có những lần tự lập lại. Đó không phải dấu hiệu hỏng hóc, mà giống cơ thể tự ngắt để điều chỉnh.",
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

export function detectSpecialPatterns(astrolabe: Astrolabe, palaceBranch: string): SpecialPatternMatch[] {
  const result: SpecialPatternMatch[] = [];

  // Helper: stars in a palace (combined major + minor + adjective)
  const allStarsAt = (branch: string): string[] => {
    const p = astrolabe.palaces.find((x) => x.earthlyBranch === branch);
    if (!p) return [];
    return [
      ...p.majorStars.map((s) => s.name),
      ...p.minorStars.map((s) => s.name),
      ...p.adjectiveStars.map((s) => s.name),
    ];
  };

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
      result.push({ ...PATTERNS.trietOMenh, evidence: "Triệt án ngữ cung Mệnh." });
    } else if (palace.name === "Tật Ách") {
      result.push({ ...PATTERNS.trietOTat, evidence: "Triệt án ngữ cung Tật Ách." });
    }
  }

  // ---- Pattern: Tử Phủ Vũ Tướng Liêm trên vòng tam hợp Mệnh ----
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
    const tuPhuFamily = ["Tử Vi", "Thiên Phủ", "Vũ Khúc", "Thiên Tướng", "Liêm Trinh"];
    const found = tuPhuFamily.filter((s) => starsInTri.has(s));
    if (found.length >= 4) {
      result.push({
        ...PATTERNS.tuPhuVuTuongLiem,
        evidence: `Tam phương tứ chính của Mệnh có ${found.length}/5 sao bộ Tử Phủ Vũ Tướng Liêm: ${found.join(", ")}.`,
      });
    }

    const satPhaTham = ["Thất Sát", "Phá Quân", "Tham Lang"];
    const spt = satPhaTham.filter((s) => starsInTri.has(s));
    if (spt.length >= 2) {
      result.push({
        ...PATTERNS.satPhaThamTrieuMenh,
        evidence: `Tam phương tứ chính của Mệnh có ${spt.length}/3 sao Sát Phá Tham: ${spt.join(", ")}.`,
      });
    }
  }

  // ---- Pattern: Tứ Linh chầu Thái Tuế ----
  // Need to check across the WHOLE chart not just this palace
  let thaiTueBranch: string | null = null;
  for (const p of astrolabe.palaces) {
    if (p.adjectiveStars.some((s: { name: string }) => s.name === "Thái Tuế")) {
      thaiTueBranch = p.earthlyBranch;
      break;
    }
  }
  if (thaiTueBranch) {
    const ttIdx = branchOrder.indexOf(thaiTueBranch);
    const ttRing = ttIdx >= 0 ? [
      branchOrder[ttIdx],
      branchOrder[(ttIdx + 4) % 12],
      branchOrder[(ttIdx + 8) % 12],
      branchOrder[(ttIdx + 6) % 12],
    ] : [];
    const ttStars = new Set<string>();
    ttRing.forEach((b) => allStarsAt(b).forEach((s) => ttStars.add(s)));
    const tuLinh = ["Long Trì", "Phượng Các", "Bạch Hổ", "Hoa Cái"];
    const tlFound = tuLinh.filter((s) => ttStars.has(s));
    if (tlFound.length >= 3 && triBranches.includes(thaiTueBranch)) {
      result.push({
        ...PATTERNS.tuLinhChauThaiTue,
        evidence: `Tứ Linh (${tlFound.join(", ")}) đứng ở tam hợp hoặc đối cung của Thái Tuế tại ${thaiTueBranch}; Thái Tuế nằm trong tam hợp của cung này.`,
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
