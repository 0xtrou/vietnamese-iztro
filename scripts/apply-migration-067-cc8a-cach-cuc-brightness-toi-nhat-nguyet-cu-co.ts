#!/usr/bin/env -S npx tsx
/**
 * Migration 067 — Sprint 3 Batch CC8a: 25 cách cục brightness modifier — vế Tối.
 *
 * Sprint 3 — seed `tuvi_cach_cuc` với cách cục mod brightness Hãm cho 6 sao chính:
 *   Thái Dương (5), Thái Âm (5), Cự Môn (4), Thiên Cơ (4), Vũ Khúc (4), Tham Lang (3).
 *
 * Voice: register 30/70 (xem docs/voice-guide.md §3.1 + §4.1).
 *
 * Schema cột chính:
 *   - category = 'brightness_mod'
 *   - subcategory = 'toi'
 *   - brightness_conditions JSONB (REQUIRED, pin Hãm)
 *   - modifiers JSONB (note phản cách nếu có)
 *   - phai_authority = 'thai_thu_lang'
 *
 * Voice rules (HARD):
 *   - 30% Hán-Việt / 70% tiếng Việt
 *   - NATURE only — KHÔNG predict, KHÔNG outcome promise, KHÔNG moralize
 *   - Brightness 5-cấp narrative — "sáng / tối", "ngọn đèn yếu", "đêm có trăng treo"
 *   - Phản cách = describe Hãm "được vực dậy", "tiếp dầu", "đỡ một nhịp"
 *   - BANNED: tinh diệu, chính diệu, phận Mệnh, miếu địa, hãm địa, "Hợp X / Không hợp",
 *     phái compare, predict, moralize (tai họa/đau khổ), English, "bay/đáp/rơi vào"
 *
 * Idempotent: re-run safe (UPSERT theo name).
 *
 * Usage:
 *   npx tsx scripts/apply-migration-067-cc8a-cach-cuc-brightness-toi-nhat-nguyet-cu-co.ts --dry-run
 *   npx tsx scripts/apply-migration-067-cc8a-cach-cuc-brightness-toi-nhat-nguyet-cu-co.ts             # apply live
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
type PositionType = "dong_cung";

interface CachCucRecord {
  name: string;
  vi_label: string;
  category: Category;
  subcategory: Subcategory;
  required_stars: string[];
  brightness_conditions: Record<string, "Hãm">;
  position_type: PositionType;
  modifiers?: Record<string, unknown>;
  description: string;
  light_side: string;
  shadow_side: string;
  outcome_summary: string;
  archetype: string;
}

// ────────────────────────────────────────────────────────────────────────────
// Records — 25 cách cục brightness Hãm
// ────────────────────────────────────────────────────────────────────────────

const RECORDS: CachCucRecord[] = [
  // ════════════════════ Thái Dương Hãm (5) ════════════════════
  {
    name: "Thai Duong Ham Hoa Loc",
    vi_label: "Thái Dương Hãm + Hóa Lộc",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Thái Dương", "Hóa Lộc"],
    brightness_conditions: { "Thái Dương": "Hãm" },
    position_type: "dong_cung",
    modifiers: { phan_cach: true, note: "Hóa Lộc tiếp dầu cho Thái Dương ở vị tối" },
    description:
      "Thái Dương ở vị Hãm là mặt trời lặn sau núi, ánh chưa đủ tỏa, khí nóng còn đọng mà sức soi đã yếu. Hóa Lộc đứng cùng đóng vai phản cách — như có người mang dầu đến cho ngọn đèn sắp tắt, vực dậy phần sáng vốn đang lụi. Khí của tổ hợp này không phải sáng rực, mà là sáng âm: bên trong vẫn còn mạch ấm, vẫn nuôi được người, vẫn cho được lộc nhưng cần dụng công nhiều hơn người có Thái Dương đủ sáng. Bản thể nghiêng về làm việc thiện ngầm, kinh doanh nhỏ ổn định, các vai chăm sóc gia đình hoặc cộng đồng có quy mô vừa. Lộc không bùng nổ, đến chậm và đến đều. Phù hợp với môi trường có thời gian, có niềm tin tích lũy dần.",
    light_side:
      "Khi tổ hợp được phù tá tốt, Thái Dương Hãm gặp Hóa Lộc biểu hiện thành người có lòng cho âm thầm, không phô trương mà vẫn tạo được dòng tài và dòng người quanh mình. Lộc đi qua quan hệ thân tín, qua các kênh dài hạn. Có khả năng giữ ấm cho người khác trong giai đoạn họ khó khăn, được trả lại bằng sự trung thành.",
    shadow_side:
      "Khi thiếu phù tá, sáng vẫn không đủ tự đủ, người dễ cảm thấy mệt vì cho đi nhiều mà nhận lại chậm. Hóa Lộc có thể chuyển thành lo cho người khác hơn lo cho mình, dòng tài đến rồi qua tay, không tích được. Trong giai đoạn dài, dễ kiệt khí nếu không biết tiết chế.",
    outcome_summary:
      "Thái Dương Hãm gặp Hóa Lộc là phản cách — đèn yếu được tiếp dầu, sáng âm mà bền.",
    archetype: "Quý tinh tối + Lộc — phản cách sáng âm.",
  },
  {
    name: "Thai Duong Ham Hoa Quyen",
    vi_label: "Thái Dương Hãm + Hóa Quyền",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Thái Dương", "Hóa Quyền"],
    brightness_conditions: { "Thái Dương": "Hãm" },
    position_type: "dong_cung",
    modifiers: { note: "Hóa Quyền dồn lực cho Thái Dương Hãm" },
    description:
      "Thái Dương ở vị Hãm là ánh chiều xuống thấp, khó soi xa. Hóa Quyền đóng cùng dồn cho Thái Dương Hãm một lực ép từ bên trong: tuy không sáng rộng được, nhưng sáng tập trung vào chỗ đứng. Khí của tổ hợp này là khí cố giữ vai cho bằng được, dù gốc đã yếu. Bản thể nghiêng về vai có quyền hạn vừa phải trong khuôn nhỏ, làm trưởng nhóm, quản lý tổ, đứng đầu một mảng nhỏ. Lực có nhưng phạm vi giới hạn, đẩy ra rộng thì hụt nền. Tổ hợp này cần biết khuôn vai, không vươn quá tầm soi của Thái Dương Hãm. Khi giữ đúng quy mô, vẫn tạo được kết quả.",
    light_side:
      "Khi đóng vai trong khuôn vừa với năng lực, Thái Dương Hãm gặp Hóa Quyền biểu hiện thành người có ý chí giữ vị trí, không lùi khi bị thử. Có sức bền cho các giai đoạn dài chỉ tiến từng nấc. Phù hợp với vai trưởng nhóm nhỏ, người đứng giữa cuộc thay đổi để giữ ổn định cho phía dưới.",
    shadow_side:
      "Khi cố vươn quá tầm sáng cho phép, dễ chuyển sang trạng thái ép người để bù cho thiếu nền sáng. Hóa Quyền chuyển sang cứng rắn không cần thiết, ra lệnh nhiều mà không thuyết phục được người. Có thể bị phản kháng từ phía dưới hoặc bị bóp lại từ phía trên.",
    outcome_summary:
      "Thái Dương Hãm gặp Hóa Quyền là sáng tập trung — giữ vai trong khuôn vừa thì chắc, vươn rộng thì hụt nền.",
    archetype: "Quý tinh tối + Quyền — vai khuôn nhỏ.",
  },
  {
    name: "Thai Duong Ham Dao Hong",
    vi_label: "Thái Dương Hãm + Đào Hồng",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Thái Dương", "Đào Hoa", "Hồng Loan"],
    brightness_conditions: { "Thái Dương": "Hãm" },
    position_type: "dong_cung",
    modifiers: { phan_cach: true, note: "phản vi kỳ cách — Đào Hồng vực Thái Dương Hãm" },
    description:
      "Thái Dương ở vị Hãm thường mất đi vẻ chính trực sáng rực, khí trở nên trầm và buồn. Đào Hoa Hồng Loan đóng cùng tạo phản vi kỳ cách: thay vì tỏa qua công danh, ánh sáng yếu chuyển sang tỏa qua duyên và tình. Khí của tổ hợp này như đêm có trăng treo, không gay gắt mà có nét riêng làm người ta nhớ. Bản thể nghiêng về các vai cần sức hút mềm — nghệ thuật, dịch vụ chăm sóc, công việc tiếp xúc khách hàng có chiều sâu. Duyên đến không qua sàn diễn lớn mà qua các cuộc gặp riêng, các kênh nhỏ. Phù hợp với môi trường ấm, có không gian cho cảm xúc trải, không phù hợp với khuôn lạnh và cứng.",
    light_side:
      "Khi phản cách thành, người có sức hút âm thầm, được người tìm đến không phải vì hào quang mà vì cảm giác dễ chịu khi ở bên. Trong nghệ thuật và dịch vụ, dễ tạo dấu ấn riêng. Quan hệ thân mật bền vì xây trên mạch hiểu nhau, không qua phô trương.",
    shadow_side:
      "Khi không đủ điều kiện phản cách, ánh tối của Thái Dương Hãm phủ lên Đào Hồng, duyên dễ chuyển thành duyên buồn — gặp người không đúng lúc, tình kéo dài mà không thành. Có thể có giai đoạn cô đơn dù xung quanh không thiếu người.",
    outcome_summary:
      "Thái Dương Hãm gặp Đào Hồng là phản vi kỳ cách — đêm có trăng treo, hút người qua duyên mềm.",
    archetype: "Quý tinh tối + Đào Hồng — phản cách duyên mềm.",
  },
  {
    name: "Thai Duong Ham Tuan",
    vi_label: "Thái Dương Hãm + Tuần",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Thái Dương", "Tuần"],
    brightness_conditions: { "Thái Dương": "Hãm" },
    position_type: "dong_cung",
    modifiers: { phan_cach: true, note: "Tuần là chậm sáng — kéo dài giai đoạn hậu sơ kỳ" },
    description:
      "Thái Dương ở vị Hãm đã sáng yếu, gặp Tuần đứng cùng tạo nhịp chậm sáng — như mặt trời lên muộn, phải qua nhiều lớp mây mới ló. Tuần che thêm một lớp, kéo dài giai đoạn hậu sơ kỳ. Khí của tổ hợp này là khí của người chín muộn, nửa đầu đời nhiều thử thách về vai và về danh, đến nửa sau mới có cơ hội tỏa. Bản thể nghiêng về các nghề cần tích lũy lâu — nghiên cứu, dạy học, chuyên môn sâu, các vai cần tuổi mới có sức nặng. Phù hợp với người chấp nhận đường dài, không tranh sớm. Tuần ở đây không hoàn toàn xấu, nó cho thời gian để Thái Dương Hãm bù dần phần thiếu sáng qua kinh nghiệm.",
    light_side:
      "Khi chấp nhận nhịp chậm, người dùng giai đoạn đầu để học và tích, không cố tỏa khi chưa đủ nền. Đến trung niên, ánh sáng tích lũy đủ để có vai có sức nặng, được người trẻ tìm đến học. Phù hợp với vai cố vấn đường dài, người dạy nghề.",
    shadow_side:
      "Khi không kiên nhẫn được, dễ cảm thấy bị trễ nhịp so với bạn đồng trang lứa, mất tự tin trong giai đoạn dài. Tuần thành rào cản vô hình, mọi cố gắng đều như chậm một bước. Có thể chuyển sang trầm cảm nhẹ trong giai đoạn chờ đợi.",
    outcome_summary:
      "Thái Dương Hãm gặp Tuần là chậm sáng — đường dài chín muộn, không tranh sớm.",
    archetype: "Quý tinh tối + Tuần — chín muộn.",
  },
  {
    name: "Thai Duong Ham Hoa Ky",
    vi_label: "Thái Dương Hãm + Hóa Kỵ",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Thái Dương", "Hóa Kỵ"],
    brightness_conditions: { "Thái Dương": "Hãm" },
    position_type: "dong_cung",
    modifiers: { note: "Hãm Kỵ kép — sáng yếu thêm vướng" },
    description:
      "Thái Dương Hãm đã sáng yếu, gặp Hóa Kỵ đứng cùng tạo cách Hãm Kỵ kép — như đèn đã chập chờn lại bị che thêm. Khí của tổ hợp này nặng và chậm: ánh không tỏa được ra ngoài, dồn vào trong thành lo nghĩ. Bản thể nghiêng về người sống nội tâm sâu, hay suy ngẫm về vai trò và giá trị bản thân. Trong gia đình, dễ có nỗi lo về cha hoặc về vai trụ cột nam. Trong công việc, dễ có cảm giác làm nhiều mà không được ghi nhận tương xứng. Tổ hợp này cần thời gian dài để học cách tự ghi nhận mình, không trông chờ ánh sáng từ bên ngoài chiếu vào. Khi tự thắp được phần sáng nhỏ bên trong, mới thoát được cảm giác bị che.",
    light_side:
      "Khi học được cách tự thắp sáng từ bên trong, người có chiều sâu tâm lý hiếm có, hiểu được nỗi vắng sáng của người khác, có lòng đồng cảm với những ai đang trong giai đoạn khó. Phù hợp với vai chữa lành, viết lách nội tâm, các nghề cần nghe và giữ kín câu chuyện người khác.",
    shadow_side:
      "Khi chưa đủ tự lực, dễ chuyển sang tự ti kéo dài, hay so sánh với người sáng hơn mình, cảm thấy bị bỏ lại. Hóa Kỵ chuyển thành nghi mình và nghi người, quan hệ với cha hoặc với hình mẫu nam có thể có khúc khó nói. Cần tránh môi trường đè nén thêm.",
    outcome_summary:
      "Thái Dương Hãm gặp Hóa Kỵ là Hãm Kỵ kép — sáng dồn vào trong, học tự thắp đèn.",
    archetype: "Quý tinh tối + Kỵ — nội tâm sâu.",
  },

  // ════════════════════ Thái Âm Hãm (5) ════════════════════
  {
    name: "Thai Am Ham Hoa Loc",
    vi_label: "Thái Âm Hãm + Hóa Lộc",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Thái Âm", "Hóa Lộc"],
    brightness_conditions: { "Thái Âm": "Hãm" },
    position_type: "dong_cung",
    modifiers: { phan_cach: true, note: "Hóa Lộc bù dòng nuôi cho Thái Âm Hãm" },
    description:
      "Thái Âm ở vị Hãm là trăng non hoặc trăng cuối tháng, dòng nuôi dưỡng còn nhỏ, khí thu chưa tròn. Hóa Lộc đứng cùng đóng vai phản cách — như mạch nước ngầm được khơi thêm nguồn, dòng tuy nhỏ nhưng không đứt. Khí của tổ hợp này là khí của tích cóp âm thầm, không phô trương mà vẫn đủ. Bản thể nghiêng về vai chăm sóc tài sản gia đình, kinh doanh nhỏ liên quan đất đai, nhà cửa, thực phẩm, các nghề có yếu tố nữ tính nuôi dưỡng. Lộc đến qua bất động sản, qua tài sản tích lũy chậm, qua các kênh kín. Phù hợp với người không cần ánh đèn lớn, chấp nhận đường dài.",
    light_side:
      "Khi phản cách thành, người có khả năng tích sản qua các kênh mà người khác không để ý — thuê nhà, bán hàng nhỏ, đầu tư an toàn. Có lòng nuôi dưỡng người thân, ai đến gần đều được chăm. Trong gia đình là người giữ kho ấm, biết cách dành dụm cho con cháu mà không khoe.",
    shadow_side:
      "Khi không đủ phù tá, Lộc dù có vẫn không đẩy được Thái Âm Hãm vượt khỏi giới hạn. Có thể chuyển sang lo cho người thân quá mức, gánh nỗi của cả nhà, làm hết phần của người khác. Tài đến rồi đi, không tích được vì cho đi nhiều quá.",
    outcome_summary:
      "Thái Âm Hãm gặp Hóa Lộc là phản cách — mạch ngầm khơi thêm, tích cóp âm thầm.",
    archetype: "Phú tinh tối + Lộc — phản cách tích kín.",
  },
  {
    name: "Thai Am Ham Hoa Khoa",
    vi_label: "Thái Âm Hãm + Hóa Khoa",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Thái Âm", "Hóa Khoa"],
    brightness_conditions: { "Thái Âm": "Hãm" },
    position_type: "dong_cung",
    modifiers: { note: "Hóa Khoa cho Thái Âm Hãm chiều văn" },
    description:
      "Thái Âm Hãm là dòng nuôi dưỡng nhỏ, gặp Hóa Khoa đóng cùng cho thêm chiều văn và danh tiếng nhỏ trong giới chuyên môn. Khí của tổ hợp này là khí của người làm nghề liên quan chữ và cảm xúc, dù không nổi tiếng đại chúng nhưng được giới biết đến. Bản thể nghiêng về văn chương, viết lách, nghệ thuật mềm, tâm lý, giáo dục bậc thấp, các vai cần tinh tế và lòng nhân. Khoa cho danh tiếng âm — không qua sân khấu lớn, qua tác phẩm và qua giới thiệu người với người. Phù hợp với môi trường có không gian cho sáng tạo chậm, không phù hợp với áp lực sản lượng cao.",
    light_side:
      "Khi gặp môi trường tốt, người tạo được tác phẩm có chiều sâu, đến tay đúng người và sống lâu trong giới. Có khả năng quan sát tinh tế, viết về cảm xúc chính xác, làm nghề liên quan tâm lý hoặc giáo dục có dấu ấn riêng. Được đồng nghiệp tôn trọng dù không có tiếng đại chúng.",
    shadow_side:
      "Khi không đủ điều kiện tỏa, danh chỉ ở trong vòng nhỏ, dễ cảm thấy bị giới hạn. Hóa Khoa thành tên tuổi không đủ chuyển thành thu nhập, làm nghề chữ mà sống chật. Có thể chuyển sang tự ti vì so sánh với người trong nghề tỏa rộng hơn.",
    outcome_summary:
      "Thái Âm Hãm gặp Hóa Khoa là danh ngầm — văn có chiều sâu, sống lâu trong giới.",
    archetype: "Phú tinh tối + Khoa — văn ngầm.",
  },
  {
    name: "Thai Am Ham Dao Hong",
    vi_label: "Thái Âm Hãm + Đào Hồng",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Thái Âm", "Đào Hoa", "Hồng Loan"],
    brightness_conditions: { "Thái Âm": "Hãm" },
    position_type: "dong_cung",
    modifiers: { note: "Đào Hồng nương vào Thái Âm Hãm — duyên buồn" },
    description:
      "Thái Âm Hãm là trăng khuyết, khí thu chưa đủ tròn. Đào Hoa Hồng Loan đóng cùng cho duyên đến nhưng đến qua kênh buồn — gặp người trong giai đoạn khó, tình thân chứ không tình nồng, thương người chịu thiệt. Khí của tổ hợp này có vẻ đẹp riêng, không lộng lẫy mà thấm. Bản thể nghiêng về các vai nghệ thuật cảm xúc, các quan hệ thân mật có chiều sâu nhưng cũng có vướng mắc. Duyên không đến sớm, đến rồi cũng cần thời gian dài để định hình. Phù hợp với người chấp nhận đường tình không thẳng, biết giữ ấm trong các giai đoạn xa cách.",
    light_side:
      "Khi đường tình thuận, người có quan hệ thân mật rất sâu, hiểu nhau qua những điều không nói. Trong nghệ thuật, có khả năng diễn tả nỗi buồn đẹp, làm rung lòng người qua tác phẩm có chiều âm. Là chỗ dựa cảm xúc cho người thân trong giai đoạn họ khó.",
    shadow_side:
      "Khi đường tình không thuận, dễ có nhiều mối tình kéo dài mà không đi đến đâu, hay yêu người đã có gia đình hoặc người không phù hợp. Quan hệ với mẹ hoặc với hình mẫu nữ có thể có khúc khó nói. Cần tránh đắm vào nỗi buồn quá lâu.",
    outcome_summary:
      "Thái Âm Hãm gặp Đào Hồng là duyên buồn — tình có chiều sâu mà đường không thẳng.",
    archetype: "Phú tinh tối + Đào Hồng — duyên thấm buồn.",
  },
  {
    name: "Thai Am Ham Tuan",
    vi_label: "Thái Âm Hãm + Tuần",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Thái Âm", "Tuần"],
    brightness_conditions: { "Thái Âm": "Hãm" },
    position_type: "dong_cung",
    modifiers: { phan_cach: true, note: "Tuần che thêm — chậm tròn trăng" },
    description:
      "Thái Âm Hãm gặp Tuần đóng cùng tạo nhịp chậm tròn — như trăng đáng lẽ tròn dần lại bị mây che, phải qua thời gian dài mới đủ sáng. Khí của tổ hợp này là khí của tích lũy rất chậm, dòng thu nhập đến muộn so với bạn đồng trang lứa. Bản thể nghiêng về người chín muộn về tài chính và quan hệ, giai đoạn đầu đời thường thiếu thốn về vật chất hoặc về tình cảm gia đình. Đến trung niên trở đi, khi Tuần qua giới hạn, mới có giai đoạn đủ. Phù hợp với người biết kiên nhẫn với chính mình, không so sánh với người khác. Tuần ở đây cho thời gian để học cách đủ với ít.",
    light_side:
      "Khi chấp nhận đường chậm, người học được giá trị của ít, biết tận hưởng những gì có. Đến trung niên, tài và tình tích lại thành cái sâu, không ai cướp được. Phù hợp với vai chăm sóc lâu dài, làm nghề cần thâm niên mới có giá trị.",
    shadow_side:
      "Khi không kiên nhẫn được, giai đoạn đầu đời nặng cảm giác thiếu thốn, hay so sánh với người đủ sớm. Tuần thành rào cản, nỗ lực có vẻ không thấy kết quả. Có thể có giai đoạn buồn vì chậm tròn so với người cùng tuổi.",
    outcome_summary:
      "Thái Âm Hãm gặp Tuần là chậm tròn trăng — đến muộn nhưng đến đủ.",
    archetype: "Phú tinh tối + Tuần — đủ muộn.",
  },
  {
    name: "Thai Am Ham Hoa Ky",
    vi_label: "Thái Âm Hãm + Hóa Kỵ",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Thái Âm", "Hóa Kỵ"],
    brightness_conditions: { "Thái Âm": "Hãm" },
    position_type: "dong_cung",
    modifiers: { note: "Hãm Kỵ kép — dòng nuôi vướng" },
    description:
      "Thái Âm Hãm gặp Hóa Kỵ đóng cùng tạo cách Hãm Kỵ kép — dòng nuôi nhỏ lại bị vướng. Khí của tổ hợp này nặng và thu vào trong: tài sản đến chậm, tích cũng chậm, quan hệ với hình mẫu nữ trong gia đình có khúc khó nói. Bản thể nghiêng về người sống nội tâm sâu về cảm xúc, hay nghĩ về mẹ hoặc về tổ ấm chưa trọn. Trong tài chính, dễ có giai đoạn dài cảm thấy không đủ dù khách quan vẫn có. Tổ hợp này cần thời gian để học cách tự nuôi mình, không trông chờ dòng nuôi từ bên ngoài. Khi tự xây được nguồn ấm bên trong, mới thoát cảm giác thiếu.",
    light_side:
      "Khi học được tự nuôi mình, người có chiều sâu cảm xúc hiếm có, hiểu được nỗi thiếu của người khác. Phù hợp với vai chữa lành, làm nghề tâm lý, viết lách nội tâm. Trong gia đình, dù có khúc khó với mẹ vẫn có khả năng làm hòa khi đủ trưởng thành.",
    shadow_side:
      "Khi chưa đủ tự lực, dễ chuyển sang cảm giác thiếu kéo dài, hay lo về tiền dù không thực sự thiếu. Hóa Kỵ chuyển thành nghi ngờ về dòng nuôi, quan hệ với mẹ hoặc với người thân nữ có thể có khúc lâu lành. Cần tránh môi trường gây thêm thiếu hụt cảm xúc.",
    outcome_summary:
      "Thái Âm Hãm gặp Hóa Kỵ là Hãm Kỵ kép — dòng nuôi thu vào trong, học tự nuôi.",
    archetype: "Phú tinh tối + Kỵ — nuôi vướng.",
  },

  // ════════════════════ Cự Môn Hãm (4) ════════════════════
  {
    name: "Cu Mon Ham Hoa Loc",
    vi_label: "Cự Môn Hãm + Hóa Lộc",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Cự Môn", "Hóa Lộc"],
    brightness_conditions: { "Cự Môn": "Hãm" },
    position_type: "dong_cung",
    modifiers: { phan_cach: true, note: "Hóa Lộc vực Cự Môn Hãm — lời thành tài" },
    description:
      "Cự Môn ở vị Hãm là cửa lớn nhưng tối, lời ra thiếu nền sáng dễ thành thị phi. Hóa Lộc đứng cùng đóng vai phản cách — như có người đốt đèn trước cửa, ánh nhỏ vẫn đủ cho lời được người nghe. Khí của tổ hợp này là khí của người dùng lời để tạo thu nhập trong khuôn nhỏ. Bản thể nghiêng về các vai bán hàng, môi giới, tư vấn nhỏ, các nghề dùng miệng kiếm sống không cần sân khấu lớn. Lời không tỏa rộng nhưng đến đúng người đang cần. Phù hợp với môi trường giao tiếp một-một, không phù hợp với phát biểu công chúng đại trà.",
    light_side:
      "Khi phản cách thành, người có khả năng dùng lời mềm để bán, để tư vấn, để giải thích cái khó cho người khác hiểu. Lộc đến qua kênh lời nói trực tiếp, qua quan hệ một-một. Trong giới nhỏ được tin, ai cần đều tìm đến hỏi. Tài tích chậm mà đều.",
    shadow_side:
      "Khi không đủ điều kiện phản cách, lời vẫn dễ bị hiểu nhầm, người nghe nhận lệch ý. Hóa Lộc thành nói nhiều mà thu lại ít, mất sức cho cuộc trò chuyện không đem được kết quả. Có thể bị vướng vào tranh cãi nhỏ kéo dài làm tiêu hao khí.",
    outcome_summary:
      "Cự Môn Hãm gặp Hóa Lộc là phản cách — lời thành tài trong khuôn nhỏ.",
    archetype: "Ám tinh tối + Lộc — phản cách lời nhỏ.",
  },
  {
    name: "Cu Mon Ham Van Xuong",
    vi_label: "Cự Môn Hãm + Văn Xương",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Cự Môn", "Văn Xương"],
    brightness_conditions: { "Cự Môn": "Hãm" },
    position_type: "dong_cung",
    modifiers: { note: "Văn Xương cứu khẩu — chữ giải lời" },
    description:
      "Cự Môn Hãm là lời thiếu nền sáng, dễ chuyển thành thị phi. Văn Xương đóng cùng tạo cách văn cứu khẩu — chữ viết bù cho lời nói, cái không nói được thành cái viết được. Khí của tổ hợp này là khí của người diễn đạt qua văn bản tốt hơn qua trực tiếp, lúc viết rõ ràng mạch lạc, lúc nói lại dễ vướng. Bản thể nghiêng về các nghề viết — nhà báo, copywriter, biên tập, người làm tài liệu, các vai cần chính xác câu chữ. Văn Xương ở đây không xóa được hẳn cái tối của Cự Môn, nhưng mở được lối thoát qua chữ. Phù hợp với môi trường có không gian viết, không phải vai liên tục đứng nói trước đám đông.",
    light_side:
      "Khi chọn đúng kênh, người diễn đạt qua chữ có sức nặng, viết được điều mà nói không trọn. Phù hợp với báo chí, biên tập, viết nội dung chuyên môn. Trong giải quyết tranh chấp, lá thư được chuẩn bị kỹ thường hiệu quả hơn cuộc nói trực tiếp. Chữ trở thành công cụ giải lời.",
    shadow_side:
      "Khi vẫn phải dùng lời nhiều, Cự Môn Hãm vẫn vướng, Văn Xương không cứu kịp. Trong tranh cãi nóng, người có thể viết lại sau bằng văn bản nhưng tại chỗ khó nói. Có thể chuyển thành thói quen tránh đối thoại trực tiếp, dùng tin nhắn cho cả việc cần gặp.",
    outcome_summary:
      "Cự Môn Hãm gặp Văn Xương là văn cứu khẩu — chữ giải cho lời.",
    archetype: "Ám tinh tối + Xương — văn cứu lời.",
  },
  {
    name: "Cu Mon Ham Hoa Ky",
    vi_label: "Cự Môn Hãm + Hóa Kỵ",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Cự Môn", "Hóa Kỵ"],
    brightness_conditions: { "Cự Môn": "Hãm" },
    position_type: "dong_cung",
    modifiers: { note: "Hãm Kỵ kép — lời vướng nặng" },
    description:
      "Cự Môn Hãm gặp Hóa Kỵ đóng cùng tạo cách Hãm Kỵ kép — cửa tối lại bị chốt thêm. Khí của tổ hợp này là khí của người mang nhiều khúc trong lòng khó nói ra, hoặc nói ra dễ bị hiểu lầm nặng. Bản thể nghiêng về người sống trong đầu, hay phân tích quan hệ nhiều, lo về điều người khác nghĩ. Trong giao tiếp, dễ có giai đoạn dài bị vướng vào tranh cãi, kiện tụng hoặc thị phi không tự gây ra. Tổ hợp này cần học cách giảm dần phản ứng với lời người khác, không cố giải thích mọi hiểu lầm. Khi học được im lặng có chọn lọc, mới thoát được vòng xoáy tranh luận.",
    light_side:
      "Khi học được giữ lời, người có khả năng quan sát ngôn ngữ và quan hệ rất sắc, hiểu được cách lời nói gây ra hậu quả ngoài ý định. Phù hợp với vai làm trung gian xử lý xung đột, tư vấn quan hệ, các nghề cần đọc giữa các dòng. Sự thấu hiểu được trả lại bằng lòng tin từ người trong cuộc.",
    shadow_side:
      "Khi chưa đủ tỉnh, dễ bị cuốn vào cuộc tranh cãi không thắng được, càng nói càng vướng. Hóa Kỵ chuyển thành nghi ngờ động cơ người khác, sống mệt vì luôn dò ý. Có thể có giai đoạn bị thị phi nặng từ phía sau lưng, hoặc kiện tụng kéo dài.",
    outcome_summary:
      "Cự Môn Hãm gặp Hóa Kỵ là Hãm Kỵ kép — lời vướng nặng, học giữ im đúng lúc.",
    archetype: "Ám tinh tối + Kỵ — lời vướng.",
  },
  {
    name: "Cu Mon Ham Hoa Linh",
    vi_label: "Cự Môn Hãm + Hỏa Linh",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Cự Môn", "Hỏa Tinh", "Linh Tinh"],
    brightness_conditions: { "Cự Môn": "Hãm" },
    position_type: "dong_cung",
    modifiers: { note: "Hỏa Linh đốt thêm Cự Môn Hãm — lời thành lửa" },
    description:
      "Cự Môn Hãm gặp Hỏa Tinh Linh Tinh đóng cùng đẩy Cự Môn vào trạng thái lời có lửa: nhanh, sắc, nóng. Khí của tổ hợp này là khí của người phản ứng nhanh bằng lời, lúc đúng thì lời như dao cắt thẳng vấn đề, lúc lệch thì lời thành ngọn lửa đốt cả người nghe và người nói. Bản thể nghiêng về các vai cần tốc độ phản ứng — phóng viên hiện trường, người giải quyết khủng hoảng, các nghề căng thẳng cao. Hỏa Linh ở đây cho lực bùng phát nhưng không cho độ bền. Phù hợp với cuộc ngắn, không phù hợp với quan hệ dài cần kiên nhẫn. Cần nơi cho khí thoát đều, tránh dồn nén.",
    light_side:
      "Khi đặt đúng vai, người có khả năng phản ứng nhanh trong tình huống căng, nói thẳng cái người khác ngại nói. Trong môi trường khủng hoảng, có thể là tiếng nói cắt được vòng luẩn quẩn. Phù hợp với phóng viên, người làm khủng hoảng truyền thông, các vai cần lửa.",
    shadow_side:
      "Khi không kiểm soát được nhịp, lời ra trước khi nghĩ, đốt cháy quan hệ thân mật và đồng nghiệp. Hỏa Linh chuyển thành tính nóng vô cớ, lời sắc đến mức gây tổn thương sâu cho người gần. Có thể có giai đoạn đứt gãy quan hệ vì một lần lời thoát quá đà.",
    outcome_summary:
      "Cự Môn Hãm gặp Hỏa Linh là lời có lửa — bùng nhanh mà không bền.",
    archetype: "Ám tinh tối + Hỏa Linh — lời lửa.",
  },

  // ════════════════════ Thiên Cơ Hãm (4) ════════════════════
  {
    name: "Thien Co Ham Hoa Khoa",
    vi_label: "Thiên Cơ Hãm + Hóa Khoa",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Thiên Cơ", "Hóa Khoa"],
    brightness_conditions: { "Thiên Cơ": "Hãm" },
    position_type: "dong_cung",
    modifiers: { phan_cach: true, note: "Hóa Khoa cứu Thiên Cơ Hãm — trí được sắc lại" },
    description:
      "Thiên Cơ ở vị Hãm là trí tuệ tản, suy nghĩ vòng vo không kết. Hóa Khoa đóng cùng đóng vai phản cách — như có người mài lại lưỡi đã cùn, trí được sắc lại trong khuôn chuyên môn. Khí của tổ hợp này là khí của người tư duy có hệ thống nhưng cần khuôn rõ để không lan man. Bản thể nghiêng về nghiên cứu chuyên sâu, học thuật, các vai cần phân tích kỹ trong khuôn hẹp. Khoa cho danh tiếng nhỏ trong giới, không tỏa rộng. Phù hợp với môi trường có thầy hoặc có khuôn phương pháp, không phù hợp với môi trường tự do hoàn toàn dễ làm trí Cơ Hãm bay tản.",
    light_side:
      "Khi có khuôn đúng, người có khả năng nghiên cứu sâu một lĩnh vực, viết được tài liệu có giá trị tham khảo, được giới chuyên môn tôn trọng. Phù hợp với học thuật, nghiên cứu phát triển, các vai cần kiên nhẫn tư duy lâu. Sản phẩm trí tuệ sống lâu hơn người làm ra nó.",
    shadow_side:
      "Khi thiếu khuôn, trí Cơ Hãm vẫn tản, Hóa Khoa không kéo lại được. Có thể chuyển thành học rộng mà không sâu, đọc nhiều mà không có tác phẩm riêng. Trong giới chuyên môn, dễ bị xem là người đọc nhiều mà chưa làm nhiều.",
    outcome_summary:
      "Thiên Cơ Hãm gặp Hóa Khoa là phản cách — trí được mài sắc lại trong khuôn hẹp.",
    archetype: "Mưu tinh tối + Khoa — phản cách trí sắc.",
  },
  {
    name: "Thien Co Ham Van Xuong",
    vi_label: "Thiên Cơ Hãm + Văn Xương",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Thiên Cơ", "Văn Xương"],
    brightness_conditions: { "Thiên Cơ": "Hãm" },
    position_type: "dong_cung",
    modifiers: { note: "Văn Xương cho Thiên Cơ Hãm khả năng ghi chép" },
    description:
      "Thiên Cơ Hãm là trí tản, gặp Văn Xương đóng cùng cho khả năng ghi chép — cái nghĩ ra được viết lại thành chữ, không trôi mất. Khí của tổ hợp này là khí của người viết để nghĩ, qua việc viết mới xếp lại được dòng tư duy. Bản thể nghiêng về các nghề ghi chép — biên tập kỹ thuật, viết tài liệu, lập trình tài liệu, các vai cần đặt cấu trúc cho thông tin rời. Văn Xương ở đây không xóa được Cơ Hãm hoàn toàn, nhưng cho công cụ giữ lại. Phù hợp với môi trường có không gian viết, có thời gian sửa lại nhiều lần.",
    light_side:
      "Khi tận dụng đúng kênh, người tạo được tài liệu có giá trị tham khảo lâu dài, ghi lại được những gì người khác bỏ qua. Phù hợp với biên tập, viết hướng dẫn, làm tài liệu chuyên môn. Có thói quen ghi chú liên tục, không tin trí nhớ một mình.",
    shadow_side:
      "Khi không có thời gian viết, trí Cơ Hãm tản như cũ, Văn Xương không cứu kịp. Có thể tích trữ ghi chú nhiều mà không xếp lại được thành sản phẩm hoàn chỉnh. Có thể chuyển thành thói quen ghi chép mà không hành động.",
    outcome_summary:
      "Thiên Cơ Hãm gặp Văn Xương là viết để nghĩ — chữ giữ lại trí tản.",
    archetype: "Mưu tinh tối + Xương — ghi chép.",
  },
  {
    name: "Thien Co Ham Hoa Ky",
    vi_label: "Thiên Cơ Hãm + Hóa Kỵ",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Thiên Cơ", "Hóa Kỵ"],
    brightness_conditions: { "Thiên Cơ": "Hãm" },
    position_type: "dong_cung",
    modifiers: { note: "Hãm Kỵ kép — trí xoáy vào trong" },
    description:
      "Thiên Cơ Hãm gặp Hóa Kỵ đóng cùng tạo cách Hãm Kỵ kép — trí tản lại bị xoáy. Khí của tổ hợp này là khí của người nghĩ quá nhiều về một việc, vòng đi vòng lại không thoát ra được. Bản thể nghiêng về người sống trong đầu, dễ lo âu, hay dự đoán tình huống xấu trước khi nó xảy ra. Trong công việc, dễ có giai đoạn dài phân tích quá kỹ làm chậm quyết định. Tổ hợp này cần học cách dừng dòng nghĩ đúng lúc, không để trí kéo đi quá xa thực tế. Khi học được phân biệt giữa nghĩ có ích và nghĩ vòng quanh, mới thoát được vòng xoáy.",
    light_side:
      "Khi học được dừng đúng lúc, người có khả năng dự đoán rủi ro mà người khác không thấy, là người soi được khúc cong trong kế hoạch trước khi nó thành sự cố. Phù hợp với vai phân tích rủi ro, kiểm soát chất lượng, các nghề cần nhìn ra điểm yếu của hệ thống.",
    shadow_side:
      "Khi chưa đủ tỉnh, dễ vào vòng nghĩ không lối ra, mất ngủ vì lo việc chưa xảy ra. Hóa Kỵ chuyển thành nghi ngờ chính phán đoán của mình, không quyết được dù đã phân tích đủ. Có thể chuyển thành lo âu kéo dài cần thời gian dài để gỡ.",
    outcome_summary:
      "Thiên Cơ Hãm gặp Hóa Kỵ là Hãm Kỵ kép — trí xoáy vào trong, học dừng đúng lúc.",
    archetype: "Mưu tinh tối + Kỵ — trí xoáy.",
  },
  {
    name: "Thien Co Ham Triet",
    vi_label: "Thiên Cơ Hãm + Triệt",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Thiên Cơ", "Triệt"],
    brightness_conditions: { "Thiên Cơ": "Hãm" },
    position_type: "dong_cung",
    modifiers: { phan_cach: true, note: "Triệt cắt dòng nghĩ tản — phản cách dừng đúng lúc" },
    description:
      "Thiên Cơ Hãm là trí tản. Triệt đóng cùng đóng vai phản cách — như lưỡi cắt ngang dòng nghĩ vòng vo, ép phải dừng. Khí của tổ hợp này là khí của người ban đầu bị thử thách nặng về tư duy, đến giai đoạn sau Triệt qua, trí tự sắp lại theo cách riêng. Bản thể nghiêng về người chín muộn về trí tuệ, giai đoạn đầu đời thường thấy bản thân chậm hiểu hoặc học khó, đến trung niên mới phát hiện được phương pháp tư duy phù hợp. Triệt ở đây không xóa Cơ Hãm vĩnh viễn, nó cắt đi giai đoạn tản đầu để dồn vào giai đoạn sắc sau. Phù hợp với người chấp nhận đường vòng.",
    light_side:
      "Khi qua giai đoạn Triệt, người có cách tư duy độc đáo, không theo lối thông thường. Vì đã đi qua giai đoạn không hiểu, nên sau này hiểu được cả những người đang trong giai đoạn đó. Phù hợp với vai dạy lại người mới, vai cố vấn cho người đang loay hoay tìm phương pháp.",
    shadow_side:
      "Khi còn trong giai đoạn Triệt cắt, người có thể có cảm giác bị chững lại về trí tuệ, không bằng bạn bè cùng trang lứa. Có thể có giai đoạn bỏ học, đổi nghề, làm lại từ đầu. Cần kiên nhẫn với chính mình trong giai đoạn này, không tự đánh giá bằng chuẩn của người khác.",
    outcome_summary:
      "Thiên Cơ Hãm gặp Triệt là phản cách — cắt giai đoạn tản, dồn vào giai đoạn sau.",
    archetype: "Mưu tinh tối + Triệt — phản cách cắt vòng.",
  },

  // ════════════════════ Vũ Khúc Hãm (4) ════════════════════
  {
    name: "Vu Khuc Ham Hoa Loc",
    vi_label: "Vũ Khúc Hãm + Hóa Lộc",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Vũ Khúc", "Hóa Lộc"],
    brightness_conditions: { "Vũ Khúc": "Hãm" },
    position_type: "dong_cung",
    modifiers: { phan_cach: true, note: "Hóa Lộc bù sức cho Vũ Khúc Hãm" },
    description:
      "Vũ Khúc ở vị Hãm là lưỡi đã cùn, hành động dứt khoát mất phần sắc. Hóa Lộc đứng cùng đóng vai phản cách — như có người mài lại lưỡi và cho thêm dầu, sức cắt phục hồi phần nào. Khí của tổ hợp này là khí của người làm tài chính nhưng đường đi không thẳng, qua nhiều khúc mới định hình được nguồn thu. Bản thể nghiêng về kinh doanh nhỏ, dịch vụ tài chính cá nhân, các vai liên quan tiền nhưng không đứng đầu cơ quan lớn. Lộc đến chậm, đến qua nhiều thử thách. Phù hợp với người chấp nhận đường vòng để học cách làm tiền bền vững.",
    light_side:
      "Khi phản cách thành, người học được nghề tài chính qua trải nghiệm cá nhân, không qua sách vở. Có khả năng tư vấn cho người trong tình cảnh từng đi qua. Phù hợp với cố vấn tài chính cá nhân, môi giới quy mô vừa, các nghề liên quan tiền có yếu tố con người.",
    shadow_side:
      "Khi không đủ điều kiện phản cách, Vũ Khúc Hãm vẫn cùn, Hóa Lộc thành cố làm mà không thấy kết. Có thể có giai đoạn dài làm việc tài chính mà không tích được, tiền đến rồi đi qua các sự cố ngoài kế hoạch. Cần học kiểm soát chi trước khi tăng thu.",
    outcome_summary:
      "Vũ Khúc Hãm gặp Hóa Lộc là phản cách — lưỡi cùn được mài lại, làm tài qua đường vòng.",
    archetype: "Tài tinh tối + Lộc — phản cách tài vòng.",
  },
  {
    name: "Vu Khuc Ham Loc Ton",
    vi_label: "Vũ Khúc Hãm + Lộc Tồn",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Vũ Khúc", "Lộc Tồn"],
    brightness_conditions: { "Vũ Khúc": "Hãm" },
    position_type: "dong_cung",
    modifiers: { note: "Lộc Tồn ổn cho Vũ Khúc Hãm — kho bù lưỡi" },
    description:
      "Vũ Khúc Hãm là sức cắt yếu, gặp Lộc Tồn đóng cùng cho thêm phần kho ổn định — không cắt được mạnh thì giữ được. Khí của tổ hợp này là khí của người làm tài chính theo lối thận trọng, chấp nhận tăng chậm để không mất. Bản thể nghiêng về các vai giữ kho, kế toán, quản lý tài sản gia đình, các nghề cần ổn định hơn cần bùng phát. Lộc Tồn ở đây giữ cho Vũ Khúc Hãm không bị mất hết, dù không bù được phần thiếu sắc. Phù hợp với môi trường có quy trình rõ, không phù hợp với khởi nghiệp cần ra quyết định nhanh và liều.",
    light_side:
      "Khi đặt đúng vai, người có khả năng giữ tài sản gia đình hoặc tổ chức qua các giai đoạn khó, không để mất. Phù hợp với kế toán, kiểm toán, quản lý tài sản theo dõi dài hạn. Trong gia đình là người được tin cậy giao việc giữ tiền, không bị thất thoát.",
    shadow_side:
      "Khi cố vươn quá khuôn, dễ chuyển sang trạng thái thận trọng quá mức, bỏ lỡ cơ hội. Lộc Tồn chuyển thành ki bo, đo đếm từng đồng làm mất quan hệ. Có thể chuyển thành lo về tiền thường xuyên dù khách quan vẫn đủ.",
    outcome_summary:
      "Vũ Khúc Hãm gặp Lộc Tồn là kho bù lưỡi — giữ được hơn cắt được.",
    archetype: "Tài tinh tối + Lộc Tồn — giữ kho.",
  },
  {
    name: "Vu Khuc Ham Hoa Ky",
    vi_label: "Vũ Khúc Hãm + Hóa Kỵ",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Vũ Khúc", "Hóa Kỵ"],
    brightness_conditions: { "Vũ Khúc": "Hãm" },
    position_type: "dong_cung",
    modifiers: { note: "Hãm Kỵ kép — tài vướng nặng" },
    description:
      "Vũ Khúc Hãm gặp Hóa Kỵ đóng cùng tạo cách Hãm Kỵ kép — lưỡi cùn lại bị mẻ. Khí của tổ hợp này nặng về tài: làm nhiều mà tích được ít, hoặc tích được rồi mất qua sự cố ngoài tầm kiểm soát. Bản thể nghiêng về người có quan hệ phức tạp với tiền, hay lo về thiếu hụt, đôi khi mang nợ kéo dài. Tổ hợp này cần học cách thay đổi quan hệ với tiền — không xem tiền là thước đo giá trị bản thân, không bám vào con số. Khi đổi được góc nhìn, mới thoát được vòng xoay làm rồi mất, mất rồi làm lại.",
    light_side:
      "Khi học được cách bình thản với tiền, người trở nên tỉnh táo trong tài chính, không bị cuốn vào cuộc đua tích lũy vô tận. Có thể là người dạy được người khác về quan hệ lành mạnh với tiền, vì đã đi qua các khúc khó. Phù hợp với vai cố vấn tài chính có chiều sâu tâm lý.",
    shadow_side:
      "Khi chưa đủ tỉnh, dễ vào vòng làm cật lực mà không thấy đủ, hoặc gánh nợ cho người thân không thoát được. Hóa Kỵ chuyển thành nỗi lo về tiền thường trực, ảnh hưởng đến giấc ngủ và sức khỏe. Có thể có giai đoạn khó về tài kéo dài cần kiên nhẫn để qua.",
    outcome_summary:
      "Vũ Khúc Hãm gặp Hóa Kỵ là Hãm Kỵ kép — tài vướng, học đổi quan hệ với tiền.",
    archetype: "Tài tinh tối + Kỵ — tài vướng.",
  },
  {
    name: "Vu Khuc Ham Kinh Da",
    vi_label: "Vũ Khúc Hãm + Kình Đà",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Vũ Khúc", "Kình Dương", "Đà La"],
    brightness_conditions: { "Vũ Khúc": "Hãm" },
    position_type: "dong_cung",
    modifiers: { note: "Kình Đà thêm sát khí — tài có sẹo" },
    description:
      "Vũ Khúc Hãm gặp Kình Dương Đà La đóng cùng cho tổ hợp có nhiều sát khí cùng lúc — lưỡi cùn lại bị thêm vết. Khí của tổ hợp này là khí của người đi vào nghề tài chính qua đường khắc nghiệt, có sẹo trong quan hệ tiền bạc. Bản thể nghiêng về các vai cứng — đòi nợ, thanh lý, xử lý tài sản tranh chấp, các nghề liên quan tiền có yếu tố căng. Kình Đà cho lực nhưng cũng cho vết. Phù hợp với người có sức chịu đựng cao, không phù hợp với người ưa môi trường nhẹ. Cần học giữ giới hạn để không bị nghề kéo qua mặt.",
    light_side:
      "Khi đặt đúng vai, người có sức làm việc trong môi trường khắc nghiệt mà người khác né. Phù hợp với xử lý tài sản phức tạp, các vai cần ra mặt cứng. Vì đã đi qua sẹo, hiểu được những người đang trong tranh chấp tài chính, có thể là trung gian đáng tin.",
    shadow_side:
      "Khi không kiểm soát được sát khí, dễ vào tranh chấp dài về tiền, kiện tụng, hoặc tổn thương quan hệ thân mật vì tiền. Kình Đà chuyển thành tính cứng đến mức cô lập, người gần không dám đến gần. Có thể có giai đoạn mất mát về tài đáng kể cần lâu để khôi phục.",
    outcome_summary:
      "Vũ Khúc Hãm gặp Kình Đà là tài có sẹo — qua đường khắc nghiệt mới đến.",
    archetype: "Tài tinh tối + Kình Đà — tài cứng.",
  },

  // ════════════════════ Tham Lang Hãm (3) ════════════════════
  {
    name: "Tham Lang Ham Hoa Loc",
    vi_label: "Tham Lang Hãm + Hóa Lộc",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Tham Lang", "Hóa Lộc"],
    brightness_conditions: { "Tham Lang": "Hãm" },
    position_type: "dong_cung",
    modifiers: { note: "Hóa Lộc bù khao khát cho Tham Lang Hãm" },
    description:
      "Tham Lang ở vị Hãm là khao khát rộng nhưng không có nền sáng, dễ trải mỏng nhiều thứ mà không sâu cái nào. Hóa Lộc đứng cùng cho thêm dòng tài, nhưng tài đến qua các kênh không chính thống — quan hệ, đam mê, sở thích chuyển thành nghề. Khí của tổ hợp này là khí của người làm nhiều việc cùng lúc, mỗi việc cho một dòng nhỏ, tổng lại đủ. Bản thể nghiêng về các vai làm tự do, nghệ thuật, giải trí, các nghề có yếu tố cảm xúc và sáng tạo. Lộc đến qua sở thích, không qua khuôn cố định. Phù hợp với môi trường linh hoạt, không phù hợp với khuôn công sở cứng.",
    light_side:
      "Khi đặt đúng vai, người chuyển được đam mê thành thu nhập, làm điều mình thích mà vẫn có tiền. Phù hợp với nghệ thuật, giải trí, các nghề kết hợp sở thích cá nhân và dịch vụ. Có khả năng chuyển kênh nhanh khi một dòng cạn, không bị kẹt vào một việc.",
    shadow_side:
      "Khi không có khuôn, Tham Lang Hãm vẫn trải mỏng, Hóa Lộc thành nhiều thứ nhỏ không cộng lại được. Có thể chuyển thành đam mê quá đà với một sở thích đốt tiền, hoặc các quan hệ ngắn hạn liên quan tiền. Cần học chọn 1-2 dòng để dồn lực, bỏ phần còn lại.",
    outcome_summary:
      "Tham Lang Hãm gặp Hóa Lộc là tài qua đam mê — nhiều dòng nhỏ, không khuôn cứng.",
    archetype: "Đào hoa tinh tối + Lộc — tài qua thích.",
  },
  {
    name: "Tham Lang Ham Dao Hong",
    vi_label: "Tham Lang Hãm + Đào Hồng",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Tham Lang", "Đào Hoa", "Hồng Loan"],
    brightness_conditions: { "Tham Lang": "Hãm" },
    position_type: "dong_cung",
    modifiers: { note: "Đào Hồng cộng vào Tham Lang Hãm — duyên đậm mà loãng" },
    description:
      "Tham Lang Hãm gặp Đào Hoa Hồng Loan đóng cùng cho tổ hợp đào hoa đậm nhưng nền sáng yếu — duyên đến nhiều mà sâu thì ít. Khí của tổ hợp này là khí của người có sức hút riêng, dễ làm người khác chú ý, nhưng quan hệ thân mật khó định hình. Bản thể nghiêng về các vai trong giải trí, dịch vụ tiếp xúc, nghệ thuật biểu diễn, các nghề cần sức hút và tiếp xúc đa dạng. Trong tình cảm, có thể có nhiều mối quen biết, nhiều giai đoạn ngắn, ít giai đoạn dài. Phù hợp với người chấp nhận đường tình không thẳng, biết phân biệt giữa duyên qua đường và duyên dài.",
    light_side:
      "Khi đặt đúng vai, người có sức hút giúp được sự nghiệp — khách hàng nhớ, đồng nghiệp dễ gần, cơ hội đến qua các cuộc gặp ngẫu nhiên. Phù hợp với nghề cần xây dựng quan hệ rộng, sales theo quan hệ, các vai biểu diễn nhỏ. Trong giải trí có thể có giai đoạn được chú ý.",
    shadow_side:
      "Khi không tỉnh, dễ vào nhiều mối quan hệ ngắn không đi đến đâu, hoặc các quan hệ phức tạp gây tổn thương. Đào Hồng cộng vào Tham Lang Hãm có thể chuyển thành tính dễ động lòng, khó giữ giới hạn cho mình và cho người khác. Cần học chọn ai để đầu tư thời gian.",
    outcome_summary:
      "Tham Lang Hãm gặp Đào Hồng là duyên đậm mà loãng — nhiều mà ngắn, học chọn người.",
    archetype: "Đào hoa tinh tối + Đào Hồng — duyên loãng.",
  },
  {
    name: "Tham Lang Ham Hoa Ky",
    vi_label: "Tham Lang Hãm + Hóa Kỵ",
    category: "brightness_mod",
    subcategory: "toi",
    required_stars: ["Tham Lang", "Hóa Kỵ"],
    brightness_conditions: { "Tham Lang": "Hãm" },
    position_type: "dong_cung",
    modifiers: { note: "Hãm Kỵ kép — khao khát vướng" },
    description:
      "Tham Lang Hãm gặp Hóa Kỵ đóng cùng tạo cách Hãm Kỵ kép — khao khát rộng lại bị vướng vào một điểm. Khí của tổ hợp này là khí của người có nhiều ham muốn nhưng từng cái khó đạt trọn, hoặc đạt rồi nhanh chán. Bản thể nghiêng về người có chiều sâu tâm lý phức tạp, hay tự đặt câu hỏi về điều mình thật sự muốn. Trong quan hệ, có thể có giai đoạn vướng vào người không phù hợp mà khó dứt. Tổ hợp này cần học phân biệt giữa cái mình thật sự cần và cái chỉ muốn nhất thời. Khi học được nhận diện, mới thoát được vòng theo đuổi không đáy.",
    light_side:
      "Khi học được nhận diện ham muốn, người có chiều sâu tự hiểu hiếm có, biết được cái mình thật sự muốn đằng sau lớp ham muốn bề mặt. Có thể giúp người khác làm điều tương tự. Phù hợp với vai chữa lành tâm lý, làm nghề cần hiểu động cơ con người. Khi tỉnh, không bị quảng cáo và áp lực xã hội cuốn theo.",
    shadow_side:
      "Khi chưa đủ tỉnh, dễ vào vòng theo đuổi cái mình thật sự không cần, đốt năng lượng và tiền cho điều không mang lại đủ. Hóa Kỵ chuyển thành ám ảnh với một người, một vật hoặc một mục tiêu, kéo dài qua nhiều giai đoạn. Có thể có giai đoạn nghiện một dạng nào đó cần thời gian gỡ.",
    outcome_summary:
      "Tham Lang Hãm gặp Hóa Kỵ là Hãm Kỵ kép — khao khát vướng, học nhận diện cái thật sự cần.",
    archetype: "Đào hoa tinh tối + Kỵ — khao khát vướng.",
  },
];

// ────────────────────────────────────────────────────────────────────────────
// validation — banned tokens, required fields, length sanity
// ────────────────────────────────────────────────────────────────────────────

const BANNED_TOKENS = [
  "tinh diệu",
  "chính diệu",
  "phận Mệnh",
  "miếu địa",
  "hãm địa",
  "Không hợp",
];
const BANNED_REGEX = [
  /\bHợp\s+[A-ZĐ]/, // "Hợp X"
  /\bbay\s+vào\b/i,
  /\bđáp\s+vào\b/i,
  /\brơi\s+vào\b/i,
];

// English banned in voice tone — these should not appear in Vietnamese narrative text.
const BANNED_ENGLISH = [
  /\benergy\b/i,
  /\bvibe\b/i,
  /\bfocus\b/i,
  /\blayer\b/i,
];

const BANNED_PREDICT = [
  /sẽ\s+(giàu|nghèo|cưới|ốm|chết|phát|bại)/i,
  /\btai\s+họa\b/i,
  /\bđau\s+khổ\b/i,
];

function validate(records: CachCucRecord[]): { ok: boolean; errors: string[] } {
  const errors: string[] = [];
  const seenNames = new Set<string>();

  for (const r of records) {
    if (seenNames.has(r.name)) errors.push(`duplicate name: ${r.name}`);
    seenNames.add(r.name);

    if (!r.brightness_conditions || Object.keys(r.brightness_conditions).length === 0) {
      errors.push(`${r.name}: brightness_conditions required`);
    }

    if (r.required_stars.length === 0) errors.push(`${r.name}: required_stars empty`);

    const text = [r.description, r.light_side, r.shadow_side, r.outcome_summary, r.archetype].join("\n");
    for (const tok of BANNED_TOKENS) {
      if (text.includes(tok)) errors.push(`${r.name}: banned token "${tok}"`);
    }
    for (const re of BANNED_REGEX) {
      if (re.test(text)) errors.push(`${r.name}: banned pattern ${re}`);
    }
    for (const re of BANNED_ENGLISH) {
      if (re.test(text)) errors.push(`${r.name}: english token ${re}`);
    }
    for (const re of BANNED_PREDICT) {
      if (re.test(text)) errors.push(`${r.name}: predict/moralize ${re}`);
    }

    // sanity: description length 110-180 từ (rough word count)
    const descWords = r.description.trim().split(/\s+/).length;
    if (descWords < 100 || descWords > 200) {
      errors.push(`${r.name}: description length ${descWords} words out of range [100, 200]`);
    }
    const lightWords = r.light_side.trim().split(/\s+/).length;
    if (lightWords < 40 || lightWords > 110) {
      errors.push(`${r.name}: light_side length ${lightWords} words out of range [40, 110]`);
    }
    const shadowWords = r.shadow_side.trim().split(/\s+/).length;
    if (shadowWords < 40 || shadowWords > 110) {
      errors.push(`${r.name}: shadow_side length ${shadowWords} words out of range [40, 110]`);
    }
  }

  return { ok: errors.length === 0, errors };
}

// ────────────────────────────────────────────────────────────────────────────
// run
// ────────────────────────────────────────────────────────────────────────────

async function main() {
  const { ok, errors } = validate(RECORDS);
  if (!ok) {
    console.error("Validation failed:");
    for (const e of errors) console.error("  -", e);
    process.exit(1);
  }
  console.log(`✓ ${RECORDS.length} records validated, 0 banned tokens`);

  if (DRY_RUN) {
    console.log("[dry-run] skip Supabase write");
    return;
  }

  const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL;
  const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
    console.error("Missing SUPABASE_URL or SUPABASE_SECRET_KEY/SUPABASE_SERVICE_ROLE_KEY in .env.local");
    process.exit(1);
  }

  const sb = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);
  const now = new Date().toISOString();

  const rows = RECORDS.map((r) => ({
    name: r.name,
    vi_label: r.vi_label,
    category: r.category,
    subcategory: r.subcategory,
    required_stars: r.required_stars,
    brightness_conditions: r.brightness_conditions,
    position_type: r.position_type,
    modifiers: r.modifiers ?? null,
    description: r.description,
    light_side: r.light_side,
    shadow_side: r.shadow_side,
    outcome_summary: r.outcome_summary,
    archetype: r.archetype,
    phai_authority: "thai_thu_lang",
    last_authored_at: now,
    authored_by: "claude-code-agent-cc8a",
  }));

  const { error } = await sb.from("tuvi_cach_cuc").upsert(rows, { onConflict: "name" });
  if (error) {
    console.error("Upsert failed:", error);
    process.exit(1);
  }
  console.log(`✓ upserted ${rows.length} records into tuvi_cach_cuc`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
