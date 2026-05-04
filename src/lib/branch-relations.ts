/**
 * 12 chi: ngũ hành, mùa, tính chất + 6 cặp Nhị Hợp + 6 cặp Lục Xung + 6 cặp Lục Hại.
 *
 * Frame: chi không phải "tốt/xấu" mà là VECTOR PHƯƠNG VỊ — mỗi chi mang một tổ hợp
 * (ngũ hành × thời điểm × tính chất). Khi cung X đặt tại chi Y, cung X mang tinh thần
 * của chi Y. Nhị hợp = cộng hưởng tự nhiên giữa 2 chi. Lục xung = đối pha (180°).
 */

import type { Element } from "./star-elements";

export type Season = "xuân" | "hạ" | "thu" | "đông";
export type DayPhase = "sáng" | "trưa" | "chiều" | "đêm";

export interface BranchCharacter {
  branch: string;
  element: Element;
  yangYin: "dương" | "âm";
  season: Season;
  monthLunar: number;       // tháng âm lịch tương ứng (1-12, với Dần = tháng 1)
  hourRange: string;        // giờ tương ứng (24h format)
  dayPhase: DayPhase;
  archetype: string;        // mô tả ngắn về 'phẩm chất' chi
  tendencies: string;       // 1-2 câu về ảnh hưởng khi cung đặt tại chi
}

const BRANCH_CHARACTERS: Record<string, BranchCharacter> = {
  "Tý": {
    branch: "Tý",
    element: "thuy",
    yangYin: "dương",
    season: "đông",
    monthLunar: 11,
    hourRange: "23h-1h",
    dayPhase: "đêm",
    archetype: "Thủy dương — nguồn sâu giữa đêm đông",
    tendencies: "Cung tại Tý mang phẩm chất ẩn-sâu, suy ngẫm, tinh anh ngầm. Năng lượng tập trung vào nội tại, ít phô trương ra ngoài. Có xu hướng quan sát kỹ trước khi hành động.",
  },
  "Sửu": {
    branch: "Sửu",
    element: "tho",
    yangYin: "âm",
    season: "đông",
    monthLunar: 12,
    hourRange: "1h-3h",
    dayPhase: "đêm",
    archetype: "Thổ âm — đất ẩm cuối đông",
    tendencies: "Cung tại Sửu mang phẩm chất bền-chậm, tích trữ, cần cù. Nhịp đi không nhanh nhưng dày. Có xu hướng giữ và xây nền.",
  },
  "Dần": {
    branch: "Dần",
    element: "moc",
    yangYin: "dương",
    season: "xuân",
    monthLunar: 1,
    hourRange: "3h-5h",
    dayPhase: "sáng",
    archetype: "Mộc dương — cây mạnh đầu xuân",
    tendencies: "Cung tại Dần mang phẩm chất khởi-đầu, vươn cao, can đảm. Năng lượng tăng tốc nhanh. Có xu hướng đi đầu, mở đường.",
  },
  "Mão": {
    branch: "Mão",
    element: "moc",
    yangYin: "âm",
    season: "xuân",
    monthLunar: 2,
    hourRange: "5h-7h",
    dayPhase: "sáng",
    archetype: "Mộc âm — cây mềm giữa xuân",
    tendencies: "Cung tại Mão mang phẩm chất mềm-dẻo, uốn theo, sinh trưởng tinh tế. Có xu hướng kết nối, tạo vẻ đẹp, thiên hướng nghệ thuật.",
  },
  "Thìn": {
    branch: "Thìn",
    element: "tho",
    yangYin: "dương",
    season: "xuân",
    monthLunar: 3,
    hourRange: "7h-9h",
    dayPhase: "sáng",
    archetype: "Thổ dương — đất ẩm cuối xuân, kho Thủy",
    tendencies: "Cung tại Thìn mang phẩm chất biến-hóa, ấp ủ, năng lượng dồi dào nhưng cần kích hoạt. Là một trong 4 'kho' (mộ khố). Trên trục Thiên La (Thìn-Tuất) — có cảm giác bị 'lưới' nghiệp quả.",
  },
  "Tỵ": {
    branch: "Tỵ",
    element: "hoa",
    yangYin: "âm",
    season: "hạ",
    monthLunar: 4,
    hourRange: "9h-11h",
    dayPhase: "trưa",
    archetype: "Hỏa âm — lửa nội đầu hạ",
    tendencies: "Cung tại Tỵ mang phẩm chất sắc-bén ngầm, trí tuệ chiến lược, lửa được kiểm soát. Có xu hướng quan sát rồi mới đốt cháy đúng chỗ.",
  },
  "Ngọ": {
    branch: "Ngọ",
    element: "hoa",
    yangYin: "dương",
    season: "hạ",
    monthLunar: 5,
    hourRange: "11h-13h",
    dayPhase: "trưa",
    archetype: "Hỏa dương — mặt trời đỉnh trưa",
    tendencies: "Cung tại Ngọ mang phẩm chất rạng-rỡ, công khai, năng lượng đỉnh điểm. Có xu hướng biểu hiện ra ngoài rõ, cần được nhìn thấy.",
  },
  "Mùi": {
    branch: "Mùi",
    element: "tho",
    yangYin: "âm",
    season: "hạ",
    monthLunar: 6,
    hourRange: "13h-15h",
    dayPhase: "chiều",
    archetype: "Thổ âm — đất khô cuối hạ, kho Mộc",
    tendencies: "Cung tại Mùi mang phẩm chất bao-dung, ngọt, cuối chu kỳ chuyển sang nghỉ. Là kho Mộc. Tính cách dịu, nuôi dưỡng người khác.",
  },
  "Thân": {
    branch: "Thân",
    element: "kim",
    yangYin: "dương",
    season: "thu",
    monthLunar: 7,
    hourRange: "15h-17h",
    dayPhase: "chiều",
    archetype: "Kim dương — kim loại tinh đầu thu",
    tendencies: "Cung tại Thân mang phẩm chất sắc-cứng, dứt khoát, biến hóa thông minh. Là 'sinh địa' của Thủy. Có xu hướng chuyển động nhiều, di chuyển vật lý hoặc tinh thần.",
  },
  "Dậu": {
    branch: "Dậu",
    element: "kim",
    yangYin: "âm",
    season: "thu",
    monthLunar: 8,
    hourRange: "17h-19h",
    dayPhase: "chiều",
    archetype: "Kim âm — kim loại đã rèn, giữa thu",
    tendencies: "Cung tại Dậu mang phẩm chất tinh-luyện, sắc nhưng đẹp, hoàng hôn. Có xu hướng hoàn thiện chi tiết, gu thẩm mỹ cao. Mặt trời đang lặn — pha 'rút về trong'.",
  },
  "Tuất": {
    branch: "Tuất",
    element: "tho",
    yangYin: "dương",
    season: "thu",
    monthLunar: 9,
    hourRange: "19h-21h",
    dayPhase: "đêm",
    archetype: "Thổ dương — đất khô cuối thu, kho Hỏa",
    tendencies: "Cung tại Tuất mang phẩm chất chứa-giữ, bảo vệ, là kho Hỏa. Trên trục Địa Võng (Thìn-Tuất) — cảm thức 'lưới' nghiệp quả từ tổ tiên + môi trường.",
  },
  "Hợi": {
    branch: "Hợi",
    element: "thuy",
    yangYin: "âm",
    season: "đông",
    monthLunar: 10,
    hourRange: "21h-23h",
    dayPhase: "đêm",
    archetype: "Thủy âm — biển sâu đầu đông",
    tendencies: "Cung tại Hợi mang phẩm chất sâu-rộng, chứa nhiều, nội quan. Có xu hướng hấp thu, không phô. Là 'tuyệt địa' của Hỏa — pha tĩnh.",
  },
};

// 6 cặp Nhị Hợp (六合) — cộng hưởng tự nhiên
const NHI_HOP_PAIRS: Array<[string, string, string]> = [
  ["Tý", "Sửu", "Hợp Thổ — nước thấm đất, ổn định nền"],
  ["Dần", "Hợi", "Hợp Mộc — gỗ + nước, sinh khí mới"],
  ["Mão", "Tuất", "Hợp Hỏa — gỗ + đất khô, lửa bừng"],
  ["Thìn", "Dậu", "Hợp Kim — đất luyện kim loại, hoàn thiện"],
  ["Tỵ", "Thân", "Hợp Thủy — lửa + kim, hóa nước (rất tinh tế)"],
  ["Ngọ", "Mùi", "Hợp Hỏa-Thổ — đỉnh dương + chuyển âm, ngọt cuối"],
];

// 6 cặp Lục Xung (六冲) — đối pha, đối xung 180°
const LUC_XUNG_PAIRS: Array<[string, string, string]> = [
  ["Tý", "Ngọ", "Thủy ↔ Hỏa — đối cực âm/dương, ẩn/hiện"],
  ["Sửu", "Mùi", "Thổ ↔ Thổ — 2 kho đối nhau (Thủy khố ↔ Mộc khố)"],
  ["Dần", "Thân", "Mộc ↔ Kim — sinh khí ↔ cắt tỉa"],
  ["Mão", "Dậu", "Mộc ↔ Kim — mềm vs sắc, lụa vs đao"],
  ["Thìn", "Tuất", "Thổ ↔ Thổ — Thiên La ↔ Địa Võng (lưới đầy nghiệp)"],
  ["Tỵ", "Hợi", "Hỏa ↔ Thủy — chiến lược ↔ tĩnh sâu"],
];

// 6 cặp Lục Hại (六害) — gây trở ngại tinh tế, không xung
const LUC_HAI_PAIRS: Array<[string, string, string]> = [
  ["Tý", "Mùi", "ngầm ngại — nước đêm vs đất ngọt cuối hạ"],
  ["Sửu", "Ngọ", "ngầm ngại — đất đêm vs lửa đỉnh"],
  ["Dần", "Tỵ", "ngầm ngại — gỗ mới vs lửa âm (gỗ bị thiêu)"],
  ["Mão", "Thìn", "ngầm ngại — gỗ mềm vs đất ẩm (kẹt)"],
  ["Thân", "Hợi", "ngầm ngại — kim chuyển vs nước sâu (ngộp)"],
  ["Dậu", "Tuất", "ngầm ngại — kim luyện vs đất nóng (méo)"],
];

export interface BranchRelation {
  branch: string;
  character: BranchCharacter;
  nhiHop: { partner: string; meaning: string } | null;
  lucXung: { partner: string; meaning: string } | null;
  lucHai: { partner: string; meaning: string } | null;
}

export function getBranchCharacter(branch: string): BranchCharacter | null {
  return BRANCH_CHARACTERS[branch] ?? null;
}

export function resolveBranchRelations(branch: string): BranchRelation | null {
  const character = BRANCH_CHARACTERS[branch];
  if (!character) return null;

  const findPair = (pairs: Array<[string, string, string]>) => {
    for (const [a, b, meaning] of pairs) {
      if (a === branch) return { partner: b, meaning };
      if (b === branch) return { partner: a, meaning };
    }
    return null;
  };

  return {
    branch,
    character,
    nhiHop: findPair(NHI_HOP_PAIRS),
    lucXung: findPair(LUC_XUNG_PAIRS),
    lucHai: findPair(LUC_HAI_PAIRS),
  };
}
