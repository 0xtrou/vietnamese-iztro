import type { Astrolabe } from "../iztro-service";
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
    name: "Trục La Võng (Thìn - Tuất)",
    scope: "axis",
    layers: {
      truyenthong: {
        title: "Lưới Trời - Lưới Đất",
        body: "Mệnh hoặc các cung quan trọng (Quan, Tài, Tật, Phụ) đặt trên trục Thìn - Tuất tạo ra một bối cảnh có nhiều ràng buộc khó cởi. Cuộc sống có những giai đoạn 'lưới giăng' — không phá được bằng sức.",
      },
      tamly: {
        title: "Cảm giác bị giam trong cấu trúc",
        body: "Vô thức cảm thấy có những sợi dây vô hình trói buộc — gia đình, hoàn cảnh, niềm tin được truyền lại. Càng vùng vẫy, lưới càng siết. Bài học: ngừng dùng sức bản ngã chống trả.",
      },
      tamlinh: {
        title: "Vùng ràng buộc khó gỡ",
        body: "Trục La Võng gợi những tình huống càng cố dùng sức càng dễ rối. Cách đọc nên nhấn vào việc nhận diện đúng ràng buộc, giảm phản ứng đối kháng và chọn lối đi thực tế hơn.",
      },
    },
  },
  tuLinhChauThaiTue: {
    id: "tu-linh-chau-thai-tue",
    name: "Tứ Linh chầu Thái Tuế",
    scope: "chart",
    layers: {
      truyenthong: {
        title: "Bộ thiêng quy về sự thật",
        body: "Long Trì + Phượng Các + Bạch Hổ + Hoa Cái cùng tam hợp/đối với cung có Thái Tuế. Lá số mang một sự sạch, không dễ bị ô nhiễm bởi môi trường tạp.",
      },
      tamly: {
        title: "Bộ lọc tự động",
        body: "Bên trong có một cảm biến phân biệt khí chất — người này tự nhiên rút khỏi các môi trường nhiễu loạn, không cần lý luận. Phẩm cách giữ vững dù áp lực bên ngoài.",
      },
      tamlinh: {
        title: "Phẩm cách được rèn lâu",
        body: "Cách cục này gợi người nhạy với điều lệch chuẩn, khó tự lừa dối mình và có xu hướng giữ trục riêng giữa áp lực bên ngoài.",
      },
    },
  },
  tuPhuVuTuongLiem: {
    id: "tu-phu-vu-tuong-liem",
    name: "Bộ Tử Phủ Vũ Tướng Liêm",
    scope: "chart",
    layers: {
      truyenthong: {
        title: "Bộ khung quân vương toàn diện",
        body: "Tử Vi + Thiên Phủ + Vũ Khúc + Thiên Tướng + Liêm Trinh trên một vòng tam hợp. Đây là bộ cách của những người có cấu trúc lãnh đạo bẩm sinh — chủ quyền (Tử), kho tàng (Phủ), thực thi (Vũ), nguyên tắc (Tướng), động cơ (Liêm).",
      },
      tamly: {
        title: "Cấu trúc tự chủ mạnh",
        body: "Đương số khó bị hoàn cảnh kéo lệch, có năng lực định vị, chứa việc, thực thi và giữ nguyên tắc. Mặt khuất là dễ tự đủ quá mức, khó nhận hỗ trợ.",
      },
      tamlinh: {
        title: "Khí tự chủ rõ",
        body: "Cách cục này cho thấy khí tự chủ và năng lực gánh việc lớn. Điểm cần học là biết làm chủ mà không cô lập mình trên đỉnh.",
      },
    },
  },
  satPhaThamTrieuMenh: {
    id: "sat-pha-tham-trieu-menh",
    name: "Sát Phá Tham triều Mệnh",
    scope: "chart",
    layers: {
      truyenthong: {
        title: "Bộ ba xung Mệnh",
        body: "Thất Sát + Phá Quân + Tham Lang trên một vòng tam hợp xung Mệnh. Đời sống có tính biến động cao — không đứng yên lâu, lột xác nhiều lần.",
      },
      tamly: {
        title: "Động cơ liên tục tái sinh",
        body: "Bản năng từ chối sự ổn định lâu dài. Dùng khủng hoảng như công cụ tái tạo. Phải cẩn thận: đừng nhầm 'phá hoại' với 'tái sinh' — không phải biến động nào cũng có ý nghĩa.",
      },
      tamlinh: {
        title: "Chu kỳ kết thúc và làm lại",
        body: "Cách cục này gợi một đời sống nhiều lần đổi pha: kết thúc, tái cấu trúc, rồi bắt đầu lại. Điều cần giữ là một trục ổn định bên trong để không biến mọi khủng hoảng thành lý do phá bỏ.",
      },
    },
  },
  trietOMenh: {
    id: "triet-o-menh",
    name: "Triệt ở cung Mệnh",
    scope: "palace",
    layers: {
      truyenthong: {
        title: "Phanh ở bản thể",
        body: "Triệt đóng tại Mệnh thường tạo cảm giác 'phát muộn' — đầu đời gập ghềnh, định hướng không rõ. Sau giai đoạn 'phanh' đó là chuyển hướng quyết định.",
      },
      tamly: {
        title: "Cơ chế tạm dừng tự thân",
        body: "Mỗi khi cái tôi sắp nhập quá sâu vào một vai diễn, có cơ chế cắt đột ngột. Đôi khi gây hoang mang ('tôi là ai?'), nhưng thực ra là lời mời lùi lại quan sát.",
      },
      tamlinh: {
        title: "Khoảng lùi trong cách tự nhận diện",
        body: "Triệt ở Mệnh thường tạo cảm giác ngắt nhịp trong việc xác định mình là ai. Nếu dùng đúng, đó là khả năng lùi lại trước khi đồng nhất quá sâu với một vai diễn.",
      },
    },
  },
  trietOTat: {
    id: "triet-o-tat",
    name: "Triệt ở cung Tật Ách",
    scope: "palace",
    layers: {
      truyenthong: {
        title: "Phanh ở vô thức",
        body: "Triệt tại Tật Ách thường biểu hiện qua cơ thể: đột ngột bị bệnh, đột ngột khỏi. Hệ thần kinh có những lần 'tái lập nhịp' bất ngờ. Không nên đọc là hỏng; đây là dấu hiệu cơ thể và vô thức đang tự điều chỉnh nhịp.",
      },
      tamly: {
        title: "Cắt đứt vòng xoáy nội tâm",
        body: "Khi Kỵ + Đà + Hình định nuốt chửng tâm trí, Triệt hãm lại rất nhanh. Người này có khả năng 'thoát ra giữa cơn bão' nội tâm theo cách người khác không có. Đây là một cơ chế bảo hộ đáng quý, nếu đương số biết nhận ra và dùng đúng.",
      },
      tamlinh: {
        title: "Cơ chế phòng vệ ở cửa ngõ vô thức",
        body: "Triệt tại Tật Ách giống một bộ phanh khẩn cấp ở cửa ngõ vô thức. Khi sự kiện quá nhiễu, Triệt giúp bạn tách khỏi cơn cuốn và quay lại vị trí quan sát. Lùi lại tự nhiên, không cần cố.",
      },
    },
  },
  phiHoaHoiTu: {
    id: "phi-hoa-hoi-tu",
    name: "Phi hóa hội tụ",
    scope: "palace",
    layers: {
      truyenthong: {
        title: "Cung điểm nóng",
        body: "Cung này nhận nhiều Tứ Hóa (Lộc/Quyền/Khoa/Kỵ) cùng một thời điểm — là điểm nóng của giai đoạn. Lĩnh vực này là nơi hành động, không phải nơi để yên.",
      },
      tamly: {
        title: "Tâm điểm chú ý của giai đoạn",
        body: "Lực chú ý dồn vào lĩnh vực này. Có thể là cơ hội, có thể là khủng hoảng, có thể cả hai. Không né được — chỉ chọn cách đi vào.",
      },
      tamlinh: {
        title: "Điểm tập trung của giai đoạn",
        body: "Nhiều Tứ Hóa nhập cùng một cung cho thấy lĩnh vực đó đang được kích hoạt mạnh. Cần đọc rõ từng Hóa để phân biệt đâu là cơ hội, áp lực, nhu cầu thể hiện hay vướng mắc.",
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
      evidence: `Cung ${palace.name} đặt tại ${palaceBranch} — trên trục Thìn-Tuất (Thiên La - Địa Võng).`,
    });
  }

  // ---- Pattern: Triệt ở cung này ----
  const starsHere = allStarsAt(palaceBranch);
  if (starsHere.includes("Triệt Lộ") || starsHere.includes("Triệt")) {
    if (palace.name === "Mệnh") {
      result.push({ ...PATTERNS.trietOMenh, evidence: "Triệt đóng tại cung Mệnh." });
    } else if (palace.name === "Tật Ách") {
      result.push({ ...PATTERNS.trietOTat, evidence: "Triệt đóng tại cung Tật Ách." });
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
        evidence: `Mệnh hội tụ ${found.length}/5 sao Tử Phủ Vũ Tướng Liêm: ${found.join(", ")}.`,
      });
    }

    const satPhaTham = ["Thất Sát", "Phá Quân", "Tham Lang"];
    const spt = satPhaTham.filter((s) => starsInTri.has(s));
    if (spt.length >= 2) {
      result.push({
        ...PATTERNS.satPhaThamTrieuMenh,
        evidence: `Mệnh có ${spt.length}/3 sao Sát Phá Tham trên vòng tam hợp/đối: ${spt.join(", ")}.`,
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
        evidence: `Tứ Linh (${tlFound.join(", ")}) tam hợp/đối Thái Tuế tại ${thaiTueBranch}, vòng có liên quan đến cung này.`,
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
      evidence: `Cung này nhận ${phiHoaCount} hóa cùng giai đoạn — điểm hội tụ.`,
    };
  }
  return null;
}
