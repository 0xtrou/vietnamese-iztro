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
        title: "Ma trận nghiệp quả đậm đặc",
        body: "Trục La Võng là không gian nghiệp lực dày — vũ trụ đặt linh hồn vào đây không phải để trừng phạt mà để ép thức tỉnh. Lối thoát duy nhất là lùi về Người Chứng Kiến — đứng tách khỏi Sự kiện. Khi tâm trí đạt tĩnh tuyệt đối, lưới tự khắc vô hiệu.",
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
        body: "Bên trong có một radar phân biệt năng lượng — người này tự nhiên rút khỏi các môi trường drama, không cần lý luận. Phẩm cách giữ vững dù áp lực bên ngoài.",
      },
      tamlinh: {
        title: "Linh hồn cổ đại với vòng khiên thiêng",
        body: "Đây là dấu ấn của một linh hồn đã đi qua nhiều kiếp tu tập. Tứ Linh chầu Thái Tuế = sức mạnh thiêng quy phục Sự Thật. La bàn đạo đức và tâm linh cực kỳ sắc, không thể tự lừa dối. Sứ mệnh: 'có mặt' như một mỏ neo của ánh sáng giữa cõi La Võng.",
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
        title: "Hệ điều hành tự chủ tuyệt đối",
        body: "Vô thức không dễ bị hoàn cảnh xô đẩy. Có khả năng tự định vị, tự dung chứa, tự thực thi, tự kiểm soát, tự cháy. Shadow side: dễ rơi vào ngã mạn ngầm, khó tiếp nhận sự giúp đỡ vì 'tự đủ'.",
      },
      tamlinh: {
        title: "Sovereign Soul — Linh hồn có chủ quyền",
        body: "Linh hồn được trang bị bộ giáp trụ kiên cố nhất. Xuống cõi 3D không phải làm nạn nhân mà làm người làm chủ, người kiến tạo. Sứ mệnh có thể đòi hỏi gánh trọng trách lớn cho cộng đồng — và bài học là không cô lập trên đỉnh.",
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
        title: "Linh hồn của các vòng tử-sinh",
        body: "Đến đây để học chu kỳ chết-sống lại. Mỗi đứt gãy là một lớp ngã rụng. Sứ mệnh: tìm 'người không thay đổi' đằng sau tất cả những lần lột xác — đó là Tín hiệu thật.",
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
        body: "Mỗi khi cái tôi sắp đồng hóa với một vai diễn, có cơ chế cắt đột ngột. Đôi khi gây hoang mang ('tôi là ai?'), nhưng thực ra là lời mời lùi lại quan sát.",
      },
      tamlinh: {
        title: "Khẩu độ ngay tại bản thể",
        body: "Triệt ở Mệnh = vũ trụ cài backdoor ngay tại lõi. Khi tâm trí kẹt vào căn tính, Triệt mở khẩu độ để bạn nhớ: bạn là Người Chứng Kiến, không phải nhân vật. Đây là phước lớn — nhiều người không có cơ chế này nên kẹt cả đời trong vai diễn.",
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
        body: "Triệt tại Tật Ách thường biểu hiện qua cơ thể: đột ngột bị bệnh, đột ngột khỏi. Hệ thần kinh có những lần 'reset' bất ngờ. Không phải xấu — mà là tín hiệu chỉnh.",
      },
      tamly: {
        title: "Cắt đứt vòng xoáy nội tâm",
        body: "Khi Kỵ + Đà + Hình định nuốt chửng tâm trí, Triệt phanh phẹc. Người này có khả năng 'thoát ra giữa cơn bão' nội tâm theo cách người khác không có. Đây là phước vô giá.",
      },
      tamlinh: {
        title: "Phòng vệ tâm linh ngay tại khẩu độ",
        body: "Vũ trụ đặt Triệt tại Tật Ách như một bộ phanh khẩn cấp ngay tại điểm vô thức tiếp xúc với Màn hình 3D. Khi sự kiện quá nhiễu, Triệt ngắt kết nối, đẩy bạn về đúng vị trí của Người Chứng Kiến. Lùi lại tự nhiên, không cần cố.",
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
        body: "Cung này nhận nhiều mutagen (Lộc/Quyền/Khoa/Kỵ) cùng một thời điểm — là điểm nóng của giai đoạn. Lĩnh vực này là nơi hành động, không phải nơi để yên.",
      },
      tamly: {
        title: "Tâm điểm chú ý của giai đoạn",
        body: "Năng lượng tâm trí dồn vào lĩnh vực này. Có thể là cơ hội, có thể là khủng hoảng, có thể cả hai. Không né được — chỉ chọn cách đi vào.",
      },
      tamlinh: {
        title: "Điểm hội tụ của dòng nghiệp",
        body: "Vũ trụ đẩy nhiều dòng năng lượng vào một điểm để ép sự thức tỉnh. Càng nhiều mutagen hội tụ, càng nhiều bài học cùng lúc. Bài học không phải 'làm cho xong' mà 'có mặt trọn vẹn'.",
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
