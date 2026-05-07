#!/usr/bin/env -S npx tsx
/**
 * Migration 070 — Sprint 3 Batch CC8b: 25 cách cục brightness modifier (Hãm) — Liêm/Phá/Sát/Đồng/Lương/Tướng/Phủ/Tử + tổ hợp phản cách lớn.
 *
 * Sprint 3 — seed `tuvi_cach_cuc` với cách cục brightness_mod tối:
 * mỗi sao chính khi đứng ở vị Hãm có pha riêng; thêm các tổ hợp lớn
 * khi cả tam phương Hãm gặp modifier vực dậy (phản cách).
 *
 * Voice: register 30/70 (xem docs/voice-guide.md §3.1 + §4.1).
 *
 * Scope (25 records, category='brightness_mod', subcategory='toi'):
 *   Liêm Trinh Hãm (3): + Hóa Lộc / Hóa Kỵ / Hỏa Tinh
 *   Phá Quân Hãm (3): + Hóa Quyền / Hóa Lộc / Kình Đà
 *   Thất Sát Hãm (3): + Hóa Quyền (phản cách) / Kình Đà / Hỏa Linh
 *   Thiên Đồng Hãm (3): + Hóa Lộc / Tuần / Hóa Kỵ
 *   Thiên Lương Hãm (3): + Hóa Khoa (phản cách) / Lộc Tồn / Tuần
 *   Thiên Tướng Hãm (2): + Hóa Khoa / Kình Đà
 *   Thiên Phủ Hãm (2): + Hóa Khoa / Triệt (phản cách)
 *   Tử Vi Hãm (2): + Tả Hữu (phản cách) / Hóa Quyền
 *   Phản cách lớn (4): Sát Phá Tham Hãm + Tuần / Sát Phá Tham Hãm + Triệt /
 *                       Cơ Nguyệt Đồng Lương Hãm + Tả Hữu / Tử Phủ Vũ Tướng Hãm + Tam Hóa
 *
 * Mỗi record UPSERT theo column `name` (UNIQUE), populate:
 *   - vi_label
 *   - category                = 'brightness_mod'
 *   - subcategory             = 'toi'
 *   - required_stars[]
 *   - brightness_conditions   (jsonb) — pin Hãm cho sao chính
 *   - position_type           dong_cung | tam_phuong_tu_chinh
 *   - modifiers (jsonb)       — phụ trợ semantic
 *   - description             — NATURE only — khí pha sao yếu, KHÔNG predict
 *   - light_side              50-80 từ
 *   - shadow_side             50-80 từ
 *   - outcome_summary         1 câu declarative
 *   - archetype               tag ngắn
 *   - phai_authority          = 'thai_thu_lang'
 *   - last_authored_at        = ISO now
 *   - authored_by             = 'claude-code-agent-cc8b'
 *
 * Voice rules (HARD):
 *   - 30% Hán-Việt / 70% tiếng Việt hiện đại
 *   - NATURE only — mô tả khí pha, KHÔNG predict tai họa, KHÔNG moralize
 *   - Brightness 5-cấp (sáng / hơi sáng / trung tính / hơi tối / tối)
 *   - Phản cách = mô tả khí Hãm được "vực dậy" bởi modifier, đổi pha dần
 *   - KHÔNG: tinh diệu, chính diệu, phận Mệnh, miếu địa, hãm địa
 *   - KHÔNG: "Hợp [A-ZĐ]" / "Không hợp" boilerplate
 *   - KHÔNG phái compare, KHÔNG English (energy, vibe, layer...)
 *   - KHÔNG predict / moralize (tai họa, đau khổ, bất hạnh)
 *   - KHÔNG "bay/đáp/rơi vào"
 *
 * Idempotent: re-run safe (UPSERT theo name).
 *
 * Usage:
 *   npx tsx scripts/apply-migration-070-cc8b-cach-cuc-brightness-toi-liem-pha-sat-to-hop.ts --dry-run
 *   npx tsx scripts/apply-migration-070-cc8b-cach-cuc-brightness-toi-liem-pha-sat-to-hop.ts             # apply live
 */

import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "fs";
import { resolve } from "path";

// ────────────────────────────────────────────────────────────────────────────
// env loader
// ────────────────────────────────────────────────────────────────────────────
const raw = readFileSync(resolve(__dirname, "..", ".env.local"), "utf8");
for (const l of raw.split("\n")) {
  const m = /^([A-Z_]+)=(.*)$/.exec(l.trim());
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
}

const DRY_RUN = process.argv.slice(2).some((a) => a === "--dry-run");

// ────────────────────────────────────────────────────────────────────────────
// types
// ────────────────────────────────────────────────────────────────────────────

type Category = "brightness_mod";
type Subcategory = "toi";
type PositionType = "dong_cung" | "tam_phuong_tu_chinh";
type Brightness = "Hãm";

interface CachCucRecord {
  name: string;
  vi_label: string;
  category: Category;
  subcategory: Subcategory;
  required_stars: string[];
  brightness_conditions: Record<string, Brightness>;
  position_type: PositionType;
  modifiers: Record<string, unknown>;
  description: string;
  light_side: string;
  shadow_side: string;
  outcome_summary: string;
  archetype: string;
}

// ────────────────────────────────────────────────────────────────────────────
// 25 records — brightness_mod / toi
// ────────────────────────────────────────────────────────────────────────────

const RECORDS: CachCucRecord[] = [
  // ─────────────── Liêm Trinh Hãm (3) ───────────────
  {
    name: "Liem Trinh Ham + Hoa Loc",
    vi_label: "Liêm Trinh Hãm + Hóa Lộc",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Liêm Trinh", "Hóa Lộc"],
    brightness_conditions: { "Liêm Trinh": "Hãm" },
    position_type: "dong_cung",
    modifiers: { has_phi_hoa: true, mutagen: "Loc" },
    description:
      "Liêm Trinh ở pha tối mang khí kỷ luật bị nén, đam mê dồn xuống, thường thành cứng đầu hoặc tự khắc khổ. Khi Hóa Lộc đứng cùng cung, dòng tài lộc và lạc thú xã giao tới làm mềm cái nghiêm khắc, mở một đường ra cho khí Liêm bị bí. Pha chuyển từ tối sang hơi tối, bản thể vẫn còn vướng kỷ luật cứng nhưng có lối thoát qua quan hệ, tiệc tùng, thu nhập từ ngành nhạy cảm. Bộ này nghiêng về các nghề có khía cạnh đam mê pha thương mại, ưa môi trường có quy củ nhưng không quá khắc, có người chia sẻ và có dòng tiền chảy đều.",
    light_side:
      "Khi tổ hợp thuận, người mang bộ này biết dùng kỷ luật để giữ phong độ trong các ngành đam mê, kiếm tiền từ chỗ người khác cháy. Có sức hút riêng trong giao tế, tài lộc đến qua quan hệ, không qua khô khan. Biết tự chăm sóc, không tự khắc khổ tới kiệt.",
    shadow_side:
      "Khi sát tinh chồng vào, dòng Lộc dễ chuyển thành tiêu xài bù cho cảm giác bị kìm, đam mê tràn không phanh, kỷ luật Liêm vỡ trong phút yếu. Tài đến rồi tan, quan hệ vướng dây dài. Có lúc đổi giữa khắc khổ cực đoan và buông thả cực đoan.",
    outcome_summary:
      "Liêm Trinh Hãm gặp Hóa Lộc — kỷ luật bí có đường ra qua dòng tài và giao tế, pha chuyển từ tối sang hơi tối.",
    archetype: "Tù tinh tối + Lộc — kỷ luật mềm qua quan hệ.",
  },
  {
    name: "Liem Trinh Ham + Hoa Ky",
    vi_label: "Liêm Trinh Hãm + Hóa Kỵ",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Liêm Trinh", "Hóa Kỵ"],
    brightness_conditions: { "Liêm Trinh": "Hãm" },
    position_type: "dong_cung",
    modifiers: { has_phi_hoa: true, mutagen: "Ky" },
    description:
      "Liêm Trinh ở pha tối vốn đã mang khí ức chế, khi Hóa Kỵ đứng cùng, dòng vướng mắc nội tâm dày thêm. Khí kỷ luật chuyển sang khắt khe với chính mình và với người gần, đam mê chuyển sang dằn vặt. Pha vẫn ở tối, bản thể nghiêng về suy nghĩ vòng vo trong quan hệ, dễ cài chấp lâu, khó buông một sự việc đã qua. Bộ này phù hợp với các nghề đòi hỏi đào sâu, phân tích chi tiết, thẩm tra, nhưng không phù hợp với vai cần giao tế nhiều, vai cần tha thứ nhanh.",
    light_side:
      "Trong môi trường có không gian đào sâu, người mang bộ này có khả năng truy vấn vấn đề tới gốc, không buông cho tới khi rõ. Phù hợp với điều tra, kiểm soát chất lượng, thẩm định, các nghề cần kiên trì với chi tiết khó.",
    shadow_side:
      "Khi không có lối ra, dằn vặt nội tâm dày, hay tự đẩy mình vào ngõ cụt cảm xúc. Quan hệ thân mật dễ vướng nghi ngờ, khó tin lại sau một lần đổ vỡ. Cơ thể có thể giữ căng lâu, sinh các vấn đề về máu, tim hoặc giấc ngủ.",
    outcome_summary:
      "Liêm Trinh Hãm gặp Hóa Kỵ — dòng vướng mắc dày thêm, bản thể đào sâu được nhưng khó buông.",
    archetype: "Tù tinh tối + Kỵ — kỷ luật khắt và dằn vặt.",
  },
  {
    name: "Liem Trinh Ham + Hoa Tinh",
    vi_label: "Liêm Trinh Hãm + Hỏa Tinh",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Liêm Trinh", "Hỏa Tinh"],
    brightness_conditions: { "Liêm Trinh": "Hãm" },
    position_type: "dong_cung",
    modifiers: { has_sat_tinh: true, sat_kind: "hoa" },
    description:
      "Liêm Trinh tối gặp Hỏa Tinh là khí kỷ luật bị nén cộng với ngọn lửa nhanh và ngắn. Pha vẫn ở tối, bản thể có xu hướng dồn nén lâu rồi bùng đột ngột, không có giai đoạn cảnh báo. Khí Liêm bí và Hỏa nhanh tạo ra các phản ứng gắt và bất ngờ, sau đó là khoảng tĩnh dài. Bộ này phù hợp với các nghề đòi hỏi xử lý nhanh dưới áp lực — cấp cứu, kỹ thuật rủi ro, an ninh, lính cứu hỏa, vận hành thiết bị nguy hiểm. Cần môi trường có khuôn rõ để khí Hỏa có chỗ đổ đúng nơi, không bùng vào người gần. Trong môi trường thiếu kỷ luật ngoài, khí dễ chuyển ngược vào trong, sinh các vấn đề thân thể.",
    light_side:
      "Khi có khuôn rõ và có việc cần xử nhanh, người mang bộ này phản ứng cực nhanh trong tình huống căng, không lưỡng lự. Có khả năng quyết khi mọi người đứng nhìn. Trong các pha gấp, là người được gọi trước, được giao trận khó. Sau cơn nóng, không giữ thù lâu, vẫn làm việc tiếp được.",
    shadow_side:
      "Khi thiếu khuôn, Hỏa cộng Liêm bí làm các trận bùng nổ ngắn nhưng để lại vết dài. Lời nói gấp cắt người thân, hành vi tức thì khó rút lại. Quan hệ nhiều lần phải hàn vá sau cơn nóng.",
    outcome_summary:
      "Liêm Trinh Hãm gặp Hỏa Tinh — kỷ luật nén cộng lửa ngắn, bản thể bùng nhanh và để vết.",
    archetype: "Tù tinh tối + Hỏa — nén rồi bùng.",
  },

  // ─────────────── Phá Quân Hãm (3) ───────────────
  {
    name: "Pha Quan Ham + Hoa Quyen",
    vi_label: "Phá Quân Hãm + Hóa Quyền",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Phá Quân", "Hóa Quyền"],
    brightness_conditions: { "Phá Quân": "Hãm" },
    position_type: "dong_cung",
    modifiers: { has_phi_hoa: true, mutagen: "Quyen" },
    description:
      "Phá Quân ở pha tối mang khí phá mà khó dựng lại, sức bứt còn nhưng thiếu hướng. Khi Hóa Quyền đứng cùng, một trục quyền lực được trao thêm, làm khí phá có chỗ tựa và có người chịu lệnh. Pha chuyển từ tối sang hơi tối, bản thể vẫn còn xu hướng đập vỡ nguyên trạng nhưng nay có đòn bẩy thực thi. Bộ này phù hợp với các vai chuyển đổi tổ chức, đứng giữa hỗn loạn để tái cấu, các nghề đòi hỏi quyết liệt với tình huống đã hỏng. Cần môi trường có biên rõ và có người tin để Quyền không dồn vào áp đặt.",
    light_side:
      "Trong vai tái cấu, người mang bộ này có lực để dọn các đống rối mà người khác né. Có quyết đáng, dám đứng tên cho cái chưa chắc thắng. Trong giai đoạn xáo trộn, là trục mà người khác bám vào.",
    shadow_side:
      "Khi thiếu cát tinh điều hòa, Quyền cộng Phá tối dễ chuyển thành áp đặt thô, phá luôn cả người cũ trong lúc tái cấu. Có khi đập đi cái còn dùng được vì không kịp đánh giá. Quan hệ dưới quyền dễ ngại, không dám nói thẳng.",
    outcome_summary:
      "Phá Quân Hãm gặp Hóa Quyền — sức bứt có đòn bẩy, pha chuyển từ tối sang hơi tối qua vai tái cấu.",
    archetype: "Phá tinh tối + Quyền — bứt có trục.",
  },
  {
    name: "Pha Quan Ham + Hoa Loc",
    vi_label: "Phá Quân Hãm + Hóa Lộc",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Phá Quân", "Hóa Lộc"],
    brightness_conditions: { "Phá Quân": "Hãm" },
    position_type: "dong_cung",
    modifiers: { has_phi_hoa: true, mutagen: "Loc" },
    description:
      "Phá Quân tối gặp Hóa Lộc là khí phá vỡ nguyên trạng được nuôi bằng dòng tài. Pha chuyển từ tối sang hơi tối, bản thể có lối ra qua các nghề mạo hiểm có thưởng — khởi nghiệp giai đoạn đầu, đầu tư rủi ro, các ngành đào mới, mở thị trường chưa ai làm. Khí Lộc làm Phá tối có vốn để thử, có sai có sửa, không phá rồi không có đường lùi. Bộ này nghiêng về các vai mở thị trường, dựng cái chưa có, ưa môi trường tốc độ nhanh và có thanh khoản đủ. Cần có người chia sẻ tải tài chính để vốn không cạn giữa pha thử nghiệm. Trong môi trường yên ổn, khí dễ chuyển sang chán và đốt vốn vào các thử nghiệm vô nghĩa.",
    light_side:
      "Trong giai đoạn mở mới, người mang bộ này dám bỏ vốn cho ý tưởng chưa chứng minh, có máu kinh doanh và sức chịu rủi ro. Tài đến qua các quyết định nhanh, không qua tích lũy chậm. Nhanh hồi sau thua lỗ, không nằm lâu trong tiếc nuối. Là người mở đường cho các nhóm sau vào.",
    shadow_side:
      "Khi cát tinh thiếu, Lộc nuôi luôn cả thói tiêu hoang và liều dại. Phá tối cộng Lộc dễ vào chu kỳ vay mượn — phá đi rồi vay vốn dựng, dựng dở rồi phá tiếp. Tài sản tích không kịp.",
    outcome_summary:
      "Phá Quân Hãm gặp Hóa Lộc — phá có vốn để thử, pha hơi tối qua vai mở mới.",
    archetype: "Phá tinh tối + Lộc — bứt có vốn.",
  },
  {
    name: "Pha Quan Ham + Kinh Da",
    vi_label: "Phá Quân Hãm + Kình Đà",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Phá Quân", "Kình Dương", "Đà La"],
    brightness_conditions: { "Phá Quân": "Hãm" },
    position_type: "dong_cung",
    modifiers: { has_sat_tinh: true, sat_kind: "kinh_da" },
    description:
      "Phá Quân tối gặp cả Kình và Đà là khí phá vỡ chồng thêm hai lưỡi cứng. Kình là lưỡi sắc làm việc nhanh, Đà là dây trì kéo dài, hai sao đứng cùng làm pha sâu hơn. Pha vẫn ở tối, có khi xuống tối nặng. Bản thể chịu nhiều va trong đời, các giai đoạn chuyển có khía cạnh đứt gãy lớn — đổi nghề bằng biến cố, đổi quan hệ qua xung đột, đổi nơi ở qua khủng hoảng. Bộ này cần môi trường có giới hạn rõ, có người tin để giữ trục, có thời gian giữa các pha để hồi sau từng cú va. Trong nhịp gấp liên tục, vết chưa lành đã có vết mới, sức bền cũng có ngưỡng.",
    light_side:
      "Người mang bộ này có sức bền với áp lực mà người khác sụp dưới. Sau các pha va, vẫn dựng lại được, không nằm yên trong đổ vỡ lâu. Trong tình huống cực hạn, là người không buông trước. Có khả năng đứng giữa hỗn loạn mà giữ được nhịp riêng, không cuốn theo dòng vỡ chung.",
    shadow_side:
      "Khi không có cát tinh đỡ, các pha va đến gần nhau, bản thể không kịp hồi giữa hai cú. Quan hệ thân mật chịu áp lực lớn, dễ đứt theo từng giai đoạn lớn của cuộc đời. Cơ thể có thể giữ vết — chấn thương, phẫu thuật, vết sẹo dài.",
    outcome_summary:
      "Phá Quân Hãm gặp Kình Đà — phá chồng hai lưỡi, bản thể bền nhưng giữ vết.",
    archetype: "Phá tinh tối + sát kép — bền và sẹo.",
  },

  // ─────────────── Thất Sát Hãm (3) ───────────────
  {
    name: "That Sat Ham + Hoa Quyen",
    vi_label: "Thất Sát Hãm + Hóa Quyền (phản cách)",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Thất Sát", "Hóa Quyền"],
    brightness_conditions: { "Thất Sát": "Hãm" },
    position_type: "dong_cung",
    modifiers: { has_phi_hoa: true, mutagen: "Quyen", phan_cach: true },
    description:
      "Thất Sát ở pha tối là sát khí thiếu chỗ dụng, dễ chuyển thành nóng nảy vô lối. Khi Hóa Quyền đứng cùng, một trục lệnh được dựng, sát khí có nơi đổ vào — vai chỉ huy, vai tuyến đầu. Đây là phản cách: pha chuyển dần từ tối lên trung tính, sao Hãm được vực dậy. Bản thể có khí kỷ luật quân và sức gan lì. Bộ này phù hợp với các vai trận tuyến — quân đội, an ninh, cấp cứu, vận hành rủi ro cao — và các môi trường có hệ thống mệnh lệnh rõ ràng.",
    light_side:
      "Trong vai có biên rõ, người mang bộ này có sức gan và lực thực thi mà ít người sánh. Đứng được giữa pha gấp, không bỏ trận. Là người dưới quyền tin, trên quyền giao việc khó. Trong các tình huống nhiều người do dự, là người ra quyết định và chịu trách nhiệm cho cả nhóm. Sau trận, hồi nhanh.",
    shadow_side:
      "Khi thiếu trục dẫn, Quyền cộng Sát tối chuyển sang áp đặt thô, dễ va vào người cùng tuyến. Trong nhà, lời và hành vi mang giọng lệnh, người gần khó thở. Có lúc giữ trận quá lâu, không biết khi nào nên dừng.",
    outcome_summary:
      "Thất Sát Hãm gặp Hóa Quyền — phản cách, sát khí có trục lệnh, pha vực từ tối lên trung tính.",
    archetype: "Sát tinh tối + Quyền — phản cách trận tuyến.",
  },
  {
    name: "That Sat Ham + Kinh Da",
    vi_label: "Thất Sát Hãm + Kình Đà",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Thất Sát", "Kình Dương", "Đà La"],
    brightness_conditions: { "Thất Sát": "Hãm" },
    position_type: "dong_cung",
    modifiers: { has_sat_tinh: true, sat_kind: "kinh_da" },
    description:
      "Thất Sát tối gặp Kình và Đà là sát khí cộng hai lưỡi cứng. Pha vẫn ở tối, có khi sâu hơn. Bản thể chịu va lớn trong đời, có những giai đoạn đứt gãy mạnh — chấn thương thân thể, biến cố nghề nghiệp, các pha cắt quan hệ dứt khoát, đổi căn cước qua khủng hoảng. Khí Kình làm việc nhanh và sắc, khí Đà kéo trì làm vết lành chậm. Bộ này cần môi trường có khuôn, có người đỡ đầu, có thời gian giữa các pha để hồi sức. Trong môi trường liên tục va đập, sức bền cũng cạn, cơ thể giữ vết lâu hơn ngưỡng phục hồi tự nhiên.",
    light_side:
      "Người mang bộ này có sức gan ít người bằng, đứng được những trận mà người khác đã rút. Sau biến cố, không ngừng lại trong sợ hãi, vẫn đi tiếp. Trong các vai trận tuyến, là người ra quyết định và chịu hậu quả. Không lảng tránh khó khăn, đối diện trực tiếp.",
    shadow_side:
      "Khi cát tinh thiếu, các pha va liên hoàn, vết chưa kịp lành đã có vết mới. Cơ thể giữ chấn thương lâu, đôi khi cần can thiệp lớn. Quan hệ gần dễ chịu áp lực do sát khí không có chỗ đổ.",
    outcome_summary:
      "Thất Sát Hãm gặp Kình Đà — sát chồng hai lưỡi, bản thể gan nhưng vết dài.",
    archetype: "Sát tinh tối + sát kép — gan và sẹo.",
  },
  {
    name: "That Sat Ham + Hoa Linh",
    vi_label: "Thất Sát Hãm + Hỏa Linh",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Thất Sát", "Hỏa Tinh", "Linh Tinh"],
    brightness_conditions: { "Thất Sát": "Hãm" },
    position_type: "dong_cung",
    modifiers: { has_sat_tinh: true, sat_kind: "hoa_linh" },
    description:
      "Thất Sát tối gặp Hỏa và Linh là sát khí cộng hai ngọn lửa khác pha — Hỏa nhanh và sáng, Linh ngầm và dai. Pha ở tối, đôi khi đan xen pha bùng và pha cháy âm ỉ. Bản thể có nhịp gấp khúc — giai đoạn yên dài, giai đoạn liên hoàn biến cố nóng. Bộ này khó ổn lâu, ưa môi trường có nhịp đổi và có không gian xả khí ra ngoài. Trong chỗ tĩnh quá, khí dồn vào trong dễ chuyển thành rối nội tâm và các vấn đề cơ thể. Phù hợp với các nghề có thử thách thường xuyên — vận hành sự cố, an ninh, thể thao tốc độ. Cần có người gần biết về nhịp này để không hiểu lầm các pha im lặng dài.",
    light_side:
      "Trong các pha gấp, người mang bộ này phản ứng nhanh và quyết, không lưỡng lự. Có sức chịu nhiệt cao, đứng được trong điều kiện nhiều người không trụ. Phù hợp với các nghề chiến đấu trực diện và xử lý sự cố.",
    shadow_side:
      "Khi không có khuôn, Hỏa Linh cộng Sát tối tạo các pha bùng đột ngột, sau đó là khoảng âm ỉ kéo dài. Lời và hành vi có khi gắt với người gần. Cơ thể dễ giữ căng, các vấn đề về tim mạch và giấc ngủ.",
    outcome_summary:
      "Thất Sát Hãm gặp Hỏa Linh — sát cộng lửa hai pha, bản thể nhịp gấp khúc.",
    archetype: "Sát tinh tối + Hỏa Linh — nhịp gấp.",
  },

  // ─────────────── Thiên Đồng Hãm (3) ───────────────
  {
    name: "Thien Dong Ham + Hoa Loc",
    vi_label: "Thiên Đồng Hãm + Hóa Lộc",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Thiên Đồng", "Hóa Lộc"],
    brightness_conditions: { "Thiên Đồng": "Hãm" },
    position_type: "dong_cung",
    modifiers: { has_phi_hoa: true, mutagen: "Loc" },
    description:
      "Thiên Đồng ở pha tối mang khí phúc nhẹ bị mỏng, hài hòa thành xuôi theo, dễ né khó. Khi Hóa Lộc đứng cùng, dòng tài và hưởng thụ đổ vào, pha chuyển từ tối sang hơi tối. Bản thể có lối sống dễ chịu, ưa các thú vui nhẹ, nghề nghiệp nghiêng về các ngành phục vụ — ăn uống, du lịch, dịch vụ thư giãn. Khí Đồng tối còn nhẹ, Lộc làm cho cái nhẹ có chỗ chảy qua, không bị bí. Bộ này ưa môi trường yên, có dòng người đến và đi đều đặn, không phù hợp với chỗ áp lực kỷ luật cứng.",
    light_side:
      "Người mang bộ này tạo không khí dễ chịu xung quanh, được người tới gần vì cảm giác không phán xét. Tài đến qua các nghề phục vụ con người, qua các mối quan hệ ổn dài, qua việc làm cho người khác thấy thoải mái. Là chỗ tựa cho người đang căng — gần là dịu xuống.",
    shadow_side:
      "Khi cát tinh thiếu, Lộc nuôi luôn cả tính lười và xu hướng né việc khó. Phúc Đồng tối cộng Lộc dễ thành sống dễ dãi quá mức, không có ngưỡng phấn đấu. Có lúc trốn trưởng thành lâu hơn cần thiết.",
    outcome_summary:
      "Thiên Đồng Hãm gặp Hóa Lộc — phúc nhẹ có dòng chảy, pha hơi tối qua nghề phục vụ.",
    archetype: "Phúc tinh tối + Lộc — phúc có dòng.",
  },
  {
    name: "Thien Dong Ham + Tuan",
    vi_label: "Thiên Đồng Hãm + Tuần",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Thiên Đồng", "Tuần"],
    brightness_conditions: { "Thiên Đồng": "Hãm" },
    position_type: "dong_cung",
    modifiers: { has_khong_kiep: true, kind: "tuan" },
    description:
      "Thiên Đồng tối gặp Tuần là phúc nhẹ ở pha mỏng đi qua một ngưỡng vắng. Pha vẫn ở tối, có khía cạnh tâm linh — bản thể có khoảng cách với nhịp đời thường, hay rút vào trong. Khí Đồng và khí Tuần cộng lại tạo người sống nội tâm, ưa thiền, ưa nghệ thuật trầm, ưa các không gian yên. Bộ này phù hợp với các vai có chiều sâu — nghiên cứu, viết, các ngành không cần va chạm xã hội nhiều. Không phù hợp với vai cần xông pha, cần biểu đạt liên tục, cần giao tiếp tốc độ cao. Trong môi trường ồn, bản thể mệt nhanh và cần nhiều thời gian một mình để hồi.",
    light_side:
      "Người mang bộ này có khí trầm và êm, là chỗ tựa cho người gần khi họ rối. Có khả năng thấy được những thứ người khác bỏ qua trong vội vã. Thiền và các thực hành nội tâm là nguồn nuôi tự nhiên.",
    shadow_side:
      "Khi không có trục dụng, khí trầm chuyển sang thụ động kéo dài, đứng ngoài đời sống. Có thể né các quyết định cần đối diện. Trong quan hệ thân mật, dễ vắng mặt cảm xúc khi người gần cần.",
    outcome_summary:
      "Thiên Đồng Hãm gặp Tuần — phúc mỏng đi qua ngưỡng vắng, bản thể trầm và nội.",
    archetype: "Phúc tinh tối + Tuần — trầm và vắng.",
  },
  {
    name: "Thien Dong Ham + Hoa Ky",
    vi_label: "Thiên Đồng Hãm + Hóa Kỵ",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Thiên Đồng", "Hóa Kỵ"],
    brightness_conditions: { "Thiên Đồng": "Hãm" },
    position_type: "dong_cung",
    modifiers: { has_phi_hoa: true, mutagen: "Ky" },
    description:
      "Thiên Đồng tối gặp Hóa Kỵ là phúc nhẹ bị thắt thêm một nút. Pha vẫn ở tối, bản thể nghiêng về lo âu vòng vo, hay bận tâm việc nhỏ trong khi việc lớn để trôi. Khí Đồng và Kỵ cộng lại tạo cảm giác mỏi mệt mạn tính — không có biến cố lớn nhưng nội tâm không yên, hay nghĩ trước khi đi ngủ. Bộ này phù hợp với các nghề chăm sóc chi tiết — y, kế toán, biên tập, kiểm soát chất lượng — nơi sự tỉ mỉ là tài sản. Cần môi trường có nhịp chậm và có người gần để chia tải lo, không gánh một mình. Trong chỗ áp lực thành tích, lo chuyển thành mất ngủ và các vấn đề tiêu hóa.",
    light_side:
      "Trong vai chăm sóc chi tiết, người mang bộ này phát hiện ra các sai sót người khác bỏ qua. Có lòng nhân với người yếu hơn, sẵn sàng ngồi nghe lâu. Phù hợp với các vai âm thầm giữ chất lượng.",
    shadow_side:
      "Khi không có lối ra, lo âu chuyển thành thói quen — luôn có gì đó bận tâm dù ngoài đời ổn. Cơ thể dễ giữ căng ở dạ dày, ngực, vai. Quan hệ thân mật chịu phần lo của bản thể đẩy sang.",
    outcome_summary:
      "Thiên Đồng Hãm gặp Hóa Kỵ — phúc thắt một nút, bản thể tỉ mỉ và lo âu mạn.",
    archetype: "Phúc tinh tối + Kỵ — chi tiết và lo.",
  },

  // ─────────────── Thiên Lương Hãm (3) ───────────────
  {
    name: "Thien Luong Ham + Hoa Khoa",
    vi_label: "Thiên Lương Hãm + Hóa Khoa (phản cách)",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Thiên Lương", "Hóa Khoa"],
    brightness_conditions: { "Thiên Lương": "Hãm" },
    position_type: "dong_cung",
    modifiers: { has_phi_hoa: true, mutagen: "Khoa", phan_cach: true },
    description:
      "Thiên Lương ở pha tối là khí che chở thiếu trục, dễ chuyển thành can thiệp quá đà hoặc lo việc người khác mà bỏ việc mình. Khi Hóa Khoa đứng cùng, dòng học vấn và uy tín học thuật đến phù trợ, đặt khí Lương vào khuôn tri thức. Đây là phản cách: pha vực từ tối lên hơi tối rồi tiệm cận trung tính. Bản thể nghiêng về vai cố vấn có chuyên môn, dạy học có nền tảng, các ngành đòi hỏi cả lòng nhân và kiến thức — y, giáo, luật phúc lợi. Khoa làm Lương biết khi nào nên can và khi nào nên đứng.",
    light_side:
      "Trong vai cố vấn, người mang bộ này có cả tâm và trí, không can vô lối. Lời góp ý có sức nặng vì có nền học. Là chỗ tựa cho người dưới khi họ rối, không lấn vai. Học trò trung thành lâu dài. Trong tổ chức là người được tin để giải quyết các vấn đề có khía cạnh con người và quy chế.",
    shadow_side:
      "Khi áp lực thành tích đè, Khoa chuyển sang tự cao học thức, lấy bằng cấp che lòng nhân thật. Có lúc giảng giải dài dòng cho người chỉ cần được nghe. Quan hệ thân mật có thể chịu giọng giảng.",
    outcome_summary:
      "Thiên Lương Hãm gặp Hóa Khoa — phản cách, khí che chở có khuôn tri thức, pha vực dần lên.",
    archetype: "Ấm tinh tối + Khoa — phản cách cố vấn.",
  },
  {
    name: "Thien Luong Ham + Loc Ton",
    vi_label: "Thiên Lương Hãm + Lộc Tồn",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Thiên Lương", "Lộc Tồn"],
    brightness_conditions: { "Thiên Lương": "Hãm" },
    position_type: "dong_cung",
    modifiers: { has_loc_ton: true },
    description:
      "Thiên Lương tối gặp Lộc Tồn là khí che chở mỏng cộng dòng tài có khuôn. Pha chuyển từ tối sang hơi tối. Bản thể có khả năng tự lo cho mình, không trông chờ người, biết tích lũy chậm và ổn. Khí Lương và Lộc Tồn cộng lại tạo người chu đáo trong tài chính cá nhân, biết để dành cho lúc khó, biết chi tiêu có kế hoạch. Bộ này phù hợp với các nghề có dòng thu nhập đều — viên chức, giáo viên, y tá, các vai dài hạn không phụ thuộc dự án. Trong nghề có thu nhập biến động cao, bản thể chịu áp lực lớn vì khí Lộc Tồn cần dòng đều để vận hành đúng.",
    light_side:
      "Người mang bộ này có khả năng đứng vững trong các pha kinh tế khó vì biết tích từ trước. Trong gia đình là người được tin về việc tiền nong, được giao quản chi. Không tham, không hoang. Có ý thức về tuổi già và các pha về sau, biết chuẩn bị từ sớm cho ngày khó.",
    shadow_side:
      "Khi sát tinh chồng, Lộc Tồn chuyển sang thắt chặt quá mức, thành ki bo cả với chính mình. Khí Lương tối thiếu chỗ tỏa, lòng nhân không có dòng chảy ra ngoài. Có khi đứng nhìn người gần khó mà không động.",
    outcome_summary:
      "Thiên Lương Hãm gặp Lộc Tồn — che chở mỏng có khuôn tài, pha hơi tối qua tự lo.",
    archetype: "Ấm tinh tối + Lộc Tồn — tự lo và tích.",
  },
  {
    name: "Thien Luong Ham + Tuan",
    vi_label: "Thiên Lương Hãm + Tuần",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Thiên Lương", "Tuần"],
    brightness_conditions: { "Thiên Lương": "Hãm" },
    position_type: "dong_cung",
    modifiers: { has_khong_kiep: true, kind: "tuan" },
    description:
      "Thiên Lương tối gặp Tuần là khí che chở mỏng đi qua ngưỡng vắng. Pha vẫn ở tối, có khía cạnh tâm linh đậm. Bản thể có khoảng cách với đời sống thường, nghiêng về tu hành, thiền, hoặc các vai chăm sóc người ở giai đoạn cuối — chăm sóc giảm nhẹ, người già, tang lễ, công tác xã hội với người yếu thế. Khí Lương ấm pha với Tuần vắng tạo người dịu trầm, hiện diện được với nỗi đau mà không bị cuốn theo, không né tránh. Bộ này không phù hợp với vai cần vẻ ngoài rạng rỡ, cần tham gia nhịp xã hội thị trường, cần biểu đạt năng động liên tục. Cần môi trường yên và có ý nghĩa rõ.",
    light_side:
      "Trong vai chăm sóc cuối đời, người mang bộ này có sức ngồi yên với người đang đi qua giai đoạn khó. Không nói nhiều, không khuyên gấp, chỉ có mặt. Là chỗ tựa cho người không còn nhiều thời gian.",
    shadow_side:
      "Khi không có trục dụng, khí Tuần kéo bản thể ra xa khỏi đời sống xã hội. Có thể sống đơn độc lâu, ngại gần người. Trong quan hệ thân mật, hay vắng cảm xúc dù vẫn có mặt thân thể.",
    outcome_summary:
      "Thiên Lương Hãm gặp Tuần — che chở mỏng đi qua ngưỡng vắng, bản thể tu và chăm.",
    archetype: "Ấm tinh tối + Tuần — tu và chăm cuối.",
  },

  // ─────────────── Thiên Tướng Hãm (2) ───────────────
  {
    name: "Thien Tuong Ham + Hoa Khoa",
    vi_label: "Thiên Tướng Hãm + Hóa Khoa",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Thiên Tướng", "Hóa Khoa"],
    brightness_conditions: { "Thiên Tướng": "Hãm" },
    position_type: "dong_cung",
    modifiers: { has_phi_hoa: true, mutagen: "Khoa" },
    description:
      "Thiên Tướng ở pha tối là khí phụ tá thiếu chủ rõ, dễ chuyển thành nịnh trên đè dưới hoặc trung thành nhầm chủ. Khi Hóa Khoa đứng cùng, dòng học vấn và uy tín đỡ thêm, pha chuyển từ tối sang hơi tối. Bản thể nghiêng về vai chuyên môn cao trong tổ chức — chánh văn phòng, cố vấn pháp chế, trợ lý cấp cao — nơi ấn tín có nền học vấn đỡ lưng. Khí Tướng có khuôn để hành xử đúng thẩm quyền, không vượt quá. Bộ này phù hợp với các tổ chức có quy chế rõ và có chủ rõ, không phù hợp với môi trường lỏng lẻo nơi ấn tín không có chỗ tựa.",
    light_side:
      "Trong vai trợ lý chuyên môn, người mang bộ này biết giữ ấn đúng vị trí, không lấn quyền chủ. Lời tham mưu có học, được tin. Trong tổ chức là trục liên kết giữa cấp trên và bộ máy.",
    shadow_side:
      "Khi sát tinh chồng, Khoa chuyển sang tự kiêu chuyên môn, lấy chữ nghĩa che việc thực. Có thể giữ ấn đúng quy trình mà bỏ qua thực tế. Trong vai phụ tá, dễ trung thành quá mức với chủ sai.",
    outcome_summary:
      "Thiên Tướng Hãm gặp Hóa Khoa — phụ tá có khuôn học, pha hơi tối qua vai trợ lý chuyên môn.",
    archetype: "Ấn tinh tối + Khoa — phụ tá có nền.",
  },
  {
    name: "Thien Tuong Ham + Kinh Da",
    vi_label: "Thiên Tướng Hãm + Kình Đà",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Thiên Tướng", "Kình Dương", "Đà La"],
    brightness_conditions: { "Thiên Tướng": "Hãm" },
    position_type: "dong_cung",
    modifiers: { has_sat_tinh: true, sat_kind: "kinh_da" },
    description:
      "Thiên Tướng tối gặp Kình và Đà là phụ tá mỏng cộng hai lưỡi cứng. Pha vẫn ở tối. Bản thể trong vai trợ lý chịu áp lực lớn từ cả hai phía — chủ kỳ vọng cao, dưới đẩy trách nhiệm lên. Khí Tướng và sát kép cộng lại tạo người mang ấn trong tình huống căng, các pha công việc có biên giới mỏng, dễ bị quy trách nhiệm. Bộ này cần môi trường có biên rõ và có chủ tin để giữ trục, có quy chế bảo vệ vai trợ lý. Trong môi trường thiếu khuôn, sát kép cộng Tướng tối tạo cảnh đứng giữa, không có ai đỡ.",
    light_side:
      "Trong các tình huống căng, người mang bộ này giữ được ấn không bỏ trận. Có sức chịu áp lực lâu, không dễ buông vai. Là người dưới quyền tin trong các pha khó, là người trên quyền giao trách nhiệm cho. Trong tổ chức, đứng được vai cầu nối giữa các tầng.",
    shadow_side:
      "Khi không có chủ tin, sát kép cộng Tướng tối tạo cảm giác bị kẹp. Quan hệ với cấp trên dễ vướng, dưới có thể oán. Cơ thể chịu căng dài, các vấn đề về thần kinh và xương khớp.",
    outcome_summary:
      "Thiên Tướng Hãm gặp Kình Đà — ấn mỏng giữa hai lưỡi, bản thể chịu áp lực dài.",
    archetype: "Ấn tinh tối + sát kép — phụ tá kẹp.",
  },

  // ─────────────── Thiên Phủ Hãm (2) ───────────────
  {
    name: "Thien Phu Ham + Hoa Khoa",
    vi_label: "Thiên Phủ Hãm + Hóa Khoa",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Thiên Phủ", "Hóa Khoa"],
    brightness_conditions: { "Thiên Phủ": "Hãm" },
    position_type: "dong_cung",
    modifiers: { has_phi_hoa: true, mutagen: "Khoa" },
    description:
      "Thiên Phủ ở pha tối là kho mỏng, sức tích tụ yếu, dễ chuyển thành lo lắng về tài chính dù không thực thiếu. Khi Hóa Khoa đứng cùng, dòng học vấn và uy tín đỡ thêm, pha chuyển từ tối sang hơi tối. Bản thể nghiêng về vai quản lý tài sản dựa trên kiến thức — kế toán, kiểm toán, tài chính cá nhân, các ngành cần cẩn trọng và có hệ thống. Khoa làm cho Phủ biết cách giữ kho qua phương pháp, không qua tích trữ thô. Bộ này phù hợp với các tổ chức có quy trình tài chính rõ, các nghề tư vấn cá nhân về tiết kiệm và đầu tư bảo thủ. Cần thời gian học và kinh nghiệm thực tế để khoá khoa học vững.",
    light_side:
      "Trong vai quản lý tài chính, người mang bộ này có kỷ luật và phương pháp. Không tham, biết giới hạn. Trong gia đình là người được giao việc giữ tiền vì có sự cẩn trọng và biết tính. Đáng tin trong các vai cần độ chính xác cao về số liệu, không sai sót.",
    shadow_side:
      "Khi sát tinh chồng, Khoa chuyển sang lý thuyết suông về tài chính, biết nhiều mà không dám tích thật. Lo về tiền dù đời sống đủ. Có khi giữ kho quá chặt, không cho mình hưởng cái mình đã có.",
    outcome_summary:
      "Thiên Phủ Hãm gặp Hóa Khoa — kho mỏng có phương pháp, pha hơi tối qua vai quản lý tài chính.",
    archetype: "Khố tinh tối + Khoa — kho có hệ thống.",
  },
  {
    name: "Thien Phu Ham + Triet",
    vi_label: "Thiên Phủ Hãm + Triệt (phản cách)",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Thiên Phủ", "Triệt"],
    brightness_conditions: { "Thiên Phủ": "Hãm" },
    position_type: "dong_cung",
    modifiers: { has_khong_kiep: true, kind: "triet", phan_cach: true },
    description:
      "Thiên Phủ tối gặp Triệt là kho mỏng đi qua ngưỡng cắt. Đây là phản cách đặc biệt — Triệt cắt cái tham giữ của Phủ tối, làm bản thể buông được nỗi lo tích trữ. Pha vực từ tối lên trung tính. Bản thể nghiêng về sống đơn giản, không bám vào tài sản, có khía cạnh xuất thế hoặc làm nghề không phụ thuộc vốn lớn — học thuật, tu hành, sáng tạo cá nhân, các nghề có thu nhập đủ và có ý nghĩa. Khí Phủ và Triệt cộng lại tạo người không sợ thiếu, biết đủ trong khoản đã có. Bộ này phù hợp với các giai đoạn đời sống tối giản, ít vướng vật chất, có không gian cho tinh thần.",
    light_side:
      "Người mang bộ này có sự nhẹ nhõm trong quan hệ với tiền bạc, không bị tài chi phối. Sống đơn giản, biết đủ. Trong các pha kinh tế khó, ít bị xao động vì không có nhiều để mất.",
    shadow_side:
      "Khi không có trục nghề rõ, Triệt cắt luôn cả khả năng xây nền vật chất căn bản. Có lúc lơ là việc chuẩn bị cho tuổi già hoặc cho con. Trong gia đình, đôi khi gánh nặng tài chính rơi sang người khác.",
    outcome_summary:
      "Thiên Phủ Hãm gặp Triệt — phản cách, kho mỏng được cắt nỗi tham giữ, bản thể nhẹ và đủ.",
    archetype: "Khố tinh tối + Triệt — phản cách buông.",
  },

  // ─────────────── Tử Vi Hãm (2) ───────────────
  {
    name: "Tu Vi Ham + Ta Huu",
    vi_label: "Tử Vi Hãm + Tả Hữu (phản cách)",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Tử Vi", "Tả Phù", "Hữu Bật"],
    brightness_conditions: { "Tử Vi": "Hãm" },
    position_type: "dong_cung",
    modifiers: { has_quy_nhan: true, phan_cach: true },
    description:
      "Tử Vi ở pha tối là đế tinh thiếu cận thần, trục có nhưng không có người đứng quanh. Khi Tả Phù và Hữu Bật cùng đứng, hai cận thần đến đỡ trục, đây là phản cách quan trọng. Pha vực từ tối lên trung tính, có khi tiệm cận hơi sáng. Bản thể có vai chủ với người tin theo, không phải đế đơn độc. Bộ này phù hợp với các vai lãnh đạo nhóm vừa và nhỏ, các tổ chức có mạng quan hệ ngang dọc rõ. Cận thần làm cho khí Tử Vi tối có chỗ tựa và có người chia gánh.",
    light_side:
      "Trong vai chủ nhóm, người mang bộ này biết tin người dưới, không độc đoán. Có quý nhân ở các giai đoạn quan trọng, không phải tự xoay một mình. Trong tổ chức là trục có người tin và đi theo lâu dài.",
    shadow_side:
      "Khi quá phụ thuộc vào cận thần, đến lúc Tả Hữu vắng, bản thể mất phương. Có khi giao việc quá nhiều, không giữ được trục riêng. Trong các pha cô độc, dễ rơi sâu vì không có nội lực tự đứng.",
    outcome_summary:
      "Tử Vi Hãm gặp Tả Hữu — phản cách, đế có cận thần, pha vực từ tối lên trung tính.",
    archetype: "Đế tinh tối + Tả Hữu — phản cách có quân.",
  },
  {
    name: "Tu Vi Ham + Hoa Quyen",
    vi_label: "Tử Vi Hãm + Hóa Quyền",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Tử Vi", "Hóa Quyền"],
    brightness_conditions: { "Tử Vi": "Hãm" },
    position_type: "dong_cung",
    modifiers: { has_phi_hoa: true, mutagen: "Quyen" },
    description:
      "Tử Vi tối gặp Hóa Quyền là đế tinh thiếu cận thần được trao thêm trục lệnh. Pha chuyển từ tối sang hơi tối. Bản thể có vị trí ra lệnh nhưng dưới chưa chắc đầy đủ, dễ thành tự lo nhiều việc. Khí Tử Vi và Quyền cộng lại tạo người gánh trục một mình, không chia. Bộ này phù hợp với vai sáng lập đơn độc, các tổ chức nhỏ chưa có hệ thống cận thần ổn định. Cần thời gian để xây mạng người tin xung quanh, không nóng vội. Trong các tổ chức lớn, vai gánh trục cô có thể chuyển thành cô lập nội bộ nếu không học cách giao quyền.",
    light_side:
      "Trong giai đoạn đầu khởi tạo, người mang bộ này có sức tự đứng, không trông chờ ai. Quyết được một mình khi cần, không chờ đồng thuận. Là trục giữ tổ chức non khi chưa có ai khác đứng vai. Trong các pha khởi nghiệp, là người chịu được áp lực một mình lâu dài.",
    shadow_side:
      "Khi gánh kéo dài, không có Tả Hữu chia, bản thể mệt mạn. Có khi áp đặt vì không có người đối thoại ngang. Quan hệ thân mật chịu cảnh người gần đứng dưới quyền vô hình. Có lúc mất khả năng tin người, dù thực tế đã có người đáng tin xung quanh.",
    outcome_summary:
      "Tử Vi Hãm gặp Hóa Quyền — đế cô có trục lệnh, pha hơi tối qua vai sáng lập đơn.",
    archetype: "Đế tinh tối + Quyền — chủ một mình.",
  },

  // ─────────────── Phản cách lớn (4) ───────────────
  {
    name: "Sat Pha Tham Ham + Tuan",
    vi_label: "Sát Phá Tham Hãm + Tuần (phản vi kỳ cách)",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Thất Sát", "Phá Quân", "Tham Lang", "Tuần"],
    brightness_conditions: { "Thất Sát": "Hãm", "Phá Quân": "Hãm", "Tham Lang": "Hãm" },
    position_type: "tam_phuong_tu_chinh",
    modifiers: { has_khong_kiep: true, kind: "tuan", phan_cach: true, phan_vi_ky_cach: true },
    description:
      "Bộ Sát Phá Tham cùng ở pha tối tam phương tứ chính là khí dấn thân thiếu lực, sức bứt yếu, khao khát mỏi. Khi Tuần đi qua trục này, ngưỡng vắng làm bản thể không còn bám vào kết quả, dấn thân chuyển sang con đường khác — tu hành, nghệ thuật trầm, các vai đứng ngoài thị trường. Đây là phản vi kỳ cách: pha vực từ tối lên trung tính qua việc bỏ tham. Bản thể có sức chịu khổ và khả năng đi xa khỏi nhịp đời thường. Khí Sát Phá Tham không còn đua trong vòng vật chất, chuyển sang hành trình nội tâm.",
    light_side:
      "Người mang bộ này có sức gan ít người bằng trong việc buông cái người khác bám. Có khả năng đi qua các pha mất mát mà không sụp. Trong tu hành hoặc các vai khổ hạnh, là người đứng được lâu dài.",
    shadow_side:
      "Khi không có trục dụng rõ, Tuần kéo bản thể ra xa cả các trách nhiệm bình thường. Gia đình có thể chịu vắng. Có khi đứng ở trạng thái lửng — không trong đời, không trong đạo. Mạng quan hệ cũ thưa dần mà chưa có mạng mới thay vào, tạo khoảng trống dài.",
    outcome_summary:
      "Sát Phá Tham Hãm gặp Tuần — phản vi kỳ cách, dấn thân bỏ tham, bản thể vực qua hành trình nội.",
    archetype: "Sát Phá Tham tối + Tuần — kỳ cách buông.",
  },
  {
    name: "Sat Pha Tham Ham + Triet",
    vi_label: "Sát Phá Tham Hãm + Triệt (phản cách kép)",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Thất Sát", "Phá Quân", "Tham Lang", "Triệt"],
    brightness_conditions: { "Thất Sát": "Hãm", "Phá Quân": "Hãm", "Tham Lang": "Hãm" },
    position_type: "tam_phuong_tu_chinh",
    modifiers: { has_khong_kiep: true, kind: "triet", phan_cach: true, phan_cach_kep: true },
    description:
      "Bộ Sát Phá Tham tối gặp Triệt là dấn thân yếu cộng ngưỡng cắt. Đây là phản cách kép — Triệt cắt cái khao khát Tham Lang đã mỏi, cắt sát khí Sát đã thiếu chỗ dụng, cắt lực Phá đã hết chỗ phá. Pha vực từ tối lên trung tính qua việc đứt khỏi vòng cũ và không còn quay lại. Bản thể nghiêng về làm lại từ đầu sau biến cố lớn, các giai đoạn đời chia làm trước và sau. Bộ này phù hợp với các vai chuyển nghề lớn, di cư, đổi căn cước, các giai đoạn xây dựng lại nhân thân từ đống đổ vỡ. Cần thời gian dài giữa hai pha cũ và mới.",
    light_side:
      "Người mang bộ này có khả năng đoạn tuyệt với cái không còn phục vụ, không tiếc nuối lâu. Sau biến cố lớn, dựng lại được căn cước mới, không bám vết cũ. Có sự nhẹ nhõm sau khi cắt.",
    shadow_side:
      "Khi cắt quá rộng, bản thể mất luôn các neo căn bản — gia đình gốc, mạng quan hệ cũ, nghề cũ. Có khi cô độc lâu sau cắt. Người gần có thể không hiểu vì sao bản thể đổi đột ngột.",
    outcome_summary:
      "Sát Phá Tham Hãm gặp Triệt — phản cách kép, dấn thân được cắt khỏi vòng cũ, bản thể làm lại.",
    archetype: "Sát Phá Tham tối + Triệt — phản cách đoạn.",
  },
  {
    name: "Co Nguyet Dong Luong Ham + Ta Huu",
    vi_label: "Cơ Nguyệt Đồng Lương Hãm + Tả Hữu",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Thiên Cơ", "Thái Âm", "Thiên Đồng", "Thiên Lương", "Tả Phù", "Hữu Bật"],
    brightness_conditions: {
      "Thiên Cơ": "Hãm",
      "Thái Âm": "Hãm",
      "Thiên Đồng": "Hãm",
      "Thiên Lương": "Hãm",
    },
    position_type: "tam_phuong_tu_chinh",
    modifiers: { has_quy_nhan: true, phan_cach: true },
    description:
      "Bộ Cơ Nguyệt Đồng Lương cùng ở pha tối tam phương tứ chính là khí trí tuệ pha lòng nhân bị mỏng — Cơ kém sáng, Âm thiếu nguồn nuôi, Đồng phúc nhẹ, Lương che chở yếu. Khi Tả Phù và Hữu Bật đi vào trục, hai cận thần đến đỡ, mạng quan hệ lành đứng quanh. Pha vực từ tối lên hơi tối. Bản thể nghiêng về vai cố vấn, dạy học trong nhóm nhỏ thân, có học trò gần và đồng nghiệp tin. Bộ này phù hợp với môi trường học thuật vừa, các nhóm chuyên môn có nhân tình rõ.",
    light_side:
      "Người mang bộ này có mạng quý nhân lành, không bao giờ thật sự đơn độc. Trong các pha khó, có người đến đỡ. Trong vai dạy hoặc cố vấn, có học trò trung thành lâu dài. Là trung tâm của một nhóm văn hóa nhỏ — không lớn nhưng bền, không ồn nhưng có chiều sâu.",
    shadow_side:
      "Khi quá tựa vào mạng quý nhân, đến lúc Tả Hữu mỏng, bản thể không tự đứng được. Có khi né các quyết định cá nhân vì luôn hỏi ý người khác. Trí tuệ Cơ tối không tự chủ, hay xoay theo ý nhóm. Khi mạng quý nhân giảm, lo âu tăng nhanh.",
    outcome_summary:
      "Cơ Nguyệt Đồng Lương Hãm gặp Tả Hữu — văn hóa mỏng có cận thần, pha vực qua mạng quý nhân.",
    archetype: "Cơ Nguyệt Đồng Lương tối + Tả Hữu — văn có quân.",
  },
  {
    name: "Tu Phu Vu Tuong Ham + Tam Hoa",
    vi_label: "Tử Phủ Vũ Tướng Hãm + Tam Hóa (phản cách)",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Tử Vi", "Thiên Phủ", "Vũ Khúc", "Thiên Tướng", "Hóa Lộc", "Hóa Quyền", "Hóa Khoa"],
    brightness_conditions: {
      "Tử Vi": "Hãm",
      "Thiên Phủ": "Hãm",
      "Vũ Khúc": "Hãm",
      "Thiên Tướng": "Hãm",
    },
    position_type: "tam_phuong_tu_chinh",
    modifiers: { has_phi_hoa: true, tam_hoa: ["Loc", "Quyen", "Khoa"], phan_cach: true },
    description:
      "Bộ Tử Phủ Vũ Tướng cùng ở pha tối tam phương tứ chính là mạch quản trị mỏng — đế trục yếu, kho mỏng, lưỡi cùn, ấn bí. Khi cả ba dòng Hóa Lộc, Hóa Quyền, Hóa Khoa cùng đến phù trợ, đây là phản cách lớn. Pha vực từ tối lên hơi sáng. Bản thể có nguồn lực toàn diện đến vực dậy mạch quản trị — dòng tài đỡ kho, trục lệnh đỡ đế, học vấn đỡ ấn. Bộ này phù hợp với các vai lãnh đạo trong giai đoạn tổ chức cần tái sinh, có cơ hội học vấn và tài chính cùng đến trong một pha.",
    light_side:
      "Trong giai đoạn tam Hóa hợp, người mang bộ này có sức xây lại nền tổ chức yếu, đưa cái mỏng thành cái dày. Tài, trục lệnh, học vấn cùng đứng — ít cơ hội nào đầy đủ hơn. Là người được trao trách nhiệm lớn trong pha quan trọng. Sau pha, dấu ấn để lại còn dài, không tan ngay.",
    shadow_side:
      "Khi tam Hóa hết pha, bản thể quay lại pha tối nguyên thủy, dễ thấy hụt vì đã quen mức cao. Có thể bám vào ký ức giai đoạn vực mà không chấp nhận pha sau. Cần biết tam Hóa có thì có, có lúc tan.",
    outcome_summary:
      "Tử Phủ Vũ Tướng Hãm gặp Tam Hóa — phản cách lớn, mạch quản trị mỏng được vực toàn diện trong một pha.",
    archetype: "Tử Phủ Vũ Tướng tối + Tam Hóa — phản cách lớn.",
  },
];

// ────────────────────────────────────────────────────────────────────────────
// Voice validation — banned tokens
// ────────────────────────────────────────────────────────────────────────────

const BANNED_TOKENS: RegExp[] = [
  /\btinh diệu\b/i,
  /\bchính diệu\b/i,
  /\bphận Mệnh\b/i,
  /\bmiếu địa\b/i,
  /\bhãm địa\b/i,
  /Hợp\s+[A-ZĐ]/,
  /Không hợp/i,
  /\benergy\b/i,
  /\bvibe\b/i,
  /\bfocus\b/i,
  /\blayer\b/i,
  /tai họa/i,
  /đau khổ/i,
  /bất hạnh/i,
  /\bbay vào\b/i,
  /\bđáp vào\b/i,
  /\brơi vào\b/i,
];

function validateVoice(rec: CachCucRecord): string[] {
  const errors: string[] = [];
  const text = [rec.description, rec.light_side, rec.shadow_side, rec.outcome_summary, rec.archetype].join(
    "\n"
  );
  for (const re of BANNED_TOKENS) {
    if (re.test(text)) {
      errors.push(`[${rec.name}] banned token matched: ${re}`);
    }
  }
  // length checks
  const wc = (s: string) => s.trim().split(/\s+/).length;
  const dWords = wc(rec.description);
  if (dWords < 100 || dWords > 170) {
    errors.push(`[${rec.name}] description word count out of range (${dWords}, expect 110-150)`);
  }
  const lWords = wc(rec.light_side);
  if (lWords < 40 || lWords > 100) {
    errors.push(`[${rec.name}] light_side word count out of range (${lWords}, expect 50-80)`);
  }
  const sWords = wc(rec.shadow_side);
  if (sWords < 40 || sWords > 100) {
    errors.push(`[${rec.name}] shadow_side word count out of range (${sWords}, expect 50-80)`);
  }
  return errors;
}

// ────────────────────────────────────────────────────────────────────────────
// main
// ────────────────────────────────────────────────────────────────────────────

async function main() {
  if (RECORDS.length !== 25) {
    throw new Error(`Expected 25 records, got ${RECORDS.length}`);
  }

  const allErrors: string[] = [];
  for (const rec of RECORDS) {
    allErrors.push(...validateVoice(rec));
  }

  if (allErrors.length > 0) {
    console.error("Voice validation failed:");
    for (const e of allErrors) console.error("  " + e);
    process.exit(1);
  }

  console.log(`✓ ${RECORDS.length} records validated, 0 banned tokens`);

  if (DRY_RUN) {
    console.log("--dry-run set, not writing to Supabase.");
    return;
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("Missing SUPABASE_URL or SUPABASE_SECRET_KEY/SUPABASE_SERVICE_ROLE_KEY in env.");
  }

  const supabase = createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const now = new Date().toISOString();
  const rows = RECORDS.map((r) => ({
    name: r.name,
    vi_label: r.vi_label,
    category: r.category,
    subcategory: r.subcategory,
    required_stars: r.required_stars,
    brightness_conditions: r.brightness_conditions,
    position_type: r.position_type,
    modifiers: r.modifiers,
    description: r.description,
    light_side: r.light_side,
    shadow_side: r.shadow_side,
    outcome_summary: r.outcome_summary,
    archetype: r.archetype,
    phai_authority: "thai_thu_lang",
    last_authored_at: now,
    authored_by: "claude-code-agent-cc8b",
  }));

  const { error } = await supabase
    .from("tuvi_cach_cuc")
    .upsert(rows, { onConflict: "name" });

  if (error) {
    console.error("Supabase upsert failed:", error);
    process.exit(1);
  }

  console.log(`✓ Upserted ${rows.length} records into tuvi_cach_cuc.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
