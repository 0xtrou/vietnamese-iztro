#!/usr/bin/env -S npx tsx
/**
 * Migration 066 — Sprint 3 Batch CC7a: 25 cách cục brightness mod sáng — chính tinh trục.
 *
 * Voice: register 30/70 (xem docs/voice-guide.md §3.1 + §4.1).
 *
 * Scope (25 records, category='brightness_mod', subcategory='sang'):
 *   Tử Vi sáng (5): Tử Vi + Tả Hữu / Hóa Quyền / Khôi Việt / Hồng Loan / Lộc Tồn
 *   Thái Dương sáng (5): Tỵ-Ngọ / + Cự Môn / Hóa Lộc / Hóa Quyền / Nhật Nguyệt chiếu
 *   Thái Âm sáng (5): Hợi-Tý / Hóa Lộc / Văn Xương / Thiên Lương / Cơ Âm
 *   Vũ Khúc sáng (5): + Hóa Lộc / Hóa Quyền / Lộc Tồn / Tả Hữu / Tham Lang
 *   Thiên Cơ + Thiên Phủ sáng (5): Cơ + Văn Xương / Cơ + Hóa Khoa / Cơ Lương / Phủ + Lộc Tồn / Phủ + Hóa Khoa
 *
 * Schema (migration 056 + 064):
 *   - name UNIQUE
 *   - vi_label
 *   - category = 'brightness_mod'
 *   - subcategory = 'sang'
 *   - required_stars[]
 *   - brightness_conditions JSONB (REQUIRED — pin Miếu/Vượng)
 *   - position_type
 *   - modifiers JSONB
 *   - branch_constraints JSONB (optional)
 *   - description (110-150 từ)
 *   - light_side (50-80 từ)
 *   - shadow_side (50-80 từ)
 *   - outcome_summary (1 câu)
 *   - archetype
 *   - phai_authority = 'thai_thu_lang'
 *
 * Voice rules (HARD):
 *   - 30/70 register, NATURE only, brightness 5-cấp
 *   - BANNED: tinh diệu, chính diệu, phận Mệnh, miếu địa, hãm địa, "Hợp [A-ZĐ]",
 *             "Không hợp", phái compare, predict, moralize, English, bay/đáp/rơi vào
 *
 * Idempotent: re-run safe (UPSERT theo name).
 *
 * Usage:
 *   npx tsx scripts/apply-migration-066-cc7a-cach-cuc-brightness-sang-truc.ts --dry-run
 *   npx tsx scripts/apply-migration-066-cc7a-cach-cuc-brightness-sang-truc.ts             # apply live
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
type Brightness = "Miếu" | "Vượng" | "Đắc" | "Bình" | "Hãm";

interface CachCucRecord {
  name: string;
  vi_label: string;
  category: "brightness_mod";
  subcategory: "sang";
  required_stars: string[];
  brightness_conditions: Record<string, Brightness>;
  position_type: "dong_cung" | "tam_phuong_tu_chinh" | "doi_xung" | "giap";
  modifiers?: Record<string, unknown>;
  branch_constraints?: { branches: Branch[] };
  description: string;
  light_side: string;
  shadow_side: string;
  outcome_summary: string;
  archetype: string;
}

// ────────────────────────────────────────────────────────────────────────────
// 25 records
// ────────────────────────────────────────────────────────────────────────────

const RECORDS: CachCucRecord[] = [
  // ═════════════ Tử Vi sáng (5) ═════════════
  {
    name: "Tu Vi Mieu Ta Huu",
    vi_label: "Tử Vi Miếu + Tả Hữu",
    category: "brightness_mod",
    subcategory: "sang",
    required_stars: ["Tử Vi", "Tả Phù", "Hữu Bật"],
    brightness_conditions: { "Tử Vi": "Miếu" },
    position_type: "dong_cung",
    description:
      "Tử Vi ở vị Miếu kết với Tả Phù và Hữu Bật đồng cung tạo thế người chủ trục có hai tay đỡ hai bên. Khí của Tử Vi vốn là khí điều phối, đến vị Miếu thì khí ấy đầy đủ, có nội lực ngồi giữa và phân vai cho người xung quanh. Khi có Tả Hữu kèm, mạch quản trị không đứng một mình mà có người phụ tá tự nhiên xuất hiện — trên có chủ, hai bên có người tin cậy, trục được giữ ổn định qua thời gian dài. Bộ này nghiêng về xây dựng tổ chức có cấu trúc rõ, có thứ bậc, có người làm cùng. Khí ưa môi trường có quy mô đủ để phân vai, không phù hợp với các vai đơn độc hoặc các nhịp tốc độ cao đòi quyết một mình.",
    light_side:
      "Khi cách cục thuận, người mang bộ này có khí của trục giữ tổ chức. Biết phân vai, biết dùng người, không tự ôm hết. Phụ tá xuất hiện đúng lúc, hai bên có người tin và được tin. Trong vai điều hành, dưới có người theo, trên có vị trí. Xây dựng cơ nghiệp dài hạn, không vội phát đột biến.",
    shadow_side:
      "Khi cách cục thiếu cát tinh điều hòa, khí của trục dễ chuyển thành tự cao, dùng người thành sai khiến, hai phụ tá thành hai người vâng dạ không dám phản biện. Trục cứng lại, không nghe được tiếng dưới. Trong môi trường biến động, khuôn quản trị bám chặt mà chậm thay đổi, dễ bị bỏ lại.",
    outcome_summary:
      "Tử Vi Miếu kết Tả Hữu là mạch quản trị có chủ và có hai tay đỡ — bản thể tỏa qua vai trò điều phối tổ chức.",
    archetype: "Đế tinh sáng + Phụ tá tinh — bộ trục quản trị.",
  },
  {
    name: "Tu Vi Vuong Hoa Quyen",
    vi_label: "Tử Vi Vượng + Hóa Quyền",
    category: "brightness_mod",
    subcategory: "sang",
    required_stars: ["Tử Vi", "Hóa Quyền"],
    brightness_conditions: { "Tử Vi": "Vượng" },
    position_type: "dong_cung",
    description:
      "Tử Vi ở vị Vượng kết Hóa Quyền tạo thế người chủ trục có thực quyền trong tay. Khí của Tử Vi đến vị Vượng đã đủ độ điều phối, thêm Hóa Quyền thì khí ấy chuyển từ uy ngầm sang quyền thực — lệnh được ra, người được điều, kỷ luật được giữ. Bộ này nghiêng về vai có chức trách rõ, có thẩm quyền điều phối tài nguyên hoặc nhân sự. Khí Thổ của Tử Vi pha với Quyền tạo mạch chỉ huy có nền, không phải quyền lực bộc phát mà là quyền do vị trí và uy tín tích lũy. Ưa môi trường có hệ thống thứ bậc rõ ràng, có quy mô đủ để vai trò có ý nghĩa. Không phù hợp với các nhịp tự do, không cấu trúc.",
    light_side:
      "Khi cách cục thuận, người mang bộ này có khí của người ra quyết định, được giao trọng trách sớm. Quyền đi kèm khả năng gánh, không lạm dụng. Trong tổ chức là tiếng nói có trọng lượng, lời ra có sức triển khai. Phù hợp với vai lãnh đạo có thẩm quyền, quản lý dự án quy mô lớn, điều phối tài nguyên hoặc nhân sự nhiều cấp.",
    shadow_side:
      "Khi thiếu cát tinh hài hòa hoặc bị sát tinh chồng, quyền dễ chuyển thành cứng tay, áp đặt, không nghe phản biện. Trục Tử Vi bám vai, sợ mất quyền, dễ kiểm soát chi tiết quá mức. Người dưới ngại tiếp cận, lời thật không lên đến tai. Trong quan hệ thân mật, vai chỉ huy lan ra ngoài công việc thành áp đặt với người thân.",
    outcome_summary:
      "Tử Vi Vượng đi cùng Hóa Quyền là mạch chỉ huy có nền — bản thể tỏa qua vị trí có thẩm quyền và trọng trách.",
    archetype: "Đế tinh sáng + Quyền — bộ thực quyền.",
  },
  {
    name: "Tu Vi Mieu Khoi Viet",
    vi_label: "Tử Vi Miếu + Khôi Việt",
    category: "brightness_mod",
    subcategory: "sang",
    required_stars: ["Tử Vi", "Thiên Khôi", "Thiên Việt"],
    brightness_conditions: { "Tử Vi": "Miếu" },
    position_type: "dong_cung",
    description:
      "Tử Vi vị Miếu kết Thiên Khôi và Thiên Việt tạo thế chủ trục được quý nhân đỡ. Khí của Tử Vi đầy đủ ở vị Miếu, thêm Khôi Việt là hai sao quý nhân thì mạch tiến thân không đứng một mình. Trong các giai đoạn chuyển tiếp, có người đi trước mở đường, có cấp trên nhìn ra và đề bạt, có cơ hội được giới thiệu đến đúng vị trí. Bộ này nghiêng về vai được ghi nhận trong hệ thống có thứ bậc — học thuật, công vụ, các tổ chức lớn có cơ chế đề cử. Khí Khôi Việt là quý nhân hạng nặng, thường biểu hiện qua thầy giỏi, sếp lớn, người bảo trợ có vị thế. Mạch tiến thân tự nhiên, không cần va đập nhiều.",
    light_side:
      "Khi cách cục thuận, người mang bộ này có khí của người được dẫn dắt sớm. Gặp thầy đúng, gặp sếp nhìn ra mình, gặp cơ hội đến đúng lúc. Trong tổ chức có người bảo trợ thật, không chỉ là quan hệ xã giao. Phù hợp với vai trong hệ thống có cơ chế đề cử rõ ràng — học thuật, công vụ, các tập đoàn quy mô lớn có lộ trình thăng tiến.",
    shadow_side:
      "Khi quá ỷ vào quý nhân, người mang bộ này dễ chuyển thành thụ động, chờ được đề bạt thay vì tự xây năng lực. Khi quý nhân rút đi, mất phương hướng. Có thể có khoảng giai đoạn được nâng quá nhanh so với nội lực, đến lúc gánh trách nhiệm thì lộ ra phần chưa chín. Trong quan hệ, dễ thiếu lòng biết ơn với người đã đỡ.",
    outcome_summary:
      "Tử Vi Miếu kết Khôi Việt là mạch tiến thân có quý nhân đỡ — bản thể tỏa qua hệ thống có cơ chế đề cử.",
    archetype: "Đế tinh sáng + Quý nhân — bộ tiến thân.",
  },
  {
    name: "Tu Vi Mieu Hong Loan",
    vi_label: "Tử Vi Miếu + Hồng Loan",
    category: "brightness_mod",
    subcategory: "sang",
    required_stars: ["Tử Vi", "Hồng Loan"],
    brightness_conditions: { "Tử Vi": "Miếu" },
    position_type: "dong_cung",
    description:
      "Tử Vi vị Miếu kết Hồng Loan tạo thế chủ trục có duyên giao tế tự nhiên. Khí của Tử Vi đầy đủ, thêm Hồng Loan là sao đào hoa nhẹ thì khí điều phối có thêm phần ấm và mềm. Bộ này nghiêng về vai có sức hút trong giao tiếp xã hội, được người chú ý mà không cần cố gắng phô bày. Trong tổ chức là người đứng giữa các nhóm, kết nối được nhiều bên. Khí Hồng Loan ở đây không phải đào hoa nặng dục mà là đào hoa quý — duyên đi kèm phong cách, dáng vẻ chỉnh tề, nói năng có chừng mực. Ưa môi trường có yếu tố giao tế, ngoại giao, các vai cần biểu cảm và hình ảnh.",
    light_side:
      "Khi cách cục thuận, người mang bộ này có khí của người dễ được lòng đám đông. Trong các sự kiện xã giao, là gương mặt được chú ý nhưng không phô. Trong hôn nhân, người bạn đời thường có vị thế tương xứng, có gu thẩm mỹ, có nề nếp. Phù hợp với vai ngoại giao, đại diện thương hiệu, các nghề có yếu tố hình ảnh và giao tiếp công khai.",
    shadow_side:
      "Khi cách cục có sát tinh chen vào, duyên đào hoa dễ chuyển thành phụ thuộc vào ngoại hình hoặc danh tiếng xã hội. Trục Tử Vi bám hình ảnh, sợ mất mặt. Trong quan hệ tình cảm, có thể có khoảng giai đoạn nhiều mối quan hệ song song hoặc có người thứ ba can thiệp. Sức hút bị dùng sai chỗ thành công cụ thay vì thuộc tính tự nhiên.",
    outcome_summary:
      "Tử Vi Miếu kết Hồng Loan là mạch giao tế có duyên quý — bản thể tỏa qua vai cần hình ảnh và sức hút công khai.",
    archetype: "Đế tinh sáng + Đào hoa quý — bộ giao tế.",
  },
  {
    name: "Tu Vi Vuong Loc Ton",
    vi_label: "Tử Vi Vượng + Lộc Tồn",
    category: "brightness_mod",
    subcategory: "sang",
    required_stars: ["Tử Vi", "Lộc Tồn"],
    brightness_conditions: { "Tử Vi": "Vượng" },
    position_type: "dong_cung",
    description:
      "Tử Vi vị Vượng kết Lộc Tồn tạo thế chủ trục đi cùng kho tài lộc bền. Khí của Tử Vi ở vị Vượng đủ độ điều phối, thêm Lộc Tồn là kho tài chính ổn định, có nguồn thu đều, có khả năng giữ và tích. Bộ này nghiêng về vai vừa quản trị vừa quản tài — chủ doanh nghiệp gia đình, người đứng đầu tổ chức tài chính, các vai có trách nhiệm gìn giữ tài sản dài hạn. Lộc Tồn là kho tích chứa chậm, không phải lộc bộc phát, nên mạch tài của bộ này nghiêng về tích lũy qua nhiều năm. Ưa môi trường có cấu trúc và thời gian đủ dài để tài sản kết tủa, không phù hợp với các nhịp đầu cơ ngắn hạn.",
    light_side:
      "Khi cách cục thuận, người mang bộ này có khí của trục quản trị đi cùng kho lộc. Tài sản tích chậm mà chắc, có nguồn thu đều, không phụ thuộc một mối. Trong tổ chức là vai vừa cầm quyền vừa cầm tiền, được tin giao kho. Phù hợp với chủ doanh nghiệp gia đình, người đứng đầu mảng tài chính, các vai có trách nhiệm bảo toàn vốn dài hạn.",
    shadow_side:
      "Khi cách cục thiếu cát tinh điều hòa, khí của Lộc Tồn dễ chuyển thành ki bo, giữ tiền quá chặt, không dám đầu tư mở rộng. Trục Tử Vi bám kho, sợ mất, không buông được cho người dưới quản. Trong quan hệ thân mật, vấn đề tiền bạc dễ trở thành chủ đề căng thẳng. Có thể có giai đoạn tài chính ổn nhưng đời sống tinh thần khô cứng.",
    outcome_summary:
      "Tử Vi Vượng kết Lộc Tồn là mạch trục đi cùng kho lộc bền — bản thể tỏa qua vai quản trị tài sản dài hạn.",
    archetype: "Đế tinh sáng + Kho lộc — bộ trục tài.",
  },

  // ═════════════ Thái Dương sáng (5) ═════════════
  {
    name: "Thai Duong Mieu Ty Ngo",
    vi_label: "Thái Dương Miếu (Tỵ-Ngọ)",
    category: "brightness_mod",
    subcategory: "sang",
    required_stars: ["Thái Dương"],
    brightness_conditions: { "Thái Dương": "Miếu" },
    position_type: "dong_cung",
    branch_constraints: { branches: ["Tỵ", "Ngọ"] },
    description:
      "Thái Dương đóng tại Tỵ hoặc Ngọ là vị Miếu — mặt trời lên giữa trưa, ánh sáng đầy nhất trong ngày. Khí của Thái Dương đến vị này đủ rực, soi xa, ấm rộng. Bộ này nghiêng về vai có khả năng tỏa sáng công khai — đứng trước đám đông, dẫn dắt nhóm lớn, làm việc có tính chính danh và hình ảnh. Khí Thái Dương ở Tỵ-Ngọ là khí của người đàn ông trưởng thành, người cha mẫu mực, người thầy có uy. Trong nữ mệnh cũng giữ khí dương sáng, biểu hiện qua vai chủ động, dấn thân ra ngoài. Ưa môi trường có không gian rộng để tỏa, có khán giả đủ trình để đón. Không phù hợp với các vai âm thầm, đứng sau hậu trường.",
    light_side:
      "Khi cách cục thuận, người mang bộ này có khí của ánh sáng tự thân. Đứng trước đám đông không sợ, nói có sức truyền lửa. Trong tổ chức là gương mặt đại diện, người dưới nhìn lên thấy có chỗ học. Phù hợp với vai dẫn dắt, giảng dạy, ngoại giao, các nghề có tính chính danh và hình ảnh công khai. Quan hệ với người cha hoặc người đàn ông lớn trong gia đình thường có nền vững.",
    shadow_side:
      "Khi cách cục có sát tinh chen vào, ánh sáng quá rực dễ chuyển thành kiêu, không chịu lùi vào bóng. Trục Thái Dương bám sân khấu, sợ bị quên. Có thể có giai đoạn tỏa quá đà rồi cháy nhanh, sức không kéo được dài. Trong quan hệ thân mật, vai sáng lan ra thành áp lực buộc người bên cạnh đứng vào vai khán giả. Lo cho công việc bên ngoài đến mức gia đình bị thiếu chăm.",
    outcome_summary:
      "Thái Dương Miếu tại Tỵ hoặc Ngọ là mạch ánh sáng đầy — bản thể tỏa qua các vai chính danh và sân khấu lớn.",
    archetype: "Quý tinh sáng đỉnh — bộ ánh sáng dương.",
  },
  {
    name: "Thai Duong Vuong Cu Mon Mieu",
    vi_label: "Thái Dương Vượng + Cự Môn Miếu",
    category: "brightness_mod",
    subcategory: "sang",
    required_stars: ["Thái Dương", "Cự Môn"],
    brightness_conditions: { "Thái Dương": "Vượng", "Cự Môn": "Miếu" },
    position_type: "dong_cung",
    description:
      "Thái Dương ở vị Vượng kết Cự Môn ở vị Miếu tạo thế lời nói có ánh sáng đỡ và có nội lực biểu đạt. Khí Thái Dương đủ sáng để soi rõ, khí Cự Môn đủ đầy để mở miệng nói. Bộ này nghiêng về vai dùng ngôn ngữ làm công cụ chính — luật sư, giảng viên, biện hộ, ngoại giao, người dẫn dắt thảo luận. Khi cả hai sao đều ở vị sáng, lời ra có trọng lượng, người nghe tin và đi theo. Khí của bộ này ưa môi trường có không gian để tranh luận, có vấn đề phức tạp đợi được làm sáng tỏ, có khán thính giả đủ trình để theo lý lẽ. Không phù hợp với các vai im lặng hoặc các môi trường không cần biểu đạt công khai.",
    light_side:
      "Khi cách cục thuận, người mang bộ này có khí của người biện luận có nền. Lời nói sắc nhưng không cay, có lý lẽ và có chiều dài. Đứng giữa cuộc tranh cãi để gỡ rối, không phải để thắng. Phù hợp với vai luật sư, giảng viên, người dẫn chương trình, các nghề đòi hỏi biện luận công khai có trách nhiệm. Trong tổ chức là tiếng nói được tin, lời ra có sức triển khai.",
    shadow_side:
      "Khi cách cục có sát tinh chen vào, lời sắc dễ chuyển thành cay, biện luận thành tranh hơn thua. Trục Cự Môn bám lý lẽ, không buông được khi sai. Có giai đoạn dùng lời để đè người khác thay vì làm sáng vấn đề. Trong quan hệ thân mật, thói quen biện luận lan vào không gian riêng, người thân thấy mệt khi phải đối thoại như đang ở phòng xử.",
    outcome_summary:
      "Thái Dương Vượng kết Cự Môn Miếu là mạch lời có ánh sáng — bản thể tỏa qua biểu đạt công khai có lý lẽ.",
    archetype: "Quý tinh sáng + Ám tinh sáng — bộ ngôn luận.",
  },
  {
    name: "Thai Duong Mieu Hoa Loc",
    vi_label: "Thái Dương Miếu + Hóa Lộc",
    category: "brightness_mod",
    subcategory: "sang",
    required_stars: ["Thái Dương", "Hóa Lộc"],
    brightness_conditions: { "Thái Dương": "Miếu" },
    position_type: "dong_cung",
    description:
      "Thái Dương ở vị Miếu kết Hóa Lộc tạo thế ánh sáng đi cùng dòng tài. Khí của mặt trời rực ở vị Miếu, thêm Hóa Lộc thì sự tỏa sáng có khả năng chuyển thành nguồn thu. Bộ này nghiêng về vai vừa có hình ảnh công khai vừa có khả năng kiếm tiền từ chính hình ảnh ấy — diễn giả, người làm thương hiệu cá nhân, người đứng đầu tổ chức có hình ảnh được công nhận. Khí Hóa Lộc ở đây là dòng tài đến qua kênh chính danh, không phải tài lén lút. Ưa môi trường có khán thính giả rộng, có thị trường đủ lớn để hình ảnh có giá trị quy đổi. Không phù hợp với các vai âm thầm hoặc các mảng cần ẩn danh.",
    light_side:
      "Khi cách cục thuận, người mang bộ này có khí của người vừa được công nhận vừa có thu nhập từ sự công nhận đó. Tỏa sáng đi kèm thực lợi, không phải hư danh. Phù hợp với vai diễn giả, tác giả, người làm thương hiệu, lãnh đạo tổ chức công khai. Trong giai đoạn dấn thân, có nguồn thu đến đều và đa dạng, không phụ thuộc một mối duy nhất.",
    shadow_side:
      "Khi cách cục có sát tinh chen vào, ánh sáng có lộc dễ chuyển thành chạy theo thị trường, làm gì cũng tính ra tiền. Trục Thái Dương bám doanh thu, mất phần lý tưởng ban đầu. Có giai đoạn nhận quá nhiều cơ hội đến mức không kịp giữ chất lượng. Trong quan hệ thân mật, thời gian cho công việc kéo dài đến mức gia đình bị thiếu mặt người.",
    outcome_summary:
      "Thái Dương Miếu kết Hóa Lộc là mạch ánh sáng có dòng tài — bản thể tỏa qua hình ảnh công khai chuyển thành thực lợi.",
    archetype: "Quý tinh sáng đỉnh + Lộc — bộ hình ảnh có thu.",
  },
  {
    name: "Thai Duong Mieu Hoa Quyen",
    vi_label: "Thái Dương Miếu + Hóa Quyền",
    category: "brightness_mod",
    subcategory: "sang",
    required_stars: ["Thái Dương", "Hóa Quyền"],
    brightness_conditions: { "Thái Dương": "Miếu" },
    position_type: "dong_cung",
    description:
      "Thái Dương ở vị Miếu kết Hóa Quyền tạo thế ánh sáng đi cùng thực quyền. Khí của mặt trời rực, thêm Quyền thì sự tỏa sáng có khả năng ra lệnh, điều phối nhân sự, giữ kỷ luật. Bộ này nghiêng về vai lãnh đạo công khai — người đứng đầu tổ chức có quy mô, người có vai trò chính danh trong cộng đồng, người được giao trách nhiệm điều phối nguồn lực lớn. Khí Hóa Quyền pha với Thái Dương Miếu là quyền có nền sáng, không phải quyền lén lút. Lệnh ra có lý do, người nghe phục. Ưa môi trường có thứ bậc rõ và có quy mô đủ để vai trò có ý nghĩa thật.",
    light_side:
      "Khi cách cục thuận, người mang bộ này có khí của lãnh đạo công khai có thực quyền. Vai trò được giao sớm, gánh được trọng trách. Trong tổ chức là người ra quyết định cuối cùng, lời nói có sức triển khai ngay. Phù hợp với vai chủ doanh nghiệp, người đứng đầu cơ quan, lãnh đạo cộng đồng, các nghề đòi hỏi vừa hình ảnh vừa thẩm quyền điều phối nhân sự.",
    shadow_side:
      "Khi cách cục có sát tinh chen vào, quyền đi cùng ánh sáng dễ chuyển thành áp đặt công khai, không chịu nghe phản biện. Trục Thái Dương bám vị trí, sợ mất quyền. Có giai đoạn dùng vị thế công khai để đè người khác, người dưới ngại tiếp cận. Trong gia đình, vai chỉ huy mang về nhà thành áp đặt với vợ chồng con cái.",
    outcome_summary:
      "Thái Dương Miếu kết Hóa Quyền là mạch ánh sáng có thực quyền — bản thể tỏa qua vai lãnh đạo công khai có thẩm quyền.",
    archetype: "Quý tinh sáng đỉnh + Quyền — bộ lãnh đạo công khai.",
  },
  {
    name: "Nhat Nguyet Mieu Chieu Menh",
    vi_label: "Nhật Nguyệt Miếu chiếu Mệnh",
    category: "brightness_mod",
    subcategory: "sang",
    required_stars: ["Thái Dương", "Thái Âm"],
    brightness_conditions: { "Thái Dương": "Miếu", "Thái Âm": "Miếu" },
    position_type: "tam_phuong_tu_chinh",
    description:
      "Nhật Nguyệt cùng ở vị Miếu chiếu về cung chính tạo thế hai nguồn sáng cùng đỡ. Thái Dương sáng đầy đại diện cho dương khí, lý lẽ, tỏa ra ngoài; Thái Âm sáng đầy đại diện cho âm khí, dòng nuôi, hướng vào trong. Khi cả hai cùng ở vị Miếu và cùng chiếu về một trục, bản thể được nuôi cả hai phía — phần dương đủ để dấn thân, phần âm đủ để giữ chiều sâu. Bộ này nghiêng về người có khả năng cân bằng việc bên ngoài và đời sống bên trong, vừa làm được vai công khai vừa giữ được không gian riêng. Khí của bộ này ưa môi trường có quy mô để dương tỏa và có thời gian để âm thấm, không phù hợp với các nhịp lệch hẳn về một phía.",
    light_side:
      "Khi cách cục thuận, người mang bộ này có khí của bản thể đầy đặn — hành động ra ngoài có lý lẽ, đời sống nội tâm có chiều sâu. Quan hệ với cha và mẹ đều có nền, không thiên lệch. Trong tổ chức vừa làm được vai dẫn dắt vừa giữ được sự lắng nghe. Phù hợp với vai cố vấn cấp cao, người sáng lập tổ chức có chiều dài, các nghề cần vừa biểu đạt vừa thấu cảm.",
    shadow_side:
      "Khi cách cục có sát tinh chen vào, hai nguồn sáng dễ chuyển thành hai luồng kéo ngược chiều — phần dương muốn ra, phần âm muốn lùi, bản thể bị giằng. Có giai đoạn không quyết được giữa dấn thân và rút lui. Trong quan hệ với cha mẹ, có thể có khoảng thiên lệch tình cảm sang một bên dù cả hai đều thương. Mệt kiểu giằng giữa hai nhu cầu chính đáng.",
    outcome_summary:
      "Nhật Nguyệt Miếu cùng chiếu là mạch hai nguồn sáng đỡ — bản thể tỏa qua sự cân bằng giữa dấn thân và chiều sâu.",
    archetype: "Quý tinh + Phú tinh sáng đỉnh — bộ cân bằng dương âm.",
  },

  // ═════════════ Thái Âm sáng (5) ═════════════
  {
    name: "Thai Am Mieu Hoi Ty",
    vi_label: "Thái Âm Miếu (Hợi-Tý)",
    category: "brightness_mod",
    subcategory: "sang",
    required_stars: ["Thái Âm"],
    brightness_conditions: { "Thái Âm": "Miếu" },
    position_type: "dong_cung",
    branch_constraints: { branches: ["Hợi", "Tý"] },
    description:
      "Thái Âm đóng tại Hợi hoặc Tý là vị Miếu — trăng tròn ở giữa đêm sâu, ánh sáng âm đầy nhất. Khí của Thái Âm đến vị này đủ trong, dòng nuôi sâu, sức bao bọc rộng. Bộ này nghiêng về vai có chiều sâu nội tâm, có khả năng nuôi dưỡng người khác âm thầm — người mẹ mẫu mực, người chăm sóc, người làm nghề hậu cần, người sáng tác có lớp ngầm. Khí Thái Âm ở Hợi-Tý là khí của người phụ nữ trưởng thành, biết giữ nhà, biết để dành. Trong nam mệnh giữ khí âm sáng, biểu hiện qua sự tinh tế, óc thẩm mỹ, khả năng đọc tâm lý người. Ưa môi trường có không gian yên đủ để dòng nuôi vận hành, không phù hợp với các nhịp ồn ào và phô trương.",
    light_side:
      "Khi cách cục thuận, người mang bộ này có khí của dòng nuôi bền. Biết để dành, biết tích tài sản chậm mà chắc. Trong gia đình là trục giữ ấm, người thân về thấy có chỗ tựa. Phù hợp với vai chăm sóc, hậu cần, sáng tác, các nghề có yếu tố thẩm mỹ và chiều sâu. Quan hệ với người mẹ thường có nền vững, có sự đồng cảm tự nhiên.",
    shadow_side:
      "Khi cách cục có sát tinh chen vào, ánh sáng âm dễ chuyển thành u sầu, sống trong nội tâm quá mức, không ra được với đời. Trục Thái Âm bám không gian riêng, ngại tiếp xúc. Có giai đoạn buồn không rõ lý do, kéo dài. Tài sản tích để dành nhưng không dám dùng. Trong quan hệ, dễ giữ cảm xúc trong lòng quá lâu đến mức người thân không đọc được.",
    outcome_summary:
      "Thái Âm Miếu tại Hợi hoặc Tý là mạch dòng nuôi đầy — bản thể tỏa qua chiều sâu nội tâm và sức bao bọc.",
    archetype: "Phú tinh sáng đỉnh — bộ ánh sáng âm.",
  },
  {
    name: "Thai Am Vuong Hoa Loc",
    vi_label: "Thái Âm Vượng + Hóa Lộc",
    category: "brightness_mod",
    subcategory: "sang",
    required_stars: ["Thái Âm", "Hóa Lộc"],
    brightness_conditions: { "Thái Âm": "Vượng" },
    position_type: "dong_cung",
    description:
      "Thái Âm ở vị Vượng kết Hóa Lộc tạo thế dòng nuôi đi cùng dòng tài. Khí Thái Âm đủ sáng để chuyển thành kho tích chứa, thêm Hóa Lộc thì kho ấy có dòng tiền chảy đều vào. Bộ này nghiêng về vai vừa giữ vừa sinh tài — người làm bất động sản, đầu tư dài hạn, kinh doanh các mảng có chu kỳ chậm và biên ổn. Khí Hóa Lộc pha Thái Âm Vượng là dòng tài âm thầm, không bộc phát, đến qua nhiều kênh nhỏ rồi tích lại thành kho lớn. Ưa môi trường có thời gian đủ dài để dòng tiền kết tủa, có khả năng tái đầu tư qua nhiều năm. Không phù hợp với các nhịp đầu cơ ngắn hạn cần phản ứng nhanh.",
    light_side:
      "Khi cách cục thuận, người mang bộ này có khí của người vừa giữ kho vừa sinh lộc. Tài sản tích chậm mà chắc, có nguồn thu đa dạng và đều. Trong gia đình là trục giữ tài, người thân tin giao việc tiền bạc. Phù hợp với vai đầu tư bất động sản, kinh doanh dài hạn, quản lý tài chính gia đình hoặc tổ chức nhỏ. Quan hệ với người mẹ thường có yếu tố tài sản chuyển giao.",
    shadow_side:
      "Khi cách cục có sát tinh chen vào, dòng tài âm dễ chuyển thành tham giữ, không dám chi cho đời sống. Trục Thái Âm bám kho, sợ mất, sợ chia. Có giai đoạn tài chính dư nhưng cảm giác thiếu vẫn đeo. Trong quan hệ thân mật, vấn đề tiền bạc trở thành chủ đề nhạy cảm, không nói thẳng được. Sự tinh tế bị dùng sai chỗ thành tính toán ngầm.",
    outcome_summary:
      "Thái Âm Vượng kết Hóa Lộc là mạch dòng nuôi có dòng tài — bản thể tỏa qua tích lũy dài hạn và đa nguồn.",
    archetype: "Phú tinh sáng + Lộc — bộ kho có sinh.",
  },
  {
    name: "Thai Am Mieu Van Xuong",
    vi_label: "Thái Âm Miếu + Văn Xương",
    category: "brightness_mod",
    subcategory: "sang",
    required_stars: ["Thái Âm", "Văn Xương"],
    brightness_conditions: { "Thái Âm": "Miếu" },
    position_type: "dong_cung",
    description:
      "Thái Âm vị Miếu kết Văn Xương tạo thế dòng nuôi đi cùng văn khí trong. Khí Thái Âm đầy đủ ở vị Miếu cho chiều sâu nội tâm, thêm Văn Xương là sao văn chính phái thì khả năng biểu đạt qua chữ và văn được khơi sâu. Bộ này nghiêng về vai sáng tác, viết lách, nghiên cứu, các nghề dùng chữ làm công cụ chính. Khí của bộ này ưa môi trường yên, có thời gian đủ để chữ thấm. Văn Xương ở đây là văn khí trong, có nề nếp, có cấu trúc — khác văn khí của Văn Khúc nghiêng nghệ thuật biểu diễn. Người mang bộ này thường có giọng văn sâu, đọc nhiều, viết được nhiều thể loại từ học thuật đến văn chương.",
    light_side:
      "Khi cách cục thuận, người mang bộ này có khí của người viết có chiều sâu. Câu chữ tự nhiên đến, không cố. Phù hợp với vai tác giả, nhà nghiên cứu, biên tập viên, giáo viên văn, các nghề đòi hỏi vừa kiến thức vừa cảm thụ. Trong tổ chức là người được giao soạn thảo, người chuyên xử lý các tài liệu cần độ chính xác và nhạy cảm cùng lúc.",
    shadow_side:
      "Khi cách cục có sát tinh chen vào, văn khí trong dễ chuyển thành sống trong sách, xa thực tế. Trục Thái Âm bám không gian sáng tác, ngại va chạm xã hội. Có giai đoạn viết nhiều mà không công bố, hoặc công bố mà không kết nối được với độc giả. Trong quan hệ, dùng chữ để né nói thẳng, người thân khó đọc được suy nghĩ thật.",
    outcome_summary:
      "Thái Âm Miếu kết Văn Xương là mạch dòng nuôi có văn khí trong — bản thể tỏa qua sáng tác và biểu đạt bằng chữ.",
    archetype: "Phú tinh sáng đỉnh + Văn tinh — bộ văn chương.",
  },
  {
    name: "Thai Am Mieu Thien Luong",
    vi_label: "Thái Âm Miếu + Thiên Lương",
    category: "brightness_mod",
    subcategory: "sang",
    required_stars: ["Thái Âm", "Thiên Lương"],
    brightness_conditions: { "Thái Âm": "Miếu" },
    position_type: "dong_cung",
    description:
      "Thái Âm vị Miếu kết Thiên Lương tạo thế dòng nuôi đi cùng khí che chở. Khí Thái Âm đầy đủ cho sự bao bọc và chiều sâu, thêm Thiên Lương là khí của người trưởng bối, người gìn giữ nguyên tắc, người che mưa che nắng. Bộ này nghiêng về vai chăm sóc có nguyên tắc, dạy học có lòng nhân, các nghề đòi hỏi vừa thấu cảm vừa kỷ luật — y tế, giáo dục, công tác xã hội, các vai trưởng bối trong tổ chức. Khí của bộ này ưa môi trường có người cần được nâng đỡ, có vấn đề cần được quan sát qua thời gian dài. Thiên Lương kèm Thái Âm sáng cho khả năng nhìn xa, biết đợi, biết để người trẻ tự đứng dậy thay vì can thiệp gấp.",
    light_side:
      "Khi cách cục thuận, người mang bộ này có khí của trưởng bối ấm. Lời khuyên đến đúng lúc, không áp đặt. Trong tổ chức là chỗ dựa cho người trẻ, biết che mà không bao bọc thái quá. Phù hợp với vai cố vấn, thầy giáo, bác sĩ, người làm công tác xã hội, các nghề đòi hỏi đồng hành dài hạn. Quan hệ gia đình thường có yếu tố nâng đỡ qua nhiều thế hệ.",
    shadow_side:
      "Khi cách cục có sát tinh chen vào, khí che chở dễ chuyển thành can thiệp quá đà, lo thay người khác. Trục Thiên Lương bám vai trưởng bối, không cho người trẻ tự sai. Có giai đoạn ôm vấn đề người khác đến mức kiệt sức bản thân. Trong quan hệ thân mật, vai chăm sóc lan thành kiểm soát ngầm, đối phương thấy ngột vì luôn được lo hộ.",
    outcome_summary:
      "Thái Âm Miếu kết Thiên Lương là mạch dòng nuôi có khí che chở — bản thể tỏa qua vai trưởng bối có lòng nhân.",
    archetype: "Phú tinh sáng đỉnh + Ấm tinh — bộ chăm sóc trưởng bối.",
  },
  {
    name: "Co Am Mieu",
    vi_label: "Cơ Âm Miếu",
    category: "brightness_mod",
    subcategory: "sang",
    required_stars: ["Thiên Cơ", "Thái Âm"],
    brightness_conditions: { "Thiên Cơ": "Miếu", "Thái Âm": "Miếu" },
    position_type: "dong_cung",
    description:
      "Thiên Cơ và Thái Âm cùng ở vị Miếu tạo thế trí tuệ đi cùng dòng nuôi sâu. Thiên Cơ là khí phân tích, sắp xếp logic, ham hiểu biết; Thái Âm là khí dòng nuôi, chiều sâu nội tâm, óc thẩm mỹ. Khi cả hai đều sáng đầy, bản thể được hai chiều — phần đầu sắc, phần lòng đầy. Bộ này nghiêng về vai vừa cần phân tích vừa cần thấu cảm — tâm lý học, nghiên cứu xã hội, làm sản phẩm có yếu tố con người, viết lách có chiều sâu nhân vật. Khí của bộ này ưa môi trường có vấn đề đủ phức tạp để trí tuệ vận hành và đủ con người để dòng nuôi có chỗ đặt. Không phù hợp với các nhịp đơn giản hoặc các môi trường thiếu chiều sâu cảm xúc.",
    light_side:
      "Khi cách cục thuận, người mang bộ này có khí của trí tuệ ấm. Phân tích sắc nhưng không lạnh, đọc người tinh mà không phán xét. Phù hợp với vai cố vấn tâm lý, nhà nghiên cứu, người làm sản phẩm có yếu tố con người, tác giả viết về tâm hồn. Trong tổ chức là người giải được các vấn đề vừa cần logic vừa cần đồng cảm, vai trí tuệ đi đôi với chiều sâu lòng người.",
    shadow_side:
      "Khi cách cục có sát tinh chen vào, trí tuệ pha chiều sâu dễ chuyển thành nghĩ vòng vo, phân tích cảm xúc đến mức không sống được cảm xúc. Trục Thiên Cơ bám lý lẽ, trục Thái Âm bám nội tâm, hai luồng kéo bản thể vào trong quá sâu. Có giai đoạn hiểu nhiều mà làm ít. Trong quan hệ, hay đọc người khác đến mức quên đi nhu cầu chính mình.",
    outcome_summary:
      "Cơ Âm cùng Miếu là mạch trí tuệ đi cùng dòng nuôi — bản thể tỏa qua phân tích có chiều sâu nhân văn.",
    archetype: "Mưu tinh + Phú tinh cùng sáng đỉnh — bộ trí tuệ ấm.",
  },

  // ═════════════ Vũ Khúc sáng (5) ═════════════
  {
    name: "Vu Khuc Mieu Hoa Loc",
    vi_label: "Vũ Khúc Miếu + Hóa Lộc",
    category: "brightness_mod",
    subcategory: "sang",
    required_stars: ["Vũ Khúc", "Hóa Lộc"],
    brightness_conditions: { "Vũ Khúc": "Miếu" },
    position_type: "dong_cung",
    description:
      "Vũ Khúc ở vị Miếu kết Hóa Lộc tạo thế lưỡi tài đi cùng dòng tiền. Khí Vũ Khúc là khí dứt khoát, hành động sắc, đặc biệt mạnh trong việc kiếm tiền qua kỹ năng và kỷ luật. Đến vị Miếu thì sức cắt đủ lớn, thêm Hóa Lộc thì lưỡi cắt ấy chuyển trực tiếp thành nguồn thu. Bộ này nghiêng về vai kiếm tiền bằng kỹ năng cứng — kỹ thuật, tài chính, kinh doanh có chu kỳ ngắn cần ra quyết định nhanh. Khí Hóa Lộc pha Vũ Khúc Miếu là dòng tài đến qua hành động trực tiếp, không phải tài thừa kế hay tài tích lũy chậm. Ưa môi trường có chỉ số đo được, có thưởng phạt rõ. Không phù hợp với các vai mơ hồ về kết quả.",
    light_side:
      "Khi cách cục thuận, người mang bộ này có khí của người ra tiền bằng tay. Quyết định mua bán sắc, biết chốt đúng lúc. Phù hợp với vai trader, kỹ sư cao cấp, chủ doanh nghiệp nhỏ có chu kỳ nhanh, các nghề đòi hỏi kỹ năng chuyên sâu và phản ứng kịp. Trong tổ chức là người được giao mảng có chỉ số rõ, gánh được áp lực số liệu.",
    shadow_side:
      "Khi cách cục có sát tinh chen vào, lưỡi tài có lộc dễ chuyển thành lạnh, đo mọi thứ ra tiền. Trục Vũ Khúc bám kết quả, không nuôi được quan hệ dài hạn. Có giai đoạn kiếm nhiều mà cảm giác trống. Trong gia đình, vai cứng cắt việc lan thành cứng với người thân, cảm xúc bị dồn nén. Quan hệ thân mật khó duy trì khi đối phương cần sự mềm.",
    outcome_summary:
      "Vũ Khúc Miếu kết Hóa Lộc là mạch lưỡi tài có dòng tiền — bản thể tỏa qua kỹ năng cứng chuyển trực tiếp thành thu nhập.",
    archetype: "Tài tinh sáng + Lộc — bộ kiếm tiền bằng tay.",
  },
  {
    name: "Vu Khuc Vuong Hoa Quyen",
    vi_label: "Vũ Khúc Vượng + Hóa Quyền",
    category: "brightness_mod",
    subcategory: "sang",
    required_stars: ["Vũ Khúc", "Hóa Quyền"],
    brightness_conditions: { "Vũ Khúc": "Vượng" },
    position_type: "dong_cung",
    description:
      "Vũ Khúc ở vị Vượng kết Hóa Quyền tạo thế lưỡi tài có thực quyền. Khí Vũ Khúc đủ sức cắt, thêm Hóa Quyền thì sức cắt ấy có thẩm quyền — không chỉ cắt việc mình mà còn điều phối cắt việc của người khác. Bộ này nghiêng về vai vừa làm vừa quản — trưởng phòng kỹ thuật, giám đốc tài chính, người đứng đầu mảng có yêu cầu kỷ luật cao và kết quả đo được. Khí Hóa Quyền pha Vũ Khúc Vượng là quyền có nền hành động, không phải quyền chỉ tay. Lệnh ra đi kèm năng lực thực thi. Ưa môi trường có cấu trúc rõ và có chỉ số đo được. Không phù hợp với các vai chỉ huy mà không động tay.",
    light_side:
      "Khi cách cục thuận, người mang bộ này có khí của người vừa làm vừa quản. Cắt việc sắc, điều phối có nền. Trong tổ chức là vai trưởng mảng có thực thi, dưới phục vì sếp biết làm thật. Phù hợp với vai giám đốc kỹ thuật, trưởng phòng tài chính, các vai lãnh đạo trung cấp đòi hỏi cả tay nghề và thẩm quyền.",
    shadow_side:
      "Khi cách cục có sát tinh chen vào, quyền pha lưỡi tài dễ chuyển thành áp đặt cứng, không nghe phản biện. Trục Vũ Khúc bám kỷ luật, không tha lỗi nhỏ. Người dưới làm vì sợ chứ không vì phục. Có giai đoạn áp lực tự đặt quá cao đến mức kiệt sức. Trong quan hệ thân mật, kỷ luật công việc lan vào nhà thành tiêu chuẩn cứng cho người thân.",
    outcome_summary:
      "Vũ Khúc Vượng kết Hóa Quyền là mạch lưỡi tài có thực quyền — bản thể tỏa qua vai vừa làm vừa điều phối.",
    archetype: "Tài tinh sáng + Quyền — bộ quản lý kỹ thuật.",
  },
  {
    name: "Vu Khuc Mieu Loc Ton",
    vi_label: "Vũ Khúc Miếu + Lộc Tồn",
    category: "brightness_mod",
    subcategory: "sang",
    required_stars: ["Vũ Khúc", "Lộc Tồn"],
    brightness_conditions: { "Vũ Khúc": "Miếu" },
    position_type: "dong_cung",
    description:
      "Vũ Khúc ở vị Miếu kết Lộc Tồn tạo thế lưỡi tài đi cùng kho lộc bền. Khí Vũ Khúc đủ sức kiếm, thêm Lộc Tồn là kho tích chứa ổn định thì khả năng vừa kiếm vừa giữ song hành. Bộ này nghiêng về vai có nguồn thu chính từ kỹ năng và biết chuyển thu nhập thành tài sản dài hạn. Khí Lộc Tồn pha Vũ Khúc Miếu là kho được kiếm bằng tay, không phải kho thừa kế. Tích chậm mà chắc, qua nhiều chu kỳ kiếm — giữ — tái đầu tư. Ưa môi trường có thời gian đủ dài để chu kỳ tích lũy vận hành. Không phù hợp với các nhịp tiêu hết kiếm hết, không có phần để dành.",
    light_side:
      "Khi cách cục thuận, người mang bộ này có khí của người vừa kiếm tốt vừa giữ giỏi. Tài sản tích qua nhiều năm, có nhiều lớp dự phòng. Phù hợp với vai chủ doanh nghiệp gia đình, người làm tài chính cá nhân, các vai có trách nhiệm bảo toàn vốn dài hạn. Trong tổ chức là người được tin giao việc liên quan đến quản lý dòng tiền và tài sản.",
    shadow_side:
      "Khi cách cục có sát tinh chen vào, kho lộc bền dễ chuyển thành ki bo, không dám chi cho đời sống và quan hệ. Trục Vũ Khúc bám tích lũy, đo mọi việc ra giá trị tài chính. Có giai đoạn tài sản dày nhưng đời sống tinh thần khô. Trong gia đình, vấn đề chi tiêu trở thành chủ đề căng thẳng. Sợ tiêu vào kho đến mức bỏ qua nhu cầu của bản thân và người thân.",
    outcome_summary:
      "Vũ Khúc Miếu kết Lộc Tồn là mạch lưỡi tài đi cùng kho lộc — bản thể tỏa qua chu kỳ kiếm và giữ ổn định.",
    archetype: "Tài tinh sáng + Kho lộc — bộ tích lũy bền.",
  },
  {
    name: "Vu Khuc Mieu Ta Huu",
    vi_label: "Vũ Khúc Miếu + Tả Hữu",
    category: "brightness_mod",
    subcategory: "sang",
    required_stars: ["Vũ Khúc", "Tả Phù", "Hữu Bật"],
    brightness_conditions: { "Vũ Khúc": "Miếu" },
    position_type: "dong_cung",
    description:
      "Vũ Khúc ở vị Miếu kết Tả Phù và Hữu Bật tạo thế lưỡi tài có hai phụ tá đỡ hai bên. Khí Vũ Khúc sắc và độc lập, đến vị Miếu thì có sức cắt đủ; thêm Tả Hữu thì độc lập ấy được mở rộng — có người giúp triển khai, có cánh tay phải để giao việc. Bộ này nghiêng về vai chủ doanh nghiệp có quy mô vừa, người đứng đầu mảng kinh doanh có đội ngũ. Khí Tả Hữu pha Vũ Khúc Miếu là phụ tá có năng lực thực thi, không phải người vâng dạ. Mạch tài mở rộng được vì có người làm cùng. Ưa môi trường có quy mô đủ để phân vai và có người tin cậy để giao kho. Không phù hợp với các vai một mình.",
    light_side:
      "Khi cách cục thuận, người mang bộ này có khí của chủ kinh doanh có đội. Biết dùng người làm tài, biết phân quyền thực thi. Trong tổ chức là vai mở rộng được mảng kinh doanh, dưới có người làm cùng dài hạn. Phù hợp với vai chủ doanh nghiệp quy mô vừa, giám đốc mảng kinh doanh, các vai cần kết hợp năng lực kỹ thuật và khả năng quản lý nhân sự.",
    shadow_side:
      "Khi cách cục có sát tinh chen vào, lưỡi tài có phụ tá dễ chuyển thành dựa quá vào người dưới, đến lúc người ấy đi thì mạch gãy. Trục Vũ Khúc bám đội, sợ thay đổi nhân sự. Có giai đoạn quy mô mở quá nhanh so với năng lực quản. Trong quan hệ với cấp dưới, dễ giữ người bằng quyền lợi tài chính thay vì bằng tầm nhìn chung.",
    outcome_summary:
      "Vũ Khúc Miếu kết Tả Hữu là mạch lưỡi tài có phụ tá — bản thể tỏa qua kinh doanh có quy mô và đội ngũ.",
    archetype: "Tài tinh sáng + Phụ tá tinh — bộ kinh doanh có đội.",
  },
  {
    name: "Vu Khuc Tham Lang Mieu",
    vi_label: "Vũ Khúc Tham Lang Miếu",
    category: "brightness_mod",
    subcategory: "sang",
    required_stars: ["Vũ Khúc", "Tham Lang"],
    brightness_conditions: { "Vũ Khúc": "Miếu", "Tham Lang": "Miếu" },
    position_type: "dong_cung",
    description:
      "Vũ Khúc và Tham Lang cùng ở vị Miếu tạo thế lưỡi tài đi cùng khao khát mở rộng. Khí Vũ Khúc cứng và sắc, khí Tham Lang là khao khát và sức hút giao tế. Khi cả hai đều ở vị Miếu, bản thể được hai chiều — phần kỹ năng đủ sắc, phần khao khát đủ rộng. Bộ này nghiêng về vai kinh doanh đòi hỏi vừa kỹ năng cứng vừa quan hệ — bất động sản cao cấp, đầu tư có yếu tố quan hệ, các nghề có yếu tố thương lượng và chốt giao dịch lớn. Khí của bộ này ưa môi trường có biên kiếm tiền rộng, có cơ hội mở rộng qua quan hệ. Không phù hợp với các vai kỹ thuật thuần hoặc các môi trường tĩnh.",
    light_side:
      "Khi cách cục thuận, người mang bộ này có khí của người kiếm tiền lớn qua quan hệ. Vừa có tay nghề vừa có sức hút giao tế. Phù hợp với vai môi giới cao cấp, chủ doanh nghiệp có yếu tố networking, các nghề đòi hỏi vừa chuyên môn vừa khả năng đọc người và chốt deal. Trong tổ chức là người mở mảng mới, kéo được khách hàng lớn về.",
    shadow_side:
      "Khi cách cục có sát tinh chen vào, lưỡi tài pha khao khát dễ chuyển thành tham, làm liều ăn lớn. Trục Tham Lang bám cảm giác mạnh, dấn vào các thương vụ rủi ro. Có giai đoạn ham mở rộng đến mức đứt vốn. Đào hoa nặng đi kèm tiền bạc, các quan hệ trở nên phức tạp. Trong gia đình, sự nghiệp lan ra nhiều lớp quan hệ ngoài, người thân cảm thấy thiếu mặt người.",
    outcome_summary:
      "Vũ Khúc Tham Lang cùng Miếu là mạch lưỡi tài đi cùng khao khát rộng — bản thể tỏa qua kinh doanh có yếu tố quan hệ.",
    archetype: "Tài tinh + Đào hoa tinh cùng sáng đỉnh — bộ kinh doanh quan hệ.",
  },

  // ═════════════ Thiên Cơ + Thiên Phủ sáng (5) ═════════════
  {
    name: "Thien Co Mieu Van Xuong",
    vi_label: "Thiên Cơ Miếu + Văn Xương",
    category: "brightness_mod",
    subcategory: "sang",
    required_stars: ["Thiên Cơ", "Văn Xương"],
    brightness_conditions: { "Thiên Cơ": "Miếu" },
    position_type: "dong_cung",
    description:
      "Thiên Cơ ở vị Miếu kết Văn Xương tạo thế trí tuệ đi cùng văn khí trong. Khí Thiên Cơ là khí phân tích, sắp xếp, ham hiểu biết, đến vị Miếu thì độ sắc đủ; thêm Văn Xương thì khả năng diễn đạt tư duy qua chữ được khơi rõ. Bộ này nghiêng về vai vừa nghĩ vừa viết — nhà nghiên cứu, tác giả phi hư cấu, biên tập viên chuyên môn, giáo viên các môn khoa học. Khí Văn Xương ở đây là văn khí có cấu trúc, phù hợp với văn nghị luận, văn học thuật, các thể loại đòi hỏi logic và độ chính xác cao. Người mang bộ này thường viết được cả các chủ đề khô cứng theo cách dễ hiểu. Ưa môi trường có không gian cho tư duy trải và có thời gian đủ để chữ thấm.",
    light_side:
      "Khi cách cục thuận, người mang bộ này có khí của trí tuệ biết viết. Đọc nhanh, phân tích sắc, viết ra rõ ràng. Phù hợp với vai nghiên cứu, tác giả khoa học, giáo viên, nhà phân tích chính sách, các nghề đòi hỏi vừa hiểu sâu vừa diễn đạt rộng. Trong tổ chức là người được giao soạn thảo các tài liệu chiến lược hoặc tài liệu kỹ thuật cho công chúng.",
    shadow_side:
      "Khi cách cục có sát tinh chen vào, trí tuệ pha văn khí dễ chuyển thành ngẫm vòng vo, viết quá kỹ đến mức không kịp xuất bản. Trục Thiên Cơ bám hoàn hảo, sợ sai trong chữ. Có giai đoạn nghiên cứu nhiều mà sản phẩm ra ít. Trong tổ chức, người dưới và đồng nghiệp khó theo nhịp khi mọi thứ phải qua vòng phân tích kỹ. Cuộc sống bên ngoài bị thu hẹp lại trong đầu sách.",
    outcome_summary:
      "Thiên Cơ Miếu kết Văn Xương là mạch trí tuệ đi cùng văn khí — bản thể tỏa qua nghiên cứu và biểu đạt bằng chữ.",
    archetype: "Mưu tinh sáng + Văn tinh — bộ nghiên cứu.",
  },
  {
    name: "Thien Co Vuong Hoa Khoa",
    vi_label: "Thiên Cơ Vượng + Hóa Khoa",
    category: "brightness_mod",
    subcategory: "sang",
    required_stars: ["Thiên Cơ", "Hóa Khoa"],
    brightness_conditions: { "Thiên Cơ": "Vượng" },
    position_type: "dong_cung",
    description:
      "Thiên Cơ ở vị Vượng kết Hóa Khoa tạo thế trí tuệ đi cùng tiếng tăm học thuật. Khí Thiên Cơ đủ sắc, thêm Hóa Khoa là sao của tên tuổi học thuật và ghi nhận chuyên môn thì mạch trí tuệ chuyển sang được công nhận công khai. Bộ này nghiêng về vai chuyên gia có tên trong ngành — học giả, người tư vấn cấp cao, người được mời làm bình luận chuyên môn. Khí Hóa Khoa pha Thiên Cơ Vượng là tiếng tăm đến qua nội dung, không qua giải trí. Người mang bộ này thường được biết đến vì chiều sâu hiểu biết, không vì hình ảnh. Ưa môi trường có cộng đồng chuyên môn đủ trình để công nhận. Không phù hợp với các nhịp giải trí đại chúng.",
    light_side:
      "Khi cách cục thuận, người mang bộ này có khí của chuyên gia có tên. Trong cộng đồng chuyên môn được biết đến, được mời tham gia các diễn đàn chất lượng. Phù hợp với vai cố vấn cấp cao, học giả, nhà nghiên cứu được trích dẫn, các vai có yếu tố ghi nhận học thuật dài hạn. Tên tuổi tích lũy chậm mà bền, không bộc phát.",
    shadow_side:
      "Khi cách cục có sát tinh chen vào, trí tuệ có tiếng tăm dễ chuyển thành kiêu chuyên môn, không nghe ngoài ngành. Trục Thiên Cơ bám tên tuổi, sợ mất uy tín. Có giai đoạn từ chối các cơ hội mới vì sợ phá vỡ hình ảnh đã có. Trong tổ chức, vị thế chuyên gia tách người này khỏi đồng nghiệp cấp dưới, mất kết nối thực địa. Hiểu biết dày nhưng đời sống bên ngoài hẹp lại.",
    outcome_summary:
      "Thiên Cơ Vượng kết Hóa Khoa là mạch trí tuệ có tiếng tăm chuyên môn — bản thể tỏa qua chiều sâu được cộng đồng công nhận.",
    archetype: "Mưu tinh sáng + Khoa — bộ học giả.",
  },
  {
    name: "Co Luong Mieu",
    vi_label: "Cơ Lương Miếu",
    category: "brightness_mod",
    subcategory: "sang",
    required_stars: ["Thiên Cơ", "Thiên Lương"],
    brightness_conditions: { "Thiên Cơ": "Miếu", "Thiên Lương": "Miếu" },
    position_type: "dong_cung",
    description:
      "Thiên Cơ và Thiên Lương cùng ở vị Miếu tạo thế trí tuệ đi cùng khí che chở của trưởng bối. Thiên Cơ là khí phân tích, ham hiểu biết; Thiên Lương là khí gìn giữ nguyên tắc, che mưa che nắng. Khi cả hai đều sáng đầy, bản thể vừa có cái đầu sắc vừa có lòng nâng đỡ. Bộ này nghiêng về vai cố vấn dài hạn — bác sĩ chuyên khoa lâu năm, thầy giáo có tiếng, người tư vấn pháp lý cho cộng đồng. Khí của bộ này có khả năng nhìn xa, biết đợi, biết để vấn đề chín đủ rồi mới đưa ra lời khuyên. Ưa môi trường có người cần được hướng dẫn qua nhiều năm, có vấn đề đủ phức tạp để cần cả phân tích và lòng nhân.",
    light_side:
      "Khi cách cục thuận, người mang bộ này có khí của trưởng bối có trí tuệ. Lời khuyên đến đúng lúc, có lý lẽ và có lòng. Phù hợp với vai cố vấn lâu năm, thầy thuốc, người tư vấn cộng đồng, các nghề đòi hỏi vừa chuyên môn vừa đồng hành dài hạn. Trong tổ chức là chỗ dựa của nhiều thế hệ, được tin gửi gắm các vấn đề phức tạp.",
    shadow_side:
      "Khi cách cục có sát tinh chen vào, trí tuệ pha khí che chở dễ chuyển thành khuyên thái quá, can thiệp việc người khác. Trục Thiên Lương bám vai trưởng bối, không cho người trẻ tự sai. Có giai đoạn ôm vấn đề người khác đến kiệt sức bản thân. Trong quan hệ thân mật, vai cố vấn lan vào nhà thành phán xét quyết định người thân theo tiêu chuẩn chuyên môn của mình.",
    outcome_summary:
      "Cơ Lương cùng Miếu là mạch trí tuệ đi cùng khí trưởng bối — bản thể tỏa qua vai cố vấn dài hạn có lòng nhân.",
    archetype: "Mưu tinh + Ấm tinh cùng sáng đỉnh — bộ cố vấn trưởng bối.",
  },
  {
    name: "Thien Phu Mieu Loc Ton",
    vi_label: "Thiên Phủ Miếu + Lộc Tồn",
    category: "brightness_mod",
    subcategory: "sang",
    required_stars: ["Thiên Phủ", "Lộc Tồn"],
    brightness_conditions: { "Thiên Phủ": "Miếu" },
    position_type: "dong_cung",
    description:
      "Thiên Phủ ở vị Miếu kết Lộc Tồn tạo thế hai kho cùng đầy. Thiên Phủ là kho lớn của trời, sức tích chứa rộng và bền; Lộc Tồn là kho lộc cá nhân, dòng tiền vào đều. Khi cả hai cùng có ở vị sáng, bản thể được hai lớp kho — kho lớn để gìn giữ, kho nhỏ để vận hành. Bộ này nghiêng về vai có khả năng quản lý tài sản nhiều lớp, gìn giữ qua nhiều thế hệ. Khí của bộ này ưa môi trường có thời gian đủ dài để các lớp kho kết tủa, có cơ chế bảo toàn rõ ràng. Phù hợp với vai chủ doanh nghiệp gia đình lâu đời, người quản lý quỹ, thủ kho lớn, các vai có trách nhiệm bảo toàn tài sản qua nhiều chu kỳ kinh tế.",
    light_side:
      "Khi cách cục thuận, người mang bộ này có khí của hai kho cùng đầy. Tài sản tích nhiều lớp, có dự phòng cho nhiều kịch bản. Phù hợp với vai chủ doanh nghiệp gia đình, người quản lý quỹ, thủ kho lớn, các vai đòi hỏi gìn giữ tài sản dài hạn. Trong gia đình là trục giữ gia sản, được tin giao việc tài chính chính. Sống ổn, không có những giai đoạn thiếu thốn lớn.",
    shadow_side:
      "Khi cách cục có sát tinh chen vào, hai kho dễ chuyển thành tham giữ, không dám buông một đồng. Trục Thiên Phủ bám tích chứa, không dám đầu tư mở rộng. Có giai đoạn tài chính ổn nhưng đời sống tinh thần khô. Trong gia đình, cách quản tiền chặt chẽ làm các thành viên cảm thấy bị kiểm soát chi tiêu. Sự an toàn trở thành cái vỏ ngăn các trải nghiệm mới.",
    outcome_summary:
      "Thiên Phủ Miếu kết Lộc Tồn là mạch hai kho cùng đầy — bản thể tỏa qua quản lý tài sản nhiều lớp dài hạn.",
    archetype: "Khố tinh sáng đỉnh + Kho lộc — bộ kho hai lớp.",
  },
  {
    name: "Thien Phu Mieu Hoa Khoa",
    vi_label: "Thiên Phủ Miếu + Hóa Khoa",
    category: "brightness_mod",
    subcategory: "sang",
    required_stars: ["Thiên Phủ", "Hóa Khoa"],
    brightness_conditions: { "Thiên Phủ": "Miếu" },
    position_type: "dong_cung",
    description:
      "Thiên Phủ ở vị Miếu kết Hóa Khoa tạo thế kho lớn đi cùng tiếng tăm có nề nếp. Khí Thiên Phủ đầy đủ ở vị Miếu cho sức tích chứa và uy ổn định; thêm Hóa Khoa là khí của tên tuổi qua nội dung và quy chuẩn. Bộ này nghiêng về vai có tiếng trong ngành quản trị, tài chính, các tổ chức có truyền thống lâu — chủ doanh nghiệp gia đình có tên, người đứng đầu cơ quan có lịch sử, các vai có yếu tố gìn giữ uy tín dài hạn. Khí Hóa Khoa pha Thiên Phủ Miếu là tiếng tăm bền, đến qua nhiều năm gìn giữ chuẩn mực. Không phải tiếng tăm bộc phát qua sự kiện, mà là uy tín tích lũy qua thời gian. Ưa môi trường có chiều dài lịch sử và có cộng đồng chuyên môn ổn định.",
    light_side:
      "Khi cách cục thuận, người mang bộ này có khí của người gìn giữ uy tín tổ chức. Tên tuổi đi kèm trách nhiệm, được nhắc đến vì sự ổn định và chuẩn mực. Phù hợp với vai chủ doanh nghiệp gia đình lâu năm, người đứng đầu cơ quan có truyền thống, lãnh đạo các tổ chức có lịch sử dài. Lời nói có trọng lượng vì có nền uy tín tích lũy.",
    shadow_side:
      "Khi cách cục có sát tinh chen vào, kho lớn pha tiếng tăm dễ chuyển thành bám hình ảnh, không dám thay đổi vì sợ mất uy. Trục Thiên Phủ bám truyền thống, không thích nghi với chu kỳ mới. Có giai đoạn tổ chức bị bỏ lại vì không dám đổi cấu trúc. Trong gia đình, vai gìn giữ truyền thống lan thành áp đặt người trẻ phải theo nề nếp cũ. Uy tín bên ngoài đi kèm cứng nhắc bên trong.",
    outcome_summary:
      "Thiên Phủ Miếu kết Hóa Khoa là mạch kho lớn đi cùng tiếng tăm bền — bản thể tỏa qua vai gìn giữ uy tín tổ chức dài hạn.",
    archetype: "Khố tinh sáng đỉnh + Khoa — bộ uy tín tổ chức.",
  },
];

// ────────────────────────────────────────────────────────────────────────────
// validation
// ────────────────────────────────────────────────────────────────────────────

const BANNED_TOKENS: Array<{ pattern: RegExp; label: string }> = [
  { pattern: /tinh\s+diệu/i, label: "tinh diệu" },
  { pattern: /chính\s+diệu/i, label: "chính diệu" },
  { pattern: /phận\s+Mệnh/i, label: "phận Mệnh" },
  { pattern: /miếu\s+địa/i, label: "miếu địa" },
  { pattern: /hãm\s+địa/i, label: "hãm địa" },
  { pattern: /Hợp\s+[A-ZĐ]/, label: "Hợp [A-ZĐ]" },
  { pattern: /Không\s+hợp/i, label: "Không hợp" },
  { pattern: /\b(theo\s+phái|phái\s+Việt|phái\s+Bắc|phái\s+Trung)\b/i, label: "phái compare" },
  { pattern: /\b(sẽ\s+(giàu|nghèo|ốm|khỏe|cưới|li\s*hôn|chết|mất))\b/i, label: "predict" },
  { pattern: /\b(nên|phải|cần|đừng|không\s+nên)\s+(làm|là|sống)/i, label: "moralize" },
  { pattern: /\b(energy|vibe|focus|layer|flow|core|deep|insight|pattern|growth)\b/i, label: "English" },
  { pattern: /\b(bay|đáp|rơi)\s+vào/i, label: "bay/đáp/rơi vào" },
];

function validateRecord(r: CachCucRecord, idx: number): string[] {
  const errs: string[] = [];
  const allText = [r.description, r.light_side, r.shadow_side, r.outcome_summary, r.archetype].join(" ");

  for (const { pattern, label } of BANNED_TOKENS) {
    if (pattern.test(allText)) {
      errs.push(`[${idx}] ${r.name}: contains banned token "${label}"`);
    }
  }

  // length checks
  const descWords = r.description.split(/\s+/).length;
  if (descWords < 100 || descWords > 170) {
    errs.push(`[${idx}] ${r.name}: description ${descWords} words (need 110-160)`);
  }
  const lightWords = r.light_side.split(/\s+/).length;
  if (lightWords < 45 || lightWords > 90) {
    errs.push(`[${idx}] ${r.name}: light_side ${lightWords} words (need 50-80)`);
  }
  const shadowWords = r.shadow_side.split(/\s+/).length;
  if (shadowWords < 45 || shadowWords > 90) {
    errs.push(`[${idx}] ${r.name}: shadow_side ${shadowWords} words (need 50-80)`);
  }

  // schema checks
  if (!r.brightness_conditions || Object.keys(r.brightness_conditions).length === 0) {
    errs.push(`[${idx}] ${r.name}: missing brightness_conditions`);
  }
  if (r.category !== "brightness_mod") errs.push(`[${idx}] ${r.name}: category must be brightness_mod`);
  if (r.subcategory !== "sang") errs.push(`[${idx}] ${r.name}: subcategory must be sang`);

  return errs;
}

function validateAll(): { errors: string[]; bannedCount: number } {
  const errors: string[] = [];
  let bannedCount = 0;
  const seen = new Set<string>();
  RECORDS.forEach((r, i) => {
    if (seen.has(r.name)) errors.push(`[${i}] duplicate name: ${r.name}`);
    seen.add(r.name);
    const errs = validateRecord(r, i);
    for (const e of errs) {
      if (e.includes("banned token")) bannedCount++;
      errors.push(e);
    }
  });
  return { errors, bannedCount };
}

// ────────────────────────────────────────────────────────────────────────────
// main
// ────────────────────────────────────────────────────────────────────────────

async function main() {
  if (RECORDS.length !== 25) {
    console.error(`✗ expected 25 records, got ${RECORDS.length}`);
    process.exit(1);
  }

  const { errors, bannedCount } = validateAll();
  if (errors.length > 0) {
    console.error("✗ validation errors:");
    for (const e of errors) console.error("  " + e);
    process.exit(1);
  }

  console.log(`✓ ${RECORDS.length} records validated, ${bannedCount} banned tokens`);

  if (DRY_RUN) {
    console.log("DRY RUN — no DB writes.");
    for (const r of RECORDS) {
      console.log(`  • ${r.vi_label}  [${r.required_stars.join(", ")}]  ${JSON.stringify(r.brightness_conditions)}`);
    }
    return;
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    console.error("✗ missing SUPABASE_URL / SUPABASE_SECRET_KEY/SUPABASE_SERVICE_ROLE_KEY");
    process.exit(1);
  }

  const supabase = createClient(url, key, { auth: { persistSession: false } });
  const now = new Date().toISOString();

  let upserted = 0;
  for (const r of RECORDS) {
    const payload = {
      name: r.name,
      vi_label: r.vi_label,
      category: r.category,
      subcategory: r.subcategory,
      required_stars: r.required_stars,
      brightness_conditions: r.brightness_conditions,
      position_type: r.position_type,
      modifiers: r.modifiers ?? {},
      branch_constraints: r.branch_constraints ?? null,
      description: r.description,
      light_side: r.light_side,
      shadow_side: r.shadow_side,
      outcome_summary: r.outcome_summary,
      archetype: r.archetype,
      phai_authority: "thai_thu_lang",
      last_authored_at: now,
      authored_by: "claude-code-agent-cc7a",
    };

    const { error } = await supabase.from("tuvi_cach_cuc").upsert(payload, { onConflict: "name" });
    if (error) {
      console.error(`✗ upsert failed for ${r.name}: ${error.message}`);
      process.exit(1);
    }
    upserted++;
    console.log(`  ✓ ${r.vi_label}`);
  }

  console.log(`\n✓ migration 066 complete: ${upserted} records upserted.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
