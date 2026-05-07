#!/usr/bin/env -S npx tsx
/**
 * Migration 064 — Sprint 3 Batch CC5a: 25 cách cục vòng Trường Sinh × Nam Phái.
 *
 * Sprint 3 — seed `tuvi_cach_cuc` (schema từ migration 056) với cách cục
 * vòng Trường Sinh: 12 pha tọa Mệnh + 8 pha-tài-đào + 5 pha-Tuần-Triệt.
 *
 * Voice: register 30/70 (xem docs/voice-guide.md §3.1 + §4.1 — canonical sample).
 *
 * Scope:
 *   Group A — pha_toa_menh (12 records):
 *     1. Trường Sinh tại Mệnh
 *     2. Mộc Dục tại Mệnh
 *     3. Quan Đới tại Mệnh
 *     4. Lâm Quan tại Mệnh
 *     5. Đế Vượng tại Mệnh
 *     6. Suy tại Mệnh
 *     7. Bệnh tại Mệnh
 *     8. Tử tại Mệnh
 *     9. Mộ tại Mệnh
 *    10. Tuyệt tại Mệnh
 *    11. Thai tại Mệnh
 *    12. Dưỡng tại Mệnh
 *
 *   Group D — pha_tai_dao (8 records):
 *    13. Trường Sinh + Hóa Lộc
 *    14. Đế Vượng + Hóa Quyền
 *    15. Lâm Quan + Hóa Lộc
 *    16. Trường Sinh + Lộc Tồn
 *    17. Mộ + Lộc Tồn
 *    18. Đế Vượng + Hồng Loan
 *    19. Mộc Dục + Hồng Loan
 *    20. Trường Sinh + Tả Hữu
 *
 *   Group E — pha_tuan_triet (5 records):
 *    21. Trường Sinh gặp Tuần
 *    22. Đế Vượng gặp Triệt
 *    23. Tuyệt gặp Tuần
 *    24. Tử gặp Triệt
 *    25. Mộ gặp Hóa Lộc
 *
 * Voice rules (HARD):
 *   - 30% Hán-Việt / 70% tiếng Việt hiện đại — NATURE only (pha = mùa của vận)
 *   - KHÔNG predict (sẽ / chắc chắn / tất yếu)
 *   - KHÔNG moralize (tai họa / đau khổ / chết chóc)
 *   - KHÔNG tinh diệu / chính diệu / phận Mệnh / miếu địa / hãm địa
 *   - KHÔNG "Hợp X / Không hợp Y" boilerplate
 *   - KHÔNG phái compare
 *   - KHÔNG English code-switch
 *   - KHÔNG bay / đáp / rơi vào
 *
 * Idempotent: re-run safe (UPSERT theo name).
 *
 * Usage:
 *   npx tsx scripts/apply-migration-064-cc5a-cach-cuc-vong-truong-sinh-pha-tai-tuan-triet.ts --dry-run
 *   npx tsx scripts/apply-migration-064-cc5a-cach-cuc-vong-truong-sinh-pha-tai-tuan-triet.ts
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

const DRY_RUN = process.argv.slice(2).some((a) => a === "--dry-run") || process.argv.slice(2).length === 0;

// ────────────────────────────────────────────────────────────────────────────
// types
// ────────────────────────────────────────────────────────────────────────────

type Category = "vong_truong_sinh";
type Subcategory = "pha_toa_menh" | "pha_tai_dao" | "pha_tuan_triet";
type PositionType = "toa_thu" | "dong_cung" | "tam_phuong";

interface CachCucRecord {
  name: string;
  vi_label: string;
  category: Category;
  subcategory: Subcategory;
  required_stars: string[];
  position_type: PositionType;
  branch_constraints?: { branches: string[] };
  description: string;
  light_side: string;
  shadow_side: string;
  outcome_summary: string;
  archetype: string;
}

// ────────────────────────────────────────────────────────────────────────────
// Group A — 12 pha tọa Mệnh
// ────────────────────────────────────────────────────────────────────────────

const GROUP_A: CachCucRecord[] = [
  {
    name: "Truong Sinh Tai Menh",
    vi_label: "Trường Sinh tại Mệnh",
    category: "vong_truong_sinh",
    subcategory: "pha_toa_menh",
    required_stars: ["Trường Sinh"],
    position_type: "toa_thu",
    description:
      "Trường Sinh là pha đầu của vòng — khí của mầm vừa nhú, chưa hình hài rõ ràng nhưng đã có hướng. Khi pha này tọa Mệnh, bản thể đứng ở mùa khởi đầu: nguồn lực còn non, mọi thứ ở dạng tiềm năng. Khí Trường Sinh là khí ấm, có nước có đất, nuôi được. Bản thể nghiêng về đón cái mới, làm việc với những thứ chưa định hình, hợp với vai mở đường, gieo hạt, nuôi dưỡng dự án từ con số không. Mùa của vận này dài, không vội, chỗ nào cần thời gian thì pha này nuôi được. Trong môi trường đòi hỏi kết quả tức thì, khí Trường Sinh dễ bị đánh giá là chậm — nhưng đó là bản chất của mùa gieo, không phải khuyết.",
    light_side:
      "Khi pha thuận, Trường Sinh tại Mệnh biểu hiện thành người có tâm trẻ trung, dễ học, dễ thích nghi, mở với cái mới mà không cần tự ép. Nuôi được dự án dài, kiên nhẫn với người mới, không đòi hỏi chín ngay. Có khả năng hồi phục sau gãy đổ vì gốc còn ẩm.",
    shadow_side:
      "Khi pha thiếu trục hoặc bị sát tinh đè, Trường Sinh dễ chuyển thành non nớt kéo dài, ngại trưởng thành, dựa dẫm vào người khác để được nuôi. Mầm có nhưng không chịu mọc, ý đẹp mà không đủ rễ để bám đất.",
    outcome_summary:
      "Trường Sinh tại Mệnh là mùa gieo hạt — bản thể ở pha non, nuôi được nhưng cần thời gian thấm.",
    archetype: "Pha mầm — khởi đầu non.",
  },
  {
    name: "Moc Duc Tai Menh",
    vi_label: "Mộc Dục tại Mệnh",
    category: "vong_truong_sinh",
    subcategory: "pha_toa_menh",
    required_stars: ["Mộc Dục"],
    position_type: "toa_thu",
    description:
      "Mộc Dục là pha tắm gội — khí của thanh tân, làm sạch, vừa thoát bụi cũ. Khi pha này tọa Mệnh, bản thể ở mùa rửa: cái cũ đang được gột, cái mới chưa khô áo. Khí Mộc Dục có nước, có hương, mềm mại nhưng cũng dễ trôi. Bản thể nghiêng về nét đẹp, cảm xúc nhạy, ưa môi trường có thẩm mỹ và có sự sạch. Hợp với nghề nghệ thuật, làm đẹp, biểu diễn, các vai cần khí tươi tắn. Mùa của vận này có hương quyến rũ tự nhiên — người đối diện cảm được, nhưng nếu thiếu trục giữ, hương dễ thành mê mải. Đây là pha có ánh nhưng chưa có nền — cần thời gian để định hình tính cách bền.",
    light_side:
      "Khi pha thuận, Mộc Dục tại Mệnh biểu hiện thành người có khí tươi, ăn ảnh, dễ gần, có thẩm mỹ tự nhiên. Quan hệ mở rộng nhanh, được lòng nhiều người. Hợp với các vai trên sân khấu, trong dòng sáng tạo, nơi cần khí trẻ và mềm.",
    shadow_side:
      "Khi pha thiếu trục, Mộc Dục dễ chuyển thành đa tình, hời hợt, sống bằng cảm xúc bề mặt. Hương quyến rũ thành rủi ro trong quan hệ thân mật, dễ vướng tin đồn, dễ bị nhìn nhầm. Cái sạch thành cái phù phiếm khi không có lõi.",
    outcome_summary:
      "Mộc Dục tại Mệnh là mùa tắm gội — bản thể có hương nhưng cần trục để hương không trôi.",
    archetype: "Pha thanh tân — khí mềm có hương.",
  },
  {
    name: "Quan Doi Tai Menh",
    vi_label: "Quan Đới tại Mệnh",
    category: "vong_truong_sinh",
    subcategory: "pha_toa_menh",
    required_stars: ["Quan Đới"],
    position_type: "toa_thu",
    description:
      "Quan Đới là pha đeo đai — khí của người vừa đủ tuổi nhận trách nhiệm, đã có hình có dáng nhưng chưa cầm quyền. Khi pha này tọa Mệnh, bản thể ở mùa định hình: vai trò bắt đầu rõ, đã có tên gọi nhưng còn ở vị tập sự. Khí Quan Đới chính trực, có khuôn, ưa quy củ. Bản thể nghiêng về hình tượng, ý thức về danh dự, biết giữ thể diện. Hợp với môi trường có chuẩn mực, có cấp bậc, các vai liên quan đến hình ảnh công khai. Mùa của vận này có khí trang nghiêm tự nhiên — đứng ở đâu cũng ra dáng. Trong môi trường tự do quá đà, khí này dễ bị hiểu là cứng.",
    light_side:
      "Khi pha thuận, Quan Đới tại Mệnh biểu hiện thành người có dáng vẻ chững chạc sớm, ý thức về vai và về thể diện cao. Đứng nơi công khai không sợ, làm vai có hình tượng tự nhiên. Hợp với các nghề công vụ, hình ảnh công khai, vai trò đại diện.",
    shadow_side:
      "Khi pha thiếu lõi, Quan Đới dễ thành sĩ diện hão, lo hình hơn lo ruột. Bám khuôn, sợ phá vỡ chuẩn, ngại làm điều khác đám đông. Trong quan hệ thân mật dễ giữ khoảng cách quá lễ, khó mở thật.",
    outcome_summary:
      "Quan Đới tại Mệnh là mùa định hình — bản thể có dáng có vai nhưng còn tập sự.",
    archetype: "Pha tập sự — khí chính trực có khuôn.",
  },
  {
    name: "Lam Quan Tai Menh",
    vi_label: "Lâm Quan tại Mệnh",
    category: "vong_truong_sinh",
    subcategory: "pha_toa_menh",
    required_stars: ["Lâm Quan"],
    position_type: "toa_thu",
    description:
      "Lâm Quan là pha đến chức — khí của người chính thức cầm vai, có quyền có lực. Khi pha này tọa Mệnh, bản thể ở mùa nhận chức: nội lực đủ, vai trò rõ, có thể làm chủ một mảng. Khí Lâm Quan vững, có chiều, không phải khí trẻ mà là khí trưởng. Bản thể nghiêng về quản trị, đứng vai có trọng lượng, làm việc lớn được. Hợp với các vai lãnh đạo cấp trung trở lên, các nghề cần kinh nghiệm và uy tín. Mùa của vận này thuận cho việc nhận trách nhiệm lớn — sức đủ, đầu đủ, chỗ đứng đủ. Trong môi trường nhỏ hẹp, khí Lâm Quan dễ bị nén, người mang khí này dễ thấy chật.",
    light_side:
      "Khi pha thuận, Lâm Quan tại Mệnh biểu hiện thành người có khí lãnh đạo tự nhiên, đứng vai không khúm núm, làm việc lớn được mà không ngợp. Quyết định có trọng lượng, dưới phục, trên tin. Hợp với các vai quản lý, cố vấn cấp cao, người đứng mũi trong tổ chức.",
    shadow_side:
      "Khi pha thiếu cát tinh điều hòa, Lâm Quan dễ chuyển thành kiêu, áp đặt, không nghe lời người dưới. Quyền cầm trong tay thành cái cớ để ép người khác theo ý mình. Trong quan hệ thân mật dễ thành chỉ đạo thay vì đồng hành.",
    outcome_summary:
      "Lâm Quan tại Mệnh là mùa nhận chức — bản thể đủ lực để cầm vai.",
    archetype: "Pha trưởng — khí lãnh đạo có nền.",
  },
  {
    name: "De Vuong Tai Menh",
    vi_label: "Đế Vượng tại Mệnh",
    category: "vong_truong_sinh",
    subcategory: "pha_toa_menh",
    required_stars: ["Đế Vượng"],
    position_type: "toa_thu",
    description:
      "Đế Vượng là pha đỉnh thịnh — khí của lúc sung mãn nhất, mặt trời đứng giữa trưa. Khi pha này tọa Mệnh, bản thể ở mùa cực thịnh: nội lực đầy, ý chí mạnh, dấu ấn rõ. Khí Đế Vượng kiêu, có hào quang, ưa được công nhận. Bản thể nghiêng về vai chủ, không thích đứng dưới, làm việc gì cũng muốn để dấu. Hợp với các vai sáng lập, đứng đầu, làm chủ. Mùa của vận này có sức bùng — phát được nhưng cũng chóng qua, vì sau đỉnh là pha Suy. Người mang khí này cần biết rằng đỉnh không kéo dài, dùng đúng lúc thì để dấu, dùng sai chỗ thì hao.",
    light_side:
      "Khi pha thuận, Đế Vượng tại Mệnh biểu hiện thành người có khí thủ lĩnh tự nhiên, dám đứng đầu, dám để dấu. Quyết định nhanh, dứt khoát, không ngại trách nhiệm. Hợp với các vai sáng lập, người dẫn đường ở thời điểm chuyển đổi, người để lại dấu ấn cá nhân lên việc làm.",
    shadow_side:
      "Khi pha thiếu khiêm hoặc bị sát tinh đè, Đế Vượng dễ chuyển thành cao ngạo, không chịu lép vế ai, đốt sức để giữ vẻ ngoài thắng. Đỉnh không bền, sau đỉnh là Suy — nếu không biết hạ nhịp, dễ kiệt hoặc tự đẩy mình vào thế đối đầu vô ích.",
    outcome_summary:
      "Đế Vượng tại Mệnh là mùa đỉnh thịnh — bản thể có hào quang nhưng cần biết nhịp xuống.",
    archetype: "Pha đỉnh — khí thủ lĩnh sung mãn.",
  },
  {
    name: "Suy Tai Menh",
    vi_label: "Suy tại Mệnh",
    category: "vong_truong_sinh",
    subcategory: "pha_toa_menh",
    required_stars: ["Suy"],
    position_type: "toa_thu",
    description:
      "Suy là pha hạ nhiệt — khí của lúc sau đỉnh, sức bắt đầu giảm nhưng kinh nghiệm đầy. Khi pha này tọa Mệnh, bản thể ở mùa rút bớt: không còn cố hết sức, biết chừng mực, biết tiết. Khí Suy điềm, có chiều sâu, không phô trương. Bản thể nghiêng về suy ngẫm, làm việc bằng kinh nghiệm thay vì sức trẻ. Hợp với các vai cố vấn, người đứng sau, người giữ trục cho người khác. Mùa của vận này không bùng nhưng thấm — phù hợp với việc dài hơi, cần chiều sâu hơn cường độ. Trong môi trường tốc độ cao, khí Suy dễ bị xem là chậm — nhưng đó là sự chậm có chủ ý, không phải đuối.",
    light_side:
      "Khi pha thuận, Suy tại Mệnh biểu hiện thành người điềm đạm sớm, biết tiết sức, không đua. Có khí trầm tự nhiên, dễ được tin trong vai cố vấn. Hợp với nghề nghiên cứu, tư vấn, các vai cần kinh nghiệm dày và sức bền dài.",
    shadow_side:
      "Khi pha thiếu cát tinh nâng, Suy dễ chuyển thành thụ động, ngại làm, sống quá an phận. Khí trầm thành trầm cảm, biết chừng thành sợ thử. Trong quan hệ thân mật dễ thành lùi quá xa, để người khác cuốn đi mà không níu.",
    outcome_summary:
      "Suy tại Mệnh là mùa hạ nhiệt — bản thể có chiều sâu nhưng cần lực để không thành thụ động.",
    archetype: "Pha rút — khí điềm có kinh nghiệm.",
  },
  {
    name: "Benh Tai Menh",
    vi_label: "Bệnh tại Mệnh",
    category: "vong_truong_sinh",
    subcategory: "pha_toa_menh",
    required_stars: ["Bệnh"],
    position_type: "toa_thu",
    description:
      "Bệnh là pha mệt — khí của lúc cơ thể và tinh thần đòi nghỉ, kinh mạch đang yêu cầu được lắng nghe. Khi pha này tọa Mệnh, bản thể ở mùa nhạy: cảm nhận tinh, dễ thấy nỗi đau của người khác, dễ tự mình thấm những điều ẩn. Khí Bệnh nhẹ, mỏng, có dấu của sự chậm. Bản thể nghiêng về chữa lành, đồng cảm, làm việc với những người đang qua giai đoạn khó. Hợp với nghề chăm sóc, trị liệu, tư vấn tâm lý. Mùa của vận này khó cho việc đua tranh — sức không đủ để chạy đường dài cường độ cao. Người mang khí này cần nhịp nghỉ rõ, biết khi nào dừng để không hao kiệt.",
    light_side:
      "Khi pha thuận và có cát tinh nâng, Bệnh tại Mệnh biểu hiện thành người nhạy cảm tinh, đọc được nỗi của người khác, làm vai chữa lành tự nhiên. Hợp với các nghề trị liệu, chăm sóc dài hạn, tư vấn cho người đang qua khủng hoảng.",
    shadow_side:
      "Khi pha thiếu lực nâng, Bệnh dễ chuyển thành mệt mỏi mãn tính, hay tự thương, sống thu mình. Cảm nhận tinh thành ám ảnh nỗi đau người khác đến mức không tự bảo vệ. Trong quan hệ thân mật dễ ngã sang vai nạn nhân.",
    outcome_summary:
      "Bệnh tại Mệnh là mùa nhạy — bản thể chữa được người khác nhưng cần nhịp nghỉ.",
    archetype: "Pha lắng — khí chữa lành nhạy cảm.",
  },
  {
    name: "Tu Tai Menh",
    vi_label: "Tử tại Mệnh",
    category: "vong_truong_sinh",
    subcategory: "pha_toa_menh",
    required_stars: ["Tử"],
    position_type: "toa_thu",
    description:
      "Tử là pha chuyển hóa — khí của lúc một chu kỳ kết, một chu kỳ mới chưa khởi. Khi pha này tọa Mệnh, bản thể ở mùa giao thừa: cái cũ đang buông, cái mới chưa hình. Khí Tử trầm, có chiều thiêng, không phải khí kết thúc tiêu cực mà là khí của ngưỡng cửa. Bản thể nghiêng về chiêm nghiệm, làm việc với những thứ ẩn, các đề tài về đời sống nội tâm và biên giới sự sống. Hợp với nghề tu hành, tâm lý sâu, nghi lễ, các vai liên quan đến chuyển đổi lớn. Mùa của vận này có khí tĩnh nhưng không phải bất động — bên trong là chuyển động sâu. Trong môi trường ồn ào, khí Tử dễ bị hiểu là lạnh.",
    light_side:
      "Khi pha thuận, Tử tại Mệnh biểu hiện thành người có chiều sâu thiêng, không sợ những đề tài người khác né, có khả năng đi qua giai đoạn chuyển đổi lớn mà không vỡ. Hợp với vai dẫn người khác qua khủng hoảng, làm việc với những thứ ẩn dưới bề mặt.",
    shadow_side:
      "Khi pha thiếu cát tinh, Tử dễ chuyển thành u uất, bám vào kết thúc, không buông được. Khí thiêng thành lạnh, chiêm nghiệm thành tách rời thực tại. Trong quan hệ thân mật dễ tạo khoảng cách khó vượt.",
    outcome_summary:
      "Tử tại Mệnh là mùa chuyển hóa — bản thể đứng ở ngưỡng cửa, một chương đang đóng để chương mới mở.",
    archetype: "Pha ngưỡng — khí chuyển hóa thiêng.",
  },
  {
    name: "Mo Tai Menh",
    vi_label: "Mộ tại Mệnh",
    category: "vong_truong_sinh",
    subcategory: "pha_toa_menh",
    required_stars: ["Mộ"],
    position_type: "toa_thu",
    description:
      "Mộ là pha tích trữ — khí của kho, của nơi cất giấu thành quả sau mùa làm. Khi pha này tọa Mệnh, bản thể ở mùa thu gom: những gì đã làm được tụ lại, những gì cần giữ thì đậy kín. Khí Mộ kín, có nền, ưa môi trường ổn định. Bản thể nghiêng về tích lũy dài hạn, giữ tài sản, giữ tri thức, giữ quan hệ bền. Hợp với nghề tài chính, lưu trữ, bất động sản, các vai cần kiên nhẫn và kín đáo. Mùa của vận này không phô — kết quả nằm trong kho, không hiện ra ngoài ngay. Người mang khí này thường được đánh giá đúng sau một thời gian dài, vì giá trị không ở bề mặt.",
    light_side:
      "Khi pha thuận, Mộ tại Mệnh biểu hiện thành người có khả năng tích trữ tự nhiên — của cải, kinh nghiệm, quan hệ đều giữ được lâu. Kín đáo, không phô. Hợp với các nghề liên quan đến quản lý tài sản, lưu trữ kiến thức, các vai giữ kho cho tổ chức.",
    shadow_side:
      "Khi pha thiếu khí mở, Mộ dễ chuyển thành ki bo, không chịu chia, ôm cái cũ không buông. Kho đầy mà không lưu thông. Trong quan hệ thân mật dễ giữ khoảng cách kín đến mức người gần khó đọc được.",
    outcome_summary:
      "Mộ tại Mệnh là mùa tích trữ — bản thể giữ được nhưng cần biết mở kho đúng lúc.",
    archetype: "Pha kho — khí tích lũy kín.",
  },
  {
    name: "Tuyet Tai Menh",
    vi_label: "Tuyệt tại Mệnh",
    category: "vong_truong_sinh",
    subcategory: "pha_toa_menh",
    required_stars: ["Tuyệt"],
    position_type: "toa_thu",
    description:
      "Tuyệt là pha đứt — khí của lúc dòng cũ đứt hẳn, chưa có dòng mới nối. Khi pha này tọa Mệnh, bản thể ở mùa rỗng: cái trước đã không còn, cái sau chưa thấy. Khí Tuyệt mỏng, có cảm giác chơi vơi, không neo. Bản thể nghiêng về làm lại từ đầu, các bước ngoặt lớn, sống nhiều giai đoạn khác hẳn nhau. Hợp với các vai cần khả năng buông cái cũ triệt để — nghệ sĩ trong giai đoạn tái tạo, người chuyển nghề lớn, người sống nhiều chương. Mùa của vận này không dễ — nhưng cũng là mùa của tự do, vì khi không còn dây neo, lựa chọn mở rộng. Người mang khí này cần học cách neo bằng giá trị bên trong thay vì hoàn cảnh bên ngoài.",
    light_side:
      "Khi pha thuận và có cát tinh nâng, Tuyệt tại Mệnh biểu hiện thành người có khả năng làm lại sau biến cố, không bám vào quá khứ, mở với sự chuyển nghề chuyển vai. Hợp với các vai cần tái tạo nhiều lần, sống được trong giai đoạn không định nghĩa.",
    shadow_side:
      "Khi pha thiếu nâng, Tuyệt dễ chuyển thành mất phương hướng, hay đổi mà không tới đâu, sống trong cảm giác không thuộc về chỗ nào. Quan hệ thân mật khó bền vì hay dứt giữa chừng. Cảm giác chơi vơi kéo dài thành nỗi cô độc khó gọi tên.",
    outcome_summary:
      "Tuyệt tại Mệnh là mùa đứt — bản thể có tự do nhưng cần neo bên trong.",
    archetype: "Pha đứt — khí làm lại nhiều lần.",
  },
  {
    name: "Thai Tai Menh",
    vi_label: "Thai tại Mệnh",
    category: "vong_truong_sinh",
    subcategory: "pha_toa_menh",
    required_stars: ["Thai"],
    position_type: "toa_thu",
    description:
      "Thai là pha hoài thai — khí của lúc cái mới đã thụ nhưng chưa hình hài. Khi pha này tọa Mệnh, bản thể ở mùa ấp: ý đã có, kế hoạch đang nhen, chưa lộ ra ngoài. Khí Thai kín, có dấu của sự ấp ủ, ưa thời gian dài. Bản thể nghiêng về sáng tạo dài hơi, suy nghĩ trước khi làm, nuôi ý tưởng đến lúc chín. Hợp với nghề viết, nghiên cứu, sáng tạo cần thời gian thấm. Mùa của vận này khó chịu áp lực ra mắt sớm — cái đang ấp cần được giữ kín đến lúc đủ. Trong môi trường đòi hỏi minh bạch tức thì, khí Thai dễ bị xem là úp mở.",
    light_side:
      "Khi pha thuận, Thai tại Mệnh biểu hiện thành người có khả năng nuôi ý tưởng đến chín, không vội ra mắt, không tiết lộ trước thời điểm. Hợp với vai sáng tác dài hơi, người làm việc với những đề tài cần thấm.",
    shadow_side:
      "Khi pha thiếu lực ra, Thai dễ chuyển thành chỉ ấp mà không đẻ, ý nhiều nhưng không thành hình. Sống quá nội tâm, ngại đưa ra. Trong quan hệ thân mật dễ giữ kín đến mức người gần không biết bên trong đang chuyển động gì.",
    outcome_summary:
      "Thai tại Mệnh là mùa ấp — bản thể nuôi được ý nhưng cần biết khi nào đẻ.",
    archetype: "Pha ấp — khí ấp ủ kín.",
  },
  {
    name: "Duong Tai Menh",
    vi_label: "Dưỡng tại Mệnh",
    category: "vong_truong_sinh",
    subcategory: "pha_toa_menh",
    required_stars: ["Dưỡng"],
    position_type: "toa_thu",
    description:
      "Dưỡng là pha chuẩn bị ra đời — khí của lúc thai đã đủ ngày, sắp lộ hình. Khi pha này tọa Mệnh, bản thể ở mùa giao mùa: cái cũ ấp đã chín, cái mới sắp lộ. Khí Dưỡng ấm, có sự sửa soạn, ưa môi trường ổn định để chuẩn bị bước ra. Bản thể nghiêng về vai chuyển tiếp, đứng giữa hai giai đoạn, giúp người khác bước qua. Hợp với nghề tư vấn chuyển đổi, dạy học cấp đầu, các vai chuẩn bị nền cho người sau. Mùa của vận này có khí dịu — không bùng như Đế Vượng, không non như Trường Sinh, mà là khí của người biết mình đang ở đâu và sắp đi đâu. Phù hợp với các giai đoạn ổn định trước biến chuyển lớn.",
    light_side:
      "Khi pha thuận, Dưỡng tại Mệnh biểu hiện thành người ấm áp, biết chờ thời điểm đúng, không ép. Hợp với vai cố vấn cho người trẻ, dạy học cấp nền, các nghề chăm sóc giai đoạn chuẩn bị (tiền sản, tiền hôn nhân, tiền nghiệp).",
    shadow_side:
      "Khi pha thiếu lực, Dưỡng dễ chuyển thành chỉ ở vai chuẩn bị mà không bước ra, mãi mãi đứng ngưỡng cửa. Quá an toàn, ngại biến chuyển dù đã đủ chín. Trong quan hệ thân mật dễ trì hoãn các bước cam kết quan trọng.",
    outcome_summary:
      "Dưỡng tại Mệnh là mùa giao mùa — bản thể đủ chín nhưng cần dám bước ra.",
    archetype: "Pha sửa soạn — khí chuẩn bị ấm.",
  },
];

// ────────────────────────────────────────────────────────────────────────────
// Group D — pha + tài + đào (8 records)
// ────────────────────────────────────────────────────────────────────────────

const GROUP_D: CachCucRecord[] = [
  {
    name: "Truong Sinh Hoa Loc",
    vi_label: "Trường Sinh + Hóa Lộc",
    category: "vong_truong_sinh",
    subcategory: "pha_tai_dao",
    required_stars: ["Trường Sinh", "Hóa Lộc"],
    position_type: "dong_cung",
    description:
      "Khi pha Trường Sinh đứng cùng Hóa Lộc, mùa gieo gặp dòng nuôi. Khí Trường Sinh là mầm vừa nhú, khí Hóa Lộc là dòng tiền và phước chảy đến. Hai khí hợp tạo thành mạch nuôi dưỡng kép — cái mới được khởi đầu trong điều kiện thuận, có nguồn lực sẵn để phát triển. Bản thể của tổ hợp này nghiêng về dự án dài hạn có sinh lời tự nhiên, các vai gieo hạt với đất đã được làm sẵn. Hợp với nghề kinh doanh dài hơi, đầu tư vào những thứ cần thời gian, các công việc liên quan đến nuôi dưỡng và sinh lợi. Mùa của vận này thuận cho khởi sự — không bùng nhanh nhưng có rễ và có dòng.",
    light_side:
      "Khi tổ hợp thuận, biểu hiện thành người có khả năng khởi sự ở môi trường thuận lợi, dễ tìm được người đỡ đầu, dòng nuôi đến đúng lúc. Dự án dài hơi sinh lợi đều, không cần đua. Hợp với vai sáng lập có kiên nhẫn, người làm việc với chu kỳ dài.",
    shadow_side:
      "Khi tổ hợp thiếu trục, dòng Hóa Lộc đến quá êm dễ làm pha Trường Sinh ỷ lại — mầm có nước có đất nhưng lười mọc. Có thể chuyển thành thói quen chờ điều kiện thuận, không tự xoay khi điều kiện thay đổi.",
    outcome_summary:
      "Trường Sinh đứng cùng Hóa Lộc tạo thành mạch khởi sự thuận — mầm gặp dòng nuôi.",
    archetype: "Pha mầm + dòng nuôi.",
  },
  {
    name: "De Vuong Hoa Quyen",
    vi_label: "Đế Vượng + Hóa Quyền",
    category: "vong_truong_sinh",
    subcategory: "pha_tai_dao",
    required_stars: ["Đế Vượng", "Hóa Quyền"],
    position_type: "dong_cung",
    description:
      "Khi pha Đế Vượng đứng cùng Hóa Quyền, đỉnh thịnh gặp khí cầm quyền. Khí Đế Vượng là sung mãn, khí Hóa Quyền là quyền hành chính danh. Hai khí hợp tạo thành mạch thủ lĩnh kép — bản thể không chỉ ở pha đỉnh mà còn được trao quyền chính thức. Tổ hợp này nghiêng về vai sáng lập có quyền điều hành, người đứng đầu tổ chức, các vị trí quyết định lớn. Hợp với chính trị, quân sự, doanh nghiệp lớn, các nghề cần cả khí lẫn chức. Mùa của vận này có sức tạo dấu ấn lớn — quyết định ra có hiệu lực, lệnh truyền có người tuân. Trong môi trường hẹp, khí dồn này dễ chuyển thành áp đảo.",
    light_side:
      "Khi tổ hợp thuận, biểu hiện thành người cầm quyền tự nhiên, dám quyết, dám chịu trách nhiệm cho quyết định lớn. Lệnh truyền có trọng lượng, tổ chức vận hành theo trục. Hợp với vai sáng lập, người dẫn dắt tổ chức trong giai đoạn quyết liệt.",
    shadow_side:
      "Khi tổ hợp thiếu khiêm hoặc bị sát tinh đè, Đế Vượng và Hóa Quyền cộng hưởng thành cao ngạo, độc đoán, không chấp nhận lép vế. Quyền cầm trong tay thành công cụ ép người khác. Sau đỉnh là Suy — nếu không hạ nhịp, dễ đẩy mình vào thế cô lập.",
    outcome_summary:
      "Đế Vượng đứng cùng Hóa Quyền tạo thành mạch thủ lĩnh kép — đỉnh có chức.",
    archetype: "Pha đỉnh + quyền chính danh.",
  },
  {
    name: "Lam Quan Hoa Loc",
    vi_label: "Lâm Quan + Hóa Lộc",
    category: "vong_truong_sinh",
    subcategory: "pha_tai_dao",
    required_stars: ["Lâm Quan", "Hóa Lộc"],
    position_type: "dong_cung",
    description:
      "Khi pha Lâm Quan đứng cùng Hóa Lộc, mùa nhận chức gặp dòng tài. Khí Lâm Quan là người vừa cầm vai, có lực có chỗ đứng; khí Hóa Lộc là dòng tiền và phước. Hai khí hợp tạo thành mạch trưởng thành có thưởng — bản thể không chỉ đến chức mà còn được đãi ngộ tương xứng. Tổ hợp này nghiêng về vai quản lý cấp trung trở lên, các vị trí có lương thưởng đi kèm với chức vụ. Hợp với nghề doanh nghiệp, công vụ, các vai quản lý có ngân sách điều hành. Mùa của vận này thuận cho việc nhận chức và sinh lợi từ vai trò — sức đủ, vai đủ, dòng đủ.",
    light_side:
      "Khi tổ hợp thuận, biểu hiện thành người vào chức là có thưởng, được đãi ngộ tương xứng với vai. Quản lý có ngân sách, làm việc lớn có nguồn lực. Hợp với vai lãnh đạo cấp trung, người đứng giữa tổ chức.",
    shadow_side:
      "Khi tổ hợp thiếu lõi, dòng tiền đến nhanh khi vào chức dễ làm bản thể quên rằng chức là để phụng sự, biến vai thành công cụ thu lợi. Có thể chuyển thành tham chức vì tiền hơn vì sứ mệnh.",
    outcome_summary:
      "Lâm Quan đứng cùng Hóa Lộc tạo thành mạch trưởng thành có thưởng.",
    archetype: "Pha trưởng + dòng tài.",
  },
  {
    name: "Truong Sinh Loc Ton",
    vi_label: "Trường Sinh + Lộc Tồn",
    category: "vong_truong_sinh",
    subcategory: "pha_tai_dao",
    required_stars: ["Trường Sinh", "Lộc Tồn"],
    position_type: "dong_cung",
    description:
      "Khi pha Trường Sinh đứng cùng Lộc Tồn, mùa gieo gặp khí giữ của. Khí Trường Sinh là mầm non, khí Lộc Tồn là kho nhỏ và sự cẩn trọng tài chính. Hai khí hợp tạo thành mạch khởi sự kín — bản thể bắt đầu cái mới với tâm thế giữ gìn, không phô trương, tích từng chút. Tổ hợp này nghiêng về dự án nhỏ vững, làm việc với cách thức kiên nhẫn và an toàn, các vai cần cả khí mới lẫn sự cẩn trọng. Hợp với nghề tài chính cá nhân, kinh doanh nhỏ, các công việc cần vốn từ từ tích lại. Mùa của vận này không bùng nhanh nhưng tích đều — giống mầm có người gác nước, không hao.",
    light_side:
      "Khi tổ hợp thuận, biểu hiện thành người khởi sự cẩn thận, tích lũy bền, không tiêu hoang ngay từ pha non. Hợp với các vai làm việc lâu dài với một dòng nghề, xây nền tài chính cá nhân vững.",
    shadow_side:
      "Khi tổ hợp thiếu khí mở, sự cẩn trọng của Lộc Tồn dễ làm pha Trường Sinh chậm thêm — mầm đã non còn bị giữ chặt, không dám thử cái mới. Có thể chuyển thành quá thận trọng đến mức bỏ lỡ cơ hội mở rộng.",
    outcome_summary:
      "Trường Sinh đứng cùng Lộc Tồn tạo thành mạch khởi sự kín — mầm có người giữ.",
    archetype: "Pha mầm + kho nhỏ.",
  },
  {
    name: "Mo Loc Ton",
    vi_label: "Mộ + Lộc Tồn",
    category: "vong_truong_sinh",
    subcategory: "pha_tai_dao",
    required_stars: ["Mộ", "Lộc Tồn"],
    position_type: "dong_cung",
    description:
      "Khi pha Mộ đứng cùng Lộc Tồn, kho gặp người giữ kho — kho thu Lộc. Khí Mộ là tích trữ kín, khí Lộc Tồn là sự cẩn trọng và kho nhỏ. Hai khí hợp tạo thành mạch tích lũy đậm — bản thể có khả năng giữ của bền hơn người thường, các tài sản tụ vào và ở lâu. Tổ hợp này nghiêng về quản lý tài sản dài hạn, bất động sản, lưu trữ giá trị qua thời gian, các vai liên quan đến gìn giữ. Hợp với nghề ngân hàng, quản lý quỹ, lưu trữ tài liệu, các vị trí cần độ kín và chiều dài. Mùa của vận này không phô — kết quả nằm trong kho và lớn lên âm thầm. Người mang tổ hợp này thường có khối tài sản không lộ.",
    light_side:
      "Khi tổ hợp thuận, biểu hiện thành người tích lũy bền, có khối giá trị giữ qua thời gian dài, không tiêu vô lý. Hợp với vai quản lý tài sản dài hạn, người giữ kho cho gia tộc hoặc tổ chức.",
    shadow_side:
      "Khi tổ hợp quá kín, kho thu Lộc dễ chuyển thành ki bo nặng, ôm chặt không chia, không lưu thông. Tài có nhưng không phục vụ ai, ngay cả người thân. Cuộc sống dễ thành kín đến mức cô độc.",
    outcome_summary:
      "Mộ đứng cùng Lộc Tồn là kho thu Lộc — bản thể tích lũy đậm nhưng cần biết mở.",
    archetype: "Pha kho + người giữ.",
  },
  {
    name: "De Vuong Hong Loan",
    vi_label: "Đế Vượng + Hồng Loan",
    category: "vong_truong_sinh",
    subcategory: "pha_tai_dao",
    required_stars: ["Đế Vượng", "Hồng Loan"],
    position_type: "dong_cung",
    description:
      "Khi pha Đế Vượng đứng cùng Hồng Loan, đỉnh thịnh gặp khí đào hoa lễ nghi. Khí Đế Vượng là sung mãn có hào quang, khí Hồng Loan là duyên đẹp có khuôn (hôn lễ, sự kiện chính thức). Hai khí hợp tạo thành mạch sang trọng — bản thể có khí thủ lĩnh đi kèm vẻ ngoài thu hút, hợp với các vai công khai có tính nghi lễ. Tổ hợp này nghiêng về người đứng trên sân khấu lớn, các vai trí đại diện, người tổ chức sự kiện trọng đại trong đời. Hợp với nghệ thuật biểu diễn cấp cao, ngoại giao, các vị trí cần cả uy lẫn duyên. Mùa của vận này thuận cho hôn sự, các sự kiện đánh dấu chính thức.",
    light_side:
      "Khi tổ hợp thuận, biểu hiện thành người có khí sang trọng tự nhiên, đứng nơi công khai có sức hút lớn, các sự kiện trọng đại trong đời ở pha này thường được tổ chức trang trọng và để dấu. Hợp với vai đại diện, người đứng đầu trong các nghi thức.",
    shadow_side:
      "Khi tổ hợp thiếu trục, khí đỉnh và khí đào cộng hưởng dễ thành phô trương quá đà, sống vì hình ảnh, các quan hệ thân mật bị tô vẽ thành sự kiện công khai. Có thể chuyển thành cuồng vẻ ngoài, đốt sức để giữ hào quang.",
    outcome_summary:
      "Đế Vượng đứng cùng Hồng Loan tạo thành mạch sang trọng — đỉnh có duyên lễ nghi.",
    archetype: "Pha đỉnh + duyên nghi lễ.",
  },
  {
    name: "Moc Duc Hong Loan",
    vi_label: "Mộc Dục + Hồng Loan",
    category: "vong_truong_sinh",
    subcategory: "pha_tai_dao",
    required_stars: ["Mộc Dục", "Hồng Loan"],
    position_type: "dong_cung",
    description:
      "Khi pha Mộc Dục đứng cùng Hồng Loan, mùa tắm gội gặp khí đào hoa. Khí Mộc Dục là thanh tân có hương, khí Hồng Loan là duyên đẹp. Hai khí hợp tạo thành mạch quyến rũ kép — bản thể có sức hút lớn, ăn ảnh, dễ được chú ý. Tổ hợp này nghiêng về các vai biểu diễn nghệ thuật, làm đẹp, sáng tạo có yếu tố hình ảnh, các nghề cần khí tươi và duyên ngoại hình. Hợp với điện ảnh, thời trang, ngành dịch vụ cao cấp. Mùa của vận này có nhiều cơ hội quan hệ — duyên đến nhanh, chú ý đến nhiều. Người mang tổ hợp này cần trục bên trong để duyên ngoài không kéo đi xa khỏi cái lõi.",
    light_side:
      "Khi tổ hợp thuận, biểu hiện thành người có khí tươi và duyên đẹp, dễ được người đối diện thiện cảm, hợp với vai trên sân khấu hoặc làm mặt tiền cho tổ chức. Quan hệ mở rộng nhanh, được nhiều người yêu mến, dễ gây ấn tượng tốt từ lần gặp đầu tiên.",
    shadow_side:
      "Khi tổ hợp thiếu trục, hai khí đào kết hợp dễ chuyển thành đa tình rõ rệt, các quan hệ vừa nông vừa nhiều, dễ vướng tin đồn. Sống bằng cảm xúc bề mặt, lựa chọn quan hệ bằng vẻ ngoài hơn chiều sâu.",
    outcome_summary:
      "Mộc Dục đứng cùng Hồng Loan tạo thành mạch quyến rũ kép — bản thể có sức hút nhưng cần trục.",
    archetype: "Pha thanh tân + duyên đào.",
  },
  {
    name: "Truong Sinh Ta Huu",
    vi_label: "Trường Sinh + Tả Hữu",
    category: "vong_truong_sinh",
    subcategory: "pha_tai_dao",
    required_stars: ["Trường Sinh", "Tả Phù", "Hữu Bật"],
    position_type: "tam_phuong",
    description:
      "Khi pha Trường Sinh được Tả Phù Hữu Bật phụ tá tam phương, mùa gieo có người đỡ. Khí Trường Sinh là mầm non, khí Tả Phù Hữu Bật là phụ tá đắc lực, có người trên người dưới hỗ trợ. Tổ hợp này tạo thành mạch khởi sự có đoàn — bản thể không một mình gieo, có người chỉ đường, có người tiếp tay. Tổ hợp nghiêng về dự án có ekip, các vai khởi sự cần cộng tác, người sáng lập đi cùng đồng đội. Hợp với startup, các tổ chức trẻ, các nghề cần đội ngũ ngay từ đầu. Mùa của vận này thuận cho việc dựng nền có hỗ trợ — không gãy giữa chừng vì cô đơn.",
    light_side:
      "Khi tổ hợp thuận, biểu hiện thành người khởi sự không cô đơn, có người đỡ đầu sớm, có cộng sự tin cậy ngay từ đầu. Dự án dựng được nền vững vì có nhiều bàn tay. Hợp với vai sáng lập có ekip mạnh.",
    shadow_side:
      "Khi tổ hợp quá dựa vào hỗ trợ, pha non Trường Sinh dễ chuyển thành ỷ lại vào ekip, không tự đứng được khi đoàn tan. Khả năng cá nhân không phát triển vì luôn có người đỡ. Khi mất hỗ trợ, dễ ngợp.",
    outcome_summary:
      "Trường Sinh được Tả Hữu phụ tá là mạch khởi sự có đoàn — mầm có người đỡ.",
    archetype: "Pha mầm + phụ tá tam phương.",
  },
];

// ────────────────────────────────────────────────────────────────────────────
// Group E — pha + Tuần Triệt + Hóa (5 records)
// ────────────────────────────────────────────────────────────────────────────

const GROUP_E: CachCucRecord[] = [
  {
    name: "Truong Sinh Gap Tuan",
    vi_label: "Trường Sinh gặp Tuần",
    category: "vong_truong_sinh",
    subcategory: "pha_tuan_triet",
    required_stars: ["Trường Sinh", "Tuần"],
    position_type: "dong_cung",
    description:
      "Khi pha Trường Sinh gặp Tuần, mùa gieo bị màn che. Khí Trường Sinh là mầm vừa nhú, khí Tuần là sự ngăn nhẹ — không cấm tuyệt mà làm chậm, làm trễ, làm cho cái mới phải chờ thêm thời gian mới hiện. Tổ hợp này tạo thành mạch khởi sự muộn — bản thể có mầm nhưng pha đầu đời thường trễ nhịp, các bước khởi đầu không thuận như người khác. Sau khoảng thời gian màn Tuần dần mỏng, cái đã ấp mới ra. Hợp với những người có hành trình nở muộn, làm vai cần thời gian dài thấm trước khi lộ. Mùa của vận này khó cho việc đua tốc độ — nhịp đến đúng thì đến, sớm không được.",
    light_side:
      "Khi tổ hợp được nhìn đúng, biểu hiện thành người nở muộn nhưng nở sâu, các bước khởi đầu chậm tạo nền vững, không vội vàng. Hợp với hành trình tích lũy lâu dài, các vai cần kinh nghiệm dày trước khi tỏa.",
    shadow_side:
      "Khi tổ hợp không được hiểu, sự trễ nhịp của pha mầm dễ chuyển thành cảm giác mãi không kịp người khác, tự nghi ngờ giá trị bản thân. Cái mới mãi không thành, mầm có nước có đất nhưng màn Tuần làm khó nhìn ra.",
    outcome_summary:
      "Trường Sinh gặp Tuần là mạch khởi sự muộn — mầm có nhưng cần thêm thời gian để hiện.",
    archetype: "Pha mầm + màn Tuần che.",
  },
  {
    name: "De Vuong Gap Triet",
    vi_label: "Đế Vượng gặp Triệt",
    category: "vong_truong_sinh",
    subcategory: "pha_tuan_triet",
    required_stars: ["Đế Vượng", "Triệt"],
    position_type: "dong_cung",
    description:
      "Khi pha Đế Vượng gặp Triệt, đỉnh thịnh bị cắt — phản cách. Khí Đế Vượng là sung mãn ở đỉnh, khí Triệt là lưỡi cắt ngang, đột ngột, dứt khoát. Tổ hợp này tạo thành mạch đỉnh có ngắt — bản thể đến đỉnh thì gặp biến cố lớn, sự nghiệp đang lên thì có khúc đứt, hào quang đang sáng thì có đám mây. Đây là phản cách điển hình của vòng Trường Sinh: đỉnh không kéo dài, đến đỉnh là phải chuẩn bị chuyển hướng. Người mang tổ hợp này cần học cách đứng vững khi cái đang có bị cắt — sự bình thản trước khúc đứt là chìa khóa. Hợp với những người sống nhiều chương rõ rệt.",
    light_side:
      "Khi tổ hợp được dùng đúng, biểu hiện thành người có khả năng đối diện với khúc đứt ở đỉnh mà không vỡ, biết chuyển hướng kịp thời, không bám vào hào quang đã qua. Sau cú cắt thường mở ra chương mới sâu hơn.",
    shadow_side:
      "Khi tổ hợp không được chuẩn bị, đỉnh gặp lưỡi Triệt dễ chuyển thành cú gãy lớn, danh vọng đang lên đột ngột mất, gặp biến cố nghề nghiệp giữa chừng. Tâm lý khó chịu khúc cắt, dễ chìm trong cay đắng kéo dài.",
    outcome_summary:
      "Đế Vượng gặp Triệt là phản cách — đỉnh thịnh có khúc đứt giữa chừng.",
    archetype: "Pha đỉnh + lưỡi Triệt cắt ngang.",
  },
  {
    name: "Tuyet Gap Tuan",
    vi_label: "Tuyệt gặp Tuần",
    category: "vong_truong_sinh",
    subcategory: "pha_tuan_triet",
    required_stars: ["Tuyệt", "Tuần"],
    position_type: "dong_cung",
    description:
      "Khi pha Tuyệt gặp Tuần, đứt gặp thêm màn che. Khí Tuyệt là dòng cũ đã đứt, khí Tuần là sự ngăn làm chậm. Tổ hợp này tạo thành mạch đứt kép — bản thể không chỉ qua giai đoạn rỗng mà còn ở trong tình trạng chưa thấy đường ra rõ, màn Tuần che làm khó nhìn dòng mới. Đây là pha khó nhất của vòng Trường Sinh khi đi cặp với Tuần — bản thể phải sống trong khoảng không định nghĩa lâu hơn người khác. Hợp với những người có hành trình tâm linh sâu, các vai cần qua giai đoạn rỗng dài để hiểu lõi. Mùa của vận này không phải mùa làm — là mùa lắng, mùa chờ dòng mới tự lộ.",
    light_side:
      "Khi tổ hợp được hiểu đúng, biểu hiện thành người có khả năng sống trong khoảng rỗng mà không sợ, có chiều sâu thiêng do qua giai đoạn không định nghĩa. Sau Tuần mỏng, dòng mới đến thường mạnh và bền.",
    shadow_side:
      "Khi tổ hợp không được nâng, đứt kép dễ chuyển thành mất phương hướng kéo dài, cảm giác không thuộc về đâu, tự nghi ngờ tồn tại của mình. Khoảng rỗng nếu không có khung tâm linh đỡ thì thành nỗi cô độc nặng.",
    outcome_summary:
      "Tuyệt gặp Tuần là mạch đứt kép — bản thể qua giai đoạn rỗng dài để tìm dòng mới.",
    archetype: "Pha đứt + màn Tuần che.",
  },
  {
    name: "Tu Gap Triet",
    vi_label: "Tử gặp Triệt",
    category: "vong_truong_sinh",
    subcategory: "pha_tuan_triet",
    required_stars: ["Tử", "Triệt"],
    position_type: "dong_cung",
    description:
      "Khi pha Tử gặp Triệt, ngưỡng cửa gặp lưỡi cắt. Khí Tử là chuyển hóa, một chu kỳ kết, khí Triệt là lưỡi dứt khoát. Tổ hợp này tạo thành mạch chuyển dứt — bản thể đứng ở ngưỡng cửa và lưỡi Triệt giúp cắt đứt cái cũ thật triệt để, không còn dây neo lại. Đây là pha thuận cho người làm việc với chuyển đổi lớn — tu hành, trị liệu sâu, các nghề liên quan đến biên giới sự sống. Mùa của vận này khó cho việc giữ nguyên trạng — bản thể được mời buông cái đã hết hạn. Trong môi trường ưa ổn định, khí Tử Triệt dễ bị xem là khắc nghiệt. Người mang tổ hợp này cần khung hiểu để không sợ pha chuyển.",
    light_side:
      "Khi tổ hợp được hiểu đúng, biểu hiện thành người có khả năng buông triệt để cái đã hết hạn, không níu kéo, qua chuyển đổi lớn mà tâm vẫn vững. Hợp với vai dẫn người khác qua khủng hoảng, các nghề tâm linh sâu.",
    shadow_side:
      "Khi tổ hợp không được nâng, lưỡi Triệt cắt vào pha chuyển dễ tạo cảm giác mất mát đậm, các kết thúc đến đột ngột, không kịp chuẩn bị tâm lý. Có thể chuyển thành u trầm kéo dài nếu không có khung tâm linh đỡ.",
    outcome_summary:
      "Tử gặp Triệt là mạch chuyển dứt — bản thể được mời buông cái đã hết hạn.",
    archetype: "Pha ngưỡng + lưỡi cắt dứt.",
  },
  {
    name: "Mo Hoa Loc",
    vi_label: "Mộ + Hóa Lộc",
    category: "vong_truong_sinh",
    subcategory: "pha_tuan_triet",
    required_stars: ["Mộ", "Hóa Lộc"],
    position_type: "dong_cung",
    description:
      "Khi pha Mộ đứng cùng Hóa Lộc, kho mở. Khí Mộ là tích trữ kín, khí Hóa Lộc là dòng tài và phước. Tổ hợp này tạo thành mạch kho mở — bản thể không chỉ tích lũy mà còn có khả năng lưu thông, kho không đóng kín mà có dòng ra dòng vào. Đây là tổ hợp thuận cho người làm tài chính, quản lý quỹ, đầu tư dài hạn — kho có và dòng cũng có. Khác với Mộ + Lộc Tồn (kho kín hơn), Mộ + Hóa Lộc tạo kho động, có khả năng sinh lợi từ tài sản đã tích. Mùa của vận này thuận cho việc khai thác giá trị từ những gì đã giữ lâu — bất động sản sinh lời, kiến thức cũ thành sản phẩm mới, quan hệ cũ mở dòng tài.",
    light_side:
      "Khi tổ hợp thuận, biểu hiện thành người có kho mở — tích lũy được và lưu thông được, tài sản sinh lời, kiến thức cũ tạo giá trị mới. Hợp với vai quản lý quỹ, đầu tư dài hạn, người khai thác tài sản gia tộc.",
    shadow_side:
      "Khi tổ hợp thiếu trục giữ, kho mở dễ chuyển thành dòng tài chảy ra nhiều hơn vào, tích được mà tiêu cũng nhanh. Có thể chuyển thành sống dựa vào dòng Hóa Lộc đến mà không xây nền tự lực.",
    outcome_summary:
      "Mộ đứng cùng Hóa Lộc là kho mở — bản thể có tích và có dòng.",
    archetype: "Pha kho + dòng tài lưu thông.",
  },
];

// ────────────────────────────────────────────────────────────────────────────
// banned token validator
// ────────────────────────────────────────────────────────────────────────────

const BANNED_PATTERNS: { label: string; re: RegExp }[] = [
  { label: "tinh diệu", re: /tinh\s+diệu/i },
  { label: "chính diệu", re: /chính\s+diệu/i },
  { label: "phận Mệnh", re: /phận\s+Mệnh/i },
  { label: "miếu địa", re: /miếu\s+địa/i },
  { label: "hãm địa", re: /hãm\s+địa/i },
  { label: "Hợp [A-ZĐ]", re: /Hợp\s+[A-ZĐ]/ },
  { label: "Không hợp", re: /Không\s+hợp/i },
  { label: "predict: sẽ", re: /\bsẽ\s+(giàu|nghèo|ốm|cưới|mất|được|gặp)/i },
  { label: "predict: chắc chắn", re: /chắc\s+chắn/i },
  { label: "predict: tất yếu", re: /tất\s+yếu/i },
  { label: "moralize: tai họa", re: /tai\s+họa/i },
  { label: "moralize: đau khổ", re: /đau\s+khổ/i },
  { label: "moralize: chết chóc", re: /chết\s+chóc/i },
  { label: "phái: theo phái", re: /theo\s+phái/i },
  { label: "phái: phái Bắc", re: /phái\s+(Bắc|Trung|Việt|Nam)/i },
  { label: "english: energy", re: /\benergy\b/i },
  { label: "english: vibe", re: /\bvibe\b/i },
  { label: "english: focus", re: /\bfocus\b/i },
  { label: "english: layer", re: /\blayer\b/i },
  { label: "bay vào", re: /\bbay\s+vào/i },
  { label: "đáp vào", re: /\bđáp\s+vào/i },
  { label: "rơi vào", re: /\brơi\s+vào/i },
];

function validateRecord(rec: CachCucRecord): string[] {
  const errors: string[] = [];
  const fields: { name: string; text: string }[] = [
    { name: "description", text: rec.description },
    { name: "light_side", text: rec.light_side },
    { name: "shadow_side", text: rec.shadow_side },
    { name: "outcome_summary", text: rec.outcome_summary },
    { name: "archetype", text: rec.archetype },
  ];
  for (const f of fields) {
    for (const b of BANNED_PATTERNS) {
      if (b.re.test(f.text)) {
        errors.push(`[${rec.name}] ${f.name}: banned token "${b.label}"`);
      }
    }
  }
  // length checks
  const descWords = rec.description.split(/\s+/).length;
  if (descWords < 100 || descWords > 170) {
    errors.push(`[${rec.name}] description ${descWords} words (target 110-150)`);
  }
  const lightWords = rec.light_side.split(/\s+/).length;
  if (lightWords < 40 || lightWords > 90) {
    errors.push(`[${rec.name}] light_side ${lightWords} words (target 50-80)`);
  }
  const shadowWords = rec.shadow_side.split(/\s+/).length;
  if (shadowWords < 40 || shadowWords > 90) {
    errors.push(`[${rec.name}] shadow_side ${shadowWords} words (target 50-80)`);
  }
  return errors;
}

// ────────────────────────────────────────────────────────────────────────────
// main
// ────────────────────────────────────────────────────────────────────────────

async function main() {
  const ALL: CachCucRecord[] = [...GROUP_A, ...GROUP_D, ...GROUP_E];

  if (ALL.length !== 25) {
    console.error(`✗ expected 25 records, got ${ALL.length}`);
    process.exit(1);
  }

  // unique name check
  const names = new Set<string>();
  for (const r of ALL) {
    if (names.has(r.name)) {
      console.error(`✗ duplicate name: ${r.name}`);
      process.exit(1);
    }
    names.add(r.name);
  }

  // banned token validation
  const allErrors: string[] = [];
  for (const r of ALL) {
    allErrors.push(...validateRecord(r));
  }
  if (allErrors.length > 0) {
    console.error("✗ validation failed:");
    for (const e of allErrors) console.error("  " + e);
    process.exit(1);
  }

  console.log(`✓ ${ALL.length} records validated, 0 banned tokens`);

  if (DRY_RUN) {
    console.log("[dry-run] skipping live upsert");
    return;
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    console.error("✗ missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY/SUPABASE_SERVICE_ROLE_KEY");
    process.exit(1);
  }
  const sb = createClient(url, key);

  const now = new Date().toISOString();
  const rows = ALL.map((r) => ({
    name: r.name,
    vi_label: r.vi_label,
    category: r.category,
    subcategory: r.subcategory,
    required_stars: r.required_stars,
    position_type: r.position_type,
    branch_constraints: r.branch_constraints ?? null,
    description: r.description,
    light_side: r.light_side,
    shadow_side: r.shadow_side,
    outcome_summary: r.outcome_summary,
    archetype: r.archetype,
    phai_authority: "thai_thu_lang",
    last_authored_at: now,
    authored_by: "claude-code-agent-cc5a",
  }));

  const { error } = await sb.from("tuvi_cach_cuc").upsert(rows, { onConflict: "name" });
  if (error) {
    console.error("✗ upsert failed:", error.message);
    process.exit(1);
  }
  console.log(`✓ upserted ${rows.length} records into tuvi_cach_cuc`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
