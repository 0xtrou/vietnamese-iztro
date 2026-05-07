#!/usr/bin/env -S npx tsx
/**
 * Migration 065 — Sprint 3 Batch CC6: 30 cách cục giáp phụ tinh + La Võng/Tuần/Triệt × Nam Phái.
 *
 * Sprint 3 — seed `tuvi_cach_cuc` (schema từ migration 056) với cách cục
 * giáp phụ tinh + cách cục cấm chế (Tuần / Triệt / La Võng).
 *
 * Voice: register 30/70 (xem docs/voice-guide.md §3.1 + §4.1 — canonical sample).
 *
 * Scope:
 *   Group A — phu_tinh_giap (15 records):
 *     1. Tả Hữu giáp Mệnh
 *     2. Khôi Việt giáp Mệnh
 *     3. Xương Khúc giáp Mệnh
 *     4. Long Phượng giáp Mệnh
 *     5. Khốc Hư giáp Mệnh
 *     6. Quang Quý giáp Mệnh
 *     7. Ân Quang Thiên Quý giáp Mệnh
 *     8. Lộc Tồn giáp Mệnh
 *     9. Cô Quả giáp Mệnh
 *    10. Đào Hồng giáp Mệnh
 *    11. Hỏa Linh giáp Mệnh
 *    12. Kình Đà giáp Mệnh
 *    13. Không Kiếp giáp Mệnh
 *    14. Tả Hữu giáp Tử Vi
 *    15. Lộc Mã giáp Mệnh
 *
 *   Group B — la_vong_tuan_triet (15 records):
 *     1. Triệt án ngữ Mệnh
 *     2. Tuần án ngữ Mệnh
 *     3. Tuần Triệt đồng cung
 *     4. Triệt cắt Hóa Kỵ
 *     5. Tuần che Hóa Lộc
 *     6. Triệt cắt Hóa Lộc
 *     7. Tuần che Tử Vi
 *     8. Triệt cắt Tử Vi
 *     9. Tuần Triệt giáp Mệnh
 *    10. La Võng tại Thìn Tuất
 *    11. La Võng + Hóa Kỵ
 *    12. La Võng + Tử Vi
 *    13. La Võng + Thất Sát
 *    14. La Võng + Phá Quân
 *    15. Triệt cắt sát tinh
 *
 * Mỗi record UPSERT theo column `name` (UNIQUE).
 *
 * Voice rules (HARD):
 *   - 30% Hán-Việt / 70% tiếng Việt hiện đại
 *   - NATURE only — KHÔNG predict, KHÔNG outcome promise
 *   - Brightness 5-cấp khi cần ("sáng / tối / mờ" trong văn xuôi)
 *   - Phi hóa: nhập / xuất (KHÔNG bay vào / đáp vào / rơi vào)
 *   - KHÔNG phái compare
 *   - KHÔNG English code-switch
 *   - KHÔNG "Hợp X / Không hợp Y"
 *   - KHÔNG "tinh diệu / chính diệu / phận Mệnh / cấu hình / miếu địa / hãm địa"
 *   - KHÔNG câu hỏi cuối
 *
 * Idempotent: re-run safe (UPSERT theo name).
 *
 * Usage:
 *   npx tsx scripts/apply-migration-065-cc6-cach-cuc-giap-tuan-triet.ts --dry-run
 *   npx tsx scripts/apply-migration-065-cc6-cach-cuc-giap-tuan-triet.ts             # apply live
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

type Branch = "Tý" | "Sửu" | "Dần" | "Mão" | "Thìn" | "Tỵ" | "Ngọ" | "Mùi" | "Thân" | "Dậu" | "Tuất" | "Hợi";

type Category = "phu_tinh_giap" | "la_vong_tuan_triet";
type PositionType = "giap" | "dong_cung" | "toa_thu" | "doi_xung" | "tam_phuong_tu_chinh";

interface CachCucRecord {
  name: string;
  vi_label: string;
  category: Category;
  subcategory: string;
  required_stars: string[];
  position_type: PositionType;
  branch_constraints?: { branches: Branch[] };
  description: string;
  light_side: string;
  shadow_side: string;
  outcome_summary: string;
  archetype: string;
}

// ────────────────────────────────────────────────────────────────────────────
// Group A — Phụ tinh giáp Mệnh (15 records)
// ────────────────────────────────────────────────────────────────────────────

const GROUP_A: CachCucRecord[] = [
  // ─────────────────── 1. Tả Hữu giáp Mệnh ───────────────────
  {
    name: "Ta Huu Giap Menh",
    vi_label: "Tả Hữu giáp Mệnh",
    category: "phu_tinh_giap",
    subcategory: "phu_ta_giap",
    required_stars: ["Tả Phù", "Hữu Bật"],
    position_type: "giap",
    description:
      "Tả Hữu giáp Mệnh là cách Tả Phù và Hữu Bật đứng hai bên cung Mệnh, không tọa cung mà kẹp Mệnh ở giữa. Khí của cách này là khí của trợ lực kề bên: hai cánh tay đứng sát mà không đè lên trục, người ngồi giữa được nâng từ hai phía mà vẫn giữ vai chủ. Bản thể của người có cách này nhận trợ lực đến từ ngoài tự nhiên, có người đỡ ở các khúc khó, gặp việc thường có người tin cậy đứng kề. Khí kề bên này khác với khí tọa cung: trợ lực không hòa vào trục Mệnh mà bao quanh, người vẫn tự ra quyết định nhưng có nền đỡ chắc. Phù hợp với các vai cần cộng tác đồng cấp, đứng đầu nhóm nhỏ, làm việc trong tổ chức có cấu trúc rõ.",
    light_side:
      "Khi cách thuận và Mệnh có chính tinh đỡ, Tả Hữu giáp Mệnh biểu hiện thành người có duyên gặp người đỡ tự nhiên — bạn cộng sự, đồng nghiệp tin cậy, người dìu ở các khúc chuyển. Có khả năng gắn kết người khác quanh mình mà không cần ép. Trong tổ chức là trục có hai cánh, làm việc nhóm trơn, được lòng đồng cấp. Trợ lực đến không phải do cầu mà do khí tự thu hút.",
    shadow_side:
      "Khi Mệnh không có chính tinh đỡ hoặc bị sát tinh chèn, Tả Hữu giáp Mệnh dễ chuyển thành phụ thuộc trợ lực bên ngoài, không có người đỡ thì khó tự đứng. Có thể bị kéo theo nhóm bạn không phù hợp, hoặc giữ quá lâu các quan hệ đã hết duyên. Trong các quyết định lớn, dễ chờ ý kiến người khác thay vì tự định.",
    outcome_summary:
      "Tả Hữu giáp Mệnh là mạch trợ lực kề bên — người ngồi giữa được nâng hai phía mà vẫn giữ vai chủ.",
    archetype: "Phụ tá tinh giáp — bộ trợ lực đồng cấp.",
  },

  // ─────────────────── 2. Khôi Việt giáp Mệnh ───────────────────
  {
    name: "Khoi Viet Giap Menh",
    vi_label: "Khôi Việt giáp Mệnh",
    category: "phu_tinh_giap",
    subcategory: "khoi_viet_giap",
    required_stars: ["Thiên Khôi", "Thiên Việt"],
    position_type: "giap",
    description:
      "Khôi Việt giáp Mệnh là cách Thiên Khôi và Thiên Việt đứng hai bên cung Mệnh, không tọa cung mà kẹp Mệnh ở giữa. Khí của cách này là khí của quý nhân kề bên: hai sao quý đứng sát, người ngồi giữa được giới thiệu, được tiến cử, được nhận cơ duyên đến từ người trên. Bản thể nghiêng về có duyên gặp người có địa vị, được người lớn tuổi hoặc người có chức quan tâm, các cơ hội thường đến qua giới thiệu thay vì cầu cạnh. Khí quý nhân giáp khác với tọa cung: cơ duyên đến từ ngoài, không tự sinh trong trục, nên cần Mệnh có chính tinh đủ để đón và giữ. Phù hợp với các vai cần mạng lưới quan hệ, công việc có yếu tố tiến cử, môi trường có thứ bậc rõ.",
    light_side:
      "Khi cách thuận và Mệnh có chính tinh đỡ, Khôi Việt giáp Mệnh biểu hiện thành người có duyên gặp quý nhân ở các khúc quan trọng — được giới thiệu vào vị trí tốt, được người trên đỡ ở các bước chuyển. Có nét trang trọng tự nhiên trong cách giao tiếp, dễ được người lớn tuổi tin tưởng. Cơ hội đến không qua cạnh tranh trực diện mà qua quan hệ.",
    shadow_side:
      "Khi Mệnh không đủ chính tinh đỡ hoặc bị sát tinh chèn, Khôi Việt giáp Mệnh dễ chuyển thành chờ quý nhân quá lâu, không có giới thiệu thì không tự bước. Có thể bị mất cơ hội do không nắm khi quý nhân đến. Trong môi trường không có thứ bậc rõ, khí quý nhân khó phát huy.",
    outcome_summary:
      "Khôi Việt giáp Mệnh là mạch quý nhân kề bên — cơ duyên đến qua giới thiệu, người ngồi giữa được tiến cử.",
    archetype: "Quý nhân tinh giáp — bộ tiến cử.",
  },

  // ─────────────────── 3. Xương Khúc giáp Mệnh ───────────────────
  {
    name: "Xuong Khuc Giap Menh",
    vi_label: "Xương Khúc giáp Mệnh",
    category: "phu_tinh_giap",
    subcategory: "xuong_khuc_giap",
    required_stars: ["Văn Xương", "Văn Khúc"],
    position_type: "giap",
    description:
      "Xương Khúc giáp Mệnh là cách Văn Xương và Văn Khúc đứng hai bên cung Mệnh, không tọa cung mà kẹp Mệnh ở giữa. Khí của cách này là khí của văn chương kề bên: chữ nghĩa và lời nói đứng sát, người ngồi giữa được trau dồi văn hóa, được nuôi dưỡng bằng tri thức và biểu đạt. Bản thể nghiêng về học vấn, có chiều sâu suy nghĩ, biết viết biết nói, có khả năng diễn đạt phức tạp một cách rõ ràng. Khí văn giáp khác với tọa cung: tri thức đến từ môi trường nuôi dưỡng — gia đình, trường lớp, sách vở — bao quanh chứ không nội phát từ trục. Phù hợp với các nghề viết, dạy, nghiên cứu, các công việc đòi hỏi vừa lý luận vừa biểu đạt.",
    light_side:
      "Khi cách thuận và Mệnh có chính tinh đỡ, Xương Khúc giáp Mệnh biểu hiện thành người có nền học vấn vững, viết và nói đều đẹp, biết trau chuốt câu chữ mà không khô. Có duyên với sách vở, với trường lớp, với các môi trường có chiều sâu trí tuệ. Trong giao tiếp tạo cảm giác có học, lời ra có chất, được người trí thức đánh giá cao.",
    shadow_side:
      "Khi Mệnh thiếu chính tinh đỡ hoặc bị sát tinh chèn, Xương Khúc giáp Mệnh dễ chuyển thành mọt sách thiếu thực tế, biết nhiều mà không làm, hoặc văn chương sáo rỗng không chở được nội dung. Có thể quá chú ý hình thức mà mất chất, hoặc dùng lời để che thiếu hành động.",
    outcome_summary:
      "Xương Khúc giáp Mệnh là mạch văn chương kề bên — chữ và lời nuôi dưỡng người ngồi giữa qua tri thức.",
    archetype: "Văn tinh giáp — bộ trí thức.",
  },

  // ─────────────────── 4. Long Phượng giáp Mệnh ───────────────────
  {
    name: "Long Phuong Giap Menh",
    vi_label: "Long Phượng giáp Mệnh",
    category: "phu_tinh_giap",
    subcategory: "long_phuong_giap",
    required_stars: ["Long Trì", "Phượng Các"],
    position_type: "giap",
    description:
      "Long Phượng giáp Mệnh là cách Long Trì và Phượng Các đứng hai bên cung Mệnh, không tọa cung mà kẹp Mệnh ở giữa. Khí của cách này là khí của vẻ đẹp và phong thái kề bên: rồng và phượng đứng đôi, người ngồi giữa có thần thái, có nét quý phái tự nhiên trong dáng và lời. Bản thể nghiêng về thẩm mỹ, có sự nhạy cảm với cái đẹp, biết bày biện không gian sống và phục sức. Khí Long Phượng giáp khác với tọa cung: vẻ ngoài và phong thái đến từ môi trường nuôi dưỡng — gia đình có gu, vùng đất có truyền thống — bao quanh người chứ không phải nội phát mạnh. Phù hợp với các nghề liên quan thẩm mỹ, nghệ thuật, ngoại giao, các vai cần xuất hiện trước đám đông.",
    light_side:
      "Khi cách thuận và Mệnh có chính tinh đỡ, Long Phượng giáp Mệnh biểu hiện thành người có thần thái dễ nhận, dáng vẻ trang nhã, biết ăn mặc không phô trương mà có chất. Có khả năng tạo không gian đẹp, biết tổ chức tiệc, biết trang trí. Trong giao tiếp xã hội tạo ấn tượng tốt, được nhớ đến qua phong thái thay vì lời nói.",
    shadow_side:
      "Khi Mệnh thiếu chính tinh đỡ, Long Phượng giáp Mệnh dễ chuyển thành chú trọng hình thức mà nhẹ nội dung, dành quá nhiều thời gian cho vẻ ngoài. Có thể trở nên kiêu ngầm, đánh giá người qua dáng, hoặc bị thu hút bởi các môi trường phù hoa mà không có chiều sâu thật.",
    outcome_summary:
      "Long Phượng giáp Mệnh là mạch thần thái kề bên — vẻ đẹp và phong thái bao quanh người ngồi giữa.",
    archetype: "Mỹ tinh giáp — bộ thẩm mỹ.",
  },

  // ─────────────────── 5. Khốc Hư giáp Mệnh ───────────────────
  {
    name: "Khoc Hu Giap Menh",
    vi_label: "Khốc Hư giáp Mệnh",
    category: "phu_tinh_giap",
    subcategory: "khoc_hu_giap",
    required_stars: ["Thiên Khốc", "Thiên Hư"],
    position_type: "giap",
    description:
      "Khốc Hư giáp Mệnh là cách Thiên Khốc và Thiên Hư đứng hai bên cung Mệnh, không tọa cung mà kẹp Mệnh ở giữa. Khí của cách này là khí của cô độc và trống rỗng kề bên: tiếng khóc và sự trống đứng đôi, người ngồi giữa thường có cảm giác bị bao bọc bởi nỗi buồn không tên, không gian sống có nét hiu quạnh ngay cả khi có người. Bản thể nghiêng về nội tâm sâu, dễ trầm cảm khi không có công việc cuốn, có khả năng cảm nỗi đau của người khác sâu hơn người thường. Khí giáp này khác với tọa cung: nỗi buồn đến từ môi trường — không khí gia đình, vùng đất, các sự kiện sớm — bao quanh người chứ không tự sinh trong trục Mệnh. Phù hợp với các nghề có yếu tố trị liệu, viết về nỗi đau, các công việc cần đồng cảm sâu.",
    light_side:
      "Khi cách thuận và có cát tinh điều hòa, Khốc Hư giáp Mệnh biểu hiện thành người có chiều sâu nội tâm hiếm, hiểu được tầng đau của người khác mà không né tránh. Phù hợp với vai trị liệu, viết về thân phận, các nghề tiếp xúc với người đang khủng hoảng. Có khả năng ngồi với nỗi buồn của người khác mà không tránh, không vội xoa.",
    shadow_side:
      "Khi Mệnh thiếu chính tinh đỡ hoặc có sát tinh chèn, Khốc Hư giáp Mệnh dễ chuyển thành sống trong nỗi buồn không lý do, mất động lực dễ, cảm giác cô độc kéo dài ngay cả trong gia đình đông người. Có thể có khúc đời gặp mất mát sớm hoặc môi trường nuôi dưỡng thiếu ấm áp.",
    outcome_summary:
      "Khốc Hư giáp Mệnh là mạch cô độc kề bên — không gian quanh người ngồi giữa có nét trống và buồn.",
    archetype: "Sầu tinh giáp — bộ nội tâm sâu.",
  },

  // ─────────────────── 6. Quang Quý giáp Mệnh (Tam Thai Bát Tọa) ───────────────────
  {
    name: "Tam Thai Bat Toa Giap Menh",
    vi_label: "Tam Thai Bát Tọa giáp Mệnh",
    category: "phu_tinh_giap",
    subcategory: "tam_thai_bat_toa_giap",
    required_stars: ["Tam Thai", "Bát Tọa"],
    position_type: "giap",
    description:
      "Tam Thai Bát Tọa giáp Mệnh là cách Tam Thai và Bát Tọa đứng hai bên cung Mệnh, không tọa cung mà kẹp Mệnh ở giữa. Khí của cách này là khí của ngôi vị ngầm kề bên: ba bậc và tám tòa đứng đôi, người ngồi giữa có nền địa vị tự nhiên, được sắp xếp vào các vai có thứ bậc mà không phải tranh giành trực diện. Bản thể nghiêng về có khí làm quan, có nét trầm tĩnh của người ngồi vị trí, biết giữ phép tắc và biết kính trên nhường dưới. Khí giáp này nuôi dưỡng người ngồi giữa qua môi trường có nề nếp — gia đình có truyền thống, tổ chức có cấu trúc, môi trường có quy tắc rõ. Phù hợp với các vai trí trong cơ quan nhà nước, tổ chức có thứ bậc, các công việc đòi hỏi giữ chuẩn mực.",
    light_side:
      "Khi cách thuận và Mệnh có chính tinh đỡ, Tam Thai Bát Tọa giáp Mệnh biểu hiện thành người có khí ngồi vị trí tự nhiên, được tin giao trách nhiệm sớm, biết giữ phép tắc mà không cứng. Trong tổ chức là trục có nề nếp, được kính trọng qua phong cách làm việc đúng mực. Thăng tiến chậm mà chắc, không vội vọt.",
    shadow_side:
      "Khi Mệnh thiếu chính tinh đỡ, Tam Thai Bát Tọa giáp Mệnh dễ chuyển thành cứng nhắc với quy tắc, đánh giá người qua thứ bậc thay vì năng lực. Có thể trở nên bảo thủ, ngại thay đổi nếp cũ, hoặc quá phụ thuộc cấu trúc tổ chức mà không tự đứng được khi ra ngoài.",
    outcome_summary:
      "Tam Thai Bát Tọa giáp Mệnh là mạch ngôi vị ngầm — người ngồi giữa được sắp vào thứ bậc tự nhiên.",
    archetype: "Quý tinh giáp — bộ thứ bậc.",
  },

  // ─────────────────── 7. Ân Quang Thiên Quý giáp Mệnh ───────────────────
  {
    name: "An Quang Thien Quy Giap Menh",
    vi_label: "Ân Quang Thiên Quý giáp Mệnh",
    category: "phu_tinh_giap",
    subcategory: "an_quang_thien_quy_giap",
    required_stars: ["Ân Quang", "Thiên Quý"],
    position_type: "giap",
    description:
      "Ân Quang Thiên Quý giáp Mệnh là cách Ân Quang và Thiên Quý đứng hai bên cung Mệnh, không tọa cung mà kẹp Mệnh ở giữa. Khí của cách này là khí của ơn huệ và quý khí kề bên: ân sủng và quý phái đứng đôi, người ngồi giữa được nhận sự ưu ái từ ngoài, có duyên gặp người trao cơ hội mà không cần đổi gì lại. Bản thể nghiêng về có nét quý phái ngầm trong tính cách, biết ơn, biết giữ ân, có khả năng nhận ơn và trả ơn theo cách trang trọng. Khí giáp này khác với Khôi Việt: ân huệ đến lặng hơn, không qua kênh chính thức tiến cử mà qua các mối duyên đời thường có sức nâng. Phù hợp với các vai trí cần giữ uy tín lâu dài, các nghề có yếu tố quan hệ trao đổi giá trị.",
    light_side:
      "Khi cách thuận và Mệnh có chính tinh đỡ, Ân Quang Thiên Quý giáp Mệnh biểu hiện thành người có duyên nhận ơn ở các khúc khó — được người không quá thân giúp một việc lớn. Có lòng biết ơn rõ, giữ quan hệ lâu dài qua cách trả ơn tinh tế. Trong xã hội tạo nét quý phái nhẹ, được người tin tưởng giao việc tế nhị.",
    shadow_side:
      "Khi Mệnh thiếu chính tinh đỡ, Ân Quang Thiên Quý giáp Mệnh dễ chuyển thành quá phụ thuộc ơn người, không tự lập được, hoặc giữ ơn thành nợ tâm lý kéo dài. Có thể không phân biệt được khi nào nhận khi nào từ chối, dẫn đến vướng vào các quan hệ có điều kiện ngầm.",
    outcome_summary:
      "Ân Quang Thiên Quý giáp Mệnh là mạch ơn huệ kề bên — quý khí lặng bao quanh người ngồi giữa.",
    archetype: "Ân tinh giáp — bộ ơn huệ.",
  },

  // ─────────────────── 8. Lộc Tồn giáp Mệnh ───────────────────
  {
    name: "Loc Ton Giap Menh",
    vi_label: "Lộc Tồn giáp Mệnh",
    category: "phu_tinh_giap",
    subcategory: "loc_ton_giap",
    required_stars: ["Lộc Tồn"],
    position_type: "giap",
    description:
      "Lộc Tồn giáp Mệnh là cách Lộc Tồn không tọa cung Mệnh nhưng đứng kề một bên — kèm theo Đà La và Kình Dương giáp Lộc tự nhiên ở hai biên. Khí của cách này là khí của tài lộc kề bên với cảnh giới hai sát: kho tài đứng sát mà có hai sát canh giữ, không cho khí Lộc thoát dễ. Bản thể nghiêng về tích lũy tài sản chậm mà chắc, có khí giữ tiền, biết tiết chế chi tiêu, đồng tiền vào không tan nhanh. Khí giáp này khác với tọa Lộc: tài chính không nội phát mạnh từ trục Mệnh mà đến từ môi trường — gia đình, công việc, các nguồn thu cố định kề bên. Cần Mệnh có chính tinh đủ vững để đón và quản. Phù hợp với các nghề có thu nhập đều đặn, công việc tài chính, các vai cần kỷ luật chi tiêu.",
    light_side:
      "Khi cách thuận và Mệnh có chính tinh đỡ, Lộc Tồn giáp Mệnh biểu hiện thành người có khí giữ tiền tự nhiên, biết tiết kiệm mà không hà tiện, có thu nhập đều đặn từ nguồn ổn định. Tài sản tích tụ chậm qua nhiều năm, không phát đột biến nhưng cũng không đổ vỡ. Trong gia đình là người giữ tay hòm, được tin giao tài chính.",
    shadow_side:
      "Khi Mệnh thiếu chính tinh đỡ, Lộc Tồn giáp Mệnh dễ chuyển thành ki bo, giữ tiền quá chặt mà mất các cơ hội đầu tư, hoặc bị hai sát Kình Đà ép vào lo âu tài chính kéo dài. Có thể có giai đoạn cô độc do quá tập trung tích lũy, hoặc bị người khác lợi dụng tính tiết kiệm để vay không trả.",
    outcome_summary:
      "Lộc Tồn giáp Mệnh là mạch tài lộc kề bên với hai sát canh — kho đứng sát, khí không thoát dễ.",
    archetype: "Tài tinh giáp — bộ tích lũy.",
  },

  // ─────────────────── 9. Cô Quả giáp Mệnh ───────────────────
  {
    name: "Co Qua Giap Menh",
    vi_label: "Cô Quả giáp Mệnh",
    category: "phu_tinh_giap",
    subcategory: "co_qua_giap",
    required_stars: ["Cô Thần", "Quả Tú"],
    position_type: "giap",
    description:
      "Cô Quả giáp Mệnh là cách Cô Thần và Quả Tú đứng hai bên cung Mệnh, không tọa cung mà kẹp Mệnh ở giữa. Khí của cách này là khí của cô độc kề bên: thần cô và sao quả đứng đôi, người ngồi giữa thường có cảm giác đứng riêng ngay trong đám đông, không dễ hòa vào nhóm dù không xa cách. Bản thể nghiêng về sống nội tâm, có khả năng tự đứng một mình lâu, biết tự giải quyết các vấn đề riêng mà không cần người chia sẻ liên tục. Khí giáp này nuôi dưỡng người qua môi trường có nét tách biệt — sống xa quê, công việc đặc thù, vai trí trong tổ chức không có đồng cấp gần. Phù hợp với các nghề đòi hỏi tập trung cá nhân cao, công việc nghiên cứu, các vai cần làm việc độc lập dài.",
    light_side:
      "Khi cách thuận và có cát tinh điều hòa, Cô Quả giáp Mệnh biểu hiện thành người có khả năng tự đứng vững mà không cần chỗ dựa, biết hưởng cô độc mà không trầm cảm. Phù hợp với vai nghiên cứu, sáng tác, các nghề đòi hỏi tập trung dài. Trong tổ chức là người ngồi vị trí riêng, không cần dây mơ rễ má mà vẫn làm tốt phần mình.",
    shadow_side:
      "Khi Mệnh thiếu chính tinh đỡ hoặc có sát tinh chèn, Cô Quả giáp Mệnh dễ chuyển thành cô độc tiêu cực, ngại tiếp xúc, từ chối các quan hệ thân mật. Có thể có khúc đời ly biệt sớm với người thân, hoặc trong hôn nhân giữ khoảng cách lớn dù không ly hôn.",
    outcome_summary:
      "Cô Quả giáp Mệnh là mạch cô độc kề bên — người ngồi giữa đứng riêng ngay trong đám đông.",
    archetype: "Cô tinh giáp — bộ độc lập.",
  },

  // ─────────────────── 10. Đào Hồng giáp Mệnh ───────────────────
  {
    name: "Dao Hong Giap Menh",
    vi_label: "Đào Hồng giáp Mệnh",
    category: "phu_tinh_giap",
    subcategory: "dao_hong_giap",
    required_stars: ["Đào Hoa", "Hồng Loan"],
    position_type: "giap",
    description:
      "Đào Hồng giáp Mệnh là cách Đào Hoa và Hồng Loan đứng hai bên cung Mệnh, không tọa cung mà kẹp Mệnh ở giữa. Khí của cách này là khí của duyên tình kề bên: hoa đào và rèm hồng đứng đôi, người ngồi giữa có sức hút tự nhiên trong giao tiếp, các quan hệ tình cảm đến không cần cầu. Bản thể nghiêng về có duyên với người khác giới, biết tạo không khí ấm trong tiếp xúc, có nét lãng mạn tự nhiên trong cách yêu và sống. Khí giáp này khác với tọa cung Đào hoặc Hồng: duyên đến từ môi trường — bạn bè, công việc, các sự kiện xã hội — bao quanh người chứ không nội phát mạnh từ trục. Phù hợp với các nghề tiếp xúc, dịch vụ, nghệ thuật biểu diễn, các vai có yếu tố giao tế.",
    light_side:
      "Khi cách thuận và Mệnh có chính tinh đỡ, Đào Hồng giáp Mệnh biểu hiện thành người có duyên giao tiếp ấm, dễ kết bạn, dễ được người khác giới quý mến. Có khả năng tạo không khí lãng mạn trong quan hệ thân mật, biết yêu mà không quá ràng buộc. Trong xã hội là người dễ gần, được nhớ đến qua nét ấm áp.",
    shadow_side:
      "Khi Mệnh thiếu chính tinh đỡ hoặc có sát tinh chèn, Đào Hồng giáp Mệnh dễ chuyển thành đa tình, khó giữ một quan hệ lâu, hoặc bị cuốn vào các duyên không phù hợp. Có thể có khúc đời rối tình cảm, dùng sức hút để tránh đối diện vấn đề thật trong quan hệ.",
    outcome_summary:
      "Đào Hồng giáp Mệnh là mạch duyên tình kề bên — sức hút bao quanh người ngồi giữa qua giao tiếp tự nhiên.",
    archetype: "Đào hoa tinh giáp — bộ duyên tình.",
  },

  // ─────────────────── 11. Hỏa Linh giáp Mệnh ───────────────────
  {
    name: "Hoa Linh Giap Menh",
    vi_label: "Hỏa Linh giáp Mệnh",
    category: "phu_tinh_giap",
    subcategory: "hoa_linh_giap",
    required_stars: ["Hỏa Tinh", "Linh Tinh"],
    position_type: "giap",
    description:
      "Hỏa Linh giáp Mệnh là cách Hỏa Tinh và Linh Tinh đứng hai bên cung Mệnh, không tọa cung mà kẹp Mệnh ở giữa. Khí của cách này là khí của lửa kề bên: hỏa và linh đứng đôi, người ngồi giữa thường có nội nhiệt cao, dễ kích động, các sự kiện đột biến đến nhanh và đi nhanh. Bản thể nghiêng về phản ứng nhanh, có sức bùng phát trong khúc cần, dám liều ở các tình huống căng. Khí giáp này khác với tọa Hỏa Linh: nội nhiệt không nội phát mạnh từ trục mà đến từ các kích thích bên ngoài — môi trường biến động, công việc áp lực, các sự kiện đột ngột. Cần Mệnh có chính tinh đủ vững để chứa nhiệt mà không đốt mình. Phù hợp với các nghề có yếu tố nhanh và quyết đoán — cứu hộ, quân sự, kinh doanh nhịp nhanh, các vai cần phản xạ tức thời.",
    light_side:
      "Khi cách thuận và Mệnh có chính tinh đủ vững (đặc biệt Tham Lang gặp Hỏa Linh là cách phát đột biến), Hỏa Linh giáp Mệnh biểu hiện thành người có sức bùng phát trong khúc khẩn cấp, phản ứng nhanh ở các tình huống căng. Có khả năng đẩy việc qua khúc khó bằng cường độ cao trong thời gian ngắn. Trong nghề kinh doanh có thể có cú phát rõ rệt.",
    shadow_side:
      "Khi Mệnh thiếu chính tinh đỡ hoặc bị các sát tinh khác chồng vào, Hỏa Linh giáp Mệnh dễ chuyển thành nóng tính bộc phát, dễ va chạm trong giao tiếp, các sự kiện tai nạn dễ đến đột ngột. Có thể có khúc đời gặp tai họa bất ngờ, hoặc nội tâm cháy ngầm gây mệt mỏi kéo dài.",
    outcome_summary:
      "Hỏa Linh giáp Mệnh là mạch lửa kề bên — nội nhiệt cao bao quanh người ngồi giữa qua kích thích ngoài.",
    archetype: "Hỏa sát tinh giáp — bộ bùng phát.",
  },

  // ─────────────────── 12. Kình Đà giáp Mệnh ───────────────────
  {
    name: "Kinh Da Giap Menh",
    vi_label: "Kình Đà giáp Mệnh",
    category: "phu_tinh_giap",
    subcategory: "kinh_da_giap",
    required_stars: ["Kình Dương", "Đà La"],
    position_type: "giap",
    description:
      "Kình Đà giáp Mệnh là cách Kình Dương và Đà La đứng hai bên cung Mệnh, không tọa cung mà kẹp Mệnh ở giữa — đây là thế tự nhiên đi kèm khi Lộc Tồn ở cung khác giáp Mệnh. Khí của cách này là khí của hai sát canh kề bên: kiếm và xích đứng đôi, người ngồi giữa luôn có cảm giác bị áp lực từ hai phía, các vấn đề thường đến cùng lúc một bên cấp một bên dây dưa. Bản thể nghiêng về phải tự rèn ý chí lớn để đứng vững, có khả năng chịu áp lực kép, biết xoay sở trong tình huống bị chèn ép. Cần Mệnh có chính tinh thật vững mới chứa được hai sát giáp. Phù hợp với các nghề đòi hỏi sức bền cao, công việc cạnh tranh khốc liệt, các vai có yếu tố đối đầu.",
    light_side:
      "Khi Mệnh có chính tinh thật vững (đặc biệt Thất Sát, Phá Quân, Tham Lang) và có cát tinh điều hòa, Kình Đà giáp Mệnh biểu hiện thành người có ý chí thép, không dễ ngã trước áp lực, càng khó càng bền. Phù hợp với vai chiến đấu kéo dài, các nghề rèn người qua thử thách. Khả năng vượt khó cao, qua các khúc đứt vẫn đứng dậy được.",
    shadow_side:
      "Khi Mệnh thiếu chính tinh đỡ, Kình Đà giáp Mệnh dễ chuyển thành sống trong áp lực thường trực, hai bên đều có vấn đề, không có khúc thư giãn. Có thể có khúc đời gặp kiện tụng, tai nạn, hoặc nội tâm bị bào mòn bởi lo âu kép kéo dài.",
    outcome_summary:
      "Kình Đà giáp Mệnh là mạch hai sát canh — người ngồi giữa rèn ý chí qua áp lực bên kép.",
    archetype: "Sát tinh giáp — bộ áp lực kép.",
  },

  // ─────────────────── 13. Không Kiếp giáp Mệnh ───────────────────
  {
    name: "Khong Kiep Giap Menh",
    vi_label: "Không Kiếp giáp Mệnh",
    category: "phu_tinh_giap",
    subcategory: "khong_kiep_giap",
    required_stars: ["Địa Không", "Địa Kiếp"],
    position_type: "giap",
    description:
      "Không Kiếp giáp Mệnh là cách Địa Không và Địa Kiếp đứng hai bên cung Mệnh, không tọa cung mà kẹp Mệnh ở giữa. Khí của cách này là khí của trống và đoạt kề bên: hư không và cướp đoạt đứng đôi, người ngồi giữa thường gặp các khúc mất mát đột ngột — vật chất, quan hệ, niềm tin — đến không báo trước. Bản thể nghiêng về có chiều sâu suy ngẫm về vô thường, hiểu được tính tạm bợ của mọi thứ sớm hơn người thường, có khuynh hướng tìm về tâm linh hoặc nghệ thuật. Khí giáp này khác với tọa Không Kiếp: mất mát đến từ ngoài — sự kiện, người, hoàn cảnh — bao quanh người chứ không nội phát từ trục. Cần Mệnh có chính tinh đủ vững mới chứa được khí trống. Phù hợp với các nghề có yếu tố tâm linh, triết học, nghệ thuật trừu tượng, các công việc đòi hỏi nhìn xa hơn lợi ích trước mắt.",
    light_side:
      "Khi Mệnh có chính tinh thật vững và có cát tinh điều hòa, Không Kiếp giáp Mệnh biểu hiện thành người có cái nhìn thấu vô thường sớm, không tham bám, biết buông khi cần. Phù hợp với vai tu hành, nghệ sĩ trừu tượng, triết gia, các nghề đòi hỏi tách khỏi vật chất để nhìn rõ. Có khả năng tạo cái mới từ chỗ trống, sáng tạo không khuôn.",
    shadow_side:
      "Khi Mệnh thiếu chính tinh đỡ, Không Kiếp giáp Mệnh dễ chuyển thành sống trong cảm giác hư vô kéo dài, mất động lực, các sự kiện mất mát chồng chất. Có thể có khúc đời mất tài sản đột ngột, mất người thân, hoặc khủng hoảng niềm tin sâu mà không có nền chính tinh đủ chứa.",
    outcome_summary:
      "Không Kiếp giáp Mệnh là mạch trống và đoạt kề bên — vô thường bao quanh người ngồi giữa.",
    archetype: "Hư sát tinh giáp — bộ vô thường.",
  },

  // ─────────────────── 14. Tả Hữu giáp Tử Vi ───────────────────
  {
    name: "Ta Huu Giap Tu Vi",
    vi_label: "Tả Hữu giáp Tử Vi",
    category: "phu_tinh_giap",
    subcategory: "phu_ta_giap_de",
    required_stars: ["Tả Phù", "Hữu Bật", "Tử Vi"],
    position_type: "giap",
    description:
      "Tả Hữu giáp Tử Vi là cách Tả Phù và Hữu Bật đứng hai bên cung có Tử Vi tọa, không tọa cùng cung mà kẹp Tử Vi ở giữa. Khí của cách này là khí của đế tinh có phụ tá đứng kề: vua ngồi giữa, hai cánh tay đứng sát, không hòa vào trục mà bao quanh. Đây là cách cực mạnh của Tử Vi — đế tinh không cô đơn, có người đỡ thực sự ở hai phía. Bản thể nghiêng về có khí lãnh đạo có nền, biết phân vai, biết dùng người, không phải đế cô đơn. Trong các vị Tử Vi đứng đầu (Tý Ngọ, Tỵ Hợi), cách này nâng tổ chức lên rõ. Phù hợp với các vai trí lãnh đạo cao trong tổ chức lớn, các công việc đòi hỏi vừa đứng đầu vừa có ekip.",
    light_side:
      "Khi cách thuận và Tử Vi đủ sáng, Tả Hữu giáp Tử Vi biểu hiện thành lãnh đạo có ekip vững, dùng người được, biết phân quyền mà không mất kiểm soát. Trong tổ chức là trục có hai cánh, dưới có người làm tin, bên cạnh có người cố vấn. Sự nghiệp thường phát qua nhiều giai đoạn, mỗi giai đoạn có ekip mới đỡ.",
    shadow_side:
      "Khi Tử Vi gặp sát tinh nặng hoặc thiếu cát tinh điều hòa, Tả Hữu giáp Tử Vi dễ chuyển thành đế bị phụ tá lấn quyền, hoặc quá phụ thuộc ekip mà mất khả năng tự quyết. Có thể bị các phụ tá có ý đồ riêng kéo theo hướng không phù hợp, hoặc trong nội bộ ekip có tranh giành ngầm.",
    outcome_summary:
      "Tả Hữu giáp Tử Vi là mạch đế tinh có phụ tá kề bên — vua ngồi giữa, hai cánh tay đứng sát.",
    archetype: "Đế tinh + phụ tá giáp — bộ lãnh đạo có ekip.",
  },

  // ─────────────────── 15. Lộc Mã giáp Mệnh ───────────────────
  {
    name: "Loc Ma Giap Menh",
    vi_label: "Lộc Mã giáp Mệnh",
    category: "phu_tinh_giap",
    subcategory: "loc_ma_giap",
    required_stars: ["Lộc Tồn", "Thiên Mã"],
    position_type: "giap",
    description:
      "Lộc Mã giáp Mệnh là cách Lộc Tồn và Thiên Mã đứng hai bên cung Mệnh, không tọa cung mà kẹp Mệnh ở giữa — kho tài và ngựa lữ hành đứng đôi. Khí của cách này là khí của tài chính và di chuyển kề bên: tiền theo người, người đi đến đâu tài chuyển đến đó. Bản thể nghiêng về kiếm tiền qua các khúc di chuyển — đi xa, công tác, kinh doanh liên tỉnh liên quốc, các nghề có yếu tố lưu động. Khí giáp này khác với tọa Lộc Mã: không phải nội phát kho tài mạnh mà tài đến qua hoạt động ngoài. Cần Mệnh có chính tinh đủ để giữ tài khi tiền vào, không cho tan theo bước chân lữ hành. Phù hợp với các nghề thương mại, vận chuyển, du lịch, ngoại thương, các công việc có yếu tố đi lại nhiều.",
    light_side:
      "Khi cách thuận và Mệnh có chính tinh đỡ, Lộc Mã giáp Mệnh biểu hiện thành người có duyên kiếm tiền qua hoạt động ngoài — đi xa thì có thu, ở yên thì khí tài chậm. Phù hợp với vai kinh doanh có mạng lưới rộng, các nghề đòi hỏi di chuyển. Trong giai đoạn trẻ thường có khúc đi xa quê làm ăn, sau đó tích lũy được nền vững.",
    shadow_side:
      "Khi Mệnh thiếu chính tinh đỡ, Lộc Mã giáp Mệnh dễ chuyển thành mệt mỏi vì lúc nào cũng phải đi mới có thu, không có nền cố định. Có thể tiền vào tay liền tan theo các chuyến đi, hoặc sống quá du mục mà mất gốc gia đình. Trong giai đoạn lớn tuổi đòi hỏi an cư, cách này dễ gây bất an.",
    outcome_summary:
      "Lộc Mã giáp Mệnh là mạch tài và lữ kề bên — tiền theo người đi xa, người ngồi giữa kiếm qua di chuyển.",
    archetype: "Tài tinh + lữ tinh giáp — bộ thương lữ.",
  },
];

// ────────────────────────────────────────────────────────────────────────────
// Group B — La Võng / Tuần / Triệt (15 records)
// ────────────────────────────────────────────────────────────────────────────

const GROUP_B: CachCucRecord[] = [
  // ─────────────────── 1. Triệt án ngữ Mệnh ───────────────────
  {
    name: "Triet An Ngu Menh",
    vi_label: "Triệt án ngữ Mệnh",
    category: "la_vong_tuan_triet",
    subcategory: "triet_menh",
    required_stars: ["Triệt"],
    position_type: "toa_thu",
    description:
      "Triệt án ngữ Mệnh là cách sao Triệt tọa cung Mệnh, cắt ngang khí của các sao trong cung. Khí của Triệt là khí của cắt đứt và kết thúc: lưỡi dao chặt ngang, các tinh khí trong cung không lưu chuyển bình thường mà bị ngắt khúc. Bản thể của người có Triệt tại Mệnh thường có các khúc đời rõ rệt — giai đoạn trước Triệt mở và giai đoạn sau Triệt khác hẳn, như hai cuộc đời nối lại. Khí Triệt không phải hoàn toàn xấu: khi cung có sao xấu (Hóa Kỵ, sát tinh nặng), Triệt cắt đi cái xấu thành phản cách. Khi cung có sao tốt, Triệt cắt cái tốt làm chậm phát hoặc đứt giữa chừng. Bản thể này nghiêng về có khả năng làm lại từ đầu, biết kết thúc một chương để mở chương khác, có sức chịu các đứt gãy lớn mà không gãy hẳn.",
    light_side:
      "Khi Mệnh có sát tinh hoặc Hóa Kỵ và Triệt cắt đi (phản cách), người có cách này biểu hiện thành có khả năng vượt qua các khúc xấu mà người khác không qua được. Có sức làm lại sau khủng hoảng, biết kết thúc dứt khoát các chương cần đóng. Trong giai đoạn sau khúc Triệt thường mở ra hướng mới rõ rệt.",
    shadow_side:
      "Khi Mệnh có chính tinh tốt và Triệt cắt đi, người có cách này dễ gặp các khúc đứt gãy đột ngột — sự nghiệp đang lên thì đứt, quan hệ đang vững thì rời. Có cảm giác làm gì cũng không thành đến đích, đến gần thì có biến cắt ngang. Trong giai đoạn trẻ dễ có khúc đời gãy lớn cần làm lại từ đầu.",
    outcome_summary:
      "Triệt án ngữ Mệnh là mạch cắt đứt — đời chia thành các chương rõ rệt, kết thúc một chương để mở chương khác.",
    archetype: "Tinh chế cắt đứt — bộ kết thúc.",
  },

  // ─────────────────── 2. Tuần án ngữ Mệnh ───────────────────
  {
    name: "Tuan An Ngu Menh",
    vi_label: "Tuần án ngữ Mệnh",
    category: "la_vong_tuan_triet",
    subcategory: "tuan_menh",
    required_stars: ["Tuần"],
    position_type: "toa_thu",
    description:
      "Tuần án ngữ Mệnh là cách sao Tuần tọa cung Mệnh, làm chậm và che khí của các sao trong cung. Khí của Tuần là khí của ẩn và chậm: tấm màn phủ lên, các tinh khí trong cung không phát ra ngay mà phải qua thời gian dài mới hiện. Bản thể của người có Tuần tại Mệnh thường có khúc đời phát muộn — tuổi trẻ ẩn tài, không khoe, đến tuổi trung niên hoặc về sau mới bộc lộ rõ. Khí Tuần khác Triệt: không cắt đứt mà che, không phá mà giữ. Khi cung có sao tốt, Tuần làm chậm phát nhưng không mất; khi cung có sao xấu, Tuần che cái xấu làm giảm tác động. Bản thể này nghiêng về tích lũy lặng, có chiều sâu nội tại không hiển lộ ngay, cần thời gian để được hiểu đúng.",
    light_side:
      "Khi cách thuận, Tuần án ngữ Mệnh biểu hiện thành người có chiều sâu mà không khoe, tài năng tích lũy âm thầm qua nhiều năm. Phát muộn nhưng phát chắc, không sớm vọt rồi tụt. Phù hợp với các nghề đòi hỏi tích lũy dài — nghiên cứu, nghệ thuật chiều sâu, các công việc cần kinh nghiệm chín. Trong giai đoạn trung niên trở đi thường có khúc bộc lộ rõ rệt.",
    shadow_side:
      "Khi Mệnh có chính tinh tốt và Tuần che, người có cách này dễ gặp các khúc tài năng không được nhận diện đúng lúc — làm tốt mà không được công nhận, cố gắng mà người khác hái quả. Có thể có giai đoạn dài cảm thấy bị bỏ quên, hoặc tự che mình quá đến mức không ai biết để dùng.",
    outcome_summary:
      "Tuần án ngữ Mệnh là mạch ẩn và chậm — tài tích lũy âm thầm, phát muộn nhưng không mất.",
    archetype: "Tinh chế ẩn che — bộ chậm phát.",
  },

  // ─────────────────── 3. Tuần Triệt đồng cung ───────────────────
  {
    name: "Tuan Triet Dong Cung",
    vi_label: "Tuần Triệt đồng cung",
    category: "la_vong_tuan_triet",
    subcategory: "tuan_triet_kep",
    required_stars: ["Tuần", "Triệt"],
    position_type: "dong_cung",
    description:
      "Tuần Triệt đồng cung là cách hiếm khi cả Tuần và Triệt cùng tọa một cung. Khí của cách này là khí của đứt kép: tấm màn che cộng với lưỡi dao chặt, các tinh khí trong cung vừa bị che vừa bị cắt. Bản thể của người có cách này tại Mệnh thường có các khúc đời rất rõ rệt — giai đoạn ẩn dài rồi đến đứt mạnh, hoặc đứt rồi vào giai đoạn ẩn tích lũy lại. Khí kép này khắc nghiệt hơn từng sao đơn, nhưng khi gặp các sao xấu trong cung lại trở thành phản cách kép, gột sạch hơn. Bản thể này đòi hỏi sức chịu đựng cao, có khả năng đi qua nhiều khúc đời gãy mà vẫn còn cốt lõi để làm lại. Phù hợp với các vai có yếu tố tu luyện dài, các nghề đòi hỏi rèn qua nhiều khúc đứt.",
    light_side:
      "Khi cung có nhiều sao xấu và Tuần Triệt đồng cung gột sạch, người có cách này biểu hiện thành có khả năng đi qua nhiều khúc khủng hoảng kép mà vẫn giữ được lõi. Có sức bền tâm lý hiếm, qua các giai đoạn đời mất gần hết vẫn dựng lại được. Phù hợp với vai tu hành, nghệ thuật trải qua khổ đau, các nghề đòi hỏi cốt cách thép.",
    shadow_side:
      "Khi cung có chính tinh tốt và Tuần Triệt cùng đè, người có cách này gặp các khúc đời rất khắc nghiệt — vừa che vừa cắt. Có thể có giai đoạn dài cảm thấy không gì làm được, mọi nỗ lực đều bị chặn từ hai phía. Trong giai đoạn trẻ dễ có các khúc gãy nặng đòi hỏi làm lại nhiều lần.",
    outcome_summary:
      "Tuần Triệt đồng cung là mạch đứt kép — vừa che vừa cắt, đòi hỏi sức chịu đựng cao để giữ lõi.",
    archetype: "Tinh chế kép — bộ rèn qua đứt gãy.",
  },

  // ─────────────────── 4. Triệt cắt Hóa Kỵ ───────────────────
  {
    name: "Triet Cat Hoa Ky",
    vi_label: "Triệt cắt Hóa Kỵ",
    category: "la_vong_tuan_triet",
    subcategory: "triet_phan_cach",
    required_stars: ["Triệt", "Hóa Kỵ"],
    position_type: "dong_cung",
    description:
      "Triệt cắt Hóa Kỵ là cách Triệt và Hóa Kỵ đồng cung. Khí của cách này là khí của lưỡi dao chặt vào dây trói: Kỵ là sao trói buộc, vướng mắc, ám ảnh; Triệt cắt ngang dây trói. Đây là phản cách điển hình — thay vì sợ, lại được giải. Bản thể của người có cách này tại Mệnh hoặc cung quan trọng thường có các khúc đời tưởng vào ngõ cụt thì lại được mở, các vướng mắc tâm lý kéo dài bỗng được giải đột ngột. Khí phản cách này khác với khí thuận tự nhiên: không phải đường đời êm mà là đường đời có khúc chặt mạnh để gỡ vướng. Bản thể nghiêng về biết tự cắt các quan hệ, công việc, niềm tin đã thành dây trói — không bám lưu luyến mà cắt được khi cần. Phù hợp với các vai có yếu tố thanh lọc, các nghề trị liệu, các công việc đòi hỏi gỡ rối phức tạp.",
    light_side:
      "Khi cách thuận, Triệt cắt Hóa Kỵ biểu hiện thành người có khả năng gỡ các vướng mắc kéo dài mà người khác không gỡ được — quan hệ độc hại, công việc bế tắc, các ám ảnh tâm lý. Có sức cắt dứt khoát khi cần, không lụy lưu luyến. Phù hợp với vai trị liệu, tư vấn gỡ khủng hoảng, các nghề đòi hỏi nhìn rõ điểm cần đóng để mở cái mới.",
    shadow_side:
      "Khi gặp sát tinh nặng đè thêm, Triệt cắt Hóa Kỵ có thể chuyển sang cắt cả những thứ đáng giữ — quan hệ tốt cũng cắt vì sợ thành trói, cơ hội tốt cũng từ chối vì sợ vướng. Có thể có khúc đời cô độc do tự cắt liên tục, hoặc cảm giác không thể bám vào điều gì lâu dài.",
    outcome_summary:
      "Triệt cắt Hóa Kỵ là phản cách — lưỡi dao chặt vào dây trói, vướng mắc được giải bằng cắt dứt khoát.",
    archetype: "Tinh chế phản cách — bộ giải vướng.",
  },

  // ─────────────────── 5. Tuần che Hóa Lộc ───────────────────
  {
    name: "Tuan Che Hoa Loc",
    vi_label: "Tuần che Hóa Lộc",
    category: "la_vong_tuan_triet",
    subcategory: "tuan_che_loc",
    required_stars: ["Tuần", "Hóa Lộc"],
    position_type: "dong_cung",
    description:
      "Tuần che Hóa Lộc là cách Tuần và Hóa Lộc đồng cung. Khí của cách này là khí của tấm màn phủ lên kho tài: Lộc là khí phát tài, Tuần che làm chậm phát. Bản thể của người có cách này tại cung tài chính hoặc Mệnh thường có khúc đời phát tài muộn — không phát sớm nhưng cũng không mất, chỉ chậm hơn người có Lộc thuần. Khí Tuần che Lộc khác với Triệt cắt Lộc: không cắt đứt mà giữ lại để mở sau, tài không mất mà ẩn. Bản thể nghiêng về tích lũy âm thầm, biết chờ thời, không vội phát sớm để rồi tụt. Phù hợp với các nghề đòi hỏi đầu tư dài hạn — bất động sản, đầu tư cổ phiếu giữ lâu, nghiên cứu phát triển sản phẩm, các công việc thu hoạch muộn.",
    light_side:
      "Khi cách thuận, Tuần che Hóa Lộc biểu hiện thành người biết chờ và tích lũy, không vội phát mà thấy phát sớm là rủi. Có khả năng giữ tiền qua các giai đoạn thị trường biến động, không cuốn theo trào lưu nhanh. Trong giai đoạn trung niên trở đi thường có khúc kho tài bộc lộ rõ rệt sau thời gian dài tích.",
    shadow_side:
      "Khi Mệnh thiếu chính tinh đỡ, Tuần che Hóa Lộc dễ chuyển thành tài luôn ở thì tương lai mà không hiện tại — sắp được, sắp có, sắp phát mà không bao giờ đến. Có thể có cảm giác làm hoài mà không thấy quả, hoặc bị người khác hái quả khi mình đang chờ chín.",
    outcome_summary:
      "Tuần che Hóa Lộc là mạch tài bị che — kho không mất nhưng phát muộn, đòi hỏi sức chờ.",
    archetype: "Tinh chế che — bộ tài chậm phát.",
  },

  // ─────────────────── 6. Triệt cắt Hóa Lộc ───────────────────
  {
    name: "Triet Cat Hoa Loc",
    vi_label: "Triệt cắt Hóa Lộc",
    category: "la_vong_tuan_triet",
    subcategory: "triet_cat_loc",
    required_stars: ["Triệt", "Hóa Lộc"],
    position_type: "dong_cung",
    description:
      "Triệt cắt Hóa Lộc là cách Triệt và Hóa Lộc đồng cung. Khí của cách này là khí của lưỡi dao chặt vào kho tài: Lộc đang phát thì bị Triệt cắt đứt giữa chừng. Khác với Tuần che Lộc (chỉ chậm), Triệt cắt Lộc gây mất hoặc đứt gãy thực — tài đến gần thì có biến cắt ngang. Bản thể của người có cách này tại cung tài chính thường có khúc đời tài chính rõ rệt — đang lên thì đứt, đang vững thì đổ, các sự kiện tài chính không êm mà có khúc gãy. Khí cách này không phải hoàn toàn tiêu cực: đôi khi khúc đứt buộc người ta tìm hướng tài khác bền hơn. Bản thể nghiêng về phải học bài học tiền bạc qua các khúc mất, biết tài là tạm, biết không bám vào số dư tài khoản. Phù hợp với các vai có yếu tố thanh lọc tài, các công việc đòi hỏi tách giá trị thật khỏi vật chất.",
    light_side:
      "Khi cách có cát tinh điều hòa và Mệnh đủ vững, Triệt cắt Hóa Lộc biểu hiện thành người có cái nhìn thấu về tiền — biết tài đến đi như nước, không quá bám. Sau khúc đứt thường tìm được hướng làm ăn khác bền hơn, không phụ thuộc một nguồn. Phù hợp với các nghề tư vấn tài chính sau khủng hoảng, viết về kinh tế, các vai cần tách bản thân khỏi vật chất.",
    shadow_side:
      "Khi Mệnh thiếu chính tinh đỡ, Triệt cắt Hóa Lộc dễ chuyển thành các khúc đời mất tài đột ngột — đầu tư đứt vốn, kinh doanh đổ bể, các hợp đồng đến gần ký thì bị hủy. Có thể có giai đoạn dài cảm giác làm gì cũng không giữ được tiền, hoặc nỗi sợ mất tài thường trực ảnh hưởng quyết định.",
    outcome_summary:
      "Triệt cắt Hóa Lộc là mạch tài đứt — Lộc đang phát thì bị cắt, đòi hỏi học bài học không bám.",
    archetype: "Tinh chế cắt — bộ tài đứt.",
  },

  // ─────────────────── 7. Tuần che Tử Vi ───────────────────
  {
    name: "Tuan Che Tu Vi",
    vi_label: "Tuần che Tử Vi",
    category: "la_vong_tuan_triet",
    subcategory: "tuan_che_de",
    required_stars: ["Tuần", "Tử Vi"],
    position_type: "dong_cung",
    description:
      "Tuần che Tử Vi là cách Tuần và Tử Vi đồng cung. Khí của cách này là khí của tấm màn phủ lên đế tinh: Tử Vi là khí lãnh đạo, đế ngồi cao; Tuần che làm chậm thành. Bản thể của người có cách này tại Mệnh thường có khúc đời thành đạt muộn — vai lãnh đạo không đến sớm, phải qua nhiều khúc làm phụ tá rồi mới ngồi vị trí chính. Khí Tuần che đế khác với Triệt cắt đế: không phá mà giữ lại để chín, đế không mất ngôi mà phải đợi. Bản thể nghiêng về có khí lãnh đạo nhưng không nóng vội ra mặt, biết ẩn dưới lớp phụ tá để học, đến khúc chín mới đứng ra. Phù hợp với các vai trí lãnh đạo dài hạn — chính khách, học giả đứng đầu trường phái, các nghề đòi hỏi uy tín tích lũy qua thời gian.",
    light_side:
      "Khi cách thuận, Tuần che Tử Vi biểu hiện thành người có khí lãnh đạo chín muộn nhưng vững. Không tranh ngôi sớm, biết chờ và học, đến khúc đứng vị trí thì có nền sâu hơn người vọt sớm. Phù hợp với các vai trí đòi hỏi uy tín tích lũy, các tổ chức truyền thống, công việc cần kinh nghiệm dài.",
    shadow_side:
      "Khi Mệnh thiếu chính tinh đỡ hoặc gặp sát tinh, Tuần che Tử Vi dễ chuyển thành đế ngồi mà không thực quyền — vai có nhưng quyền không, hoặc luôn ở vị trí phó mà không lên được chính. Có thể có cảm giác mãi chuẩn bị mà không tới khúc cầm trục.",
    outcome_summary:
      "Tuần che Tử Vi là mạch đế chậm thành — vai lãnh đạo đến muộn nhưng có nền vững.",
    archetype: "Tinh chế che đế — bộ lãnh đạo muộn.",
  },

  // ─────────────────── 8. Triệt cắt Tử Vi ───────────────────
  {
    name: "Triet Cat Tu Vi",
    vi_label: "Triệt cắt Tử Vi",
    category: "la_vong_tuan_triet",
    subcategory: "triet_cat_de",
    required_stars: ["Triệt", "Tử Vi"],
    position_type: "dong_cung",
    description:
      "Triệt cắt Tử Vi là cách Triệt và Tử Vi đồng cung. Khí của cách này là khí của lưỡi dao chặt vào đế ngôi: Tử Vi là khí lãnh đạo, Triệt cắt đứt khúc giữa, đế đang lên thì bị chặt. Khác với Tuần che (đợi rồi đến), Triệt cắt đế gây đứt gãy thực — vai lãnh đạo lên rồi rớt, hoặc lên đến gần ngôi thì có biến cắt ngang. Bản thể của người có cách này tại Mệnh thường có khúc đời sự nghiệp gãy lớn — đang đứng đầu thì mất vai, đang vọt thì rớt, sau đó phải dựng lại từ đầu. Khí cách này khắc nghiệt nhưng không tuyệt đối xấu: khi đế gặp sát tinh nặng đáng lẽ thành đế lệch, Triệt cắt đi cũng là phản cách. Bản thể nghiêng về có khả năng làm lại sự nghiệp từ đáy, biết kết thúc một chương lãnh đạo để mở chương khác. Phù hợp với các vai trí có yếu tố tái khởi nhiều lần.",
    light_side:
      "Khi đế gặp sát tinh nặng và Triệt cắt thành phản cách, hoặc khi có cát tinh điều hòa, người có cách này biểu hiện thành có khả năng tái khởi sự nghiệp lãnh đạo — sau khi mất vai vẫn dựng lại được, mỗi lần dựng có chiều sâu hơn. Học bài học không bám ngôi, biết khi nào nên đóng chương để mở chương khác.",
    shadow_side:
      "Khi Mệnh thiếu chính tinh đỡ, Triệt cắt Tử Vi dễ chuyển thành các khúc sự nghiệp đứt gãy đau đớn — đang đỉnh cao thì rớt, đang được tin thì mất tín nhiệm. Có thể có giai đoạn cảm giác không giữ được vị trí lâu, mỗi lần lên cao thì có biến đẩy xuống.",
    outcome_summary:
      "Triệt cắt Tử Vi là mạch đế đứt — đế đang lên thì bị cắt, đòi hỏi sức tái khởi nhiều lần.",
    archetype: "Tinh chế cắt đế — bộ sự nghiệp gãy.",
  },

  // ─────────────────── 9. Tuần Triệt giáp Mệnh ───────────────────
  {
    name: "Tuan Triet Giap Menh",
    vi_label: "Tuần Triệt giáp Mệnh",
    category: "la_vong_tuan_triet",
    subcategory: "tuan_triet_giap",
    required_stars: ["Tuần", "Triệt"],
    position_type: "giap",
    description:
      "Tuần Triệt giáp Mệnh là cách Tuần và Triệt đứng hai bên cung Mệnh, không tọa cung mà kẹp Mệnh ở giữa — một bên Tuần che, một bên Triệt cắt. Khí của cách này là khí của bao vây: tấm màn ở một biên, lưỡi dao ở biên kia, người ngồi giữa cảm giác bị giới hạn từ hai phía dù cung Mệnh chính không bị tọa. Bản thể của người có cách này thường có cảm giác môi trường xung quanh hạn chế bước phát triển — không có không gian rộng để vọt, các bước đi đều phải tính toán trong khung hẹp. Khí giáp này không nội phát từ trục Mệnh nên không đứt nội tâm như tọa cung, nhưng cảm giác bị bó kéo dài. Bản thể nghiêng về biết làm việc trong giới hạn, có khả năng tối ưu trong khung hẹp, không quen môi trường mở rộng tự do. Phù hợp với các vai trí trong tổ chức có quy tắc nghiêm, các công việc đòi hỏi tinh tế trong giới hạn.",
    light_side:
      "Khi cách thuận, Tuần Triệt giáp Mệnh biểu hiện thành người có kỷ luật nội tại cao, biết làm tốt trong khung hẹp mà không phá rào. Có khả năng tối ưu nguồn lực giới hạn, không cần không gian rộng để phát huy. Phù hợp với các nghề đòi hỏi chính xác, công việc có quy tắc nghiêm như khoa học, kế toán, luật.",
    shadow_side:
      "Khi Mệnh thiếu chính tinh đỡ, Tuần Triệt giáp Mệnh dễ chuyển thành cảm giác bị bó suốt đời — môi trường nào cũng có giới hạn, không có khúc thật sự tự do. Có thể có khúc đời cảm giác không bao giờ vọt được, mọi nỗ lực đều bị bao vây bởi hoàn cảnh.",
    outcome_summary:
      "Tuần Triệt giáp Mệnh là mạch bao vây — một bên che một bên cắt, người ngồi giữa làm việc trong khung hẹp.",
    archetype: "Tinh chế giáp kép — bộ giới hạn.",
  },

  // ─────────────────── 10. La Võng tại Thìn Tuất ───────────────────
  {
    name: "La Vong Tai Thin Tuat",
    vi_label: "La Võng tại Thìn Tuất",
    category: "la_vong_tuan_triet",
    subcategory: "la_vong_co_ban",
    required_stars: [],
    position_type: "toa_thu",
    branch_constraints: { branches: ["Thìn", "Tuất"] },
    description:
      "La Võng là cách Mệnh tọa cung Thìn (Thiên La) hoặc cung Tuất (Địa Võng) — hai cung tự thân mang khí giam khí. Khí của La Võng là khí của lưới: trời giam ở Thìn, đất giam ở Tuất, các tinh khí trong cung không thoát ra dễ. Bản thể của người có Mệnh tại Thìn Tuất thường có khúc đời cảm thấy bị bao vây, các bước phát triển bị chậm hơn người khác cùng nội lực, các quyết định khó dứt khoát vì luôn có yếu tố giam khí xung quanh. Khí La Võng không phải hoàn toàn xấu: nó tạo nội tâm sâu, khả năng nhẫn nại cao, và khi gặp các sao mạnh đè lên (Tử Vi, Thất Sát, Phá Quân) thì bộc phát khi thoát lưới được rất mạnh. Bản thể nghiêng về có chiều sâu tu luyện ngầm, biết chịu đựng dài, đến khúc thoát lưới thì khí dồn nén bùng ra. Phù hợp với các vai có yếu tố tu, học chiều sâu, các nghề đòi hỏi qua khúc trầm dài rồi mới phát.",
    light_side:
      "Khi có chính tinh mạnh và cát tinh điều hòa, La Võng tại Thìn Tuất biểu hiện thành người có nội lực rèn qua giam khí — sức nhẫn nại hiếm, chiều sâu tu luyện ngầm. Đến khúc thoát lưới (đại hạn vào cung Mệnh sáng) thì khí bùng ra mạnh, sự nghiệp phát đột biến. Phù hợp với vai tu hành, học giả chiều sâu, các nghề đòi hỏi nội lực trầm.",
    shadow_side:
      "Khi Mệnh không có chính tinh mạnh đỡ, La Võng tại Thìn Tuất dễ chuyển thành cảm giác bị giam suốt — các bước phát triển luôn bị chặn, môi trường nào cũng có yếu tố hạn chế. Có thể có khúc đời dài cảm giác không thoát được hoàn cảnh, hoặc nội tâm trầm cảm do khí dồn nén không có lối ra.",
    outcome_summary:
      "La Võng tại Thìn Tuất là mạch giam khí — Mệnh tọa lưới, đòi hỏi nhẫn nại để tích nội lực thoát.",
    archetype: "Cung khí giam — bộ tu luyện trầm.",
  },

  // ─────────────────── 11. La Võng + Hóa Kỵ ───────────────────
  {
    name: "La Vong Hoa Ky",
    vi_label: "La Võng + Hóa Kỵ",
    category: "la_vong_tuan_triet",
    subcategory: "la_vong_ky",
    required_stars: ["Hóa Kỵ"],
    position_type: "toa_thu",
    branch_constraints: { branches: ["Thìn", "Tuất"] },
    description:
      "La Võng + Hóa Kỵ là cách Mệnh tọa Thìn hoặc Tuất kèm Hóa Kỵ. Khí của cách này là khí của lưới giam cộng với dây trói: cung tự thân giam khí, lại có Kỵ tăng vướng mắc. Bản thể của người có cách này thường có các khúc đời rối phức tạp — vướng nhiều mặt, gỡ một thì mặt khác chèn. Khí Kỵ trong La Võng không thoát được vì lưới giữ lại, nên các vấn đề tâm lý kéo dài hơn người có Kỵ ở cung khác. Khí cách này khắc nghiệt: cần Mệnh có chính tinh thật vững và có cát tinh điều hòa mới chứa được. Bản thể nghiêng về phải học cách sống chung với vướng mắc, không gỡ được một lúc mà gỡ dần qua thời gian dài. Phù hợp với các vai có yếu tố trị liệu sâu, các nghề đòi hỏi đối diện rối phức tạp.",
    light_side:
      "Khi cung có chính tinh mạnh và cát tinh điều hòa, La Võng + Hóa Kỵ biểu hiện thành người có chiều sâu tâm lý lớn, hiểu được tầng vướng phức tạp của người khác qua trải nghiệm tự thân. Phù hợp với vai trị liệu chiều sâu, công việc đòi hỏi đồng cảm với người trong khủng hoảng kéo dài. Có khả năng đi qua các khúc rối mà người khác không qua được.",
    shadow_side:
      "Khi Mệnh thiếu chính tinh đỡ, La Võng + Hóa Kỵ dễ chuyển thành các khúc đời rối kéo dài, vướng mắc tâm lý không giải được, các quan hệ và công việc đều có yếu tố trói buộc khó cắt. Có thể có giai đoạn dài cảm giác không thoát được hoàn cảnh, nội tâm bị bào mòn.",
    outcome_summary:
      "La Võng + Hóa Kỵ là mạch lưới cộng dây trói — vướng mắc trong giam khí, đòi hỏi học cách sống chung và gỡ dần.",
    archetype: "Cung giam + ám tinh — bộ rối kéo dài.",
  },

  // ─────────────────── 12. La Võng + Tử Vi ───────────────────
  {
    name: "La Vong Tu Vi",
    vi_label: "La Võng + Tử Vi",
    category: "la_vong_tuan_triet",
    subcategory: "la_vong_de",
    required_stars: ["Tử Vi"],
    position_type: "toa_thu",
    branch_constraints: { branches: ["Thìn", "Tuất"] },
    description:
      "La Võng + Tử Vi là cách Tử Vi tọa Thìn hoặc Tuất — đế tinh nằm trong lưới giam. Khí của cách này là khí của vua bị nhốt: đế ngồi cao nhưng cung tự thân giam, vai lãnh đạo có nhưng môi trường không cho phát huy hết. Bản thể của người có cách này thường có khí lãnh đạo rõ rệt nhưng khúc đầu sự nghiệp bị giới hạn — môi trường nhỏ, tổ chức bó, không có không gian đủ cho khí đế trải. Khí La Võng + Tử Vi không phải hoàn toàn xấu: khi thoát lưới (đại hạn chuyển vào cung sáng) thì khí đế bị dồn nén lâu bùng ra mạnh, sự nghiệp lãnh đạo phát đột biến. Bản thể nghiêng về phải kiên nhẫn ở giai đoạn đầu, biết tích nội lực trong môi trường giới hạn, đến khúc thoát thì đứng ngôi cao hơn người không qua giam. Phù hợp với các vai trí lãnh đạo cần kinh nghiệm trải qua giới hạn — chính khách lên từ đáy, lãnh đạo tổ chức cần biết khó của cấp dưới.",
    light_side:
      "Khi có cát tinh điều hòa và Mệnh đủ vững, La Võng + Tử Vi biểu hiện thành lãnh đạo có chiều sâu trải nghiệm — biết khó của người ở vị trí thấp, không phải đế tự cao tự đại. Đến khúc thoát lưới thì khí đế bùng phát rõ rệt, sự nghiệp đỉnh cao có nền vững. Phù hợp với vai chính trị, lãnh đạo tổ chức lớn cần đồng cảm.",
    shadow_side:
      "Khi gặp sát tinh nặng đè thêm, La Võng + Tử Vi dễ chuyển thành đế bị giam suốt — vai có khí nhưng không có quyền, ngồi vị trí mà không phát huy được. Có thể có cảm giác mãi đứng dưới quyền người khác dù bản thân có khí lãnh đạo, hoặc môi trường tổ chức luôn bó hẹp khả năng.",
    outcome_summary:
      "La Võng + Tử Vi là mạch đế trong lưới — vua ngồi giam, đòi hỏi tích lực qua giới hạn rồi thoát.",
    archetype: "Cung giam + đế tinh — bộ lãnh đạo qua giới hạn.",
  },

  // ─────────────────── 13. La Võng + Thất Sát ───────────────────
  {
    name: "La Vong That Sat",
    vi_label: "La Võng + Thất Sát",
    category: "la_vong_tuan_triet",
    subcategory: "la_vong_sat",
    required_stars: ["Thất Sát"],
    position_type: "toa_thu",
    branch_constraints: { branches: ["Thìn", "Tuất"] },
    description:
      "La Võng + Thất Sát là cách Thất Sát tọa Thìn hoặc Tuất — sát tinh chiến đấu nằm trong lưới giam. Khí của cách này là khí của lưỡi kiếm bị nhốt: Sát là khí dấn thân, đối đầu, chiến đấu; lưới giam ở Thìn Tuất hạn chế sức bung. Bản thể của người có cách này thường có nội lực chiến đấu mạnh nhưng giai đoạn đầu sự nghiệp không có sân để bung — môi trường bó, không có đối thủ xứng tầm, không có thử thách đủ. Khí La Võng + Thất Sát đặc biệt: cách Thất Sát ngộ La Võng được xem là cách rèn luyện rất khắc — khí Sát bị giam dồn nén qua nhiều năm, đến khúc thoát thì sức bùng phát rất mạnh. Bản thể nghiêng về phải qua nhiều khúc đời đầy ức chế trong môi trường nhỏ, đến khúc trung niên trở đi mới có sân thực sự để chiến đấu. Phù hợp với các vai có yếu tố qua thử thách dài rồi mới đến đỉnh — quân sự, kinh doanh có cạnh tranh khốc liệt, các nghề rèn qua chiến trận.",
    light_side:
      "Khi có cát tinh điều hòa và Mệnh đủ vững, La Võng + Thất Sát biểu hiện thành người có nội lực chiến đấu rèn qua giam khí — sức bền cực cao, không gãy ở khúc khó. Đến khúc thoát lưới thì sự nghiệp đột phá mạnh. Phù hợp với vai quân sự, kinh doanh chiến đấu dài, các công việc đòi hỏi rèn qua thử thách trầm.",
    shadow_side:
      "Khi gặp sát tinh nặng đè thêm, La Võng + Thất Sát dễ chuyển thành nội tâm chiến đấu mãi mà không có lối ra, ức chế kéo dài thành nóng tính bộc phát hoặc nội thương. Có thể có khúc đời gặp tai nạn, kiện tụng, các sự kiện chiến đấu vô ích trong môi trường nhỏ.",
    outcome_summary:
      "La Võng + Thất Sát là mạch sát tinh trong lưới — kiếm bị nhốt, dồn nén lâu rồi bùng phát ở khúc thoát.",
    archetype: "Cung giam + sát tinh — bộ rèn qua giam.",
  },

  // ─────────────────── 14. La Võng + Phá Quân ───────────────────
  {
    name: "La Vong Pha Quan",
    vi_label: "La Võng + Phá Quân",
    category: "la_vong_tuan_triet",
    subcategory: "la_vong_pha",
    required_stars: ["Phá Quân"],
    position_type: "toa_thu",
    branch_constraints: { branches: ["Thìn", "Tuất"] },
    description:
      "La Võng + Phá Quân là cách Phá Quân tọa Thìn hoặc Tuất — sao đập vỡ và làm lại nằm trong lưới giam. Khí của cách này là khí của búa bị nhốt: Phá là khí phá khuôn, làm lại từ đầu; lưới ở Thìn Tuất giữ khí không cho phá ra ngoài. Bản thể của người có cách này thường có khúc đời lặp đi lặp lại các vòng phá-dựng trong cùng một môi trường — không ra ngoài được nhưng cứ phải làm lại bên trong. Đầu đời thường có nhiều biến động, mỗi lần dựng lên thì có cái phá tiếp, cảm giác không bao giờ ổn định lâu. Khí La Võng + Phá Quân khắc nghiệt nhưng không tuyệt đối xấu: qua nhiều vòng phá-dựng, người ta học được cách xây từ đáy lên, có chiều sâu kinh nghiệm hiếm. Bản thể nghiêng về phải qua nhiều khúc làm lại trước khi tìm được hướng bền. Phù hợp với các vai có yếu tố tái khởi nhiều lần — khởi nghiệp nhiều ngành, các nghề tái cấu trúc tổ chức.",
    light_side:
      "Khi có cát tinh điều hòa và chính tinh hỗ trợ, La Võng + Phá Quân biểu hiện thành người có khả năng tái khởi nhiều lần, mỗi lần dựng có chiều sâu hơn. Học được bài học không bám vào hiện trạng, biết khi nào phá để xây tốt hơn. Phù hợp với vai tái cấu trúc, khởi nghiệp nhiều giai đoạn, các nghề đòi hỏi nhìn xa hơn vòng hiện tại.",
    shadow_side:
      "Khi Mệnh thiếu chính tinh đỡ, La Võng + Phá Quân dễ chuyển thành các khúc đời lặp vòng phá-dựng-phá liên tục mà không thoát — mỗi lần dựng được lại có cái phá tiếp, không có giai đoạn ổn định lâu. Có thể có cảm giác đời mình mãi xây không bao giờ ở trong nhà đã xây.",
    outcome_summary:
      "La Võng + Phá Quân là mạch phá tinh trong lưới — búa bị nhốt, vòng phá-dựng lặp trong giới hạn.",
    archetype: "Cung giam + phá tinh — bộ tái khởi vòng.",
  },

  // ─────────────────── 15. Triệt cắt sát tinh ───────────────────
  {
    name: "Triet Cat Sat Tinh",
    vi_label: "Triệt cắt sát tinh",
    category: "la_vong_tuan_triet",
    subcategory: "triet_phan_cach_sat",
    required_stars: ["Triệt", "Kình Dương"],
    position_type: "dong_cung",
    description:
      "Triệt cắt sát tinh là cách Triệt đồng cung với một sát tinh — Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không, hoặc Địa Kiếp. Khí của cách này là khí của lưỡi dao chặt vào sát khí: sát tinh đang phát thì bị Triệt cắt ngang. Đây là phản cách điển hình — thay vì gánh đủ tác động xấu của sát, Triệt cắt đi giảm đáng kể. Bản thể của người có cách này tại Mệnh hoặc cung quan trọng thường tránh được các tai họa lớn mà người có sát tinh đơn không tránh được — tai nạn đến gần thì có biến hủy, kiện tụng tưởng nặng thì được giải, các khúc nguy hiểm đi qua không gặp hậu quả tương xứng. Khí phản cách này không phải cách thuận tự nhiên: cần các khúc cắt đột ngột mới có hiệu quả gột sạch. Bản thể nghiêng về có khả năng vượt các khúc nguy hiểm bằng cách đứt mạnh — không kéo dài tai họa mà cắt nhanh. Phù hợp với các vai có yếu tố qua nguy hiểm rồi vượt — cứu hộ, quân sự, các nghề rèn qua biến cố.",
    light_side:
      "Khi cách thuận và Mệnh có chính tinh đỡ, Triệt cắt sát tinh biểu hiện thành người có khả năng vượt các khúc nguy hiểm mà người khác không vượt được — tai nạn đi qua không gặp hậu quả lớn, các khúc khủng hoảng đến nhanh đi nhanh. Phù hợp với các nghề có yếu tố nguy hiểm cao, vai trí cần khả năng cắt dứt khoát ở khúc khẩn cấp.",
    shadow_side:
      "Khi cung có cát tinh tốt và Triệt cắt cùng cả cát tinh, hoặc khi sát tinh quá nhiều mà chỉ có một Triệt, hiệu quả phản cách giảm. Có thể có cảm giác đời luôn ở thì nguy hiểm — cắt được cái này thì cái khác đến, không có giai đoạn thực sự êm. Trong giai đoạn trẻ dễ có nhiều biến cố tuy không gây hậu quả nặng nhưng tích lũy mệt mỏi.",
    outcome_summary:
      "Triệt cắt sát tinh là phản cách — lưỡi dao chặt vào sát khí, tai họa lớn được giảm bằng đứt mạnh.",
    archetype: "Tinh chế phản cách sát — bộ gột nguy.",
  },
];

const ALL_RECORDS: CachCucRecord[] = [...GROUP_A, ...GROUP_B];

// ────────────────────────────────────────────────────────────────────────────
// Validation — voice + length + shape checks
// ────────────────────────────────────────────────────────────────────────────

const BANNED_PROSE = [
  "tinh diệu",
  "chính diệu",
  "phụ diệu",
  "tạp diệu",
  "phận Mệnh",
  "cấu hình",
  "miếu địa",
  "hãm địa",
  "vượng địa",
  "đắc địa",
];

const PHAI_COMPARE_PATTERNS: RegExp[] = [
  /theo phái Việt/i,
  /theo phái Bắc/i,
  /theo phái Trung/i,
  /Việt phái\s+(?:là|đọc)/i,
  /khác phái/i,
  /phái Bắc đọc/i,
  /đối chiếu Bắc/i,
];

const HOP_BOILERPLATE_PATTERNS: RegExp[] = [
  /\bHợp\s+(với|đồng cung|cách|gặp|các)\b/,
  /\bKhông hợp\s+(gặp|đồng cung|với|các)\b/,
];

const ENGLISH_LEAK = /\b(focus|level|frame|layer|vibe|energy|pattern|insight|share|deep ?dive)\b/i;

const PREDICT_PATTERNS: RegExp[] = [
  /\bsẽ\s+(giàu|nghèo|ốm|đau|cưới|phát tài|thành công|đổ vỡ|vượt qua|phú quý)\b/i,
  /\btất\s+(yếu|sẽ)\b/i,
  /\bchắc chắn\b/i,
  /\bđã định\b/i,
];

// Phi hóa banned tokens — task brief
const PHI_HOA_BANNED: RegExp[] = [
  /\bbay vào\b/i,
  /\bđáp vào\b/i,
  /\brơi vào\b/i,
];

function wordCount(s: string): number {
  return s.trim().split(/\s+/).length;
}

function validateRecord(r: CachCucRecord): string[] {
  const issues: string[] = [];
  const desc = r.description;
  const lite = r.light_side;
  const shdw = r.shadow_side;
  const outc = r.outcome_summary;
  const allText = `${desc}\n${lite}\n${shdw}\n${outc}`;
  const allLower = allText.toLowerCase();

  for (const banned of BANNED_PROSE) {
    if (allLower.includes(banned.toLowerCase())) {
      issues.push(`prose chứa banned token "${banned}"`);
    }
  }

  for (const pat of PHAI_COMPARE_PATTERNS) {
    if (pat.test(allText)) issues.push(`prose chứa phái compare match "${pat.source}"`);
  }

  for (const pat of HOP_BOILERPLATE_PATTERNS) {
    if (pat.test(allText)) issues.push(`prose chứa "Hợp X" boilerplate match "${pat.source}"`);
  }

  if (ENGLISH_LEAK.test(allText)) issues.push(`English leak detected`);

  for (const pat of PREDICT_PATTERNS) {
    if (pat.test(allText)) issues.push(`predictive language match "${pat.source}"`);
  }

  for (const pat of PHI_HOA_BANNED) {
    if (pat.test(allText)) issues.push(`phi hóa banned token "${pat.source}"`);
  }

  // Length checks
  const dw = wordCount(desc);
  if (dw < 110 || dw > 240) {
    issues.push(`description ${dw} từ (target 110-230, soft 110-240)`);
  }
  const lw = wordCount(lite);
  if (lw < 50 || lw > 140) {
    issues.push(`light_side ${lw} từ (target 50-140)`);
  }
  const sw = wordCount(shdw);
  if (sw < 50 || sw > 140) {
    issues.push(`shadow_side ${sw} từ (target 50-140)`);
  }
  const ow = wordCount(outc);
  if (ow < 8 || ow > 40) {
    issues.push(`outcome_summary ${ow} từ (target 12-30, soft 8-40)`);
  }

  // Closing question detection
  for (const text of [desc, lite, shdw, outc]) {
    const last = text.trim().slice(-1);
    if (last === "?") issues.push(`đoạn kết bằng dấu hỏi`);
  }

  // Required-stars sanity — La Võng tại Thìn Tuất allows empty (branch-only)
  if (!Array.isArray(r.required_stars)) {
    issues.push(`required_stars phải là array`);
  } else if (r.required_stars.length < 1 && r.subcategory !== "la_vong_co_ban") {
    issues.push(`required_stars phải có ≥ 1 sao (trừ La Võng cơ bản)`);
  }

  // Branch-slash notation ban
  const branchSlashPattern = /\b(Tý|Sửu|Dần|Mão|Thìn|Tỵ|Ngọ|Mùi|Thân|Dậu|Tuất|Hợi)\/(Tý|Sửu|Dần|Mão|Thìn|Tỵ|Ngọ|Mùi|Thân|Dậu|Tuất|Hợi)\b/;
  if (branchSlashPattern.test(desc)) {
    issues.push(`description chứa branch-slash notation (e.g., "Tý/Ngọ") — phải dùng branch_constraints JSONB`);
  }

  return issues;
}

// ────────────────────────────────────────────────────────────────────────────
// Banned-token tally for dry-run reporting
// ────────────────────────────────────────────────────────────────────────────

function countBannedTokens(records: CachCucRecord[]): number {
  let count = 0;
  for (const r of records) {
    const all = `${r.description}\n${r.light_side}\n${r.shadow_side}\n${r.outcome_summary}`;
    const lower = all.toLowerCase();
    for (const b of BANNED_PROSE) {
      if (lower.includes(b.toLowerCase())) count++;
    }
    for (const pat of PHAI_COMPARE_PATTERNS) if (pat.test(all)) count++;
    for (const pat of HOP_BOILERPLATE_PATTERNS) if (pat.test(all)) count++;
    if (ENGLISH_LEAK.test(all)) count++;
    for (const pat of PREDICT_PATTERNS) if (pat.test(all)) count++;
    for (const pat of PHI_HOA_BANNED) if (pat.test(all)) count++;
  }
  return count;
}

// ────────────────────────────────────────────────────────────────────────────
// Runner
// ────────────────────────────────────────────────────────────────────────────

(async () => {
  console.log("─".repeat(72));
  console.log(`Migration 065 — CC6 cách cục giáp + Tuần/Triệt + La Võng — ${ALL_RECORDS.length} records`);
  console.log(`  Group A (phu_tinh_giap):       ${GROUP_A.length} records`);
  console.log(`  Group B (la_vong_tuan_triet):  ${GROUP_B.length} records`);
  console.log(`Mode: ${DRY_RUN ? "DRY-RUN (no DB write)" : "LIVE (UPSERT will execute)"}`);
  console.log("─".repeat(72));

  // 1. Validation
  let validationErrors = 0;
  for (const r of ALL_RECORDS) {
    const issues = validateRecord(r);
    if (issues.length) {
      validationErrors++;
      console.log(`  ✗ ${r.vi_label}:`);
      issues.forEach((i) => console.log(`      · ${i}`));
    }
  }
  const bannedTotal = countBannedTokens(ALL_RECORDS);

  if (validationErrors > 0) {
    console.log("─".repeat(72));
    console.log(`✗ Validation failed: ${validationErrors} records có issue. Aborting.`);
    process.exit(1);
  }
  console.log(`✓ ${ALL_RECORDS.length} records validated, ${bannedTotal} banned tokens`);
  console.log(`  · 0 banned tokens (tinh diệu / chính diệu / miếu địa / hãm địa / cấu hình / phận Mệnh)`);
  console.log(`  · 0 phái compare leaks`);
  console.log(`  · 0 "Hợp X" boilerplate`);
  console.log(`  · 0 English code-switch`);
  console.log(`  · 0 predictive language`);
  console.log(`  · 0 phi hóa banned (bay vào / đáp vào / rơi vào)`);
  console.log(`  · 0 closing-question`);
  console.log("─".repeat(72));

  // 2. Word count summary
  let totalDesc = 0,
    totalLight = 0,
    totalShadow = 0;
  for (const r of ALL_RECORDS) {
    totalDesc += wordCount(r.description);
    totalLight += wordCount(r.light_side);
    totalShadow += wordCount(r.shadow_side);
  }
  console.log(`Total words: description=${totalDesc}, light=${totalLight}, shadow=${totalShadow}`);
  console.log(
    `Avg per record: description=${Math.round(totalDesc / ALL_RECORDS.length)}, light=${Math.round(totalLight / ALL_RECORDS.length)}, shadow=${Math.round(totalShadow / ALL_RECORDS.length)}`,
  );
  console.log("─".repeat(72));

  // 3. Dry-run: print 3 sample entries
  if (DRY_RUN) {
    const samples = [
      ALL_RECORDS.find((r) => r.name === "Ta Huu Giap Menh")!,
      ALL_RECORDS.find((r) => r.name === "Triet Cat Hoa Ky")!,
      ALL_RECORDS.find((r) => r.name === "La Vong Tu Vi")!,
    ];
    for (const sample of samples) {
      console.log(`SAMPLE — ${sample.vi_label} (${sample.name}):`);
      console.log("─".repeat(72));
      console.log(`  category:           ${sample.category}`);
      console.log(`  subcategory:        ${sample.subcategory}`);
      console.log(`  position_type:      ${sample.position_type}`);
      console.log(`  required_stars:     ${JSON.stringify(sample.required_stars)}`);
      console.log(`  branch_constraints: ${JSON.stringify(sample.branch_constraints ?? null)}`);
      console.log(`  archetype:          ${sample.archetype}`);
      console.log(`  description (${wordCount(sample.description)} từ):`);
      console.log(`    ${sample.description}`);
      console.log(`  light_side (${wordCount(sample.light_side)} từ):`);
      console.log(`    ${sample.light_side}`);
      console.log(`  shadow_side (${wordCount(sample.shadow_side)} từ):`);
      console.log(`    ${sample.shadow_side}`);
      console.log(`  outcome_summary (${wordCount(sample.outcome_summary)} từ):`);
      console.log(`    ${sample.outcome_summary}`);
      console.log("─".repeat(72));
    }
  }

  // 4. Live mode: BEFORE state + UPSERT + AFTER verify
  const sbUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const sbKey =
    process.env.SUPABASE_SECRET_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
  if (!sbUrl || !sbKey) {
    console.error("✗ Missing NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SECRET_KEY in .env.local");
    process.exit(1);
  }
  const sb = createClient(sbUrl, sbKey, { auth: { persistSession: false } });

  const names = ALL_RECORDS.map((r) => r.name);

  if (DRY_RUN) {
    const beforeRes = await sb
      .from("tuvi_cach_cuc")
      .select("name, vi_label, category, authored_by, last_authored_at")
      .in("name", names);
    if (beforeRes.error) {
      console.error("Read BEFORE failed:", JSON.stringify(beforeRes.error, null, 2));
      console.error("  → Có thể table chưa tồn tại hoặc schema chưa apply (migration 056).");
      process.exit(1);
    }
    console.log(`BEFORE state (${beforeRes.data?.length ?? 0}/${names.length} rows found):`);
    const beforeMap = new Map((beforeRes.data ?? []).map((r) => [r.name, r]));
    for (const n of names) {
      const r = beforeMap.get(n);
      if (!r) {
        console.log(`  ✗ ${n.padEnd(32)} — NOT FOUND (will INSERT in live)`);
      } else {
        console.log(
          `  · ${n.padEnd(32)} authored_by=${r.authored_by ?? "null"} last=${r.last_authored_at ?? "null"}`,
        );
      }
    }
    console.log("─".repeat(72));
    console.log("DRY-RUN — skipping UPSERT.");
    console.log("To apply live:");
    console.log("  npx tsx scripts/apply-migration-065-cc6-cach-cuc-giap-tuan-triet.ts");
    return;
  }

  // 5. UPSERT (live)
  const now = new Date().toISOString();
  const rows = ALL_RECORDS.map((r) => ({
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
    authored_by: "claude-code-agent-cc6",
  }));

  const up = await sb.from("tuvi_cach_cuc").upsert(rows, { onConflict: "name" });
  if (up.error) {
    console.error("UPSERT failed:", JSON.stringify(up.error, null, 2));
    process.exit(1);
  }
  console.log(`✓ UPSERT applied — ${rows.length} rows.`);
  console.log("─".repeat(72));

  // 6. AFTER verify
  const afterRes = await sb
    .from("tuvi_cach_cuc")
    .select("name, vi_label, category, authored_by, phai_authority, description")
    .in("name", names);
  if (afterRes.error) {
    console.error("Read AFTER failed:", JSON.stringify(afterRes.error, null, 2));
    process.exit(1);
  }
  let allOk = true;
  for (const r of afterRes.data ?? []) {
    const ok =
      r.phai_authority === "thai_thu_lang" && r.authored_by === "claude-code-agent-cc6";
    if (!ok) allOk = false;
    console.log(
      `  ${ok ? "✓" : "✗"} ${r.name.padEnd(32)} cat=${r.category} desc=${r.description?.length ?? 0}ch`,
    );
  }
  console.log("─".repeat(72));
  if (allOk && (afterRes.data?.length ?? 0) === names.length) {
    console.log(
      `✓ Migration 065 complete — all ${names.length} cách cục records, phai=thai_thu_lang.`,
    );
  } else {
    console.log(`✗ AFTER check failed — see above.`);
    process.exit(1);
  }
})();
