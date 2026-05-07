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
    archetype: "Thủy dương — dòng nước sâu giữa đêm đông",
    tendencies: "Cung tại Tý thiên về chiều sâu, suy ngẫm và sự nhạy bén kín đáo. Trọng tâm đặt vào bên trong, ít phô trương. Thường quan sát kỹ trước khi hành động.",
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
    tendencies: "Cung tại Sửu thiên về bền bỉ, tích lũy và chịu khó. Nhịp phát triển chậm nhưng chắc. Thường giữ gìn và xây nền trước khi mở rộng.",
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
    tendencies: "Cung tại Dần thiên về khởi đầu, vươn lên và dám làm. Đà phát triển thường đến nhanh. Dễ đi trước, mở đường hoặc nhận việc khó.",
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
    tendencies: "Cung tại Mão thiên về mềm dẻo, biết thích nghi và phát triển tinh tế. Thường giỏi kết nối, tạo sự hài hòa và có cảm quan thẩm mỹ.",
  },
  "Thìn": {
    branch: "Thìn",
    element: "tho",
    yangYin: "dương",
    season: "xuân",
    monthLunar: 3,
    hourRange: "7h-9h",
    dayPhase: "sáng",
    archetype: "Thổ dương — đất ẩm cuối xuân, chứa Thủy",
    tendencies: "Cung tại Thìn thiên về ấp ủ, chuyển hóa và tích trữ lực. Đây là một trong bốn mộ khố. Trên trục Thìn–Tuất, dễ có cảm giác bị ràng buộc bởi hoàn cảnh, trách nhiệm hoặc khuôn nếp cũ.",
  },
  "Tỵ": {
    branch: "Tỵ",
    element: "hoa",
    yangYin: "âm",
    season: "hạ",
    monthLunar: 4,
    hourRange: "9h-11h",
    dayPhase: "trưa",
    archetype: "Hỏa âm — lửa kín đầu hạ",
    tendencies: "Cung tại Tỵ thiên về sắc sảo kín đáo, tính toán đường dài và biết giữ lực. Thường quan sát kỹ rồi mới ra tay đúng lúc.",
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
    tendencies: "Cung tại Ngọ thiên về sáng rõ, công khai và dễ bộc lộ. Thường muốn thể hiện năng lực ra bên ngoài và được ghi nhận.",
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
    tendencies: "Cung tại Mùi thiên về bao dung, mềm lại và biết chăm lo. Đây là kho Mộc. Thường có khuynh hướng nâng đỡ, nuôi dưỡng hoặc giữ hòa khí.",
  },
  "Thân": {
    branch: "Thân",
    element: "kim",
    yangYin: "dương",
    season: "thu",
    monthLunar: 7,
    hourRange: "15h-17h",
    dayPhase: "chiều",
    archetype: "Kim dương — kim khí sắc đầu thu",
    tendencies: "Cung tại Thân thiên về sắc bén, dứt khoát và linh hoạt. Đây là sinh địa của Thủy. Thường dễ dịch chuyển, đổi hướng hoặc xử lý tình huống nhanh.",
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
    tendencies: "Cung tại Dậu thiên về tinh luyện, sắc sảo và chú ý hình thức. Thường chăm chút chi tiết, có cảm quan thẩm mỹ rõ. Đây là thời điểm ánh sáng thu về, nên dễ thiên về chọn lọc và giữ lại phần cốt lõi.",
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
    tendencies: "Cung tại Tuất thiên về gìn giữ, bảo vệ và tích lũy kinh nghiệm. Đây là kho Hỏa. Trên trục Thìn–Tuất, dễ chịu sức nặng từ gia đình, môi trường sống hoặc những trách nhiệm đã có từ trước.",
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
    tendencies: "Cung tại Hợi thiên về sâu rộng, tiếp nhận và hướng nội. Thường hấp thu nhiều nhưng ít phô bày. Đây là nơi Hỏa suy, nên sắc thái thường trầm và lắng.",
  },
};

// 6 cặp Nhị Hợp (六合) — cộng hưởng tự nhiên
const NHI_HOP_PAIRS: Array<[string, string, string]> = [
  ["Tý", "Sửu", "Hợp Thổ — nước thấm vào đất, giúp nền ổn định"],
  ["Dần", "Hợi", "Hợp Mộc — Mộc gặp Thủy, sinh khí được nuôi dưỡng"],
  ["Mão", "Tuất", "Hợp Hỏa — Mộc gặp đất khô, Hỏa dễ phát"],
  ["Thìn", "Dậu", "Hợp Kim — Thổ nuôi Kim, thiên về tinh luyện và hoàn thiện"],
  ["Tỵ", "Thân", "Hợp Thủy — Hỏa và Kim chuyển hóa thành Thủy, sự hợp này kín và khó thấy"],
  ["Ngọ", "Mùi", "Hợp Hỏa-Thổ — dương khí đạt đỉnh rồi chuyển dần sang âm, thiên về gom lại và nuôi dưỡng"],
];

// 6 cặp Lục Xung (六冲) — đối pha, đối xung 180°
const LUC_XUNG_PAIRS: Array<[string, string, string]> = [
  ["Tý", "Ngọ", "Thủy ↔ Hỏa — đối cực giữa kín và rõ, tĩnh và động"],
  ["Sửu", "Mùi", "Thổ ↔ Thổ — hai kho đối nhau: kho Thủy và kho Mộc"],
  ["Dần", "Thân", "Mộc ↔ Kim — sức vươn lên gặp lực cắt gọt, chỉnh sửa"],
  ["Mão", "Dậu", "Mộc ↔ Kim — mềm gặp sắc, uyển chuyển gặp nguyên tắc"],
  ["Thìn", "Tuất", "Thổ ↔ Thổ — trục Thiên La, Địa Võng; dễ vướng ràng buộc và trách nhiệm cũ"],
  ["Tỵ", "Hợi", "Hỏa ↔ Thủy — chủ động kín gặp chiều sâu tĩnh lặng"],
];

// 6 cặp Lục Hại (六害) — gây trở ngại tinh tế, không xung
const LUC_HAI_PAIRS: Array<[string, string, string]> = [
  ["Tý", "Mùi", "ngầm ngại — nước đêm gặp đất cuối hạ, dễ khó hòa nhịp"],
  ["Sửu", "Ngọ", "ngầm ngại — đất đêm gặp lửa đỉnh, dễ sinh căng thẳng kín"],
  ["Dần", "Tỵ", "ngầm ngại — Mộc mới gặp Hỏa kín, dễ hao lực trước khi kịp lớn"],
  ["Mão", "Thìn", "ngầm ngại — Mộc mềm gặp đất ẩm, dễ bị giữ lại hoặc chậm phát"],
  ["Thân", "Hợi", "ngầm ngại — Kim động gặp nước sâu, dễ mất hướng hoặc khó thoát ra"],
  ["Dậu", "Tuất", "ngầm ngại — Kim đã luyện gặp đất nóng, dễ biến dạng hoặc lệch chuẩn"],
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
