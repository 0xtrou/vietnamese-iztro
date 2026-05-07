#!/usr/bin/env -S npx tsx
/**
 * Migration 068 — Sprint 3 Batch CC5b: 30 cách cục vòng Trường Sinh + chính tinh × Nam Phái.
 *
 * Sprint 3 — seed `tuvi_cach_cuc` với cách cục giao thoa giữa 12 pha vòng
 * Trường Sinh và chính tinh / sát tinh / hung tinh đồng cung.
 *
 * Voice: register 30/70 (xem docs/voice-guide.md §3.1 + §4.1).
 *
 * Scope:
 *   Group B — pha sáng + chính tinh sáng (15 records):
 *     1. Trường Sinh + Tử Vi
 *     2. Trường Sinh + Thái Dương Miếu
 *     3. Đế Vượng + Tử Vi
 *     4. Đế Vượng + Thái Dương Miếu
 *     5. Lâm Quan + Vũ Khúc
 *     6. Lâm Quan + Thiên Phủ
 *     7. Quan Đới + Liêm Trinh
 *     8. Mộc Dục + Tham Lang
 *     9. Mộc Dục + Đào Hoa
 *    10. Trường Sinh + Thiên Đồng
 *    11. Đế Vượng + Vũ Khúc
 *    12. Trường Sinh + Thái Âm Miếu
 *    13. Lâm Quan + Thái Dương
 *    14. Đế Vượng + Thiên Phủ
 *    15. Quan Đới + Thiên Tướng
 *
 *   Group C — pha tối + sát/chính tối (15 records):
 *    16. Suy + Thái Dương Hãm
 *    17. Bệnh + Cự Môn
 *    18. Tử + Phá Quân
 *    19. Mộ + Thiên Lương
 *    20. Tuyệt + Thất Sát
 *    21. Thai + Tham Lang
 *    22. Dưỡng + Thiên Cơ
 *    23. Bệnh + Hỏa Tinh
 *    24. Tử + Kình Dương
 *    25. Mộ + Đà La
 *    26. Tuyệt + Hóa Kỵ
 *    27. Suy + Hóa Kỵ
 *    28. Bệnh + Linh Tinh
 *    29. Tử + Tang Môn
 *    30. Mộc Dục + Đào Hoa + Hỏa Tinh
 *
 * Mỗi record UPSERT theo column `name` (UNIQUE), populate:
 *   - vi_label, category='vong_truong_sinh', subcategory='pha_chinh_tinh'
 *   - required_stars[], brightness_conditions (jsonb, nếu có)
 *   - position_type='dong_cung'
 *   - branch_constraints (jsonb, nếu có)
 *   - description (NATURE only, 110-150 từ)
 *   - light_side, shadow_side (50-80 từ mỗi mặt)
 *   - outcome_summary, archetype, phai_authority='thai_thu_lang'
 *
 * Voice rules (HARD):
 *   - 30/70 register, NATURE only — pha (mùa) + chính tinh (tính sao) cộng hưởng
 *   - KHÔNG predict, KHÔNG outcome promise
 *   - KHÔNG: tinh diệu, chính diệu, phận Mệnh, miếu địa, hãm địa
 *   - KHÔNG: "Hợp X / Không hợp Y", phái compare
 *   - KHÔNG English, KHÔNG bay/đáp/rơi vào
 *   - KHÔNG predict (sẽ / chắc chắn / tất yếu), KHÔNG moralize (tai họa / đau khổ)
 *
 * Idempotent: re-run safe (UPSERT theo name).
 *
 * Usage:
 *   npx tsx scripts/apply-migration-068-cc5b-cach-cuc-vong-truong-sinh-chinh-tinh.ts --dry-run
 *   npx tsx scripts/apply-migration-068-cc5b-cach-cuc-vong-truong-sinh-chinh-tinh.ts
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

type Category = "vong_truong_sinh";
type Subcategory = "pha_chinh_tinh";
type PositionType = "dong_cung";

interface CachCucRecord {
  name: string;
  vi_label: string;
  category: Category;
  subcategory: Subcategory;
  required_stars: string[];
  brightness_conditions?: Record<string, string>;
  position_type: PositionType;
  branch_constraints?: { branches: string[] };
  description: string;
  light_side: string;
  shadow_side: string;
  outcome_summary: string;
  archetype: string;
}

// ────────────────────────────────────────────────────────────────────────────
// Group B — Pha sáng + chính tinh sáng (15 records)
// ────────────────────────────────────────────────────────────────────────────

const GROUP_B: CachCucRecord[] = [
  // 1. Trường Sinh + Tử Vi
  {
    name: "Truong Sinh + Tu Vi",
    vi_label: "Trường Sinh + Tử Vi",
    category: "vong_truong_sinh",
    subcategory: "pha_chinh_tinh",
    required_stars: ["Trường Sinh", "Tử Vi"],
    position_type: "dong_cung",
    description:
      "Trường Sinh là pha sinh mầm của vòng mười hai, ứng với mùa khởi nguyên có khí lên đều. Khi pha này gặp Tử Vi đồng cung, khí của trục chủ được đặt vào nền đang lên, hai luồng cộng hưởng theo hướng dựng. Tử Vi vốn cần nền vững để giữ vai chủ, Trường Sinh cấp cho Tử Vi chính cái nền ấy ở dạng nguyên sơ. Bản thể nghiêng về xây dựng từ gốc, có khí của người dựng việc lớn từ thuở chưa ai thấy. Mạch này thuận với các vai khởi đầu một đường dài: lập tổ chức, mở ngành, nhận trọng trách giữa giai đoạn nguyên sơ. Khí ổn, không vội, ưa nhịp dài.",
    light_side:
      "Khi cách cục thuận, người mang mạch này có khả năng nhận vai chủ ở giai đoạn đầu mà vẫn giữ được điềm đạm. Có nội lực để chờ việc lớn lên đều, không sốt ruột. Người xung quanh dễ tin vai trò, dễ giao trọng trách. Phù hợp với các vai sáng lập, người đầu tiên trong lĩnh vực mới.",
    shadow_side:
      "Khi cách cục thiếu trục hoặc bị áp lực sớm, mạch này dễ chuyển sang trạng thái ôm trọng trách quá sức tuổi, gánh nặng đến trước nội lực. Có thể chuyển thành kiêu ngầm, ngại học hỏi từ người thấp vai, hoặc giữ vai trò mà không có người đỡ phía sau.",
    outcome_summary:
      "Trường Sinh đặt nền nguyên sơ cho Tử Vi giữ vai chủ — mạch dựng nghiệp dài từ gốc.",
    archetype: "Pha sinh mầm + Đế tinh — mạch khởi nguyên có chủ.",
  },

  // 2. Trường Sinh + Thái Dương Miếu
  {
    name: "Truong Sinh + Thai Duong Mieu",
    vi_label: "Trường Sinh + Thái Dương sáng",
    category: "vong_truong_sinh",
    subcategory: "pha_chinh_tinh",
    required_stars: ["Trường Sinh", "Thái Dương"],
    brightness_conditions: { "Thái Dương": "Miếu" },
    position_type: "dong_cung",
    description:
      "Trường Sinh là pha sinh mầm có khí lên đều, Thái Dương ở vị sáng là quang minh đại lượng đang đứng giữa trời. Khi hai luồng cộng hưởng đồng cung, mầm vừa nhú đã được mặt trời rọi đầy, khí lan rộng ra ngoài. Bản thể nghiêng về biểu hiện công khai từ sớm: được nhìn thấy, được giao vai có ánh sáng, được mời nói trước đám đông khi tuổi còn nhỏ. Mạch này khó giấu mình, khó làm việc trong bóng. Phù hợp với các nghề có sân khấu, có quan trường, có vai trò công chúng. Khí của Thái Dương sáng giúp mạch Trường Sinh không trễ nhịp, không lụi giữa chừng vì có nguồn nhiệt nuôi liên tục.",
    light_side:
      "Khi cách cục thuận, người mang mạch này được nhìn thấy sớm, được tin tưởng giao vai có trọng lượng từ tuổi trẻ. Có khí ấm lan ra xung quanh, làm sáng không gian mình bước vào. Phù hợp với vai phát ngôn, dạy học, dẫn dắt cộng đồng, các công việc cần ánh sáng công khai và lòng nhân.",
    shadow_side:
      "Khi áp lực ánh nhìn quá sớm, mạch này dễ chuyển sang gồng vai, sợ tắt sáng, khó về vùng riêng tư. Có thể tỏa quá đà thành phô, hoặc kiệt vì giữ ánh sáng cho người khác mà quên nuôi nguồn nhiệt của mình.",
    outcome_summary:
      "Trường Sinh nuôi Thái Dương sáng — mạch tỏa từ sớm, được nhìn thấy giữa trời.",
    archetype: "Pha sinh mầm + Quý tinh sáng — mạch quang minh khởi đầu.",
  },

  // 3. Đế Vượng + Tử Vi
  {
    name: "De Vuong + Tu Vi",
    vi_label: "Đế Vượng + Tử Vi",
    category: "vong_truong_sinh",
    subcategory: "pha_chinh_tinh",
    required_stars: ["Đế Vượng", "Tử Vi"],
    position_type: "dong_cung",
    description:
      "Đế Vượng là pha đỉnh thịnh của vòng mười hai, ứng với mùa khí đầy không còn lên thêm. Tử Vi là trục chủ vốn ưa vị trí cao và nền vững. Khi hai luồng đồng cung, đỉnh khí cộng hưởng với trục chủ, tạo mạch đứng giữa thời điểm đẹp nhất của một đường dài. Bản thể nghiêng về vai trò dẫn dắt ở giai đoạn chín: ngồi vị cao, có sức ảnh hưởng lan rộng, có người vây quanh xin chỉ. Mạch này khó khởi đầu, khó lùi về sau, ưa giai đoạn quản trị đỉnh. Khí của Đế Vượng đẩy Tử Vi đến trạng thái rõ nhất, có thể nhìn thấy trục đứng vững, có thể nghe thấy lệnh đi xa.",
    light_side:
      "Khi cách cục thuận, người mang mạch này đứng vai chủ ở thời điểm chín, có quyền uy tự nhiên không cần phô. Lệnh ra có người nghe, vai trò có người công nhận. Phù hợp với các vị trí điều hành tổ chức lớn ở giai đoạn ổn định, các vai dẫn dắt thế hệ.",
    shadow_side:
      "Khi đỉnh khí đến quá sớm hoặc kéo quá lâu, mạch này dễ chuyển sang trạng thái ngại bước xuống, ngại trao quyền. Có thể bám vai, không cho thế hệ sau đi lên. Trong quan hệ thân mật, dễ giữ tư thế chủ, khó về ngang hàng.",
    outcome_summary:
      "Đế Vượng đẩy Tử Vi đến đỉnh — mạch ngồi vai chủ giữa giai đoạn chín.",
    archetype: "Pha đỉnh thịnh + Đế tinh — mạch quản trị đỉnh.",
  },

  // 4. Đế Vượng + Thái Dương Miếu
  {
    name: "De Vuong + Thai Duong Mieu",
    vi_label: "Đế Vượng + Thái Dương sáng",
    category: "vong_truong_sinh",
    subcategory: "pha_chinh_tinh",
    required_stars: ["Đế Vượng", "Thái Dương"],
    brightness_conditions: { "Thái Dương": "Miếu" },
    position_type: "dong_cung",
    description:
      "Đế Vượng là pha đỉnh thịnh, Thái Dương ở vị sáng là quang minh đứng giữa trời. Khi hai luồng đồng cung, mặt trời đứng đúng giờ ngọ trên đỉnh núi, khí tỏa ra bốn phía không bị che. Bản thể nghiêng về vai có ánh sáng công khai ở giai đoạn chín: nói có người nghe khắp nơi, đi đến đâu được nhận ra, lời ra có sức nuôi và sức soi. Mạch này phù hợp với các vai trí lãnh đạo tinh thần, người dẫn dắt cộng đồng lớn, các nghề kết hợp quyền uy với lòng nhân. Khí của Đế Vượng cho Thái Dương đủ độ chín, không còn pha non, không còn pha tắt. Đây là mạch ánh sáng đứng đúng vị, đúng giờ.",
    light_side:
      "Khi cách cục thuận, người mang mạch này tỏa rộng mà vẫn ấm, không lóa. Quyền uy có lòng nhân kèm, mệnh lệnh có ánh sáng đỡ. Phù hợp với vai dẫn dắt cộng đồng lớn, lãnh đạo có tầm nhìn dài, người nói ra điều người khác nhớ qua đời.",
    shadow_side:
      "Khi giai đoạn đỉnh kéo quá lâu, mạch này dễ chuyển sang ánh sáng quá gắt, đốt người gần. Có thể chiếu rọi quá đà thành kiểm soát, ánh nhìn không cho ai có vùng tối riêng. Mỏi nguồn nhiệt vì phải tỏa liên tục.",
    outcome_summary:
      "Đế Vượng cho Thái Dương sáng đứng đúng giờ — mạch ánh sáng đỉnh.",
    archetype: "Pha đỉnh thịnh + Quý tinh sáng — mạch quang minh đỉnh.",
  },

  // 5. Lâm Quan + Vũ Khúc
  {
    name: "Lam Quan + Vu Khuc",
    vi_label: "Lâm Quan + Vũ Khúc",
    category: "vong_truong_sinh",
    subcategory: "pha_chinh_tinh",
    required_stars: ["Lâm Quan", "Vũ Khúc"],
    position_type: "dong_cung",
    description:
      "Lâm Quan là pha đến chức của vòng mười hai, ứng với mùa nhận vai có thẩm quyền. Vũ Khúc là tài tinh có khí quyết đoán, lưỡi sắc, đường thẳng. Khi hai luồng đồng cung, người vừa đến chức đã mang theo lưỡi quyết: nhận vai và xử việc gọn. Bản thể nghiêng về các vai trí có thẩm quyền tài chính hoặc kỷ luật: kế toán trưởng, thủ kho, sĩ quan, người ký duyệt, người chốt giao dịch. Mạch này ưa môi trường có biên rõ, có chuẩn cứng, có cán cân để cân đo. Khí Vũ Khúc làm cho Lâm Quan không lưỡng lự khi nhận vai, lệnh ra dứt khoát. Khí Lâm Quan cho Vũ Khúc nền chính danh để dùng lưỡi.",
    light_side:
      "Khi cách cục thuận, người mang mạch này nhận vai và xử việc trong cùng một động tác, không lưỡng lự. Có khí của người ký duyệt mà không tay run, có khả năng cắt việc bừa bãi và giữ kỷ luật. Phù hợp với các vai có thẩm quyền tài chính, có trách nhiệm chốt.",
    shadow_side:
      "Khi cách cục thiếu cát tinh điều hòa, mạch này dễ chuyển sang lạnh, dùng lưỡi quá nhanh trước khi nghe đủ. Có thể cắt cả người thân bằng tiêu chuẩn công việc, mang khí công sở về nhà, để nguyên tắc đè cảm xúc.",
    outcome_summary:
      "Lâm Quan cho Vũ Khúc nền chính danh — mạch nhận vai cùng lúc với lưỡi quyết.",
    archetype: "Pha đến chức + Tài tinh quyết đoán — mạch thẩm quyền sắc.",
  },

  // 6. Lâm Quan + Thiên Phủ
  {
    name: "Lam Quan + Thien Phu",
    vi_label: "Lâm Quan + Thiên Phủ",
    category: "vong_truong_sinh",
    subcategory: "pha_chinh_tinh",
    required_stars: ["Lâm Quan", "Thiên Phủ"],
    position_type: "dong_cung",
    description:
      "Lâm Quan là pha đến chức, Thiên Phủ là kho lớn có khí giữ và phân phát. Khi hai luồng đồng cung, người đến chức đứng ngay cạnh kho: nhận vai cùng với trách nhiệm trông giữ tài sản chung. Bản thể nghiêng về các vai trông kho, quản tài sản, người giữ quỹ, người phân phát phúc lợi, các nghề có yếu tố quản trị tài nguyên dài hạn. Mạch này không phát đột biến, ưa nhịp đều, ưa quy trình kiểm kê chặt. Khí Thiên Phủ cho Lâm Quan chiều sâu — không chỉ nhận vai mà còn biết kho có gì, khi nào nên mở, khi nào nên giữ. Khí Lâm Quan cho Thiên Phủ tính chính danh — kho có người trông được công nhận, không còn là kho không người.",
    light_side:
      "Khi cách cục thuận, người mang mạch này có khí của người trông kho được tin: tài sản chung an toàn, người dưới biết phần mình được giữ. Phù hợp với các vai quản trị quỹ, ngân hàng, bảo hiểm, hành chính công, các vai cần lòng tin dài hạn.",
    shadow_side:
      "Khi cách cục thiếu trục, mạch này dễ chuyển sang trạng thái ki bo, giữ kho quá chặt, không mở khi cần. Có thể chuyển sang nghi ngờ người khác động đến phần mình giữ, làm việc theo quy trình đến mức không còn linh hoạt.",
    outcome_summary:
      "Lâm Quan cho Thiên Phủ tính chính danh — mạch trông kho có vai và có lòng tin.",
    archetype: "Pha đến chức + Khố tinh — mạch quản trị tài nguyên.",
  },

  // 7. Quan Đới + Liêm Trinh
  {
    name: "Quan Doi + Liem Trinh",
    vi_label: "Quan Đới + Liêm Trinh",
    category: "vong_truong_sinh",
    subcategory: "pha_chinh_tinh",
    required_stars: ["Quan Đới", "Liêm Trinh"],
    position_type: "dong_cung",
    description:
      "Quan Đới là pha đeo đai của vòng mười hai, ứng với mùa chuẩn bị nhận vai có nghi thức. Liêm Trinh là sao có hai mặt: kỷ luật cứng và đam mê sâu, có khí của người tu giới và người mê đắm cùng lúc. Khi hai luồng đồng cung, người đang thắt đai để nhận vai mang theo cả hai mặt ấy: bên ngoài chỉnh tề, bên trong còn nóng. Bản thể nghiêng về các vai trí có nghi thức và có nguyên tắc, kèm theo một dòng đam mê được kỷ luật giữ lại: pháp lý, an ninh, nghệ thuật có khuôn, các nghề đòi hỏi vẻ ngoài chỉnh chu nhưng nội tâm sâu. Mạch này cần cả hai mặt cùng lên đều, không lệch về phía cứng hoặc phía mê.",
    light_side:
      "Khi cách cục cân, người mang mạch này có vẻ ngoài chỉnh chu, nói năng có khuôn, nhưng bên trong giữ một ngọn lửa riêng — đó là nguồn động lực dài hạn. Phù hợp với các vai có nghi thức, có thẩm mỹ, có kỷ luật cá nhân cao.",
    shadow_side:
      "Khi cách cục lệch, mạch này dễ chuyển sang trạng thái cứng bên ngoài, mê bên trong mà không ai biết. Có thể giấu một dòng đam mê quá lâu đến mức nó bùng ra phá khuôn. Hoặc ngược lại, kỷ luật đè đam mê đến mức khô tâm.",
    outcome_summary:
      "Quan Đới cho Liêm Trinh khuôn nghi thức — mạch chỉnh chu giữ lửa riêng.",
    archetype: "Pha đeo đai + Tù tinh — mạch nghi thức có dòng ngầm.",
  },

  // 8. Mộc Dục + Tham Lang
  {
    name: "Moc Duc + Tham Lang",
    vi_label: "Mộc Dục + Tham Lang",
    category: "vong_truong_sinh",
    subcategory: "pha_chinh_tinh",
    required_stars: ["Mộc Dục", "Tham Lang"],
    position_type: "dong_cung",
    description:
      "Mộc Dục là pha rửa tinh khôi của vòng mười hai, ứng với mùa thân mới còn ướt sương. Tham Lang là sao có khí khao khát và đào hoa, dòng nước chảy xiết. Khi hai luồng đồng cung, người vừa rửa thân đã mang theo ham muốn lớn: cơ thể mới, mắt mở, tâm chưa đặt được mà dòng đã chảy. Bản thể nghiêng về các vai có thẩm mỹ, có sức hút thân thể, có khao khát trải nghiệm rộng: nghệ thuật biểu diễn, thời trang, ngành làm đẹp, các công việc đòi hỏi sự tươi mới và sức cuốn. Mạch này ưa môi trường có không gian thử, có nhiều người để gặp. Cần kỷ luật bên ngoài để dòng không tràn bờ, vì khí Tham Lang ở pha Mộc Dục chảy mạnh.",
    light_side:
      "Khi cách cục thuận, người mang mạch này có sức hút tự nhiên, có khả năng làm mới không gian xung quanh, có khao khát đẩy mình đi xa. Phù hợp với các vai sáng tạo, biểu diễn, ngành làm đẹp, các công việc cần sự tươi mới liên tục.",
    shadow_side:
      "Khi cách cục thiếu trục giữ, mạch này dễ chuyển sang trạng thái khao khát không đậu, đam mê tràn bờ, đào hoa thành rối. Có thể chạy theo trải nghiệm mới đến mức không xây được nền sâu, các quan hệ thân mật khó giữ dài.",
    outcome_summary:
      "Mộc Dục cho Tham Lang dòng tươi mới — mạch khao khát có sức hút.",
    archetype: "Pha rửa tinh khôi + Đào hoa tinh — mạch tươi mới có dòng.",
  },

  // 9. Mộc Dục + Đào Hoa
  {
    name: "Moc Duc + Dao Hoa",
    vi_label: "Mộc Dục + Đào Hoa",
    category: "vong_truong_sinh",
    subcategory: "pha_chinh_tinh",
    required_stars: ["Mộc Dục", "Đào Hoa"],
    position_type: "dong_cung",
    description:
      "Mộc Dục là pha rửa tinh khôi, Đào Hoa là sao có khí của hoa nở giữa mùa xuân, sức cuốn nhẹ và đẹp. Khi hai luồng đồng cung, người vừa rửa thân đã mang theo dáng hoa: nét tươi, mắt sáng, không khí xung quanh dễ chịu. Bản thể nghiêng về các vai có sức hút thẩm mỹ tự nhiên, không cần cố tình: gương mặt được nhìn, lời nói được nghe, dáng đi được nhớ. Mạch này phù hợp với các nghề có yếu tố hình ảnh, làm chủ không gian giao tiếp, đón khách, các công việc đòi hỏi sự duyên dáng. Khí của Đào Hoa ở pha Mộc Dục là khí của thanh xuân, không chuyển sang đam mê đậm như Tham Lang, nhẹ hơn, sạch hơn, nhưng vẫn cuốn người gần.",
    light_side:
      "Khi cách cục thuận, người mang mạch này có duyên tự nhiên, không cần phô. Tạo cảm giác dễ chịu trong giao tiếp, được người khác muốn gần. Phù hợp với các vai trí làm cầu nối, đón khách, các nghề thẩm mỹ nhẹ, công việc cần sự duyên dáng có chừng.",
    shadow_side:
      "Khi cách cục thiếu trục, mạch này dễ chuyển sang trạng thái phụ thuộc vào ánh nhìn người khác, đo giá trị mình qua sức hút. Có thể tiêu hao nội lực vì phải giữ vẻ ngoài, hoặc bị nhiều mối quan tâm cùng lúc làm rối tâm.",
    outcome_summary:
      "Mộc Dục cho Đào Hoa dáng thanh xuân — mạch duyên nhẹ tự nhiên.",
    archetype: "Pha rửa tinh khôi + Đào hoa nhẹ — mạch duyên giao tiếp.",
  },

  // 10. Trường Sinh + Thiên Đồng
  {
    name: "Truong Sinh + Thien Dong",
    vi_label: "Trường Sinh + Thiên Đồng",
    category: "vong_truong_sinh",
    subcategory: "pha_chinh_tinh",
    required_stars: ["Trường Sinh", "Thiên Đồng"],
    position_type: "dong_cung",
    description:
      "Trường Sinh là pha sinh mầm có khí lên đều, Thiên Đồng là phúc tinh có khí hài hòa và mềm. Khi hai luồng đồng cung, mầm vừa nhú gặp đất ấm, không có gió cắt, không có sương lạnh. Bản thể nghiêng về các vai có khí dễ chịu, có lòng nhân tự nhiên, được người xung quanh ưa từ nhỏ: trẻ con tin, người lớn quý, đồng nghiệp dễ gần. Mạch này phù hợp với các nghề chăm sóc, dịch vụ, giáo dục mầm non, các công việc đòi hỏi không khí ấm. Khí của Thiên Đồng ở pha Trường Sinh là khí phúc đức nhẹ, có sự chậm rãi của người không vội đi đến đâu, biết tận hưởng từng đoạn nhỏ. Cần cát tinh hỗ trợ để mạch không trễ nhịp khi gặp việc cứng.",
    light_side:
      "Khi cách cục thuận, người mang mạch này có không khí dễ chịu lan ra xung quanh, làm dịu các tình huống căng. Có khả năng giữ phúc trong gia đình, nuôi dưỡng quan hệ dài. Phù hợp với các vai chăm sóc, dịch vụ ấm, các nghề cần kiên nhẫn dài.",
    shadow_side:
      "Khi cách cục thiếu trục cứng, mạch này dễ chuyển sang thụ động, ngại quyết, trốn việc khó. Có thể quá ham nhịp êm đến mức bỏ qua cơ hội thử thách, hoặc né mặt nặng nề trong mọi hoàn cảnh.",
    outcome_summary:
      "Trường Sinh cho Thiên Đồng nền ấm — mạch phúc đức khởi đầu nhẹ.",
    archetype: "Pha sinh mầm + Phúc tinh — mạch ấm dịu.",
  },

  // 11. Đế Vượng + Vũ Khúc
  {
    name: "De Vuong + Vu Khuc",
    vi_label: "Đế Vượng + Vũ Khúc",
    category: "vong_truong_sinh",
    subcategory: "pha_chinh_tinh",
    required_stars: ["Đế Vượng", "Vũ Khúc"],
    position_type: "dong_cung",
    description:
      "Đế Vượng là pha đỉnh thịnh, Vũ Khúc là tài tinh có khí quyết đoán và lưỡi sắc. Khi hai luồng đồng cung, lưỡi quyết đứng ở đỉnh khí, đường cắt rõ ràng và lệnh ký có sức nặng. Bản thể nghiêng về các vai có thẩm quyền tài chính ở giai đoạn chín: tổng giám đốc tài chính, người đứng đầu kho lớn, sĩ quan cấp cao, các vai có quyền chốt cuối. Mạch này ưa môi trường có biên rất rõ, có chuẩn cứng đến mức ai cũng biết, có hệ thống đủ lớn để lưỡi cắt không trượt. Khí Đế Vượng cho Vũ Khúc đỉnh sức mạnh — không còn lưỡng lự, không còn dò đường. Mỗi quyết định đi kèm trọng lượng đỉnh, không thể rút lại dễ.",
    light_side:
      "Khi cách cục thuận, người mang mạch này có khả năng đứng vai chốt cuối ở các giai đoạn quan trọng, tay không run, lệnh ra có người nghe. Phù hợp với các vai trí điều hành tài chính cấp cao, các nghề đòi hỏi quyết đoán dứt khoát ở thời điểm chín.",
    shadow_side:
      "Khi đỉnh khí kéo quá lâu, mạch này dễ chuyển sang lạnh, lưỡi cắt cả người gần. Có thể đo mọi quan hệ bằng cán cân tài chính, không còn vùng cảm xúc riêng. Khó về ngang hàng với người không cùng vai.",
    outcome_summary:
      "Đế Vượng đẩy Vũ Khúc đến đỉnh — mạch thẩm quyền tài chính cấp chín.",
    archetype: "Pha đỉnh thịnh + Tài tinh sắc — mạch quyết đoán đỉnh.",
  },

  // 12. Trường Sinh + Thái Âm Miếu
  {
    name: "Truong Sinh + Thai Am Mieu",
    vi_label: "Trường Sinh + Thái Âm sáng",
    category: "vong_truong_sinh",
    subcategory: "pha_chinh_tinh",
    required_stars: ["Trường Sinh", "Thái Âm"],
    brightness_conditions: { "Thái Âm": "Miếu" },
    position_type: "dong_cung",
    description:
      "Trường Sinh là pha sinh mầm có khí lên đều, Thái Âm ở vị sáng là dòng nuôi dưỡng âm thầm có ánh trăng đủ tỏ. Khi hai luồng đồng cung, mầm vừa nhú đã được dòng nước trong và ánh trăng nuôi: lớn lên trong môi trường được chăm, được ấp ủ. Bản thể nghiêng về các vai có chiều sâu nuôi dưỡng, có khả năng tích tụ tài sản qua nhiều giai đoạn nhỏ, có sự kiên nhẫn dài. Mạch này phù hợp với các nghề có yếu tố lưu giữ, sưu tầm, viết lách, các công việc đòi hỏi nội tâm sâu và quan sát tinh. Khí Thái Âm sáng cho Trường Sinh đường nước rõ — biết nguồn từ đâu, biết dòng chảy đến đâu. Khí Trường Sinh cho Thái Âm nền sạch để dòng không bị cản từ đầu.",
    light_side:
      "Khi cách cục thuận, người mang mạch này có khí dịu, có khả năng tích lũy bền vững, có nội tâm sâu được nuôi từ nhỏ. Phù hợp với các vai có chiều sâu, viết lách, nghệ thuật tinh tế, các công việc cần kiên nhẫn dài.",
    shadow_side:
      "Khi cách cục thiếu trục, mạch này dễ chuyển sang trạng thái nội tâm quá đậm, sống trong dòng riêng đến mức tách khỏi người khác. Có thể ôm cảm xúc cũ quá lâu, khó buông giai đoạn đã qua.",
    outcome_summary:
      "Trường Sinh cho Thái Âm sáng dòng nuôi từ gốc — mạch tích lũy có chiều sâu.",
    archetype: "Pha sinh mầm + Phú tinh sáng — mạch nuôi dưỡng dài hạn.",
  },

  // 13. Lâm Quan + Thái Dương
  {
    name: "Lam Quan + Thai Duong",
    vi_label: "Lâm Quan + Thái Dương",
    category: "vong_truong_sinh",
    subcategory: "pha_chinh_tinh",
    required_stars: ["Lâm Quan", "Thái Dương"],
    position_type: "dong_cung",
    description:
      "Lâm Quan là pha đến chức, Thái Dương là sao có khí quang minh đại lượng. Khi hai luồng đồng cung, người nhận vai bước ra trước ánh sáng công khai: được giao trọng trách giữa nơi nhiều người nhìn. Bản thể nghiêng về các vai có thẩm quyền công khai, có sân khấu, có quan trường: lãnh đạo cơ quan công, người dẫn dắt cộng đồng, các vai có phát ngôn chính thức. Mạch này khó làm việc giấu, khó nhận vai trong bóng. Khí Thái Dương cho Lâm Quan ánh sáng đỡ vai — vai trò không chỉ có tên mà còn có sức ảnh hưởng tỏa ra. Khí Lâm Quan cho Thái Dương chính danh — ánh sáng có vai trò chính thức để chiếu, không chỉ là quang khí lan suông.",
    light_side:
      "Khi cách cục thuận, người mang mạch này nhận vai có sức ảnh hưởng công khai từ sớm, lời nói có trọng lượng, được cộng đồng tin. Phù hợp với các vai lãnh đạo công, người phát ngôn chính thức, các nghề kết hợp thẩm quyền với ánh sáng.",
    shadow_side:
      "Khi áp lực ánh nhìn quá nặng, mạch này dễ chuyển sang gồng vai vì sợ tắt sáng. Có thể tỏa quá đà thành phô, hoặc đặt vai trò công khai lên trên đời sống riêng đến mức không còn vùng tối để nghỉ.",
    outcome_summary:
      "Lâm Quan cho Thái Dương vai chính danh — mạch thẩm quyền công khai.",
    archetype: "Pha đến chức + Quý tinh — mạch quan trường có ánh sáng.",
  },

  // 14. Đế Vượng + Thiên Phủ
  {
    name: "De Vuong + Thien Phu",
    vi_label: "Đế Vượng + Thiên Phủ",
    category: "vong_truong_sinh",
    subcategory: "pha_chinh_tinh",
    required_stars: ["Đế Vượng", "Thiên Phủ"],
    position_type: "dong_cung",
    description:
      "Đế Vượng là pha đỉnh thịnh, Thiên Phủ là kho lớn có khí giữ và phân phát. Khi hai luồng đồng cung, kho đứng ở đỉnh: tài sản chung đầy, người trông kho có vai vững nhất, không còn lo kho rỗng hay người không chính danh. Bản thể nghiêng về các vai trí quản trị tài nguyên ở giai đoạn chín: chủ tịch quỹ lớn, người đứng đầu hệ thống tài chính, các vai có trách nhiệm dài hạn với tài sản chung. Mạch này phù hợp với các nghề có quy mô lớn, hệ thống ổn định, có chuẩn kiểm kê chặt. Khí Đế Vượng cho Thiên Phủ độ vững nhất — kho không còn rủi ro thiếu, không còn nghi ngờ về người trông. Mỗi quyết định mở kho đi kèm trách nhiệm dài, không vội.",
    light_side:
      "Khi cách cục thuận, người mang mạch này có khả năng giữ tài sản lớn qua nhiều giai đoạn, có khí của người trông quỹ được tin trọn đời. Phù hợp với các vai quản trị quỹ lớn, ngân hàng, bảo hiểm, các vai có trách nhiệm dài hạn.",
    shadow_side:
      "Khi cách cục thiếu trục, mạch này dễ chuyển sang giữ kho quá chặt, ngại mở khi cần. Có thể chuyển sang bảo thủ, không cho thế hệ sau tiếp cận tài nguyên, hoặc đo mọi quan hệ bằng giá trị kho.",
    outcome_summary:
      "Đế Vượng cho Thiên Phủ độ vững đỉnh — mạch quản trị tài nguyên chín.",
    archetype: "Pha đỉnh thịnh + Khố tinh — mạch trông kho cấp đỉnh.",
  },

  // 15. Quan Đới + Thiên Tướng
  {
    name: "Quan Doi + Thien Tuong",
    vi_label: "Quan Đới + Thiên Tướng",
    category: "vong_truong_sinh",
    subcategory: "pha_chinh_tinh",
    required_stars: ["Quan Đới", "Thiên Tướng"],
    position_type: "dong_cung",
    description:
      "Quan Đới là pha đeo đai có khí chuẩn bị nghi thức, Thiên Tướng là phụ tá tinh có khí hỗ trợ trục chủ và giữ ấn. Khi hai luồng đồng cung, người thắt đai bên cạnh người ký ấn: vai phụ tá có nghi thức, có khuôn lễ, có sự chỉnh chu trong hành xử. Bản thể nghiêng về các vai trí đứng cạnh người chủ, làm cầu nối, soạn thảo văn bản chính thức, đại diện trong nghi lễ: thư ký cấp cao, chánh văn phòng, người làm lễ, các vai trợ lý có thẩm quyền. Mạch này ưa môi trường có cấu trúc rõ, có hệ thống quy củ, có người chủ để tựa vào. Khí Thiên Tướng cho Quan Đới chiều sâu vai phụ tá — không chỉ chỉnh chu hình thức mà còn giữ được ấn tin của trục chủ.",
    light_side:
      "Khi cách cục thuận, người mang mạch này là phụ tá đáng tin của người chủ, có khả năng giữ nghi thức và truyền đúng tinh thần của vai chính. Phù hợp với các vai cố vấn, thư ký cấp cao, người đại diện trong nghi lễ chính thức.",
    shadow_side:
      "Khi cách cục thiếu trục chủ vững, mạch này dễ chuyển sang trạng thái phụ thuộc, không có vai chính của riêng mình. Có thể giữ khuôn lễ quá chặt đến mức không còn linh hoạt, hoặc đứng cạnh người sai trục mà vẫn tròn vai phụ.",
    outcome_summary:
      "Quan Đới cho Thiên Tướng nghi thức tựa trục — mạch phụ tá có khuôn.",
    archetype: "Pha đeo đai + Ấn tinh — mạch trợ thủ chỉnh chu.",
  },
];

// ────────────────────────────────────────────────────────────────────────────
// Group C — Pha tối + sát/chính tối (15 records)
// ────────────────────────────────────────────────────────────────────────────

const GROUP_C: CachCucRecord[] = [
  // 16. Suy + Thái Dương Hãm
  {
    name: "Suy + Thai Duong Ham",
    vi_label: "Suy + Thái Dương tối",
    category: "vong_truong_sinh",
    subcategory: "pha_chinh_tinh",
    required_stars: ["Suy", "Thái Dương"],
    brightness_conditions: { "Thái Dương": "Hãm" },
    position_type: "dong_cung",
    description:
      "Suy là pha giảm khí của vòng mười hai, ứng với mùa nắng tắt dần. Thái Dương ở vị tối là mặt trời lặn về phương tây, ánh sáng yếu. Khi hai luồng đồng cung, ánh sáng giảm thêm một bậc nữa, không còn đủ độ để soi đường rõ. Bản thể nghiêng về các vai làm việc sau hậu trường, ưa sự yên tĩnh. Có khí của người tỏa âm thầm, không cố thu hút ánh nhìn. Mạch này không phải tàn lụi mà là chuyển vào nhịp chậm, tỏa qua chiều sâu chứ không qua bề mặt. Khí của Thái Dương vẫn còn, chỉ là không còn ở vị đỉnh — phù hợp với các giai đoạn nội quan, các vai trí cố vấn lặng, các công việc đòi hỏi sự kiên nhẫn dài và không cần ai vỗ tay.",
    light_side:
      "Khi cách cục thuận và có cát tinh điều hòa, người mang mạch này tỏa qua chiều sâu thay vì sân khấu. Có khả năng làm việc dài trong yên tĩnh, không cần ánh nhìn để tự nuôi. Phù hợp với cố vấn riêng, viết lách độc lập, các vai sau hậu trường có giá trị lâu dài.",
    shadow_side:
      "Khi áp lực phải tỏa ra ngoài, mạch này dễ chuyển sang u sầu, cảm thấy mình vô hình, ngại đứng trước người khác. Có thể giấu mình quá lâu đến mức người xung quanh không nhận ra giá trị thật, hoặc nghi ngờ chính nội lực của mình.",
    outcome_summary:
      "Suy cho Thái Dương vị tối nhịp chậm — mạch tỏa qua chiều sâu sau hậu trường.",
    archetype: "Pha giảm + Quý tinh tối — mạch nội quan.",
  },

  // 17. Bệnh + Cự Môn
  {
    name: "Benh + Cu Mon",
    vi_label: "Bệnh + Cự Môn",
    category: "vong_truong_sinh",
    subcategory: "pha_chinh_tinh",
    required_stars: ["Bệnh", "Cự Môn"],
    position_type: "dong_cung",
    description:
      "Bệnh là pha mệt của vòng mười hai, ứng với mùa khí yếu cần nghỉ. Cự Môn là sao có khí của lời và bóng, miệng mở dễ thành thị phi khi không có ánh sáng đỡ. Khi hai luồng đồng cung, lời ra ở giai đoạn nội lực thấp, dễ thiếu trọng lượng, dễ bị hiểu sai. Bản thể nghiêng về các giai đoạn cần lui về im lặng, ít dùng lời, tránh tranh luận công khai. Mạch này không phải khuyên im suốt đời, mà là khuyên giữ lời cho thời điểm có ánh sáng đỡ. Khi pha Bệnh đi qua, lời trở lại sức nặng. Cần kỷ luật giữ miệng trong giai đoạn này, vì khí Cự Môn không có nguồn nhiệt nuôi dễ chuyển thành than van, đa nghi, vu cáo bản thân.",
    light_side:
      "Khi nhận biết được nhịp này, người mang mạch dùng giai đoạn pha Bệnh để học cách giữ lời, lắng nghe nhiều hơn nói. Có thể chuyển khí Cự Môn vào việc viết riêng tư, ghi chép suy ngẫm, các hình thức biểu đạt không cần khán giả ngay.",
    shadow_side:
      "Khi không nhận biết, mạch này dễ chuyển sang than van liên miên, đa nghi, dễ vướng tranh cãi mệt mỏi. Có thể nói nhiều khi nội lực yếu, lời ra không thuyết phục, dẫn đến hiểu lầm kéo dài và quan hệ rạn.",
    outcome_summary:
      "Bệnh hạ khí Cự Môn — mạch lời cần giữ qua giai đoạn yếu nguồn.",
    archetype: "Pha mệt + Ám tinh — mạch lời cần lui.",
  },

  // 18. Tử + Phá Quân
  {
    name: "Tu + Pha Quan",
    vi_label: "Tử + Phá Quân",
    category: "vong_truong_sinh",
    subcategory: "pha_chinh_tinh",
    required_stars: ["Tử", "Phá Quân"],
    position_type: "dong_cung",
    description:
      "Tử là pha chuyển hóa của vòng mười hai, ứng với mùa cái cũ kết thúc để cái mới đến. Phá Quân là sao có khí đập vỡ và làm lại, khó giữ nguyên trạng. Khi hai luồng đồng cung, hai khí cùng hướng về phía buông cái cũ: một bên kết thúc tự nhiên, một bên đập tan chủ động. Bản thể nghiêng về các giai đoạn chuyển đổi lớn — kết thúc một chương để mở chương khác. Mạch này không phải tàn phá mà là tái sinh có tiến trình. Cần kỷ luật để buông đúng cái cần buông, không buông cả nền. Phù hợp với các giai đoạn chuyển nghề, dời nhà, kết thúc một chu kỳ dài. Khí Phá Quân ở pha Tử cộng hưởng theo hướng dứt — nhanh và rõ, không kéo dài thương tiếc.",
    light_side:
      "Khi nhận biết được nhịp, người mang mạch dùng giai đoạn này để buông cái không còn phục vụ mình, làm lại từ nền sạch hơn. Có khả năng chấp nhận kết thúc mà không bám, mở ra chương mới có chiều sâu hơn chương cũ.",
    shadow_side:
      "Khi không nhận biết, mạch này dễ chuyển sang tàn phá không kiểm soát, đập cả những thứ còn dùng được. Có thể buông quan hệ thân mật trong cơn xúc động, hoặc kết thúc một giai đoạn quá đột ngột mà không có người đỡ.",
    outcome_summary:
      "Tử cộng hưởng Phá Quân — mạch chuyển hóa qua kết thúc và làm lại.",
    archetype: "Pha chuyển hóa + Phá tinh — mạch tái sinh.",
  },

  // 19. Mộ + Thiên Lương
  {
    name: "Mo + Thien Luong",
    vi_label: "Mộ + Thiên Lương",
    category: "vong_truong_sinh",
    subcategory: "pha_chinh_tinh",
    required_stars: ["Mộ", "Thiên Lương"],
    position_type: "dong_cung",
    description:
      "Mộ là pha tích trữ của vòng mười hai, ứng với mùa cất giữ vào kho sâu. Thiên Lương là sao có khí che chở và quan sát, có chiều dài đời người. Khi hai luồng đồng cung, người che chở đứng ở mùa cất giữ: tích lũy kinh nghiệm, lưu giữ các bài học cho thế hệ sau, có khí của người già làng giữ phong tục. Bản thể nghiêng về các vai trí cố vấn dài hạn, người ghi chép lịch sử gia đình, các nghề có yếu tố bảo tồn. Mạch này khó đứng giữa các giai đoạn vận động nhanh, ưa nhịp chậm để tích thấm. Khí Thiên Lương ở pha Mộ chuyển sang sâu hơn — không còn che chở nóng, mà che chở qua việc lưu giữ. Cần kỷ luật để không chỉ tích trữ mà còn truyền lại đúng người.",
    light_side:
      "Khi cách cục thuận, người mang mạch này là người giữ phong tục, giữ ký ức gia đình, có khả năng cố vấn dài hạn cho thế hệ sau. Phù hợp với các vai bảo tồn văn hóa, viết sử gia đình, các công việc đòi hỏi chiều dài quan sát.",
    shadow_side:
      "Khi cách cục thiếu trục, mạch này dễ chuyển sang trạng thái sống trong quá khứ, không cập nhật. Có thể tích trữ quá nhiều bài học cũ đến mức không cho phép thế hệ sau làm khác, hoặc giữ ký ức tổn thương quá lâu.",
    outcome_summary:
      "Mộ cho Thiên Lương kho sâu — mạch giữ ký ức và truyền lại.",
    archetype: "Pha tích trữ + Ấm tinh — mạch bảo tồn.",
  },

  // 20. Tuyệt + Thất Sát
  {
    name: "Tuyet + That Sat",
    vi_label: "Tuyệt + Thất Sát",
    category: "vong_truong_sinh",
    subcategory: "pha_chinh_tinh",
    required_stars: ["Tuyệt", "Thất Sát"],
    position_type: "dong_cung",
    description:
      "Tuyệt là pha đứt của vòng mười hai, ứng với mùa khí gãy hẳn không còn nối. Thất Sát là sao có khí chiến đấu, lưỡi sắc, không lùi. Khi hai luồng đồng cung, khí chiến đấu đứng ở mùa đứt: trận đánh ở giai đoạn không còn đường lùi. Bản thể nghiêng về các giai đoạn cực đoan — phải dứt khoát một lần để qua. Mạch này không phải về cái chết, mà về sự cắt đứt cần thiết với cái không còn phục vụ mình. Cần kỷ luật cao để cắt đúng nhánh, không cắt cả gốc. Phù hợp với các giai đoạn buộc phải làm điều khó: rời tổ chức cũ, kết thúc quan hệ độc hại, khởi nghiệp khi không còn đường khác. Khí Thất Sát ở pha Tuyệt là khí của người chiến binh đứng giữa cánh đồng trống, một mình quyết.",
    light_side:
      "Khi nhận biết, người mang mạch dùng giai đoạn này để cắt đúng cái cần cắt, mở ra chương mới có nền sạch. Có nội lực để đối diện với khúc gãy mà không tan, có khí của người dám đứng một mình khi cần.",
    shadow_side:
      "Khi không nhận biết, mạch này dễ chuyển sang sát khí không định hướng, cắt cả những thứ vẫn còn giá trị. Có thể đẩy người thân ra xa trong cơn quyết liệt, hoặc đốt cầu khi chưa qua sông.",
    outcome_summary:
      "Tuyệt cộng hưởng Thất Sát — mạch quyết khúc gãy đứng một mình.",
    archetype: "Pha đứt + Sát tinh — mạch cắt dứt.",
  },

  // 21. Thai + Tham Lang
  {
    name: "Thai + Tham Lang",
    vi_label: "Thai + Tham Lang",
    category: "vong_truong_sinh",
    subcategory: "pha_chinh_tinh",
    required_stars: ["Thai", "Tham Lang"],
    position_type: "dong_cung",
    description:
      "Thai là pha hoài thai của vòng mười hai, ứng với mùa hình thành trong bóng tối. Tham Lang là sao có khí khao khát và đào hoa. Khi hai luồng đồng cung, khao khát ở giai đoạn còn trong trứng, chưa thành hình rõ: ham muốn lớn nhưng chưa đủ điều kiện thể hiện. Bản thể nghiêng về các giai đoạn dồn nén nội tâm — biết mình muốn gì nhưng chưa thể làm, phải chờ đủ duyên. Mạch này phù hợp với giai đoạn ấp ủ ý tưởng, học nghề, chuẩn bị nội lực cho cái lớn sắp đến. Khí Tham Lang ở pha Thai không phải tắt mà là chìm sâu, dồn vào trong. Cần kỷ luật để không bộc phát quá sớm, vì khao khát chưa đủ chín dễ chuyển thành hành động vội.",
    light_side:
      "Khi nhận biết được nhịp, người mang mạch dùng giai đoạn này để ấp ủ thật sâu, học hết cái cần học trước khi thể hiện. Có khả năng nuôi một dòng đam mê lâu mà không vội bộc lộ, đến lúc ra đã có chiều sâu.",
    shadow_side:
      "Khi không nhận biết, mạch này dễ chuyển sang trạng thái khao khát bí mật, ham muốn giấu kín mà không xử lý. Có thể bộc phát đột ngột vào lúc không phù hợp, hoặc dồn nén lâu thành nhánh ngầm phá quan hệ.",
    outcome_summary:
      "Thai làm Tham Lang chìm sâu — mạch ấp ủ chưa đến giờ thể hiện.",
    archetype: "Pha hoài thai + Đào hoa tinh — mạch dồn nén ấp ủ.",
  },

  // 22. Dưỡng + Thiên Cơ
  {
    name: "Duong + Thien Co",
    vi_label: "Dưỡng + Thiên Cơ",
    category: "vong_truong_sinh",
    subcategory: "pha_chinh_tinh",
    required_stars: ["Dưỡng", "Thiên Cơ"],
    position_type: "dong_cung",
    description:
      "Dưỡng là pha chuẩn bị của vòng mười hai, ứng với mùa nuôi cho đủ lực trước khi sinh. Thiên Cơ là sao có khí trí tuệ phân tích, mưu lược dài, suy nghĩ nhiều chiều. Khi hai luồng đồng cung, trí tuệ ở giai đoạn được nuôi: học hỏi, nghiên cứu, thử nghiệm các mô hình tư duy. Bản thể nghiêng về các giai đoạn học sâu một lĩnh vực, đọc dài, viết nháp, các giai đoạn tư duy còn đang định hình. Mạch này khó hợp với các quyết định lớn vội — vì trí tuệ chưa đủ chín để chốt. Phù hợp với học cao, làm nghiên cứu, các giai đoạn đầu của một dự án trí tuệ dài. Khí Thiên Cơ ở pha Dưỡng được nuôi dưỡng, không bị áp lực phải ra kết quả ngay, có không gian để suy ngẫm vòng nhiều lần.",
    light_side:
      "Khi nhận biết được nhịp, người mang mạch dùng giai đoạn này để học sâu một chủ đề, xây nền tư duy bền cho các giai đoạn sau. Có khả năng kiên nhẫn với quá trình hình thành ý tưởng, không vội kết luận.",
    shadow_side:
      "Khi không nhận biết, mạch này dễ chuyển sang suy nghĩ vòng vo không dứt, học mãi không kết thúc, ngại bước ra hành động. Có thể ở mãi trong giai đoạn nháp, không bao giờ hoàn thiện một dự án.",
    outcome_summary:
      "Dưỡng nuôi Thiên Cơ — mạch trí tuệ giai đoạn ấp ủ.",
    archetype: "Pha chuẩn bị + Mưu tinh — mạch học sâu.",
  },

  // 23. Bệnh + Hỏa Tinh
  {
    name: "Benh + Hoa Tinh",
    vi_label: "Bệnh + Hỏa Tinh",
    category: "vong_truong_sinh",
    subcategory: "pha_chinh_tinh",
    required_stars: ["Bệnh", "Hỏa Tinh"],
    position_type: "dong_cung",
    description:
      "Bệnh là pha mệt của vòng mười hai, ứng với mùa nguồn nhiệt yếu. Hỏa Tinh là sát tinh có khí lửa bùng đột ngột, không kiểm soát. Khi hai luồng đồng cung, lửa cháy trên cơ thể yếu: nguồn lực không đủ để đỡ ngọn lửa lớn, dễ thiêu cả nền. Bản thể nghiêng về các giai đoạn nóng vội khi nội lực thấp, dễ phản ứng thái quá với áp lực nhỏ. Mạch này cần kỷ luật giữ nhịp, không nên quyết lớn trong các đợt bùng cảm xúc. Khí Hỏa Tinh ở pha Bệnh không phải xóa mà là giảm độ kiểm soát — lửa vẫn cháy, chỉ là người giữ lửa đang yếu. Phù hợp với việc nhận biết nhịp để chuyển hỏa khí vào hoạt động thể chất nhẹ, để nguồn lửa có chỗ thoát mà không đốt nền.",
    light_side:
      "Khi nhận biết được nhịp, người mang mạch dùng giai đoạn này để học cách điều tiết lửa: thiền, vận động đều, viết ra để xả nhiệt. Có thể chuyển đợt bùng thành nguồn năng lượng cho việc khó cần khởi động.",
    shadow_side:
      "Khi không nhận biết, mạch này dễ chuyển sang nóng giận thất thường, đốt quan hệ trong cơn xúc động ngắn. Có thể ra quyết định lớn lúc lửa lên rồi hối, hoặc tổn hại sức khỏe vì lửa không có chỗ thoát.",
    outcome_summary:
      "Bệnh hạ độ giữ Hỏa Tinh — mạch lửa khó kiểm trên nền yếu.",
    archetype: "Pha mệt + Hỏa khí — mạch lửa thiếu giữ.",
  },

  // 24. Tử + Kình Dương
  {
    name: "Tu + Kinh Duong",
    vi_label: "Tử + Kình Dương",
    category: "vong_truong_sinh",
    subcategory: "pha_chinh_tinh",
    required_stars: ["Tử", "Kình Dương"],
    position_type: "dong_cung",
    description:
      "Tử là pha chuyển hóa, Kình Dương là sát tinh có khí lưỡi dao và sự cương ngạnh. Khi hai luồng đồng cung, lưỡi dao đứng ở mùa kết thúc: cắt đứt cái cũ một cách dứt khoát, có thể có chấn thương theo. Bản thể nghiêng về các giai đoạn chuyển đổi có va đập mạnh — không êm như Tử + Phá Quân, có thêm phần đau. Mạch này cần kỷ luật cao để cắt đúng chỗ, không vung lưỡi loạn. Phù hợp với các giai đoạn buộc phải qua phẫu thuật về tình huống — kết thúc dự án bị đổ vỡ, chia tài sản trong xung đột, các tình huống mà cắt là điều đau nhưng cần. Khí Kình Dương ở pha Tử không phải hung mà là buộc dứt — đường cắt tạo ra vết nhưng vết đó cần thiết cho giai đoạn sau.",
    light_side:
      "Khi nhận biết được nhịp, người mang mạch chấp nhận đau cần thiết của giai đoạn cắt, không trốn vết thương. Có nội lực đối diện với chuyển đổi có chấn thương, biết rằng vết sẽ lành và bài học sẽ đậm.",
    shadow_side:
      "Khi không nhận biết, mạch này dễ chuyển sang vung dao không định hướng, làm tổn thương cả mình lẫn người gần. Có thể giữ vết thương quá lâu, biến thành thù dai, hoặc đẩy mâu thuẫn lên đến mức gãy quan hệ vĩnh viễn.",
    outcome_summary:
      "Tử cộng hưởng Kình Dương — mạch chuyển đổi có vết cắt.",
    archetype: "Pha chuyển hóa + Sát tinh sắc — mạch cắt có chấn thương.",
  },

  // 25. Mộ + Đà La
  {
    name: "Mo + Da La",
    vi_label: "Mộ + Đà La",
    category: "vong_truong_sinh",
    subcategory: "pha_chinh_tinh",
    required_stars: ["Mộ", "Đà La"],
    position_type: "dong_cung",
    description:
      "Mộ là pha tích trữ, Đà La là sát tinh có khí chậm chạp, dây dưa, thắt nút khó gỡ. Khi hai luồng đồng cung, kho tích trữ có nút không gỡ: tài sản, ký ức, hoặc oán cũ bị buộc lại trong kho không chảy ra được. Bản thể nghiêng về các giai đoạn ôm cái cũ không buông được — nợ kéo dài, mâu thuẫn gia đình kéo qua nhiều năm, ký ức tổn thương neo lại. Mạch này cần kỷ luật để gỡ từng nút, không cố cắt một lần. Phù hợp với các quá trình hòa giải dài, làm việc với di sản phức tạp, các tình huống cần kiên nhẫn để tháo từng vòng. Khí Đà La ở pha Mộ không phải xóa được mà là phải đi qua chậm — không có đường tắt, mỗi nút phải gỡ bằng tay, không cắt được bằng kéo.",
    light_side:
      "Khi nhận biết được nhịp, người mang mạch dành thời gian cho quá trình hòa giải dài, gỡ từng vòng cũ một cách kiên nhẫn. Có khả năng đối diện với di sản phức tạp mà không bỏ chạy, làm việc với mâu thuẫn nhiều thế hệ.",
    shadow_side:
      "Khi không nhận biết, mạch này dễ chuyển sang ôm oán không buông, để kho tích tụ thành nặng. Có thể bị nút cũ kìm chân nhiều năm, hoặc lặp lại mâu thuẫn vì không gỡ được nguồn gốc.",
    outcome_summary:
      "Mộ cộng hưởng Đà La — mạch nút cũ trong kho cần gỡ chậm.",
    archetype: "Pha tích trữ + Sát tinh dây dưa — mạch gỡ nút lâu.",
  },

  // 26. Tuyệt + Hóa Kỵ
  {
    name: "Tuyet + Hoa Ky",
    vi_label: "Tuyệt + Hóa Kỵ",
    category: "vong_truong_sinh",
    subcategory: "pha_chinh_tinh",
    required_stars: ["Tuyệt", "Hóa Kỵ"],
    position_type: "dong_cung",
    description:
      "Tuyệt là pha đứt khí, Hóa Kỵ là một trong tứ hóa mang khí kết, vướng, ngừng. Khi hai luồng đồng cung, đường đi đứt cộng với nút kết — sự vật đến giai đoạn không nối tiếp được, có chỗ tắc rõ. Bản thể nghiêng về các giai đoạn buộc phải dừng, xem xét lại cái đang vướng. Mạch này không phải điềm xấu mà là tín hiệu rõ — một việc gì đó không đi tiếp được theo cách cũ. Cần kỷ luật để không cố gồng qua, mà ngồi xuống nhìn nút. Phù hợp với các giai đoạn đánh giá lại con đường, nhận ra giới hạn của mô hình cũ, chấp nhận rằng có những việc cần để lại. Khí Hóa Kỵ ở pha Tuyệt là khí kết đậm nhất — không gỡ được bằng cách thường, phải buông cái cố gắng để thấy được lối khác.",
    light_side:
      "Khi nhận biết được nhịp, người mang mạch dùng giai đoạn này để dừng đúng lúc, xem xét lại cái đang tắc. Có khả năng buông cố gắng cũ và mở mắt cho cách tiếp cận mới, học từ điểm dừng.",
    shadow_side:
      "Khi không nhận biết, mạch này dễ chuyển sang trạng thái cố gồng qua nút, làm việc đứt tiếp đứt. Có thể chấp niệm với cái đã hết duyên, ôm vướng đến mức kiệt sức mà không thấy được lối khác.",
    outcome_summary:
      "Tuyệt cộng Hóa Kỵ — mạch buộc dừng để nhìn lại nút.",
    archetype: "Pha đứt + Hóa Kỵ — mạch nút kết cần dừng.",
  },

  // 27. Suy + Hóa Kỵ
  {
    name: "Suy + Hoa Ky",
    vi_label: "Suy + Hóa Kỵ",
    category: "vong_truong_sinh",
    subcategory: "pha_chinh_tinh",
    required_stars: ["Suy", "Hóa Kỵ"],
    position_type: "dong_cung",
    description:
      "Suy là pha giảm khí, Hóa Kỵ là khí vướng và kết. Khi hai luồng đồng cung, sức giảm cộng với nút kết — người đang yếu mà gặp việc vướng. Bản thể nghiêng về các giai đoạn cần lui về, xử lý các vướng mắc nhỏ trước khi chúng thành nút lớn. Mạch này không phải tàn lụi, mà là báo hiệu cần điều chỉnh nhịp. Cần kỷ luật để lùi đúng lúc, không cố thúc qua bằng nội lực đang yếu. Phù hợp với các giai đoạn nghỉ ngơi có chủ đích, làm việc nhỏ thay vì việc lớn, giải quyết các vướng cá nhân tích tụ. Khí Hóa Kỵ ở pha Suy không nặng như ở pha Tuyệt — vẫn còn đường đi, chỉ là chậm hơn và cần né các nút mới. Có thể đi qua bằng cách kiên nhẫn từng bước, không vội ép.",
    light_side:
      "Khi nhận biết được nhịp, người mang mạch dùng giai đoạn này để dọn dẹp các vướng cũ, sắp xếp lại nội tâm, làm việc nhỏ một cách bền. Có khả năng chấp nhận nhịp chậm và biết rằng giai đoạn này có giá trị riêng.",
    shadow_side:
      "Khi không nhận biết, mạch này dễ chuyển sang trạng thái uể oải kéo dài, để vướng nhỏ tích thành nút lớn. Có thể tự trách vì không bằng người, hoặc cố gồng làm việc lớn rồi tự kiệt nhanh hơn.",
    outcome_summary:
      "Suy cộng Hóa Kỵ — mạch nhịp chậm cần dọn vướng.",
    archetype: "Pha giảm + Hóa Kỵ — mạch lùi để gỡ.",
  },

  // 28. Bệnh + Linh Tinh
  {
    name: "Benh + Linh Tinh",
    vi_label: "Bệnh + Linh Tinh",
    category: "vong_truong_sinh",
    subcategory: "pha_chinh_tinh",
    required_stars: ["Bệnh", "Linh Tinh"],
    position_type: "dong_cung",
    description:
      "Bệnh là pha mệt, Linh Tinh là sát tinh có khí lửa âm thầm cháy ngầm, không bùng như Hỏa Tinh nhưng dai. Khi hai luồng đồng cung, lửa âm cháy trên nền yếu: nguồn lực không đủ đỡ, lửa thấm vào trong làm hao mòn dần. Bản thể nghiêng về các giai đoạn lo lắng âm thầm, ấm ức không nói ra, các căng thẳng không có chỗ thoát. Mạch này cần kỷ luật để không nuôi nóng ngầm — tìm cách xả qua viết, qua người tin được, qua vận động nhẹ. Khí Linh Tinh ở pha Bệnh không gây cháy lớn nhưng làm hao nội lực dài hạn nếu không để ý. Phù hợp với việc nhận biết nhịp để dừng bồi thêm áp lực vào lúc người đang yếu, cho lửa âm có chỗ tiêu hao.",
    light_side:
      "Khi nhận biết được nhịp, người mang mạch dùng giai đoạn này để xử lý các căng thẳng âm thầm, viết ra cái không nói được, tìm hỗ trợ. Có khả năng nhận diện sớm các nóng ngầm trước khi chúng thành tổn thương dài.",
    shadow_side:
      "Khi không nhận biết, mạch này dễ chuyển sang trạng thái ấm ức kéo dài, lo lắng đêm khuya không dứt, sức khỏe hao mòn từ từ. Có thể giữ căng thẳng quá lâu thành các vấn đề thân thể khó chỉ ra nguyên nhân.",
    outcome_summary:
      "Bệnh cộng Linh Tinh — mạch nóng ngầm trên nền yếu cần xả.",
    archetype: "Pha mệt + Lửa âm — mạch hao mòn dài.",
  },

  // 29. Tử + Tang Môn
  {
    name: "Tu + Tang Mon",
    vi_label: "Tử + Tang Môn",
    category: "vong_truong_sinh",
    subcategory: "pha_chinh_tinh",
    required_stars: ["Tử", "Tang Môn"],
    position_type: "dong_cung",
    description:
      "Tử là pha chuyển hóa, Tang Môn là sao có khí của tang chế, sự kết thúc nghi lễ, các giai đoạn cần để tang một thứ đã qua. Khi hai luồng đồng cung, hai khí cùng hướng về nghi lễ kết thúc: cần thời gian để tang đúng cách, không vội bỏ qua. Bản thể nghiêng về các giai đoạn cần dừng để thương tiếc — không chỉ là tang chế người thân, mà còn là tang một giai đoạn đời, tang một mối quan hệ, tang một phần của bản thân đã không còn. Mạch này cần kỷ luật để cho phép mình buồn đủ, không gồng qua. Phù hợp với việc làm các nghi thức kết thúc có ý thức — viết thư từ biệt, đóng cửa một chương, làm lễ chia tay. Khí Tang Môn ở pha Tử không phải bi quan, mà là tôn trọng quá trình kết thúc.",
    light_side:
      "Khi nhận biết được nhịp, người mang mạch dành thời gian cho quá trình thương tiếc đầy đủ, không né. Có khả năng làm các nghi thức kết thúc có ý nghĩa, qua đó mở được chương mới với nội tâm sạch.",
    shadow_side:
      "Khi không nhận biết, mạch này dễ chuyển sang trạng thái buồn dai dẳng, ôm tang quá lâu không buông. Có thể không cho phép mình vui trong nhiều năm, hoặc trốn quá trình thương tiếc rồi vướng âm thầm.",
    outcome_summary:
      "Tử cộng Tang Môn — mạch cần thời gian để tang đúng cách.",
    archetype: "Pha chuyển hóa + Tang Môn — mạch nghi lễ kết thúc.",
  },

  // 30. Mộc Dục + Đào Hoa + Hỏa Tinh
  {
    name: "Moc Duc + Dao Hoa + Hoa Tinh",
    vi_label: "Mộc Dục + Đào Hoa + Hỏa Tinh",
    category: "vong_truong_sinh",
    subcategory: "pha_chinh_tinh",
    required_stars: ["Mộc Dục", "Đào Hoa", "Hỏa Tinh"],
    position_type: "dong_cung",
    description:
      "Mộc Dục là pha rửa tinh khôi, Đào Hoa là sao có sức cuốn nhẹ, Hỏa Tinh là sát tinh có khí lửa bùng. Khi ba luồng đồng cung, dòng tươi mới và sức cuốn được lửa thổi mạnh thêm: sức hút trở nên gắt, khao khát đi kèm bùng cảm xúc, dễ cháy nhanh và tắt nhanh. Bản thể nghiêng về các giai đoạn có sức hút mạnh nhưng kèm rủi ro cao — quan hệ thân mật bùng nhanh, đam mê đến đột ngột rồi đi đột ngột. Mạch này cần kỷ luật cao để giữ nhịp, không quyết định lớn trong cơn cuốn. Khí cuốn của Đào Hoa cộng với lửa Hỏa Tinh ở pha Mộc Dục dễ chuyển thành các tình huống nóng — yêu nhanh, cưới nhanh, cũng có thể tan nhanh. Phù hợp với việc nhận biết để giữ cho dòng đam mê có chiều sâu chứ không chỉ độ cao.",
    light_side:
      "Khi nhận biết được nhịp, người mang mạch dùng giai đoạn này để tận hưởng sức hút có chừng mực, đặt giới hạn cho mình trước khi vào các tình huống dễ cuốn. Có khả năng chuyển lửa cuốn vào sáng tạo nghệ thuật, biểu diễn có kỷ luật.",
    shadow_side:
      "Khi không nhận biết, mạch này dễ chuyển sang các quan hệ bùng nhanh tan nhanh, đam mê không có nền lâu. Có thể chạy theo sức hút mới liên tục, đốt quá nhiều nguồn lực vào các tình huống ngắn, để lại chuỗi đứt gãy.",
    outcome_summary:
      "Mộc Dục cộng Đào Hoa và Hỏa Tinh — mạch sức hút bùng cần kỷ luật giữ.",
    archetype: "Pha rửa tinh khôi + Đào hoa + Hỏa khí — mạch cuốn nóng.",
  },
];

// ────────────────────────────────────────────────────────────────────────────
// Voice validation — banned tokens
// ────────────────────────────────────────────────────────────────────────────

const BANNED_TOKENS: { pattern: RegExp; label: string }[] = [
  { pattern: /tinh\s+di[ệe]u/i, label: "tinh diệu" },
  { pattern: /ch[íi]nh\s+di[ệe]u/i, label: "chính diệu" },
  { pattern: /ph[ậa]n\s+M[ệe]nh/i, label: "phận Mệnh" },
  { pattern: /mi[ếe]u\s+đ[ịi]a/i, label: "miếu địa" },
  { pattern: /h[ãa]m\s+đ[ịi]a/i, label: "hãm địa" },
  { pattern: /\bH[ợo]p\s+[A-ZĐ]/, label: "Hợp [A-ZĐ]" },
  { pattern: /Kh[ôo]ng\s+h[ợo]p/i, label: "Không hợp" },
  { pattern: /theo\s+ph[áa]i/i, label: "phái compare" },
  { pattern: /\bs[ẽe]\s+(gi[àa]u|[ốo]m|c[ưu][ớo]i|ph[áa]t|nh[ậa]n)/i, label: "predict (sẽ + outcome)" },
  { pattern: /ch[ắa]c\s+ch[ắa]n/i, label: "predict (chắc chắn)" },
  { pattern: /t[ấa]t\s+y[ếe]u/i, label: "predict (tất yếu)" },
  { pattern: /tai\s+h[ọo]a/i, label: "moralize (tai họa)" },
  { pattern: /đau\s+kh[ổo]/i, label: "moralize (đau khổ)" },
  { pattern: /\b(energy|vibe|focus|layer|pattern|register)\b/i, label: "English" },
  { pattern: /\bbay\s+v[àa]o/i, label: "bay vào" },
  { pattern: /\bđ[áa]p\s+v[àa]o/i, label: "đáp vào" },
  { pattern: /\br[ơo]i\s+v[àa]o/i, label: "rơi vào" },
];

function validateVoice(records: CachCucRecord[]): { ok: boolean; violations: string[] } {
  const violations: string[] = [];
  for (const r of records) {
    const fields: [string, string][] = [
      ["description", r.description],
      ["light_side", r.light_side],
      ["shadow_side", r.shadow_side],
      ["outcome_summary", r.outcome_summary],
      ["archetype", r.archetype],
    ];
    for (const [field, text] of fields) {
      for (const { pattern, label } of BANNED_TOKENS) {
        const m = pattern.exec(text);
        if (m) violations.push(`${r.name} / ${field}: banned "${label}" → "${m[0]}"`);
      }
    }
  }
  return { ok: violations.length === 0, violations };
}

// ────────────────────────────────────────────────────────────────────────────
// main
// ────────────────────────────────────────────────────────────────────────────

async function main() {
  const ALL: CachCucRecord[] = [...GROUP_B, ...GROUP_C];

  if (ALL.length !== 30) {
    console.error(`✗ expected 30 records, got ${ALL.length}`);
    process.exit(1);
  }

  // unique-name check
  const nameSet = new Set(ALL.map((r) => r.name));
  if (nameSet.size !== ALL.length) {
    console.error(`✗ duplicate name(s) detected`);
    process.exit(1);
  }

  // voice validation
  const { ok, violations } = validateVoice(ALL);
  if (!ok) {
    console.error(`✗ voice violations:`);
    for (const v of violations) console.error(`  - ${v}`);
    process.exit(1);
  }

  console.log(`✓ ${ALL.length} records validated, 0 banned tokens`);

  if (DRY_RUN) {
    console.log(`(--dry-run) skipping live UPSERT.`);
    return;
  }

  const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL;
  const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SERVICE_KEY;
  if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
    console.error("✗ missing SUPABASE_URL or SUPABASE_SECRET_KEY/SUPABASE_SERVICE_ROLE_KEY in .env.local");
    process.exit(1);
  }
  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

  const now = new Date().toISOString();
  const rows = ALL.map((r) => ({
    name: r.name,
    vi_label: r.vi_label,
    category: r.category,
    subcategory: r.subcategory,
    required_stars: r.required_stars,
    brightness_conditions: r.brightness_conditions ?? null,
    position_type: r.position_type,
    branch_constraints: r.branch_constraints ?? null,
    description: r.description,
    light_side: r.light_side,
    shadow_side: r.shadow_side,
    outcome_summary: r.outcome_summary,
    archetype: r.archetype,
    phai_authority: "thai_thu_lang",
    last_authored_at: now,
    authored_by: "claude-code-agent-cc5b",
  }));

  const { error } = await supabase
    .from("tuvi_cach_cuc")
    .upsert(rows, { onConflict: "name" });

  if (error) {
    console.error(`✗ upsert failed: ${error.message}`);
    process.exit(1);
  }

  console.log(`✓ upserted ${rows.length} records to tuvi_cach_cuc`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
