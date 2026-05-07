#!/usr/bin/env -S npx tsx
/**
 * Migration 063 — CC3: 25 cách cục đào hoa.
 *
 * Sprint 3 Batch CC3 — Đào hoa thuần (8) + Đào hoa + chính tinh (12) +
 * Đào hoa đặc biệt (5) = 25 records.
 *
 * Voice: thai_thu_lang authority. Register 30/70 (Hán-Việt + Việt hiện đại).
 * NATURE only — mô tả khí kết duyên + sức hút, không predict, không moralize.
 *
 * Voice rules (HARD):
 *   - 30/70 register, NATURE only — describe khí kết duyên + sức hút
 *   - Brightness 5-cấp dùng văn xuôi; sao position dùng "tọa thủ / tá thủ /
 *     đồng cung / giáp / đối / xung / hội chiếu"
 *   - Phi hóa: "nhập / xuất"
 *
 * BANNED:
 *   - "tinh diệu / chính diệu / phận Mệnh / miếu địa / hãm địa"
 *   - "Hợp [Sao]" / "Không hợp" boilerplate
 *   - "phái Việt / Bắc phái / Nam phái"
 *   - predictive ("sẽ giàu / sẽ kết hôn / chắc chắn / tất yếu")
 *   - moralize ("tai họa / đau khổ")
 *   - English code-switch
 *   - phi hóa metaphor ("bay vào / đáp vào / rơi vào")
 *
 * Length:
 *   - description    : 110-230 từ
 *   - light_side     : 50-140 từ
 *   - shadow_side    : 50-140 từ
 *
 * Usage:
 *   npx tsx scripts/apply-migration-063-cc3-cach-cuc-dao-hoa.ts             # dry-run (default)
 *   npx tsx scripts/apply-migration-063-cc3-cach-cuc-dao-hoa.ts --apply     # live UPSERT
 */

import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "fs";
import { resolve } from "path";

// ─── ENV load ───────────────────────────────────────────────────────────
const raw = readFileSync(resolve(__dirname, "..", ".env.local"), "utf8");
for (const l of raw.split("\n")) {
  const m = /^([A-Z_]+)=(.*)$/.exec(l.trim());
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
}

const DRY_RUN =
  process.argv.includes("--dry-run") || !process.argv.includes("--apply");

// ─── Types ──────────────────────────────────────────────────────────────
type CachCucRecord = {
  name: string;
  vi_label: string;
  category: "dao_hoa";
  subcategory: string;
  required_stars: string[];
  brightness_conditions?: Record<string, string>;
  position_type:
    | "tam_phuong"
    | "doi_xung"
    | "dong_cung"
    | "giap"
    | "toa_thu"
    | "tu_chinh";
  branch_constraints?: Record<string, unknown>;
  modifiers?: Array<{ stars: string[]; effect: string }>;
  description: string;
  light_side: string;
  shadow_side: string;
  outcome_summary: string;
  archetype: string;
  phai_authority: "thai_thu_lang";
};

// ─── 25 Records ─────────────────────────────────────────────────────────
const RECORDS: CachCucRecord[] = [
  // ─── A. Đào hoa thuần (8) ─────────────────────────────────────────────
  {
    name: "Đào Hồng",
    vi_label: "Đào Hồng (Đào Hoa + Hồng Loan)",
    category: "dao_hoa",
    subcategory: "dao_hoa_thuan",
    required_stars: ["Đào Hoa", "Hồng Loan"],
    position_type: "dong_cung",
    description:
      "Hai sao duyên Đào Hoa và Hồng Loan đồng cung tạo ra trường khí kết duyên đậm và rõ. Đào Hoa thiên về sức hút tự nhiên, vẻ ngoài cuốn người, khả năng tỏa ra tín hiệu kết nối mà chính chủ không cần ý thức gì rõ. Hồng Loan thiên về duyên hôn nhân, khoảnh khắc gặp gỡ định mệnh, sự kiện hai người nhận ra nhau qua một dấu hiệu nội tâm. Khi đồng cung, hai khí cộng hưởng — người mang trường này thường sớm thu hút người khác giới, dễ có duyên trong các giai đoạn vận lưu, được người chung quanh chú ý mà không hiểu vì sao. Trường khí biểu hiện ngay từ thuở thanh xuân và đeo bám qua các giai đoạn của đời, lúc rộ lên lúc lắng xuống nhưng chưa bao giờ tắt. Trong tổ chức xã hội, người mang cấu trúc Đào Hồng thường là người được mời đến, được mời đi, được nhớ tên dù không phải tâm điểm chủ đích.",
    light_side:
      "Sức hút tự nhiên, không cần gồng, không cần phô diễn. Người mang Đào Hồng thường có vẻ ngoài hài hòa, dễ gần, được người chung quanh chú ý mà không cần khoe phô. Trong duyên đôi lứa, có cơ duyên gặp người phù hợp ở đúng thời điểm. Vẻ tươi sáng tự thân làm dịu không khí cuộc gặp, tạo nên cảm giác an toàn cho người đối diện. Trong môi trường nghề nghiệp cần tạo thiện cảm — bán hàng, dịch vụ, ngoại giao — trường khí này hỗ trợ rất tốt.",
    shadow_side:
      "Trường khí cuốn người mạnh dễ làm trọng tâm xáo trộn quanh người mang nó. Có thể bị phân tâm bởi quá nhiều lựa chọn, hoặc người khác phái hiểu lầm tín hiệu thân thiện thành tín hiệu tình cảm. Cần ranh giới rõ trong các quan hệ thân mật, dễ vướng vào tam giác nếu không tỉnh táo. Khi quá quen với việc được chú ý, có thể hình thành lệ thuộc tâm lý vào ánh nhìn của người khác, mất khả năng yên tĩnh khi ở một mình.",
    outcome_summary: "Trường duyên đậm, sức hút tự nhiên — cần ranh giới rõ.",
    archetype: "Người duyên — bản thể tỏa khí kết nối.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "Đào Hồng Hỉ",
    vi_label: "Đào Hồng Hỉ (Đào Hoa + Hồng Loan + Thiên Hỷ)",
    category: "dao_hoa",
    subcategory: "dao_hoa_thuan",
    required_stars: ["Đào Hoa", "Hồng Loan", "Thiên Hỷ"],
    position_type: "tam_phuong",
    description:
      "Bộ ba duyên — Đào Hoa, Hồng Loan, Thiên Hỷ — hội chiếu tam phương tạo nên trường khí vui tươi và kết duyên rộng. Đào Hoa hút người, Hồng Loan dệt duyên, Thiên Hỷ mang khí hỷ sự, niềm vui, sự tươi mới. Cấu trúc tam phương này thường biểu hiện qua tính cách lạc quan, dễ kết nối, môi trường chung quanh nhiều niềm vui và sự kiện vui. Trong các giai đoạn vận lưu, dễ có hỷ sự — gặp gỡ, đính ước, mở rộng vòng quan hệ, được mời tham dự nhiều dịp đoàn tụ. Người mang trường khí Đào Hồng Hỉ thường có khả năng làm cho không khí gặp gỡ trở nên dễ chịu, biết chọn lời, biết chia sẻ niềm vui mà không gây tị nạnh. Trong tổ chức công việc, là người dễ được giao vai trò kết nối, ngoại giao, các nhiệm vụ cần khí hòa và sức lan tỏa nhẹ nhàng.",
    light_side:
      "Khí hỷ lan tỏa, người mang trường này thường được mời tham dự, được nhớ tên, được chào đón. Dễ kết bạn, dễ có niềm vui trong các quan hệ. Trong duyên hôn nhân, không khí lễ hội tự nhiên hiện ra. Sự tươi sáng làm dịu căng thẳng chung quanh, tạo môi trường an lành cho mọi người. Trong các vai trò ngoại giao, kết nối cộng đồng, hiệp hội, trường khí này giúp công việc tiến nhẹ.",
    shadow_side:
      "Trường khí vui dễ mỏng, dễ chuyển hướng. Có thể quen với cảm giác được chú ý đến mức khi không có đám đông thì cảm thấy trống rỗng. Dễ thu hút quan hệ nông, người đến vì niềm vui ngắn hạn rồi đi. Cần phân biệt giữa sự kết nối thật và sự náo nhiệt bề mặt. Khi đối diện khó khăn cá nhân, có khuynh hướng giấu sau nụ cười, không cho người thân biết để chia sẻ.",
    outcome_summary: "Khí hỷ lan tỏa, kết duyên rộng — phân biệt nông và sâu.",
    archetype: "Người tâm điểm hỷ sự — trường khí lan tỏa niềm vui.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "Hồng Loan Hỉ Thần",
    vi_label: "Hồng Loan Hỉ Thần",
    category: "dao_hoa",
    subcategory: "dao_hoa_thuan",
    required_stars: ["Hồng Loan", "Hỉ Thần"],
    position_type: "tam_phuong",
    description:
      "Hồng Loan và Hỉ Thần hội chiếu tam phương tạo trường khí hỷ sự liên quan đến hôn nhân, đính ước, gắn kết chính thức. Hồng Loan định hướng duyên đôi lứa, Hỉ Thần mang khí mừng vui, lễ chính thức, sự công nhận từ người chung quanh. Khi hai sao này tương ứng, trường khí thiên về việc kết nối có hình thức rõ ràng — đám hỏi, đám cưới, ngày kỷ niệm, các nghi thức gia đình. Người mang cấu trúc này thường coi trọng nghi thức và sự công nhận chính thức trong quan hệ, không quen với các quan hệ mơ hồ về danh phận. Trong tổ chức xã hội, là người có khả năng đứng ra dẫn dắt các nghi thức tập thể, biết chọn lời cho buổi lễ, biết chuẩn bị không khí cho các sự kiện lớn của gia đình. Khí của bộ này ấm và có tính nghi lễ, không sôi nổi mà trang trọng.",
    light_side:
      "Khí kết duyên hướng đến cam kết rõ ràng, không lửng lơ. Người mang trường này thường thu hút quan hệ nghiêm túc, có ý hướng lâu dài. Trong các giai đoạn vận lưu, dễ có hỷ sự liên quan tới hôn lễ — của chính mình hoặc của người thân. Có khả năng tổ chức các nghi thức tập thể với khí trang trọng và ấm áp cùng lúc, làm cho người dự cảm thấy được tôn trọng và đón chào.",
    shadow_side:
      "Sự coi trọng nghi thức có thể trở thành áp lực — ép tiến độ quan hệ, mong người kia sớm cam kết khi chưa sẵn sàng. Có thể vướng vào sự kiện hỷ của người khác đến mức quên mình, làm dâu trăm họ mà không ai chăm sóc. Cần tỉnh táo phân biệt mong cầu của bản thân và áp lực xã hội. Khi quan hệ không đạt nghi thức mong đợi, dễ chuyển sang thất vọng và oán trách kéo dài.",
    outcome_summary: "Trường khí hỷ sự chính thức — coi trọng cam kết.",
    archetype: "Người trọng nghi thức — hướng đến gắn kết rõ ràng.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "Đào Hoa giáp Mệnh",
    vi_label: "Đào Hoa giáp Mệnh",
    category: "dao_hoa",
    subcategory: "dao_hoa_thuan",
    required_stars: ["Đào Hoa"],
    position_type: "giap",
    description:
      "Đào Hoa giáp Mệnh — sao Đào Hoa án ngữ tại cung Phụ Mẫu hoặc cung Huynh Đệ, ép sát hai bên cung Mệnh. Cấu trúc giáp này tạo ảnh hưởng gián tiếp nhưng bền — sức hút không phát ra trực diện như khi Đào Hoa tọa thủ Mệnh, mà thấm qua môi trường người thân, qua cách người chung quanh nhìn nhận và giới thiệu. Người mang trường này thường có duyên do người khác mai mối, do hoàn cảnh đưa đẩy, không phải do tự mình chủ động tìm kiếm. Khí của giáp Mệnh có nét bị động và có nét được nâng đỡ — trường duyên đến qua mạng lưới quan hệ thân thiết, không qua các sàn diễn công khai. Trong tổ chức xã hội, người này thường được nhắc tới trong các câu chuyện giới thiệu, được người trên chú ý và sắp xếp gặp gỡ. Tính chất của Đào Hoa giáp Mệnh thấm chậm và lan từ vòng ngoài vào trong.",
    light_side:
      "Duyên đến qua kênh tin cậy — người thân giới thiệu, bạn bè kết nối, môi trường công việc. Sức hút không phô trương nhưng bền, người chung quanh thường có ấn tượng tốt sau khi tiếp xúc nhiều lần. Quan hệ có nền tảng xã hội rõ ràng, gia đình hai bên thường ủng hộ. Trong tổ chức công việc, được người trên đề bạt và giới thiệu các cơ hội kết nối phù hợp.",
    shadow_side:
      "Sự thụ động trong duyên có thể làm chậm cơ hội. Có thể quá phụ thuộc vào ý kiến người thân, không tự tin theo lựa chọn riêng. Dễ vướng vào kỳ vọng của gia đình về đối tượng phù hợp, đến mức quên cảm xúc thật của mình. Khi gia đình can thiệp quá sâu, dễ hình thành sự bất mãn ngầm với người trong cuộc, kéo theo xung đột thầm.",
    outcome_summary: "Duyên đến qua môi trường — sức hút thấm gián tiếp.",
    archetype: "Người được giới thiệu — duyên qua kênh xã hội.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "Đào Hoa độc tọa",
    vi_label: "Đào Hoa độc tọa (phản cách)",
    category: "dao_hoa",
    subcategory: "dao_hoa_thuan",
    required_stars: ["Đào Hoa"],
    position_type: "toa_thu",
    description:
      "Đào Hoa tọa thủ một mình tại cung, không có Hồng Loan hay sao kết duyên khác đi kèm. Đây là cấu trúc phản cách — sức hút có nhưng không có sao kết duyên đối ứng để chuyển hóa thành quan hệ bền lâu. Người mang Đào Hoa độc tọa thường có vẻ ngoài cuốn người, được chú ý trong đám đông, nhưng các quan hệ hay dừng ở mức quen biết, không tiến sâu hoặc tiến sâu rồi sớm tan. Trường khí thu hút mà không giữ được, tạo cảm giác mỗi lần kết nối đều thoáng qua. Trong sinh hoạt thường nhật, người này hay đứng giữa nhiều quan hệ chồng lấp nhưng ít quan hệ nào đậm đặc và lâu dài. Khí Đào Hoa thiếu sao đỡ làm cho sức hút lộng lẫy ban đầu mất dần khi đối tượng nhận ra chiều sâu khó tiếp cận. Đây là cấu trúc đòi hỏi chủ thể phải tự xây nền cảm xúc, không thể dựa hoàn toàn vào sức hút bẩm sinh.",
    light_side:
      "Sức hút bản thân rõ, không cần dựa vào ai. Trong môi trường nghề nghiệp cần tạo ấn tượng — bán hàng, nghệ thuật, dịch vụ — khí Đào Hoa độc tọa hỗ trợ tốt. Người này thường tự do trong quan hệ, không bị ràng buộc bởi cam kết sớm, có không gian khám phá nhiều môi trường khác nhau trong giai đoạn trẻ. Khả năng tự đứng một mình mà vẫn được chú ý là một thế mạnh trong các nghề công khai.",
    shadow_side:
      "Quan hệ khó tiến sâu, dễ dừng ở giai đoạn cuốn hút ban đầu rồi nguội. Có thể cảm thấy được chú ý nhiều nhưng cô đơn ở tầng sâu. Dễ vướng vào quan hệ ngắn hạn, đến rồi đi. Cần ý thức xây dựng nền tảng cảm xúc, không chỉ dựa vào sức hút bề mặt. Khi tuổi tác tăng và sức hút bẩm sinh giảm, có thể trải qua giai đoạn khủng hoảng nhận diện nếu chưa kịp xây cốt lõi nội tâm.",
    outcome_summary: "Sức hút rõ nhưng khó giữ — quan hệ dễ dừng ở bề mặt.",
    archetype: "Người cuốn hút lẻ — trường khí thu hút mà không giữ.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "Hàm Trì độc tọa",
    vi_label: "Hàm Trì độc tọa",
    category: "dao_hoa",
    subcategory: "dao_hoa_thuan",
    required_stars: ["Hàm Trì"],
    position_type: "toa_thu",
    description:
      "Hàm Trì là sao đào hoa thiên về dục tính, sức hút thân thể, khí cảm tính mạnh hơn các sao duyên khác. Khi tọa thủ một mình, trường khí này biểu hiện qua cảm xúc nồng, phản ứng cơ thể nhạy bén, đời sống tình cảm sôi động. Khác với Đào Hoa thiên về vẻ ngoài hài hòa và tính kết nối nhẹ, Hàm Trì thiên về sức hút sâu hơn — ánh mắt, giọng nói, cử chỉ mang khí gọi mời mà chính chủ không cố ý tạo ra. Người mang trường khí này thường có cơ thể đáp ứng nhanh với tín hiệu cảm xúc, dễ vào trạng thái say mê, dễ chuyển sang trạng thái lạnh khi đã chán. Trong sinh hoạt nghệ thuật và biểu diễn, Hàm Trì hỗ trợ rất tốt cho các vai trò cần thân thể có ngôn ngữ riêng — múa, kịch, điện ảnh, các nghề có yếu tố trình diễn cảm xúc. Khí Hàm Trì độc tọa cần được kèm bởi nội lực kỷ luật để không chuyển sang xung lực thuần.",
    light_side:
      "Cảm xúc phong phú, đời sống tình cảm sống động. Trong các nghề liên quan đến biểu diễn, nghệ thuật, nơi cần sức hút thân thể, Hàm Trì hỗ trợ tốt. Người mang trường này thường có khả năng đọc cảm xúc người khác nhanh, trực giác tình cảm sắc bén, biết khi nào đối phương đang nói thật và khi nào đang giấu. Khả năng truyền cảm hứng thông qua cơ thể và giọng nói là một thế mạnh nổi bật.",
    shadow_side:
      "Trường khí cảm tính mạnh dễ kéo vào các quan hệ thiếu suy xét, hành động theo xung lực ngắn hạn. Có thể vướng vào quan hệ phức tạp, đối tượng đã có gia đình, hoặc các tình huống mơ hồ về ranh giới. Cần ý thức rõ giữa cảm xúc và quyết định. Khi xung lực không được điều phối, cơ thể dễ cảm thấy mệt nhanh sau những đợt cao trào cảm xúc, để lại cảm giác trống rỗng kéo dài.",
    outcome_summary: "Khí cảm tính mạnh — cần tỉnh táo trước xung lực.",
    archetype: "Người cảm tính mạnh — trường khí gọi mời tự nhiên.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "Đào Hồng tại Phu Thê",
    vi_label: "Đào Hồng tại cung Phu Thê",
    category: "dao_hoa",
    subcategory: "dao_hoa_thuan",
    required_stars: ["Đào Hoa", "Hồng Loan"],
    position_type: "toa_thu",
    branch_constraints: { palace: "Phu Thê" },
    description:
      "Đào Hoa và Hồng Loan đồng cung tọa thủ tại cung Phu Thê — vị trí định hướng quan hệ hôn nhân. Cấu trúc này tập trung trường khí kết duyên trực tiếp vào địa hạt vợ chồng, làm cho người mang nó thường gặp đối tượng có vẻ ngoài cuốn hút và tính cách hài hòa. Sự kiện hôn nhân thường có không khí lãng mạn rõ — gặp gỡ qua khoảnh khắc đáng nhớ, có nghi thức đẹp, có nhiều người chứng kiến niềm vui. Người phối ngẫu thường mang khí Đào Hồng — vẻ ngoài hài hòa, được người chung quanh chú ý, có khả năng kết bạn rộng. Trong cuộc sống vợ chồng, không khí thường ấm và có nét lễ nghi — kỷ niệm được gìn giữ, các dịp đặc biệt được tổ chức trang trọng. Khí của bộ này nâng đỡ quan hệ chính thức, làm cho hôn nhân có tính sự kiện rõ rệt hơn người thường, nhưng cũng đòi hỏi cả hai bên giữ ranh giới với người chung quanh để duy trì sự bền vững.",
    light_side:
      "Cuộc sống vợ chồng có không khí lãng mạn, kỷ niệm đẹp, sự gắn kết qua các nghi thức tình cảm. Người phối ngẫu thường có vẻ ngoài cuốn hút, mối quan hệ có sức sống. Trong các giai đoạn vận lưu, dễ có dịp tái khẳng định tình cảm — kỷ niệm ngày cưới, du lịch chung, các sự kiện đoàn tụ gia đình. Hai bên thường tự hào về nhau trước người ngoài, khí gắn bó được duy trì qua nhiều giai đoạn của đời.",
    shadow_side:
      "Người phối ngẫu thu hút nhiều người chú ý, dễ phát sinh các tình huống ngoài luồng. Cần tin tưởng và ranh giới rõ. Có thể bị ám ảnh bởi sự lãng mạn ban đầu, đến mức không chấp nhận giai đoạn quan hệ chuyển sang ổn định, ít sự kiện. Khi tuổi tác tăng và sức hút giảm, có thể có giai đoạn khủng hoảng nếu một bên còn bám vào hình ảnh ban đầu của đối phương.",
    outcome_summary: "Không khí lãng mạn trong hôn nhân — cần tin tưởng vững.",
    archetype: "Người vợ chồng duyên — quan hệ mang khí lãng mạn.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "Đào Hồng tại Tử Nữ",
    vi_label: "Đào Hồng tại cung Tử Nữ",
    category: "dao_hoa",
    subcategory: "dao_hoa_thuan",
    required_stars: ["Đào Hoa", "Hồng Loan"],
    position_type: "toa_thu",
    branch_constraints: { palace: "Tử Nữ" },
    description:
      "Đào Hoa và Hồng Loan đồng cung tọa thủ tại cung Tử Nữ — địa hạt con cái và sức sáng tạo. Cấu trúc này biểu hiện qua hai chiều — chiều con cái và chiều sáng tạo cá nhân. Về con cái, trường khí thiên về có con sớm hoặc dễ có duyên với con nuôi, học trò mang khí thân thiết như con. Con cái thường có vẻ ngoài đáng yêu, tính tình ấm, được nhiều người yêu mến từ nhỏ. Về sáng tạo, người mang trường này thường có cảm hứng nghệ thuật rõ, dễ tạo ra sản phẩm có sức hút thẩm mỹ — viết lách, vẽ, âm nhạc, thiết kế. Đời sống tình dục trong hôn nhân thường hài hòa, có sức sống. Khí của bộ này làm cho người mang nó dễ kết nối với trẻ em và người trẻ tuổi, có khả năng dạy học hoặc dẫn dắt thế hệ sau với phong cách dịu dàng. Trong tổ chức công việc, dễ được giao các vai trò liên quan đến sáng tạo và phát triển nhân sự trẻ.",
    light_side:
      "Con cái thường có vẻ ngoài đẹp, tính tình dễ chịu, mang lại niềm vui cho gia đình. Trong sáng tạo, có cảm hứng nghệ thuật rõ — viết, vẽ, âm nhạc, thiết kế — sản phẩm dễ chạm cảm xúc người khác. Đời sống tình dục trong hôn nhân hài hòa. Khả năng kết nối với trẻ em và học trò là một thế mạnh, làm cho người này hợp với các nghề giáo dục, mẫu giáo, nghệ thuật trẻ thơ.",
    shadow_side:
      "Nuông chiều con cái quá mức do thấy chúng đẹp và đáng yêu. Sự sáng tạo dễ chuyển sang phô diễn bề mặt, làm cho cảm xúc chứ không cho ý nghĩa sâu. Cần cân bằng giữa khí cảm xúc và kỷ luật trong cả việc nuôi dạy lẫn việc sáng tạo. Khi con cái lớn lên và bắt đầu tự lập, có thể trải qua giai đoạn tổn thương vì cảm thấy mất vai trò trong cuộc đời chúng.",
    outcome_summary: "Con cái duyên dáng, sáng tạo có khí — cần kỷ luật bổ sung.",
    archetype: "Người sáng tạo có duyên — trường khí cảm hứng và con cái.",
    phai_authority: "thai_thu_lang",
  },

  // ─── B. Đào hoa + chính tinh (12) ─────────────────────────────────────
  {
    name: "Tham Lang Đào Hồng",
    vi_label: "Tham Lang Đào Hồng",
    category: "dao_hoa",
    subcategory: "dao_hoa_chinh_tinh",
    required_stars: ["Tham Lang", "Đào Hoa", "Hồng Loan"],
    position_type: "dong_cung",
    description:
      "Tham Lang vốn là chủ tinh đào hoa, khi đồng cung với Đào Hoa và Hồng Loan tạo nên trường khí dục tính và kết duyên cộng hưởng cực mạnh. Tham Lang mang khí ham muốn, khao khát trải nghiệm, đa lĩnh vực — không chỉ tình cảm mà cả tài lộc, danh vọng. Khi cộng với Đào Hồng, hướng dục tính nổi rõ, đời sống tình cảm phong phú và phức tạp. Trường khí này thu hút mạnh, cuốn hút bằng năng lượng sống chứ không chỉ vẻ ngoài. Người mang cấu trúc này thường có sức bền cảm xúc cao, giải quyết được nhiều quan hệ song song, có khả năng truyền lửa cho môi trường chung quanh. Trong tổ chức công việc, là người thường đứng đầu các sáng kiến cần kích thích đám đông — tiếp thị, giải trí, sự kiện. Cần lưu ý rằng khí Tham Lang Đào Hồng đòi hỏi mục tiêu dài hạn rõ ràng, nếu thiếu trục lý tưởng thì xung lực dễ chuyển thành các đợt tiêu hao kéo dài.",
    light_side:
      "Sức sống mạnh, năng lượng dồi dào, có khả năng làm nhiều việc cùng lúc. Trong nghệ thuật, kinh doanh giải trí, các lĩnh vực cần khí lôi cuốn, cấu trúc này phát huy tốt. Trải nghiệm tình cảm phong phú giúp hiểu nhân tính sâu, có khả năng đồng cảm với nhiều dạng người khác nhau. Trong tổ chức công việc, là người dẫn dắt khí, biết khi nào nên đẩy năng lượng lên và khi nào nên kéo nhịp xuống.",
    shadow_side:
      "Khí ham muốn mạnh dễ vượt ranh giới — quan hệ ngoài luồng, hưởng thụ quá độ, mất kiểm soát. Có thể chạy theo cảm xúc và sự kích thích đến mức tổn hại sức khỏe và quan hệ chính. Cần kỷ luật và mục tiêu dài hạn để cân bằng. Khi đam mê chồng lên đam mê mà không có cốt trục, người mang cấu trúc này dễ chuyển sang trạng thái cạn kiệt — bên ngoài còn cuốn hút, bên trong đã mệt mỏi.",
    outcome_summary:
      "Trường khí ham muốn mạnh, sức sống dồi dào — cần ranh giới và kỷ luật.",
    archetype: "Người khát sống mạnh — trường khí ham muốn cộng hưởng.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "Tử Vi Đào Hồng",
    vi_label: "Tử Vi Đào Hồng",
    category: "dao_hoa",
    subcategory: "dao_hoa_chinh_tinh",
    required_stars: ["Tử Vi", "Đào Hoa", "Hồng Loan"],
    position_type: "dong_cung",
    description:
      "Tử Vi là đế tinh, tọa thủ với Đào Hoa và Hồng Loan tạo trường khí quý phái có duyên — sức hút mang đẳng cấp, không phô trương nhưng có uy. Tử Vi vốn đoan chính, khi cộng với khí Đào Hồng làm dịu sự nghiêm cẩn, thêm phần ấm áp và gần gũi. Người mang cấu trúc này thường có vẻ ngoài đẹp một cách có khí chất, được người chung quanh nể trọng và yêu mến cùng lúc. Khí Tử Vi Đào Hồng nâng đỡ những vai trò đứng trước công chúng — lãnh đạo cộng đồng, ngoại giao, các vị trí cần kết hợp uy nghi và sự tiếp cận được. Trong tình cảm, trường khí này hấp dẫn các đối tượng có chiều sâu, có nền tảng văn hóa, không thu hút những người chỉ tìm kiếm sự náo nhiệt bề mặt. Người chung quanh thường có cảm giác được nâng tầm khi ở gần, không phải bị áp xuống.",
    light_side:
      "Sức hút có đẳng cấp, người chung quanh kính trọng và muốn gần. Trong các vai trò lãnh đạo cần kết hợp uy và mềm — quản lý nhân sự, ngoại giao, công việc cộng đồng — cấu trúc này hỗ trợ rất tốt. Quan hệ tình cảm thường có sự tôn trọng lẫn nhau, ít chuyện vặt vãnh. Người phối ngẫu thường tự hào và đứng vững bên cạnh, không bị lép vế khi xuất hiện cùng nhau trong các sự kiện công khai.",
    shadow_side:
      "Khí đế vương cộng với duyên dễ làm phát sinh kiêu, mong muốn được tôn sùng. Có thể chọn đối tượng theo tiêu chuẩn cao đến mức cô đơn. Quan hệ dễ mất cân bằng — một bên cho, một bên nhận. Cần ý thức về bình đẳng trong duyên. Khi không được người chung quanh đối xử với mức tôn trọng kỳ vọng, dễ chuyển sang giận lặng và rút lui đột ngột, để lại đối tượng khó hiểu nguyên do.",
    outcome_summary: "Sức hút quý phái, có uy — cần ý thức về bình đẳng.",
    archetype: "Người duyên đế vương — sức hút có khí chất và uy nghi.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "Liêm Trinh Đào Hồng",
    vi_label: "Liêm Trinh Đào Hồng",
    category: "dao_hoa",
    subcategory: "dao_hoa_chinh_tinh",
    required_stars: ["Liêm Trinh", "Đào Hoa", "Hồng Loan"],
    position_type: "dong_cung",
    description:
      "Liêm Trinh vốn là sao thứ đào hoa, mang khí quy củ và tình cảm sâu cùng lúc. Khi đồng cung với Đào Hoa và Hồng Loan, trường khí kết duyên tăng mạnh, nhưng vẫn giữ nét nguyên tắc — quan hệ tình cảm sâu sắc, không nông nhưng có thể phức tạp về tâm lý. Người mang cấu trúc này thường có sức hút lạnh, vẻ ngoài có khoảng cách nhưng bên trong tình cảm mãnh liệt. Đối tượng tiếp cận thường cảm thấy bị thu hút bởi sự bí ẩn, muốn khám phá cái phía sau lớp vỏ điềm tĩnh. Khi đã mở lòng, khí Liêm Trinh chuyển từ lạnh sang nồng rất nhanh, làm cho quan hệ có cường độ cao. Trong các nghề liên quan đến luật pháp, kỷ luật, quản trị có yếu tố cảm xúc, cấu trúc này nâng đỡ tốt vì kết hợp được nguyên tắc với chiều sâu nhân tình. Khí của bộ này không thu hút đám đông mà thu hút người có chiều sâu tương đương.",
    light_side:
      "Tình cảm sâu, một khi đã yêu thì gắn bó. Sức hút mang nét bí ẩn, khoảng cách, làm người khác muốn tiếp cận và khám phá. Trong nghệ thuật, lĩnh vực sáng tạo cần chiều sâu cảm xúc, cấu trúc này phát huy tốt. Khả năng giữ nguyên tắc trong khi vẫn có cảm xúc đậm là một thế mạnh, làm cho người mang nó được tin cậy trong các vai trò cần cả lý trí lẫn lòng người.",
    shadow_side:
      "Khí Liêm Trinh có thể chuyển sang ám ảnh khi tình cảm bị tổn thương — ghen tuông, kiểm soát, không buông được người cũ. Quan hệ có thể đan xen giữa nguyên tắc và đam mê, tạo nội tâm phức tạp. Cần học cách giải phóng khi quan hệ kết thúc. Khi tổn thương không được xử lý, dễ chuyển sang trạng thái khép kín dài hạn, không cho người mới tiếp cận, làm bản thân cô lập trong nhiều năm.",
    outcome_summary: "Tình cảm sâu mãnh liệt — cần học cách buông.",
    archetype: "Người duyên trầm — sức hút có khoảng cách và chiều sâu.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "Thiên Đồng Đào Hoa",
    vi_label: "Thiên Đồng Đào Hoa",
    category: "dao_hoa",
    subcategory: "dao_hoa_chinh_tinh",
    required_stars: ["Thiên Đồng", "Đào Hoa"],
    position_type: "dong_cung",
    description:
      "Thiên Đồng là phúc tinh, mang khí hài hòa, hưởng thụ, dễ chịu. Khi đồng cung với Đào Hoa, trường khí thiên về vẻ ngoài tươi tắn, dễ thương, làm người khác cảm thấy ấm áp khi ở gần. Sức hút của cấu trúc này không sắc nhọn mà mềm, êm, tự nhiên. Người mang trường khí này thường có nét trẻ trung dù tuổi cao, được người chung quanh che chở và yêu mến. Khí Thiên Đồng Đào Hoa làm cho cuộc sống có nhiều cơ hội tận hưởng — ăn ngon, không gian đẹp, giao tiếp dễ chịu. Trong tổ chức công việc, là người tạo không khí hòa, làm dịu các xung đột, biết cách kéo các bên ngồi xuống nói chuyện trong không gian có tính giải trí nhẹ. Trường khí này khó phát huy ở các vai trò cần va đập trực diện, cũng dễ kiệt ở các môi trường khắc nghiệt liên tục, nhưng rất phù hợp với những không gian cần sức bền êm và sự dễ chịu lâu dài.",
    light_side:
      "Khí dễ chịu, không gây áp lực, làm cho không khí chung quanh nhẹ nhàng. Trong các quan hệ, được nhiều người yêu quý và muốn giúp đỡ. Trẻ lâu, sức khỏe tinh thần thường tốt nếu môi trường ổn. Trong tổ chức, là người được giao các vai trò cần sự ấm áp và khả năng dung hòa các nhóm khác biệt, làm cho tập thể có không khí thoải mái và sáng tạo.",
    shadow_side:
      "Khí mềm dễ thiếu sức bứt phá, dựa dẫm vào người khác giải quyết khó khăn. Trong tình cảm, có thể chấp nhận quan hệ không lành mạnh chỉ vì ngại va chạm. Cần xây dựng năng lực tự lập và ranh giới rõ. Khi gặp môi trường khắc nghiệt kéo dài, khí Thiên Đồng dễ kiệt và rút lui vào trạng thái thụ động, mất sức tham gia các quyết định quan trọng của bản thân.",
    outcome_summary: "Sức hút ấm áp, dễ chịu — cần năng lực tự lập.",
    archetype: "Người duyên ấm — vẻ ngoài tươi sáng và dễ gần.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "Vũ Khúc Đào Hoa",
    vi_label: "Vũ Khúc Đào Hoa",
    category: "dao_hoa",
    subcategory: "dao_hoa_chinh_tinh",
    required_stars: ["Vũ Khúc", "Đào Hoa"],
    position_type: "dong_cung",
    description:
      "Vũ Khúc là tài tinh, mang khí cương quyết, thực dụng, khô cứng. Khi đồng cung với Đào Hoa, sự khô cứng được làm mềm — trường khí này biểu hiện qua sức hút của người có năng lực, có sự nghiệp rõ, độc lập tài chính. Sức hút không đến từ vẻ ngoài hay sự ngọt ngào mà từ chính khả năng và độ tin cậy. Người mang cấu trúc này thường có duyên với đối tượng cùng đẳng cấp, cùng định hướng nghề nghiệp, hoặc đối tượng đánh giá cao sự độc lập và năng lực thực chất. Trong các vai trò kinh doanh cần kết hợp khí lạnh thực dụng với sức kết nối khách hàng, cấu trúc này nâng đỡ tốt — vừa đảm bảo lý trí vừa tạo được thiện cảm. Quan hệ tình cảm thường được xây trên nền tảng cùng phát triển sự nghiệp, hai bên hỗ trợ nhau trong công việc và xem nhau như đối tác sống. Khí Vũ Khúc Đào Hoa hướng đến sự bền vững có nội dung, không chỉ cảm xúc thuần.",
    light_side:
      "Sức hút từ năng lực, không phụ thuộc tuổi tác hay vẻ ngoài. Trong môi trường nghề nghiệp, dễ được đối tác và đồng nghiệp tôn trọng. Quan hệ tình cảm thường có nền tảng thực tế, hai bên hiểu giá trị thực của nhau. Khả năng đứng vững tài chính làm cho quan hệ không bị ảnh hưởng bởi các biến động kinh tế, hai bên có thể cùng vượt qua các giai đoạn khó của thị trường mà không lung lay.",
    shadow_side:
      "Khí thực dụng có thể làm cho tình cảm thiếu sự lãng mạn, mọi việc đều quy ra giá trị. Có thể chọn đối tượng theo tiêu chí kinh tế, bỏ qua khía cạnh cảm xúc. Cần học cách thả lỏng và biểu lộ tình cảm trực tiếp. Khi đối tượng cần sự ngọt ngào và biểu lộ tinh tế, khí Vũ Khúc Đào Hoa dễ gây cảm giác lạnh dù ý đồ là tốt.",
    outcome_summary: "Sức hút từ năng lực — cần thêm sự lãng mạn.",
    archetype: "Người duyên thực — sức hút từ thực lực.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "Thái Dương Đào Hồng",
    vi_label: "Thái Dương Đào Hồng",
    category: "dao_hoa",
    subcategory: "dao_hoa_chinh_tinh",
    required_stars: ["Thái Dương", "Đào Hoa", "Hồng Loan"],
    position_type: "dong_cung",
    description:
      "Thái Dương là dương tinh, tỏa sáng, công khai, tích cực. Khi đồng cung với Đào Hoa và Hồng Loan, trường khí kết duyên hoạt bát rõ — sức hút công khai, không ẩn giấu, người khác giới dễ nhận ra ngay. Người mang cấu trúc này thường có vẻ ngoài rạng rỡ, năng lượng cao, dễ trở thành tâm điểm chú ý trong các sự kiện đông người. Duyên thường đến qua các môi trường công khai — công sở, hội nhóm, sự kiện cộng đồng, các buổi giao lưu chính thức. Khí Thái Dương Đào Hồng nâng đỡ những vai trò công cộng cần cả uy lẫn duyên — phát ngôn viên, giảng dạy, dẫn chương trình. Trong tình cảm, trường khí này hướng đến quan hệ minh bạch, công khai, không thích các tình huống mơ hồ. Người mang cấu trúc thường tự hào về đối tượng và thoải mái khi giới thiệu trước người chung quanh, khí của họ khó tương thích với những quan hệ ngầm hay đa tầng.",
    light_side:
      "Khí dương tỏa sáng, sức hút rõ và lành mạnh. Trong các vai trò công cộng — lãnh đạo, giảng dạy, truyền thông — cấu trúc này phát huy tốt. Quan hệ tình cảm thường minh bạch, không ẩn giấu, hai bên cùng đồng hành công khai. Khả năng truyền năng lượng tích cực cho người chung quanh là một thế mạnh, làm cho không khí gia đình và công việc luôn có nhịp tiến.",
    shadow_side:
      "Khí dương quá mạnh có thể làm cho người chung quanh thấy áp lực, không có khoảng riêng. Trong tình cảm, có thể quá hướng ngoại đến mức bỏ qua nhu cầu yên tĩnh của đối phương. Cần học cách nhường không gian cho người khác. Khi đối tượng có khí âm sâu, dễ phát sinh xung đột về cường độ — một bên muốn tỏa, một bên muốn lắng, kéo dài thì cả hai đều mệt.",
    outcome_summary: "Sức hút công khai, rạng rỡ — cần nhường không gian.",
    archetype: "Người duyên rạng rỡ — sức hút công khai và minh bạch.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "Thái Âm Đào Hoa",
    vi_label: "Thái Âm Đào Hoa",
    category: "dao_hoa",
    subcategory: "dao_hoa_chinh_tinh",
    required_stars: ["Thái Âm", "Đào Hoa"],
    position_type: "dong_cung",
    description:
      "Thái Âm là âm tinh, mang khí dịu, sâu, thầm lặng. Khi đồng cung với Đào Hoa, trường khí kết duyên thiên về vẻ đẹp âm tính — dịu dàng, sâu lắng, có chiều sâu nội tâm. Sức hút không phô bày mà ẩn, làm cho người khác cảm thấy bị cuốn vào từ từ. Người mang cấu trúc này thường có vẻ ngoài thanh nhã, làn da sáng, ánh mắt có chiều sâu cảm xúc. Trong sinh hoạt nghệ thuật và văn chương, khí Thái Âm Đào Hoa nâng đỡ rất tốt cho các nghề cần tinh tế và kiên nhẫn dài — viết tiểu thuyết, làm thơ, soạn nhạc, vẽ tĩnh vật. Trong tình cảm, người mang trường khí này không thu hút đám đông mà thu hút những đối tượng có chiều sâu nội tâm tương đương, biết lắng nghe các tín hiệu mỏng của cảm xúc. Quan hệ thường được xây qua thời gian dài, qua những lần chia sẻ thầm lặng và những khoảnh khắc thấu hiểu không cần lời.",
    light_side:
      "Vẻ đẹp dịu dàng, có chiều sâu, không cần phô diễn. Trong nghệ thuật, văn chương, lĩnh vực cần sự tinh tế, cấu trúc này phát huy tốt. Quan hệ tình cảm thường êm dịu, có sự hiểu nhau ở tầng sâu. Khả năng cảm nhận tín hiệu mỏng của người khác là một thế mạnh, làm cho người này hợp với các nghề cần đọc cảm xúc — tham vấn, chăm sóc người bệnh, các nghề có yếu tố nội tâm.",
    shadow_side:
      "Khí âm sâu dễ chuyển sang u uẩn khi gặp tổn thương — buồn lâu, khó nguôi, dễ chuyển vào nội tâm khép kín. Trong tình cảm, có thể quá nhạy cảm với từng cử chỉ nhỏ của đối phương. Cần học cách nói ra cảm xúc thay vì giữ kín. Khi không nói ra, các tổn thương nhỏ tích lại theo thời gian thành một khối nặng, đến lúc bùng phát thì khó cứu vãn quan hệ.",
    outcome_summary: "Vẻ đẹp dịu dàng, sâu lắng — cần biểu lộ cảm xúc rõ.",
    archetype: "Người duyên dịu — sức hút âm tính và chiều sâu.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "Cự Môn Đào Hoa",
    vi_label: "Cự Môn Đào Hoa",
    category: "dao_hoa",
    subcategory: "dao_hoa_chinh_tinh",
    required_stars: ["Cự Môn", "Đào Hoa"],
    position_type: "dong_cung",
    description:
      "Cự Môn là sao khẩu thiệt, mang khí ngôn từ, lý lẽ, có chiều phân tích. Khi đồng cung với Đào Hoa, sức hút thiên về tài ăn nói, khả năng dẫn dắt câu chuyện, làm người khác bị cuốn vào qua lời. Vẻ ngoài có thể không nổi bật bằng các bộ Đào Hồng khác, nhưng giọng nói, cách diễn đạt, sự thông minh trong giao tiếp tạo trường khí riêng. Người mang cấu trúc này thường có duyên trong môi trường đối thoại — phỏng vấn, thuyết trình, gặp gỡ trí thức, các sự kiện cần biện luận. Khí Cự Môn Đào Hoa cuốn người vào không qua hình ảnh mà qua dòng tư duy — đối tượng cảm thấy được kích thích trí óc, được mở mang góc nhìn, được tham gia vào một cuộc đối thoại có chiều cao. Trong các nghề truyền thông, giảng dạy, tư vấn, cấu trúc này nâng đỡ rất tốt vì kết hợp được khả năng phân tích sắc và sức kết nối qua lời.",
    light_side:
      "Sức hút từ tài năng giao tiếp, người khác bị cuốn vào câu chuyện và lời nói. Trong các nghề liên quan đến truyền thông, giảng dạy, tư vấn, cấu trúc này phát huy tốt. Quan hệ tình cảm thường có nền tảng đối thoại, hai bên hiểu nhau qua trao đổi. Khả năng diễn đạt rõ các vấn đề phức tạp là một thế mạnh, làm cho người này thường được giao vai trò phát ngôn trong nhóm hoặc gia đình.",
    shadow_side:
      "Khí Cự Môn dễ chuyển sang đa nghi và tranh luận — kể cả trong quan hệ tình cảm cũng phải phân tích, đặt câu hỏi. Có thể làm tổn thương người khác qua lời sắc bén. Trong duyên, có thể vướng vào các tin đồn, hiểu lầm. Khi đối tượng không cùng tốc độ tư duy, dễ chuyển sang khinh thường ngầm và làm hỏng nền tảng quan hệ một cách âm thầm.",
    outcome_summary: "Sức hút từ ngôn từ — cần tỉnh táo về đa nghi.",
    archetype: "Người duyên ngôn từ — sức hút qua lời và trí.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "Phá Quân Đào Hoa",
    vi_label: "Phá Quân Đào Hoa",
    category: "dao_hoa",
    subcategory: "dao_hoa_chinh_tinh",
    required_stars: ["Phá Quân", "Đào Hoa"],
    position_type: "dong_cung",
    description:
      "Phá Quân là sao thay đổi, đột phá, không quy củ. Khi đồng cung với Đào Hoa, trường khí kết duyên có nét nổi loạn, khác biệt — sức hút đến từ tính cách độc đáo, không lẫn vào đám đông. Người mang cấu trúc này thường có gu thẩm mỹ riêng, phong cách sống khác lạ, dễ thu hút những người đang tìm kiếm sự mới mẻ. Quan hệ tình cảm thường có nhiều biến động, không theo lối truyền thống, ranh giới giữa bạn và người yêu có thể mờ. Khí Phá Quân Đào Hoa nâng đỡ những nghề cần đột phá thẩm mỹ — nghệ thuật tiên phong, thiết kế phá cách, các lĩnh vực sáng tạo cần phá vỡ khuôn mẫu. Trong sinh hoạt thường nhật, người này thường là người đặt ra câu hỏi mà người khác chưa nghĩ tới, là người làm cho không khí có nhịp gãy nhưng cũng có thêm chiều mới. Đối tượng tiếp cận thường bị thu hút bởi sự không đoán trước được, nhưng đó cũng là điều khó duy trì lâu dài.",
    light_side:
      "Cá tính rõ, không bắt chước ai. Trong nghệ thuật, sáng tạo, các lĩnh vực cần đột phá, cấu trúc này phát huy mạnh. Quan hệ tình cảm có sức sống, không nhàm chán. Khả năng làm mới các tình huống cũ là một thế mạnh, làm cho người này được tin cậy trong các vai trò cần phá khuôn — sáng kiến truyền thông, tái cấu trúc tổ chức, các dự án thử nghiệm.",
    shadow_side:
      "Khí thay đổi mạnh dễ làm cho quan hệ thiếu ổn định — bắt đầu rồi kết thúc nhanh, hoặc chính người trong cuộc tự phá vỡ khi quan hệ vào giai đoạn ổn định. Có thể vướng vào các quan hệ bất thường, đối tượng không phù hợp về hoàn cảnh. Cần học cách giữ lại cái tốt khi đã có. Khi không kiểm soát được xung lực phá, dễ phá luôn cả nền tảng kinh tế và uy tín nghề nghiệp.",
    outcome_summary: "Sức hút khác biệt — cần học cách giữ ổn định.",
    archetype: "Người duyên đột phá — sức hút từ sự khác biệt.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "Thiên Lương Đào Hồng",
    vi_label: "Thiên Lương Đào Hồng",
    category: "dao_hoa",
    subcategory: "dao_hoa_chinh_tinh",
    required_stars: ["Thiên Lương", "Đào Hoa", "Hồng Loan"],
    position_type: "dong_cung",
    description:
      "Thiên Lương là sao trưởng giả, mang khí điềm đạm, có nguyên tắc, tinh thần che chở. Khi đồng cung với Đào Hoa và Hồng Loan, trường khí kết duyên thiên về sự chín chắn — sức hút không đến từ vẻ ngoài trẻ trung mà từ phong thái điềm tĩnh, đáng tin. Người mang cấu trúc này thường có duyên với người ít hoặc nhiều tuổi hơn rõ rệt, hoặc đối tượng có nhu cầu được chăm sóc, dẫn dắt. Khí Thiên Lương Đào Hồng nâng đỡ vai trò người dẫn dắt trong quan hệ, người đứng ra quyết các việc lớn. Trong tổ chức công việc, là người được tin cậy trong các vai trò cố vấn cao cấp, người đứng đầu hội đồng, các vị trí cần phong thái và sự chín mùi. Đối tượng tiếp cận thường tìm đến để được nghe ý kiến, được nhận sự che chở, hoặc được học hỏi từ kinh nghiệm sống. Khí của bộ này có nét lão thành ngay từ tuổi trẻ, làm cho người mang nó được người lớn đánh giá cao.",
    light_side:
      "Phong thái điềm đạm, người khác cảm thấy yên tâm khi ở gần. Trong các vai trò cố vấn, tư vấn, người chung quanh tin tưởng và tìm đến. Quan hệ tình cảm thường có nền tảng vững, ít sóng gió bề mặt. Khả năng nhìn xa và đưa ra lời khuyên có giá trị là một thế mạnh, làm cho người này thường được tin cậy trong các quyết định lớn của gia đình và bạn bè.",
    shadow_side:
      "Khí trưởng giả có thể chuyển sang lên lớp, dạy đời trong quan hệ tình cảm. Có thể bị cuốn vào vai trò chăm sóc đến mức quên nhu cầu của bản thân. Cần học cách nhận lại, không chỉ cho. Khi đối tượng không tiếp nhận lời khuyên, dễ chuyển sang thất vọng và rút lui ngầm, tự cho rằng người khác chưa đủ chín để hiểu mình.",
    outcome_summary: "Sức hút từ sự chín chắn — cần học cách nhận lại.",
    archetype: "Người duyên trưởng giả — sức hút từ phong thái điềm tĩnh.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "Cơ Lương Đào Hoa",
    vi_label: "Cơ Lương Đào Hoa",
    category: "dao_hoa",
    subcategory: "dao_hoa_chinh_tinh",
    required_stars: ["Thiên Cơ", "Thiên Lương", "Đào Hoa"],
    position_type: "tam_phuong",
    description:
      "Thiên Cơ và Thiên Lương hội chiếu tam phương, cộng thêm Đào Hoa, tạo nên trường khí kết duyên có chiều sâu trí tuệ. Thiên Cơ thiên về tư duy nhanh, Thiên Lương thiên về điềm đạm và nguyên tắc, Đào Hoa thêm sức hút. Cấu trúc tam phương này biểu hiện qua người có vẻ ngoài trí thức, lối nói chuyện thông minh điểm xuyết khôi hài, được đối tượng đánh giá cao về mặt tinh thần. Duyên thường đến qua các môi trường học thuật, công việc trí óc, các sự kiện chuyên môn. Khí Cơ Lương Đào Hoa hợp với những vai trò kết hợp tư duy linh hoạt và phong thái chín — nhà nghiên cứu kiêm cố vấn, giảng viên có tài tổ chức, các nghề cần cả mưu lược và sự điềm tĩnh. Trong tình cảm, người mang trường khí này không cuốn được người tìm kiếm sự lãng mạn thuần, mà cuốn được người tìm sự đồng hành tinh thần dài hạn. Quan hệ thường được xây qua các cuộc đối thoại sâu, qua việc cùng giải các bài toán đời.",
    light_side:
      "Sức hút từ trí tuệ và phong thái, người khác bị cuốn vào qua chiều sâu suy nghĩ. Trong các nghề trí óc — nghiên cứu, giảng dạy, tư vấn — cấu trúc này phát huy tốt. Quan hệ tình cảm có nền tảng tinh thần, hai bên cùng phát triển trí tuệ. Khả năng kết hợp khôi hài và nguyên tắc là một thế mạnh, làm cho người này thường là tâm điểm trong các nhóm bạn trí thức.",
    shadow_side:
      "Khí trí tuệ mạnh dễ làm cho tình cảm thiếu sự sống động cảm xúc — mọi thứ đều phân tích, đánh giá. Có thể chọn đối tượng theo tiêu chí trí tuệ đến mức bỏ qua sự tương hợp cảm xúc. Cần học cách thả lỏng đầu óc trong tình cảm. Khi đối tượng không cùng tốc độ tư duy, dễ chuyển sang chán ngầm dù bề mặt vẫn duy trì quan hệ một cách lễ phép.",
    outcome_summary: "Sức hút trí tuệ — cần thêm sự sống động cảm xúc.",
    archetype: "Người duyên trí thức — sức hút từ chiều sâu suy nghĩ.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "Thái Dương Hãm vực Đào Hồng",
    vi_label: "Thái Dương Hãm vực Đào Hồng (phản vi kỳ cách kép khi gặp Tuần)",
    category: "dao_hoa",
    subcategory: "dao_hoa_chinh_tinh",
    required_stars: ["Thái Dương", "Đào Hoa", "Hồng Loan"],
    brightness_conditions: { "Thái Dương": "Hãm" },
    position_type: "dong_cung",
    modifiers: [
      {
        stars: ["Tuần"],
        effect: "đắc cách thêm — phản vi kỳ cách kép",
      },
    ],
    description:
      "Thái Dương ở vực Hãm đồng cung với Đào Hoa và Hồng Loan — dương tinh tỏa sáng nhưng vực Hãm làm khí dương yếu, ánh sáng mờ. Khi cộng thêm Đào Hồng, trường khí kết duyên có nhưng không công khai như khi Thái Dương sáng — duyên thường ẩn, gặp đối tượng đã có gia đình, hoặc quan hệ phức tạp về địa vị xã hội. Người mang cấu trúc này thường có sức hút trầm, sâu, không phô bày, dễ thu hút người khác giới qua sự đồng cảm thầm lặng và khả năng lắng nghe. Khi có sao Tuần án ngữ, phản vi kỳ cách — sự yếu của Thái Dương Hãm được Tuần làm rỗng đi, từ đó duyên Đào Hồng chuyển hóa thành kết duyên muộn nhưng bền. Đây là một trường hợp đặc biệt trong nhóm Đào hoa kết hợp chính tinh, đòi hỏi đọc cả vực Hãm lẫn modifier Tuần để hiểu chiều biến đổi của khí. Người mang cấu trúc này thường có giai đoạn trẻ ít duyên rõ, các quan hệ kéo dài âm thầm, sau đó đến giai đoạn chín mới có duyên đậm và bền.",
    light_side:
      "Sức hút trầm lắng, có chiều sâu, không nông. Trong nghệ thuật, lĩnh vực cảm xúc, cấu trúc này phát huy tốt. Khi có Tuần đến — đắc cách kép — duyên muộn nhưng bền, người phối ngẫu thường có nền tảng vững, quan hệ kéo dài qua thử thách. Khả năng lắng nghe và đồng cảm với những người đang khó khăn là một thế mạnh, làm cho người này được tìm đến trong các vai trò chia sẻ.",
    shadow_side:
      "Duyên dễ vướng vào các tình huống mơ hồ — đối tượng đã có gia đình, quan hệ ngầm, hoặc trắc trở do điều kiện xã hội. Có thể bị cuốn vào vai trò người thứ ba, hoặc tình yêu thầm lặng kéo dài không có hồi kết. Cần ý thức rõ ranh giới và chấp nhận buông khi cần. Khi không có Tuần đến để chuyển hóa, khí Thái Dương Hãm Đào Hồng dễ làm cho cả thanh xuân trôi qua trong các quan hệ không trọn vẹn.",
    outcome_summary:
      "Duyên trầm, dễ vướng tình huống mơ hồ — Tuần đến thì chuyển hóa thành duyên muộn bền.",
    archetype: "Người duyên ẩn — sức hút thầm lặng và trầm sâu.",
    phai_authority: "thai_thu_lang",
  },

  // ─── C. Đào hoa đặc biệt (5) ──────────────────────────────────────────
  {
    name: "Thiên Không Đào Hoa",
    vi_label: "Thiên Không Đào Hoa",
    category: "dao_hoa",
    subcategory: "dao_hoa_dac_biet",
    required_stars: ["Thiên Không", "Đào Hoa"],
    position_type: "dong_cung",
    description:
      "Thiên Không là sao rỗng, mang khí huyền không, làm rỗng các sao khác đồng cung. Khi đồng cung với Đào Hoa, sức hút bị làm mờ — vẻ ngoài có khí thu hút nhưng người khác cảm thấy có khoảng cách khó vượt, có một lớp vô hình ngăn quan hệ tiến sâu. Người mang cấu trúc này thường có nét đẹp huyền hoặc, lạnh, có chiều tâm linh hoặc nghệ thuật trừu tượng. Duyên thường đến rồi đi nhanh, để lại ấn tượng nhưng không kéo dài thành quan hệ ổn định. Trong tổ chức công việc, là người dễ được giao các vai trò liên quan đến chiều sâu phi vật chất — thiền, tâm linh, nghệ thuật trừu tượng, các nghề có yếu tố ẩn dụ và biểu tượng. Khí Thiên Không Đào Hoa làm cho người mang nó khó duy trì các quan hệ thuần xã hội, mà phù hợp hơn với các đối tượng cùng định hướng nội tâm sâu, biết chấp nhận khoảng cách như một phần tự nhiên của kết nối.",
    light_side:
      "Vẻ đẹp huyền hoặc, không nắm bắt được, có sức cuốn riêng cho những người tìm kiếm chiều sâu tâm linh. Trong nghệ thuật trừu tượng, tâm linh, thiền, các lĩnh vực phi vật chất, cấu trúc này phát huy tốt. Khả năng buông bỏ trong tình cảm cao, không bám víu khi quan hệ không phù hợp, giúp người mang nó tránh các đợt tổn thương kéo dài do cố giữ quan hệ đã hết.",
    shadow_side:
      "Quan hệ khó tiến sâu, mọi sự kết nối đều có nét tạm bợ, đến rồi đi. Có thể cảm thấy cô đơn ở tầng sâu dù bề mặt có người chú ý. Dễ vướng vào duyên ảo — người không có thật, hoặc tình cảm ảo qua mạng. Cần ý thức về thực tại trong các quan hệ. Khi quá quen với khoảng cách, có thể mất khả năng đón nhận một quan hệ thực sự khi nó đến.",
    outcome_summary:
      "Sức hút huyền hoặc, khó tiến sâu — cần ý thức về thực tại quan hệ.",
    archetype: "Người duyên huyền — sức hút có tính tâm linh và xa cách.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "Đào Hồng Tuần",
    vi_label: "Đào Hồng + Tuần (phản vi kỳ cách)",
    category: "dao_hoa",
    subcategory: "dao_hoa_dac_biet",
    required_stars: ["Đào Hoa", "Hồng Loan", "Tuần"],
    position_type: "dong_cung",
    description:
      "Đào Hoa và Hồng Loan đồng cung kèm sao Tuần án ngữ. Tuần làm rỗng các sao đồng cung, đặc biệt với các sao có khí cảm tính mạnh như Đào Hồng. Khi Tuần án ngữ, trường khí kết duyên không phát ra trực diện — sức hút tồn tại nhưng được lọc qua một lớp tỉnh thức, làm cho người mang cấu trúc này có duyên muộn, hoặc có duyên nhưng không sa đà. Đây là phản vi kỳ cách — cái yếu chuyển thành cái sâu, duyên ít nhưng bền. Người mang trường khí này thường có khí điềm tĩnh trong các tình huống cảm xúc, không bị xung lực cuốn đi, biết quan sát đối tượng từ một khoảng cách an toàn. Trong các vai trò tham vấn tình cảm và tâm lý, cấu trúc này nâng đỡ rất tốt vì kết hợp được khả năng đồng cảm với năng lực giữ nguyên trục bản thân. Khí của bộ này khó tương thích với các quan hệ ngắn hạn và sôi nổi, mà hợp với các quan hệ chậm và sâu.",
    light_side:
      "Khả năng giữ tỉnh táo trong các tình huống cảm xúc, không bị xung lực kéo đi. Duyên đến đúng người ở đúng thời điểm chín, ít nhưng bền. Trong các nghề liên quan đến tham vấn tình cảm, tâm lý, cấu trúc này hỗ trợ tốt vì có chiều sâu quan sát mà không cuốn theo. Khả năng giữ trục bản thân khi đối tượng đang trong khủng hoảng là một thế mạnh quan trọng.",
    shadow_side:
      "Có thể cảm thấy mình thiếu sức sống cảm xúc trong giai đoạn thanh xuân, khi bạn bè có duyên rõ còn mình thì im ắng. Có thể quá tỉnh táo đến mức không cho phép bản thân bước vào tình cảm sâu. Cần học cách cho phép cảm xúc lên tiếng khi đến đúng người. Khi quá lâu trong trạng thái tỉnh, dễ hình thành nỗi sợ ngầm về việc đánh mất kiểm soát, làm cho việc mở lòng trở nên khó khăn dù đã gặp đối tượng phù hợp.",
    outcome_summary: "Duyên muộn nhưng bền — cần cho phép cảm xúc khi đúng người.",
    archetype: "Người duyên tỉnh — trường khí lọc qua lớp ý thức.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "Đào Hồng Triệt",
    vi_label: "Đào Hồng + Triệt",
    category: "dao_hoa",
    subcategory: "dao_hoa_dac_biet",
    required_stars: ["Đào Hoa", "Hồng Loan", "Triệt"],
    position_type: "dong_cung",
    description:
      "Đào Hoa và Hồng Loan đồng cung kèm sao Triệt án ngữ. Triệt mang khí cắt đứt, làm chậm hoặc chặn các sao đồng cung biểu hiện đầy đủ. Khi cộng với Đào Hồng, trường khí kết duyên bị chặn ở giai đoạn đầu — gặp gỡ thì có nhưng tiến sâu thì khó, hoặc có duyên thì gặp trắc trở từ ngoại cảnh. Sau giai đoạn ban đầu, khí Triệt mới thuyên giảm và duyên có thể nở. Cấu trúc này thường gặp ở người có tình cảm trắc trở thuở trẻ, sau đó ổn dần khi tuổi tăng. Khí của bộ Triệt làm cho người mang nó thường có nội tâm phức tạp về quan hệ — vừa muốn kết nối, vừa sợ tổn thương, vừa thèm sự gần gũi, vừa giữ khoảng cách. Trong các nghề liên quan đến tham vấn tình cảm, kinh nghiệm sống về duyên trắc trở thường được chuyển hóa thành sự đồng cảm sâu với những người đang trong tình huống tương tự.",
    light_side:
      "Trải nghiệm trắc trở thuở trẻ làm cho người này hiểu sâu về quan hệ, không hời hợt. Khi vượt qua giai đoạn Triệt, quan hệ về sau có sức bền vững. Khả năng kiên nhẫn chờ đúng người cao, không vội vàng kết duyên với người không phù hợp. Trong các vai trò chia sẻ kinh nghiệm sống, người này có sức thuyết phục riêng vì đã đi qua các khúc khó.",
    shadow_side:
      "Giai đoạn trẻ có thể trải qua nhiều lần lỡ duyên, hiểu lầm, chia tay không rõ lý do. Có thể hình thành nỗi sợ kết nối, đề phòng cao trong các quan hệ mới. Cần ý thức không mang trải nghiệm cũ vào duyên mới. Khi nỗi sợ chưa được xử lý, dễ đánh mất các cơ hội quan hệ tốt vì luôn nhìn đối tượng qua lăng kính của những lần thất bại trước.",
    outcome_summary: "Duyên trắc trở thuở trẻ, ổn dần về sau — cần buông quá khứ.",
    archetype: "Người duyên trắc trở — trải nghiệm chặn rồi mở.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "Đào Hoa Hóa Kỵ",
    vi_label: "Đào Hoa + Hóa Kỵ nhập",
    category: "dao_hoa",
    subcategory: "dao_hoa_dac_biet",
    required_stars: ["Đào Hoa", "Hóa Kỵ"],
    position_type: "dong_cung",
    description:
      "Đào Hoa đồng cung với Hóa Kỵ nhập. Hóa Kỵ mang khí vướng mắc, day dứt, không thông. Khi cộng với Đào Hoa, trường khí kết duyên có nhưng đi kèm vướng mắc — sức hút mạnh nhưng quan hệ thường có khúc mắc, ghen tuông, hiểu lầm, hoặc các tình huống phức tạp về tâm lý. Người mang cấu trúc này thường có duyên với đối tượng có hoàn cảnh khó, hoặc bản thân tạo ra khó khăn trong quan hệ do sự nhạy cảm và day dứt nội tâm. Khí Đào Hoa Hóa Kỵ không phải là khí cấm duyên mà là khí duyên có gánh — mỗi quan hệ đều mang theo một câu chuyện chưa giải quyết, một mảng cảm xúc cần xử lý chậm. Trong các vai trò tham vấn cảm xúc và tâm lý, cấu trúc này nâng đỡ vì người mang nó hiểu được cảm giác bị mắc kẹt trong các quan hệ phức tạp. Khí của bộ này đòi hỏi nội lực bền và khả năng tự đối thoại với chính mình.",
    light_side:
      "Cảm xúc sâu, không nông, một khi đã vào quan hệ thì gắn bó mạnh. Có khả năng đồng cảm với những người đang khó khăn về tình cảm. Trong các nghề tham vấn, tâm lý, cấu trúc này hỗ trợ vì hiểu được nỗi đau của người khác. Khả năng nhìn ra các uẩn khúc tâm lý trong quan hệ là một thế mạnh, làm cho người này thường là chỗ dựa của bạn bè khi họ đang trong khủng hoảng tình cảm.",
    shadow_side:
      "Khí Kỵ có thể chuyển sang ám ảnh, ghen tuông, kiểm soát. Trong tình cảm, dễ vướng vào các tình huống tay ba, đối tượng đã có người, hoặc các quan hệ có vấn đề pháp lý. Cảm xúc dày dễ chuyển sang tự dằn vặt. Cần ý thức về ranh giới giữa quan tâm và kiểm soát. Khi không có không gian xử lý cảm xúc cá nhân, các vướng mắc tích lại thành nội tâm nặng nề kéo dài.",
    outcome_summary: "Sức hút có vướng mắc — cần ý thức về ám ảnh và ranh giới.",
    archetype: "Người duyên vướng — trường khí kết nối có day dứt.",
    phai_authority: "thai_thu_lang",
  },
  {
    name: "Hồng Loan Hóa Kỵ",
    vi_label: "Hồng Loan + Hóa Kỵ nhập",
    category: "dao_hoa",
    subcategory: "dao_hoa_dac_biet",
    required_stars: ["Hồng Loan", "Hóa Kỵ"],
    position_type: "dong_cung",
    description:
      "Hồng Loan đồng cung với Hóa Kỵ nhập. Hồng Loan định hướng duyên hôn nhân, sự gặp gỡ định mệnh. Khi Hóa Kỵ nhập, khí vướng mắc tác động vào địa hạt hôn nhân — duyên hôn nhân có nhưng không suôn, có thể trắc trở về thủ tục, gặp đối tượng có hoàn cảnh phức tạp, hoặc hôn nhân có những khúc mắc kéo dài. Người mang cấu trúc này thường rất xem trọng quan hệ chính thức, nhưng chính sự xem trọng đó tạo áp lực và day dứt khi quan hệ không đạt mức kỳ vọng. Khí Hồng Loan Hóa Kỵ làm cho hôn nhân thường mang theo một mảng câu chuyện cần xử lý dài hạn — tài chính chung, gia đình hai bên, các kỳ vọng nghi thức. Trong các vai trò tư vấn hôn nhân, kinh nghiệm sống của người mang cấu trúc này thường được chuyển hóa thành sự đồng cảm sâu với những cặp đang trong khủng hoảng. Khí của bộ này không phải là khí cấm hôn mà là khí hôn có gánh nặng cần xử lý chung.",
    light_side:
      "Coi trọng cam kết hôn nhân, không xem nhẹ quan hệ chính thức. Khi đã kết hôn thì gắn bó sâu, không dễ buông. Trải nghiệm trắc trở giúp hiểu sâu về giá trị của quan hệ ổn định. Khả năng kiên nhẫn vượt qua các giai đoạn khó của hôn nhân là một thế mạnh, làm cho quan hệ về sau có chiều sâu mà các cặp ít va vấp khó có được.",
    shadow_side:
      "Khí Kỵ làm cho hôn nhân có nhiều khúc mắc — bất đồng kéo dài, ghen tuông, thiếu tin tưởng. Có thể quá xem trọng nghi thức đến mức quên cảm xúc. Trong các giai đoạn vận lưu, dễ có sự kiện liên quan đến hôn nhân không suôn sẻ. Cần học cách buông bỏ kỳ vọng và đối thoại trực tiếp. Khi kỳ vọng không được điều chỉnh, các bất đồng nhỏ tích lại thành căng thẳng âm thầm và bùng phát ở các giai đoạn quan trọng của đời.",
    outcome_summary: "Hôn nhân có vướng mắc — cần đối thoại và buông kỳ vọng.",
    archetype: "Người duyên hôn nhân vướng — cam kết sâu nhưng có khúc mắc.",
    phai_authority: "thai_thu_lang",
  },
];

// ─── Banned tokens validator ────────────────────────────────────────────
const BANNED: Array<{ pattern: RegExp; label: string }> = [
  { pattern: /tinh diệu/i, label: "tinh diệu" },
  { pattern: /chính diệu/i, label: "chính diệu" },
  { pattern: /phận Mệnh/i, label: "phận Mệnh" },
  { pattern: /miếu địa/i, label: "miếu địa" },
  { pattern: /hãm địa/i, label: "hãm địa" },
  { pattern: /Hợp [A-ZĐ]/, label: "Hợp <Star>" },
  { pattern: /Không hợp/i, label: "Không hợp" },
  { pattern: /phái Việt/i, label: "phái Việt" },
  { pattern: /Bắc phái/i, label: "Bắc phái" },
  { pattern: /Nam phái/i, label: "Nam phái" },
  { pattern: /phái Bắc/i, label: "phái Bắc" },
  { pattern: /phái Nam/i, label: "phái Nam" },
  { pattern: /sẽ giàu/i, label: "sẽ giàu" },
  { pattern: /sẽ có tình yêu/i, label: "sẽ có tình yêu" },
  { pattern: /sẽ kết hôn/i, label: "sẽ kết hôn" },
  { pattern: /\bchắc chắn\b/i, label: "chắc chắn" },
  { pattern: /\btất yếu\b/i, label: "tất yếu" },
  { pattern: /tai họa/i, label: "tai họa" },
  { pattern: /đau khổ/i, label: "đau khổ" },
  { pattern: /bay vào/i, label: "bay vào" },
  { pattern: /đáp vào/i, label: "đáp vào" },
  { pattern: /rơi vào/i, label: "rơi vào" },
];

const ENGLISH_TOKEN = /\b(the|and|with|will|love|happy|career|family|focus|energy|vibe|frame|layer)\b/i;

function countWords(s: string): number {
  return s.trim().split(/\s+/).filter(Boolean).length;
}

function validate(r: CachCucRecord): void {
  const fields: Array<[string, string]> = [
    ["description", r.description],
    ["light_side", r.light_side],
    ["shadow_side", r.shadow_side],
    ["outcome_summary", r.outcome_summary],
    ["archetype", r.archetype],
  ];

  for (const [field, text] of fields) {
    for (const { pattern, label } of BANNED) {
      if (pattern.test(text)) {
        throw new Error(
          `[${r.name}] field "${field}" contains banned token: "${label}"`,
        );
      }
    }
    if (ENGLISH_TOKEN.test(text)) {
      throw new Error(
        `[${r.name}] field "${field}" has English code-switch suspect`,
      );
    }
  }

  const dWords = countWords(r.description);
  if (dWords < 110 || dWords > 230) {
    throw new Error(
      `[${r.name}] description length ${dWords} (need 110-230)`,
    );
  }
  const lWords = countWords(r.light_side);
  if (lWords < 50 || lWords > 140) {
    throw new Error(
      `[${r.name}] light_side length ${lWords} (need 50-140)`,
    );
  }
  const sWords = countWords(r.shadow_side);
  if (sWords < 50 || sWords > 140) {
    throw new Error(
      `[${r.name}] shadow_side length ${sWords} (need 50-140)`,
    );
  }
}

// ─── Main ───────────────────────────────────────────────────────────────
async function main() {
  console.log("─".repeat(72));
  console.log("Migration 063 — CC3: 25 cách cục đào hoa");
  console.log(`Mode: ${DRY_RUN ? "DRY-RUN" : "LIVE UPSERT"}`);
  console.log("─".repeat(72));
  console.log();

  // Validate all records
  RECORDS.forEach(validate);
  console.log(`✓ ${RECORDS.length} records validated, 0 banned tokens`);
  console.log();

  // Word count summary
  let totalDesc = 0,
    totalLight = 0,
    totalShadow = 0;
  for (const r of RECORDS) {
    totalDesc += countWords(r.description);
    totalLight += countWords(r.light_side);
    totalShadow += countWords(r.shadow_side);
  }
  console.log(
    `Total words: description=${totalDesc}, light=${totalLight}, shadow=${totalShadow}`,
  );
  console.log(
    `Avg per record: description=${Math.round(totalDesc / RECORDS.length)}, light=${Math.round(totalLight / RECORDS.length)}, shadow=${Math.round(totalShadow / RECORDS.length)}`,
  );
  console.log();

  // Print sample 3
  const sampleNames = [
    "Đào Hồng",
    "Tham Lang Đào Hồng",
    "Thái Dương Hãm vực Đào Hồng",
  ];
  console.log("─── Sample 3 records ───");
  for (const sn of sampleNames) {
    const r = RECORDS.find((x) => x.name === sn);
    if (r) {
      console.log(`\n[${r.name}]`);
      console.log(`  vi_label: ${r.vi_label}`);
      console.log(`  required_stars: [${r.required_stars.join(", ")}]`);
      console.log(`  position_type: ${r.position_type}`);
      console.log(`  subcategory: ${r.subcategory}`);
      if (r.brightness_conditions) {
        console.log(
          `  brightness_conditions: ${JSON.stringify(r.brightness_conditions)}`,
        );
      }
      if (r.modifiers) {
        console.log(`  modifiers: ${JSON.stringify(r.modifiers)}`);
      }
      console.log(
        `  description (${countWords(r.description)} từ): ${r.description.slice(0, 140)}...`,
      );
      console.log(`  light_side (${countWords(r.light_side)} từ)`);
      console.log(`  shadow_side (${countWords(r.shadow_side)} từ)`);
      console.log(`  archetype: ${r.archetype}`);
    }
  }
  console.log();

  if (DRY_RUN) {
    console.log("─".repeat(72));
    console.log("DRY-RUN done. Để apply: --apply flag.");
    console.log("─".repeat(72));
    return;
  }

  // LIVE UPSERT
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key =
    process.env.SUPABASE_SECRET_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
  if (!url || !key) {
    throw new Error("Missing Supabase env vars");
  }
  const sb = createClient(url, key);

  const now = new Date().toISOString();
  let okCount = 0;
  for (const r of RECORDS) {
    const row = {
      ...r,
      last_authored_at: now,
      authored_by: "claude-code-agent-cc3",
    };
    const { error } = await sb
      .from("tuvi_cach_cuc")
      .upsert(row, { onConflict: "name" });
    if (error) {
      console.error(`✗ [${r.name}] ${error.message}`);
    } else {
      okCount++;
      console.log(`✓ [${r.name}]`);
    }
  }
  console.log();
  console.log("─".repeat(72));
  console.log(`UPSERT done: ${okCount}/${RECORDS.length} records`);
  console.log("─".repeat(72));
}

main().catch((e) => {
  console.error("ERROR:", e);
  process.exit(1);
});
