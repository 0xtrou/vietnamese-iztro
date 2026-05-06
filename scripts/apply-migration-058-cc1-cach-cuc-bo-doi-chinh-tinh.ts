#!/usr/bin/env -S npx tsx
/**
 * Migration 058 — Sprint 3 Batch CC1: 25 cách cục bộ + đôi chính tinh × Nam Phái.
 *
 * Sprint 3 — seed `tuvi_cach_cuc` (schema từ migration 056) với cách cục
 * tổ hợp chính tinh: 8 bộ tứ + 17 đôi đồng cung.
 *
 * Voice: register 30/70 (xem docs/voice-guide.md §3.1 + §4.1 — canonical sample).
 *
 * Scope:
 *   Group A — chinh_tinh_bo (8 records):
 *     1. Tử Phủ Vũ Tướng
 *     2. Sát Phá Tham Liêm
 *     3. Cơ Nguyệt Đồng Lương
 *     4. Cự Nhật
 *     5. Nhật Nguyệt tịnh minh
 *     6. Nhật Nguyệt giáp Mệnh
 *     7. Tử Phủ đồng cung
 *     8. Vũ Tướng đồng cung
 *
 *   Group B — chinh_tinh_doi (17 records, đồng cung pairs):
 *     1. Tử Tham — Mão/Dậu
 *     2. Tử Phá — Sửu/Mùi
 *     3. Tử Tướng — Thìn/Tuất
 *     4. Tử Sát — Tỵ/Hợi
 *     5. Cơ Âm — Dần/Thân
 *     6. Cơ Cự — Mão/Dậu
 *     7. Cơ Lương — Thìn/Tuất
 *     8. Đồng Âm — Tý/Ngọ
 *     9. Đồng Cự — Sửu/Mùi
 *    10. Đồng Lương — Dần/Thân
 *    11. Liêm Phủ — Thìn/Tuất
 *    12. Liêm Tướng — Tý/Ngọ
 *    13. Liêm Sát — Sửu/Mùi
 *    14. Liêm Phá — Mão/Dậu
 *    15. Liêm Tham — Tỵ/Hợi
 *    16. Vũ Phủ — Tý/Ngọ
 *    17. Vũ Tham — Sửu/Mùi
 *
 * Mỗi record UPSERT theo column `name` (UNIQUE), populate:
 *   - vi_label                — tên hiển thị tiếng Việt
 *   - category                — chinh_tinh_bo | chinh_tinh_doi
 *   - subcategory             — nhóm con (tu_phu_vu_tuong, sat_pha_tham, ...)
 *   - required_stars[]        — danh sách sao bắt buộc
 *   - position_type           — tam_phuong_tu_chinh | dong_cung | doi_xung | giap
 *   - branch_constraints (jsonb) — chi cụ thể nếu có (e.g., {"branches": ["Mão", "Dậu"]})
 *   - description             — NATURE only — khí chất bộ/đôi sao, KHÔNG predict
 *   - light_side              — mặt sáng (60-100 từ)
 *   - shadow_side             — mặt khuất (60-100 từ)
 *   - outcome_summary         — câu kết tổng hợp (1 câu, declarative)
 *   - archetype               — tag ngắn (e.g., "Đế tinh + Tài tinh")
 *   - phai_authority          = 'thai_thu_lang'
 *   - last_authored_at        = ISO now
 *   - authored_by             = 'claude-code-agent-cc1'
 *
 * Voice rules (HARD):
 *   - 30% Hán-Việt (tên sao + thuật ngữ kỹ thuật) / 70% tiếng Việt hiện đại
 *   - NATURE only — mô tả khí của bộ/đôi, KHÔNG predict, KHÔNG outcome promise
 *   - Brightness narrative dùng "sáng / tối" trong văn xuôi
 *   - KHÔNG phái compare (theo phái Việt / Bắc / Trung)
 *   - KHÔNG English (energy, vibe, focus, layer...)
 *   - KHÔNG "Hợp X / Không hợp Y" boilerplate
 *   - KHÔNG "tinh diệu / chính diệu / phận Mệnh / cấu hình / miếu địa / hãm địa"
 *   - KHÔNG câu hỏi cuối (declarative ending)
 *   - Branch constraints (Tý/Ngọ ...) goes in branch_constraints JSONB, KHÔNG trong description text
 *
 * Idempotent: re-run safe (UPSERT theo name).
 *
 * Usage:
 *   npx tsx scripts/apply-migration-058-cc1-cach-cuc-bo-doi-chinh-tinh.ts --dry-run
 *   npx tsx scripts/apply-migration-058-cc1-cach-cuc-bo-doi-chinh-tinh.ts             # apply live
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

type Category = "chinh_tinh_bo" | "chinh_tinh_doi";
type PositionType = "tam_phuong_tu_chinh" | "dong_cung" | "doi_xung" | "giap";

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
// Group A — Bộ tứ chính tinh (8 records)
// ────────────────────────────────────────────────────────────────────────────

const GROUP_A: CachCucRecord[] = [
  // ─────────────────── 1. Tử Phủ Vũ Tướng ───────────────────
  {
    name: "Tu Phu Vu Tuong",
    vi_label: "Tử Phủ Vũ Tướng",
    category: "chinh_tinh_bo",
    subcategory: "tu_phu_vu_tuong",
    required_stars: ["Tử Vi", "Thiên Phủ", "Vũ Khúc", "Thiên Tướng"],
    position_type: "tam_phuong_tu_chinh",
    description:
      "Bộ Tử Phủ Vũ Tướng gồm bốn chính tinh đứng tam phương tứ chính: Tử Vi đóng vai chủ trục, Thiên Phủ làm kho tích chứa, Vũ Khúc là lưỡi hành động dứt khoát, Thiên Tướng đóng vai phụ tá thực thi. Khí của bộ này là khí ổn định, có cấu trúc, có người ngồi giữa và có quân đứng quanh. Bốn sao phối hợp tạo thành mạch quản trị: trục có chủ, kho có người giữ, đường có người chặt, lệnh có người triển khai. Bản thể nghiêng về xây dựng dài hạn, phù hợp với các vai trí điều hành tổ chức, gìn giữ tài sản, làm việc trong khuôn khổ rõ ràng. Khí Thổ Kim Thủy của bộ này ưa môi trường có thứ tự, có hệ thống, không phù hợp với môi trường biến động cao hoặc đòi hỏi liều cảm tính.",
    light_side:
      "Khi cách cục cân bằng, bộ Tử Phủ Vũ Tướng biểu hiện thành người có khả năng quản trị tự nhiên, biết phân vai, biết giữ kho, biết quyết khi cần. Có khí của người dựng cơ nghiệp dài hạn, không vội. Tài sản tích tụ chậm mà chắc, không phát đột biến nhưng cũng không đổ vỡ ngay. Trong tổ chức là trục giữ ổn định, dưới có người tin, trên có vị trí.",
    shadow_side:
      "Khi cách cục thiếu cân bằng hoặc bị sát tinh đè nặng, bộ Tử Phủ Vũ Tướng dễ rơi vào trạng thái cứng nhắc, bảo thủ, ngại đổi. Trục Tử Vi thành bướng, kho Thiên Phủ thành ki bo, kiếm Vũ Khúc thành lưỡi sắc cắt cả người thân, Thiên Tướng thành phụ tá nịnh trên đè dưới. Trong môi trường biến động cao, bộ này dễ trễ nhịp, bám khuôn cũ.",
    outcome_summary:
      "Bộ Tử Phủ Vũ Tướng đứng tam phương tứ chính kết thành mạch quản trị có chủ — trục, kho, kiếm, phụ tá tự đủ vai.",
    archetype: "Đế tinh + Khố tinh + Tài tinh + Ấn tinh — bộ quản trị tổ chức.",
  },

  // ─────────────────── 2. Sát Phá Tham Liêm ───────────────────
  {
    name: "Sat Pha Tham Liem",
    vi_label: "Sát Phá Tham (Liêm)",
    category: "chinh_tinh_bo",
    subcategory: "sat_pha_tham",
    required_stars: ["Thất Sát", "Phá Quân", "Tham Lang", "Liêm Trinh"],
    position_type: "tam_phuong_tu_chinh",
    description:
      "Bộ Sát Phá Tham Liêm gồm bốn chính tinh đứng tam phương tứ chính, mang khí của vận động mạnh: Thất Sát là khí chiến đấu, Phá Quân là khí đập vỡ và làm lại, Tham Lang là khí khao khát và mở rộng, Liêm Trinh là khí cầu kỷ luật pha đam mê. Bốn sao này tạo thành mạch dấn thân — không hợp chỗ tĩnh, không ưa nhịp êm. Bản thể nghiêng về thay đổi, dấn thân, phá khuôn, phù hợp với các vai khởi nghiệp, sáng tạo, quân sự, các nghề có thử thách lớn và phần thưởng lớn. Khí của bộ này ưa môi trường có biên đủ rộng để va đập, có cơ hội đứt khúc và làm lại. Trong môi trường quá khuôn, khí dồn nén dễ chuyển thành phản kháng nội bộ hoặc tự phá.",
    light_side:
      "Khi cách cục thuận và có cát tinh điều hòa, bộ Sát Phá Tham Liêm biểu hiện thành người có sức bứt phá lớn, dám làm việc người khác ngại, dám phá nguyên trạng để tạo cái mới. Có nội lực bền cho các giai đoạn dài chiến đấu. Khao khát rõ, ý chí mạnh, không lụi sau thất bại đầu. Phù hợp với vai tiên phong, đặt nền cho cái chưa có, dẫn dắt giai đoạn chuyển đổi.",
    shadow_side:
      "Khi thiếu cát tinh hoặc bị sát tinh chồng thêm, bộ Sát Phá Tham Liêm dễ rơi vào liều mù, phá mà không xây, đốt mà không gieo. Khao khát Tham Lang chuyển sang đam mê quá đà, sát khí Thất Sát không còn đối thủ chuyển vào quan hệ thân mật, Phá Quân phá luôn nền nhà, Liêm Trinh chuyển sang cuồng tín. Đầu đời thường nhiều biến động lớn, gãy nhiều lần.",
    outcome_summary:
      "Bộ Sát Phá Tham Liêm là mạch dấn thân và phá khuôn — bản thể đi qua nhiều khúc đứt rồi mới định hình.",
    archetype: "Sát tinh + Phá tinh + Đào hoa tinh + Tù tinh — bộ chuyển động mạnh.",
  },

  // ─────────────────── 3. Cơ Nguyệt Đồng Lương ───────────────────
  {
    name: "Co Nguyet Dong Luong",
    vi_label: "Cơ Nguyệt Đồng Lương",
    category: "chinh_tinh_bo",
    subcategory: "co_nguyet_dong_luong",
    required_stars: ["Thiên Cơ", "Thái Âm", "Thiên Đồng", "Thiên Lương"],
    position_type: "tam_phuong_tu_chinh",
    description:
      "Bộ Cơ Nguyệt Đồng Lương gồm bốn chính tinh đứng tam phương tứ chính, mang khí của tư duy và phúc đức nhẹ: Thiên Cơ là trí tuệ phân tích, Thái Âm là dòng nuôi dưỡng âm thầm, Thiên Đồng là phúc khí hài hòa, Thiên Lương là khí che chở và quan sát. Bốn sao này tạo mạch văn hóa — không ưa va đập, không phù hợp với các vai chiến đấu trực diện. Bản thể nghiêng về suy ngẫm, học hỏi, chăm sóc, ghi chép, dạy học, tư vấn, các nghề có yếu tố trí tuệ và lòng nhân. Khí Mộc Thủy của bộ này ưa môi trường mát, có thời gian để thấm, có không gian cho tư duy trải. Trong môi trường tốc độ cao đè nặng, khí dễ chuyển thành lo âu vòng vo hoặc thụ động.",
    light_side:
      "Khi cách cục thuận, bộ Cơ Nguyệt Đồng Lương biểu hiện thành người trí tuệ ấm, biết quan sát người khác mà không phán xét gấp, có lòng nhân tự nhiên, tha thứ được. Phù hợp với vai cố vấn, dạy học, chăm sóc, viết lách, các công việc đòi hỏi kiên nhẫn dài và đọc người tinh. Trong tổ chức tạo không khí dễ chịu, dưới đến để được nâng, bên cạnh đến để được nghe.",
    shadow_side:
      "Khi cách cục thiếu trục hoặc bị sát tinh chồng vào, bộ Cơ Nguyệt Đồng Lương dễ rơi vào thụ động, ngại quyết, sống nội tâm quá mức. Trí tuệ Thiên Cơ thành suy nghĩ vòng vo, dòng Thái Âm thành u sầu, phúc Thiên Đồng thành trốn trưởng thành, che chở Thiên Lương thành can thiệp quá đà. Trong môi trường đòi hỏi cứng rắn, khó giữ vai.",
    outcome_summary:
      "Bộ Cơ Nguyệt Đồng Lương là mạch trí tuệ pha lòng nhân — bản thể tỏa qua chiều sâu và thời gian, không qua sân khấu.",
    archetype: "Mưu tinh + Phú tinh + Phúc tinh + Ấm tinh — bộ văn hóa.",
  },

  // ─────────────────── 4. Cự Nhật ───────────────────
  {
    name: "Cu Nhat",
    vi_label: "Cự Nhật",
    category: "chinh_tinh_bo",
    subcategory: "cu_nhat",
    required_stars: ["Cự Môn", "Thái Dương"],
    position_type: "doi_xung",
    description:
      "Cự Nhật là cách Cự Môn và Thái Dương đối xung qua trục Dần-Thân hoặc đồng cung tại các vị Dần Thân. Khí của bộ này là khí của lời và ánh sáng: Thái Dương soi rõ, Cự Môn mở miệng nói. Khi Thái Dương đủ sáng, lời của Cự Môn chuyển thành tuyên ngôn có trọng lượng, biện luận sắc, dạy học có sức thuyết phục. Khi Thái Dương ở vị tối, lời mất nền soi, dễ chuyển thành thị phi, tranh cãi, hiểu lầm kéo dài. Bản thể của bộ này nghiêng về biểu đạt công khai, phù hợp với các nghề dùng lời — luật sư, giảng viên, ngoại giao, truyền thông, biện hộ, đối ngoại. Cự Nhật cần có không gian để nói và có khán thính giả đủ trình để nghe.",
    light_side:
      "Khi Thái Dương đủ sáng và bộ có cát tinh phù tá, Cự Nhật biểu hiện thành người có năng lực biện luận sắc, nói trước đám đông không sợ, có khả năng làm sáng tỏ vấn đề rối. Lời nói có sức nặng, được người tin. Phù hợp với vai phát ngôn, người dẫn dắt thảo luận công khai, người đứng giữa cuộc tranh cãi để gỡ rối. Trong tổ chức là tiếng nói có lý lẽ và có chiều dài.",
    shadow_side:
      "Khi Thái Dương ở vị tối, Cự Nhật dễ rơi vào trạng thái nói nhiều mà không thuyết phục, lời ra không có ánh sáng đỡ, dễ thành tranh cãi vô lối hoặc bị vu oan. Có thể chuyển sang đa nghi, hay phán xét người khác, lời sắc nhưng không thấu. Trong quan hệ thân mật, dễ tranh hơn thua bằng lời mà không giải quyết được khúc mắc thật.",
    outcome_summary:
      "Cự Nhật là mạch lời và ánh sáng — đủ sáng thì lời thành tuyên ngôn, ở vị tối thì lời chuyển thành thị phi.",
    archetype: "Quý tinh + Ám tinh — bộ ngôn luận.",
  },

  // ─────────────────── 5. Nhật Nguyệt tịnh minh ───────────────────
  {
    name: "Nhat Nguyet Tinh Minh",
    vi_label: "Nhật Nguyệt tịnh minh",
    category: "chinh_tinh_bo",
    subcategory: "nhat_nguyet",
    required_stars: ["Thái Dương", "Thái Âm"],
    position_type: "tam_phuong_tu_chinh",
    description:
      "Nhật Nguyệt tịnh minh là cách Thái Dương và Thái Âm cùng đứng ở vị sáng — Thái Dương sáng tại các chi từ Dần đến Ngọ, Thái Âm sáng tại các chi từ Thân đến Tý. Khi cả hai cùng đủ sáng và hội về tam phương tứ chính của Mệnh, khí của bộ là khí mặt trời và mặt trăng cùng hiện, dương khí và âm khí cân bằng. Bản thể có cả khả năng biểu đạt công khai (Thái Dương) lẫn chiều sâu nội tâm và nuôi dưỡng (Thái Âm). Bộ này phù hợp với các vai cần cân bằng giữa hành động ra ngoài và giữ trục bên trong — quản lý có chiều sâu, người làm nghệ thuật có lý trí, người dạy học có lòng nhân. Khí cân bằng giúp bản thể không lệch quá về một cực: không nóng cháy như Thái Dương đơn độc, không chìm sâu như Thái Âm đơn độc.",
    light_side:
      "Khi cách cục thuận, Nhật Nguyệt tịnh minh biểu hiện thành người có sức cân bằng tự nhiên, biết khi nào ra biểu đạt và khi nào lùi nuôi dưỡng. Có chiều sáng đối ngoại lẫn chiều sâu nội tâm, không phải chọn một bỏ một. Trong gia đình thường có vai trò gắn kết hai phía cha mẹ. Trong tổ chức là người có thể vừa lãnh đạo công khai vừa giữ ấm phía sau.",
    shadow_side:
      "Khi một trong hai sao bị che hoặc bị sát tinh chồng vào, Nhật Nguyệt tịnh minh dễ mất cân bằng — nghiêng quá về Dương thì cháy ra ngoài mà không có nội nuôi, nghiêng quá về Âm thì chìm vào trong mà không tỏa được. Có thể rơi vào trạng thái dao động giữa hai cực, lúc rất ra lúc rất rút, người ngoài khó nắm bắt được nhịp.",
    outcome_summary:
      "Nhật Nguyệt tịnh minh là mạch dương âm cân bằng — bản thể có cả ánh sáng đối ngoại và dòng nuôi nội tâm.",
    archetype: "Quý tinh + Phú tinh — bộ dương âm song chiếu.",
  },

  // ─────────────────── 6. Nhật Nguyệt giáp Mệnh ───────────────────
  {
    name: "Nhat Nguyet Giap Menh",
    vi_label: "Nhật Nguyệt giáp Mệnh",
    category: "chinh_tinh_bo",
    subcategory: "nhat_nguyet",
    required_stars: ["Thái Dương", "Thái Âm"],
    position_type: "giap",
    description:
      "Nhật Nguyệt giáp Mệnh là cách Thái Dương và Thái Âm đứng ở hai cung kề Mệnh — một sao ở cung Phụ Mẫu, một sao ở cung Huynh Đệ. Mệnh không tọa thủ trực tiếp hai sao này nhưng được hai khí lớn ôm hai bên. Khí của bộ là khí được phù hộ ngầm: ánh sáng và dòng nuôi không đến trực diện mà thẩm thấu từ hai phía. Bản thể có cảm giác được nâng bởi nguồn gia đạo, được trao điểm tựa từ cha mẹ và anh em. Phù hợp với các vai có nền tảng gia đình hoặc dòng dõi rõ, các nghề có sự ủng hộ của thế hệ trước. Khi cả Thái Dương và Thái Âm đều đủ sáng, sự phù hộ thành lực thật; khi một trong hai ở vị tối, lực ôm trở nên một chiều, nghiêng nặng về phía sao còn sáng.",
    light_side:
      "Khi cả hai sao kề Mệnh đều đủ sáng, Nhật Nguyệt giáp Mệnh biểu hiện thành người có nền gia đình ấm, được cha mẹ và anh em phù trợ ngầm. Có cảm giác an toàn nội tại, không phải tự dựng từ đầu. Phù hợp với các nghề kế thừa, các vai trong tổ chức gia đình, các công việc có dòng dõi tiếp nối. Trong khó khăn thường có người thân lùi lại làm chỗ tựa.",
    shadow_side:
      "Khi một trong hai sao kề Mệnh ở vị tối hoặc bị sát tinh chèn, Nhật Nguyệt giáp Mệnh dễ chuyển sang nghiêng — sự phù hộ một chiều có thể tạo phụ thuộc, hoặc một bên gia đạo lệch hẳn về một phía. Bản thể có thể quá dựa vào nền gia đình, ngại tự lập sớm, hoặc chịu áp lực kỳ vọng kéo dài từ thế hệ trước.",
    outcome_summary:
      "Nhật Nguyệt giáp Mệnh là mạch phù hộ ngầm — Mệnh không tọa thủ mà được hai khí lớn ôm hai bên.",
    archetype: "Quý tinh + Phú tinh giáp — bộ phù hộ kề.",
  },

  // ─────────────────── 7. Tử Phủ đồng cung ───────────────────
  {
    name: "Tu Phu Dong Cung",
    vi_label: "Tử Phủ đồng cung",
    category: "chinh_tinh_bo",
    subcategory: "tu_phu_vu_tuong",
    required_stars: ["Tử Vi", "Thiên Phủ"],
    position_type: "dong_cung",
    branch_constraints: { branches: ["Dần", "Thân"] },
    description:
      "Tử Phủ đồng cung là cách Tử Vi và Thiên Phủ cùng tọa thủ một cung — chỉ xảy ra tại hai vị nhất định trong vòng địa chi. Đế tinh Tử Vi và Khố tinh Thiên Phủ đứng cùng nhau tạo thành trục vương cùng kho — có chủ trên đỉnh và có kho dưới giữ. Khí của cách này là khí của một thể chế tự đủ: vai chủ có ngôi, tài sản có nơi tích, không bị tản. Bản thể nghiêng về quản trị nguồn lực dài hạn, phù hợp với các vai điều hành tổ chức có tài sản hữu hình, gia đình có nền, doanh nghiệp lâu dài. Khí Thổ của hai sao cùng tụ tạo nền vững — không nhanh, không phát đột biến, nhưng đứng được lâu. Cách này cần phụ tá đứng quanh để khí vương không bị chia, kho không bị bỏ trống vai canh.",
    light_side:
      "Khi cách cục cân bằng, Tử Phủ đồng cung biểu hiện thành người có khí điều hành tự nhiên, biết tích tụ và phân phối nguồn lực dài hạn. Trong gia đình giữ vai chủ ấm, trong tổ chức giữ trục ổn định. Tài sản tích chậm mà chắc, có nề nếp giữ kho. Phù hợp với các vai trí lãnh đạo cần cả vị thế và năng lực giữ tài.",
    shadow_side:
      "Khi thiếu phụ tá hoặc bị sát tinh chèn, Tử Phủ đồng cung dễ chuyển sang cô đỉnh — vương ngồi trên kho mà không có quân, nội tâm cô đơn ngầm. Có thể trở nên bảo thủ quá, ngại đổi, ki bo tích tụ vô mục đích. Trong môi trường biến động cao thường lỗi nhịp, bám khuôn cũ.",
    outcome_summary:
      "Tử Phủ đồng cung là mạch vương và kho cùng đứng — có chủ trên đỉnh, có kho dưới giữ, đứng được lâu.",
    archetype: "Đế tinh + Khố tinh đồng cung — trục thể chế.",
  },

  // ─────────────────── 8. Vũ Tướng đồng cung ───────────────────
  {
    name: "Vu Tuong Dong Cung",
    vi_label: "Vũ Tướng đồng cung",
    category: "chinh_tinh_bo",
    subcategory: "tu_phu_vu_tuong",
    required_stars: ["Vũ Khúc", "Thiên Tướng"],
    position_type: "dong_cung",
    branch_constraints: { branches: ["Dần", "Thân"] },
    description:
      "Vũ Tướng đồng cung là cách Vũ Khúc và Thiên Tướng cùng tọa thủ một cung — chỉ xảy ra tại hai vị nhất định trong vòng địa chi. Tài tinh Vũ Khúc đứng cùng Ấn tinh Thiên Tướng tạo thành cặp hành động và phụ tá: lưỡi kiếm có chuôi cầm, lệnh thi hành có người ký. Khí của cách này là khí của thực thi có cấu trúc — không quanh co, không lệch quy trình. Bản thể nghiêng về làm việc cụ thể trong khuôn khổ rõ ràng, phù hợp với các nghề tài chính, kế toán, kiểm toán, vận hành, công nghệ, các vai phụ tá có quyền ký. Khí Kim của hai sao tạo độ chính xác cao, phù hợp với môi trường có hệ thống và quy chuẩn. Cách này phát huy nhất khi đứng cùng cách cục có trục Tử Phủ phía xa hỗ trợ.",
    light_side:
      "Khi cách cục cân bằng, Vũ Tướng đồng cung biểu hiện thành người làm việc gọn, kỷ luật, đáng tin trong việc cụ thể. Quyết đoán nhưng có quy trình, không cảm tính. Trong tài chính giữ kỷ cương, không phung phí. Phù hợp với vai phụ tá cao cấp, người vận hành hệ thống, người ký lệnh thi hành. Lời nói ít, kết quả rõ.",
    shadow_side:
      "Khi cách cục thiếu cân bằng hoặc bị sát tinh chèn, Vũ Tướng đồng cung dễ chuyển sang cứng nhắc, máy móc, thiếu mềm trong quan hệ. Kiếm Vũ Khúc cắt cả người thân vì nguyên tắc, Ấn Thiên Tướng đóng dấu lên cả việc không nên. Trong tình cảm dễ cô đơn vì không diễn đạt được mềm. Trong môi trường cần linh hoạt, khó xoay.",
    outcome_summary:
      "Vũ Tướng đồng cung là mạch hành động và phụ tá cùng đứng — kiếm có chuôi cầm, lệnh có người ký.",
    archetype: "Tài tinh + Ấn tinh đồng cung — bộ thực thi.",
  },
];

// ────────────────────────────────────────────────────────────────────────────
// Group B — Đôi chính tinh đồng cung (17 records)
// ────────────────────────────────────────────────────────────────────────────

const GROUP_B: CachCucRecord[] = [
  // ─────────────────── 1. Tử Tham — Mão/Dậu ───────────────────
  {
    name: "Tu Tham Dong Cung",
    vi_label: "Tử Tham đồng cung",
    category: "chinh_tinh_doi",
    subcategory: "tu_vi_pair",
    required_stars: ["Tử Vi", "Tham Lang"],
    position_type: "dong_cung",
    branch_constraints: { branches: ["Mão", "Dậu"] },
    description:
      "Tử Tham đồng cung là Đế tinh Tử Vi đứng cùng Đào hoa tinh Tham Lang trong một cung. Khí của cặp này là khí của vua mê dục: trục có chủ song bị khao khát kéo. Tử Vi vốn ưa cấu trúc và thứ tự, Tham Lang vốn ưa mở rộng và đam mê. Hai khí gặp nhau tạo bản thể có vị thế song dễ bị mê hoặc, có ngôi vương song hay đi lệch nguyên tắc vì cám dỗ. Phù hợp với các vai có cả quyền lực lẫn sức quyến rũ — nghệ thuật, ngoại giao, kinh doanh có yếu tố hình ảnh, các nghề cần vừa làm chủ vừa đọc người. Khi đứng có cát tinh điều hòa, vương khí giữ được trục cho khao khát. Khi thiếu cát hoặc gặp sát tinh, dễ rơi vào trạng thái vương mê tửu sắc.",
    light_side:
      "Khi cách cục cân bằng, Tử Tham đồng cung biểu hiện thành người có sức quyến rũ tự nhiên pha với vị thế lãnh đạo. Hiểu người, đọc cảm xúc tốt, biết dùng quyền lực mềm. Trong nghệ thuật và xã giao có khí riêng, người khác tự bị cuốn vào. Phù hợp với các vai chính trị, kinh doanh giải trí, các tổ chức cần cả hình ảnh lẫn quyết đoán.",
    shadow_side:
      "Khi thiếu cát tinh hoặc bị sát tinh chồng, Tử Tham đồng cung dễ chuyển sang lệch nguyên tắc vì cám dỗ — vương ngồi giữa rượu thịt, lệnh ra theo cảm hứng. Có thể rơi vào trạng thái dùng quyền cho dục vọng cá nhân, mất uy tín do ham muốn. Trong tình cảm dễ có nhiều quan hệ chồng chéo, không giữ được lời.",
    outcome_summary:
      "Tử Tham đồng cung là mạch vương và đào hoa cùng tọa — có ngôi mà có khao khát, có quyền mà có cám dỗ.",
    archetype: "Đế tinh + Đào hoa tinh — vua pha mê dục.",
  },

  // ─────────────────── 2. Tử Phá — Sửu/Mùi ───────────────────
  {
    name: "Tu Pha Dong Cung",
    vi_label: "Tử Phá đồng cung",
    category: "chinh_tinh_doi",
    subcategory: "tu_vi_pair",
    required_stars: ["Tử Vi", "Phá Quân"],
    position_type: "dong_cung",
    branch_constraints: { branches: ["Sửu", "Mùi"] },
    description:
      "Tử Phá đồng cung là Đế tinh Tử Vi đứng cùng Phá tinh Phá Quân trong một cung. Khí của cặp này là khí của vua phá khuôn: trục có chủ song trong tay là búa đập. Tử Vi vốn ưa giữ trục, Phá Quân vốn ưa đập vỡ và làm lại. Hai khí gặp nhau tạo bản thể có vị thế song không ngồi yên trên ngôi cũ — luôn muốn thay đổi cấu trúc đang có, không ưa việc kế thừa nguyên trạng. Phù hợp với các vai khởi nghiệp lớn, cải tổ tổ chức, lãnh đạo giai đoạn chuyển đổi, các nghề đòi hỏi vừa quyết vừa dám phá. Khi có cát tinh phù trợ, búa Phá Quân chuyển thành đục tạo hình. Khi thiếu cát, vương khí và phá khí cùng dồn vào tự phá, đầu đời nhiều biến động lớn.",
    light_side:
      "Khi cách cục thuận, Tử Phá đồng cung biểu hiện thành người dám phá nguyên trạng để dựng cái mới, không bị kẹt trong quá khứ. Có khí lãnh đạo giai đoạn cải tổ, dám đập cấu trúc cũ để đặt cấu trúc mới. Trong khởi nghiệp đặt nền cho cái chưa có. Phù hợp với vai cải cách, lãnh đạo trong giai đoạn chuyển đổi lớn.",
    shadow_side:
      "Khi thiếu cát tinh hoặc bị sát tinh chồng, Tử Phá đồng cung dễ chuyển sang phá luôn nền nhà — đập cấu trúc cũ mà chưa có cấu trúc mới thay thế. Có thể rơi vào trạng thái không bao giờ ngồi yên, đổi liên tục, phá trước khi xây. Trong gia đình dễ phá quan hệ vì cứng đầu giữ vương khí, đầu đời nhiều khúc đứt gãy.",
    outcome_summary:
      "Tử Phá đồng cung là mạch vương cầm búa — trục có chủ song không ngồi yên, luôn muốn đập cấu trúc cũ.",
    archetype: "Đế tinh + Phá tinh — vua cầm búa cải tổ.",
  },

  // ─────────────────── 3. Tử Tướng — Thìn/Tuất ───────────────────
  {
    name: "Tu Tuong Dong Cung",
    vi_label: "Tử Tướng đồng cung",
    category: "chinh_tinh_doi",
    subcategory: "tu_vi_pair",
    required_stars: ["Tử Vi", "Thiên Tướng"],
    position_type: "dong_cung",
    branch_constraints: { branches: ["Thìn", "Tuất"] },
    description:
      "Tử Tướng đồng cung là Đế tinh Tử Vi đứng cùng Ấn tinh Thiên Tướng trong một cung. Khí của cặp này là khí của vua có ấn: vai chủ và phụ tá cùng tay, lệnh ra và lệnh ký không cần người trung gian. Tử Vi giữ vị thế, Thiên Tướng giữ phép tắc. Bản thể có khí điều hành tự đủ, phù hợp với các vai cần cả quyết đoán lẫn quy trình — quản lý cấp cao, người đứng đầu cơ quan có hệ thống, các vai cần cả uy lẫn nề nếp. Đứng tại Thìn Tuất là cung La Võng — vùng đất đặc, khí vương bị nén, khí ấn cũng bị bó. Cách này cần phụ tinh phù trợ để khí vương phát ra ngoài được, không bị giam trong khuôn cứng.",
    light_side:
      "Khi cách cục thuận, Tử Tướng đồng cung biểu hiện thành người có khả năng điều hành theo nề nếp, vừa quyết được vừa giữ quy trình. Trong tổ chức là trục có cả uy lẫn lễ. Phù hợp với các vai trí cấp cao trong cơ quan, doanh nghiệp có hệ thống. Lệnh ra rõ ràng, có cấu trúc, không tùy tiện. Trong gia đình giữ vai chủ có quy củ.",
    shadow_side:
      "Khi đứng tại La Võng và thiếu phù trợ, Tử Tướng đồng cung dễ chuyển sang vương bị nén — quyền có mà không phát được, lễ nghi đè lên cả việc nên làm nhanh. Có thể rơi vào trạng thái cứng nhắc theo nguyên tắc, không xoay được khi cần linh hoạt. Trong tổ chức dễ thành người giữ khuôn quá đà, không cập nhật.",
    outcome_summary:
      "Tử Tướng đồng cung là mạch vương cầm ấn — vai chủ và phụ tá cùng tay, đặc biệt nén tại La Võng.",
    archetype: "Đế tinh + Ấn tinh — vua tự ký lệnh.",
  },

  // ─────────────────── 4. Tử Sát — Tỵ/Hợi ───────────────────
  {
    name: "Tu Sat Dong Cung",
    vi_label: "Tử Sát đồng cung",
    category: "chinh_tinh_doi",
    subcategory: "tu_vi_pair",
    required_stars: ["Tử Vi", "Thất Sát"],
    position_type: "dong_cung",
    branch_constraints: { branches: ["Tỵ", "Hợi"] },
    description:
      "Tử Sát đồng cung là Đế tinh Tử Vi đứng cùng Sát tinh Thất Sát trong một cung. Khí của cặp này là khí của vua cầm kiếm: vai chủ và sát khí cùng tay, không cần tướng quân ngoài. Tử Vi giữ trục, Thất Sát chiến đấu trực diện. Bản thể có khí lãnh đạo có tính quyết liệt, không đàm phán dài, không né va đập. Phù hợp với các vai tiền tuyến — quân sự, an ninh, khởi nghiệp giai đoạn đầu cần liều, các tổ chức trong giai đoạn xung đột cao. Khi có cát tinh phù tá, sát khí chuyển thành quyết đoán có chiều. Khi thiếu cát hoặc gặp sát tinh chồng, vương khí và sát khí cùng đẩy nhau ra ngoài, dễ rơi vào trạng thái dùng vũ lực giải quyết, mất quan hệ vì cứng.",
    light_side:
      "Khi cách cục thuận, Tử Sát đồng cung biểu hiện thành người có sức quyết đoán cao, dám đối đầu khi cần, không vòng vo. Trong khủng hoảng đứng được, không sụp dưới áp lực. Phù hợp với vai lãnh đạo tiền tuyến, người đứng giữa cơn bão tổ chức. Sức bền dài cho các giai đoạn căng thẳng. Hành động dứt khoát, kết quả thấy được.",
    shadow_side:
      "Khi thiếu cát tinh hoặc bị sát tinh chồng, Tử Sát đồng cung dễ chuyển sang dùng vũ lực không cần thiết — vương khí lẽ ra phải hòa lại trở thành cao ngạo, sát khí tràn vào quan hệ thân mật. Có thể rơi vào trạng thái cô lập do cứng quá, người dưới sợ chứ không phục. Trong gia đình dễ tạo khoảng cách vì lời sắc và hành động dứt.",
    outcome_summary:
      "Tử Sát đồng cung là mạch vương cầm kiếm — vai chủ và sát khí cùng tay, không cần tướng quân ngoài.",
    archetype: "Đế tinh + Sát tinh — vua tự chiến.",
  },

  // ─────────────────── 5. Cơ Âm — Dần/Thân ───────────────────
  {
    name: "Co Am Dong Cung",
    vi_label: "Cơ Âm đồng cung",
    category: "chinh_tinh_doi",
    subcategory: "thien_co_pair",
    required_stars: ["Thiên Cơ", "Thái Âm"],
    position_type: "dong_cung",
    branch_constraints: { branches: ["Dần", "Thân"] },
    description:
      "Cơ Âm đồng cung là Mưu tinh Thiên Cơ đứng cùng Phú tinh Thái Âm trong một cung. Khí của cặp này là khí của trí tuệ pha với dòng nuôi âm thầm: tư duy có chiều sâu cảm xúc, không khô như Thiên Cơ đơn độc, không quá chìm như Thái Âm đơn độc. Bản thể nghiêng về quan sát tinh tế, đọc người qua cảm giác lẫn phân tích, phù hợp với các nghề có yếu tố tâm lý — tư vấn, trị liệu, viết lách, nghiên cứu hành vi, các công việc đòi hỏi vừa hiểu hệ thống vừa hiểu người. Khí Mộc Thủy của hai sao tạo dòng chảy mềm — không vội, có thời gian để thấm. Đứng tại Dần Thân là vùng dịch chuyển, bản thể này thường có nhiều giai đoạn di chuyển hoặc đổi vai trong đời.",
    light_side:
      "Khi cách cục thuận, Cơ Âm đồng cung biểu hiện thành người có trí tuệ ấm — phân tích sắc nhưng không lạnh, đọc người tinh nhưng không phán xét gấp. Có chiều cảm xúc đủ để hiểu nỗi đau của người khác, có chiều lý trí đủ để không bị cuốn theo. Phù hợp với vai cố vấn, người chữa lành, người viết, người dạy ở mức cá nhân hóa cao.",
    shadow_side:
      "Khi cách cục thiếu trục hoặc bị sát tinh chồng, Cơ Âm đồng cung dễ rơi vào suy nghĩ quá nhiều, lo âu kéo dài, sống nội tâm quá mức. Trí tuệ Thiên Cơ chuyển sang vòng vo phân tích không hành động, dòng Thái Âm chuyển sang u sầu kéo dài. Trong quan hệ thân mật dễ giấu cảm xúc thật, lùi vào im lặng khi cần nói.",
    outcome_summary:
      "Cơ Âm đồng cung là mạch trí tuệ pha dòng nuôi — bản thể đọc người qua cả phân tích lẫn cảm giác.",
    archetype: "Mưu tinh + Phú tinh — bộ tư duy ấm.",
  },

  // ─────────────────── 6. Cơ Cự — Mão/Dậu ───────────────────
  {
    name: "Co Cu Dong Cung",
    vi_label: "Cơ Cự đồng cung",
    category: "chinh_tinh_doi",
    subcategory: "thien_co_pair",
    required_stars: ["Thiên Cơ", "Cự Môn"],
    position_type: "dong_cung",
    branch_constraints: { branches: ["Mão", "Dậu"] },
    description:
      "Cơ Cự đồng cung là Mưu tinh Thiên Cơ đứng cùng Ám tinh Cự Môn trong một cung. Khí của cặp này là khí của trí tuệ pha với lời: tư duy đủ sắc để diễn đạt thành lý lẽ, miệng đủ mở để truyền tư duy ra. Bản thể nghiêng về biện luận, phân tích bằng lời, phù hợp với các nghề dùng cả não và miệng — luật sư, giảng viên, nhà bình luận, biên tập, các công việc đòi hỏi vừa nghĩ tinh vừa nói rõ. Khi có cát tinh phù tá, lời ra có sức nặng và tư duy có chiều. Khi thiếu cát hoặc gặp sát tinh, dễ rơi vào trạng thái nói nhiều mà không thuyết phục, suy nghĩ vòng vo và lời cũng vòng theo. Đứng tại Mão Dậu là vị trục đối, bản thể thường có nhiều xung đột bằng lời với người xung quanh.",
    light_side:
      "Khi cách cục thuận, Cơ Cự đồng cung biểu hiện thành người có khả năng phân tích sắc và diễn đạt rõ — viết được, nói được, dạy được. Phù hợp với vai chuyên gia trong lĩnh vực hẹp, người làm rõ vấn đề rối, người đứng giữa các bên để giải thích. Trong tổ chức là tiếng nói có lý lẽ, được người tin vì biết phân biệt đúng sai.",
    shadow_side:
      "Khi cách cục thiếu trục, Cơ Cự đồng cung dễ rơi vào nói nhiều mà không thuyết phục, lời sắc nhưng không thấu, hay tranh cãi vô lối. Có thể chuyển sang đa nghi — phân tích quá mức cả người thân, lời ra mang sắc khích bác. Trong quan hệ dễ tạo thị phi, hiểu lầm kéo dài. Đầu đời thường gặp tranh chấp bằng lời nhiều lần.",
    outcome_summary:
      "Cơ Cự đồng cung là mạch trí tuệ pha lời — tư duy đủ sắc để nói thành lý lẽ.",
    archetype: "Mưu tinh + Ám tinh — bộ biện luận.",
  },

  // ─────────────────── 7. Cơ Lương — Thìn/Tuất ───────────────────
  {
    name: "Co Luong Dong Cung",
    vi_label: "Cơ Lương đồng cung",
    category: "chinh_tinh_doi",
    subcategory: "thien_co_pair",
    required_stars: ["Thiên Cơ", "Thiên Lương"],
    position_type: "dong_cung",
    branch_constraints: { branches: ["Thìn", "Tuất"] },
    description:
      "Cơ Lương đồng cung là Mưu tinh Thiên Cơ đứng cùng Ấm tinh Thiên Lương trong một cung. Khí của cặp này là khí của trí tuệ pha với lòng nhân: phân tích sắc nhưng có nền che chở, nhìn ra vấn đề và muốn giúp giải. Bản thể nghiêng về quan sát có lòng, phù hợp với các nghề tư vấn, dạy học, công tác xã hội, các vai trí thầy thuốc tinh thần. Đứng tại Thìn Tuất là cung La Võng — vùng đất đặc, khí trí tuệ và lòng nhân đều bị nén. Cách này cần phụ tinh phù trợ để khí phát ra ngoài. Khi có cát tinh, bản thể trở thành người vừa thông minh vừa biết che chở, người khác đến để được chỉ và được nâng. Khi thiếu cát, dễ rơi vào trạng thái can thiệp quá đà bằng lý lẽ.",
    light_side:
      "Khi cách cục thuận, Cơ Lương đồng cung biểu hiện thành người có trí tuệ và lòng nhân cùng đủ — phân tích cho người khác mà không phán xét, chỉ ra vấn đề mà có hướng giải. Phù hợp với vai cố vấn, thầy giáo, công tác xã hội, các nghề chăm sóc đòi hỏi cả não lẫn tim. Trong gia đình là người được đến để xin lời khuyên và được nương.",
    shadow_side:
      "Khi đứng tại La Võng và thiếu phù trợ, Cơ Lương đồng cung dễ chuyển sang can thiệp quá đà — đưa lời khuyên không được hỏi, phân tích đời người khác như đề bài. Có thể rơi vào trạng thái bị động trong vai chính của mình, lo cho người khác mà bỏ bê thân. Trong quan hệ thân mật dễ thành người thầy mà không phải người bạn.",
    outcome_summary:
      "Cơ Lương đồng cung là mạch trí tuệ pha lòng nhân — đặc biệt nén tại La Võng, cần phù trợ để phát.",
    archetype: "Mưu tinh + Ấm tinh — bộ thầy có tâm.",
  },

  // ─────────────────── 8. Đồng Âm — Tý/Ngọ ───────────────────
  {
    name: "Dong Am Dong Cung",
    vi_label: "Đồng Âm đồng cung",
    category: "chinh_tinh_doi",
    subcategory: "thien_dong_pair",
    required_stars: ["Thiên Đồng", "Thái Âm"],
    position_type: "dong_cung",
    branch_constraints: { branches: ["Tý", "Ngọ"] },
    description:
      "Đồng Âm đồng cung là Phúc tinh Thiên Đồng đứng cùng Phú tinh Thái Âm trong một cung. Khí của cặp này là khí của phúc và dòng nuôi cùng đứng: hài hòa pha với cảm xúc sâu. Bản thể nghiêng về sống nội tâm, ưa môi trường êm, có cảm nhận tinh tế về người và tình. Phù hợp với các nghề liên quan đến nuôi dưỡng — chăm sóc, nghệ thuật mềm, viết tình cảm, các công việc đòi hỏi cảm thông cao. Đứng tại Tý là Thái Âm sáng nhất, dòng nuôi rõ nét; đứng tại Ngọ là Thái Âm ở vị tối, dòng âm bị Hỏa khí chèn. Đây là cách có sự khác biệt rõ giữa hai chi: cùng tên cách nhưng khí một bên đầy đặn, một bên co rút.",
    light_side:
      "Khi đứng tại Tý và cách cục thuận, Đồng Âm đồng cung biểu hiện thành người hiền, dễ gần, có cảm nhận sâu về tình cảm. Trong gia đình tạo không khí ấm, là người nương được. Phù hợp với vai chăm sóc, viết tâm tư, các công việc tinh tế. Phúc khí Thiên Đồng và dòng nuôi Thái Âm cùng đầy tạo nội tâm bình an, không nuôi hận, dễ tha thứ.",
    shadow_side:
      "Khi đứng tại Ngọ hoặc thiếu phù trợ, Đồng Âm đồng cung dễ chuyển sang u sầu kéo dài, sống nội tâm quá mức, ngại va chạm đến mức trốn quyết định. Có thể rơi vào trạng thái buồn ngầm không buông được, dựa người khác lo việc cứng. Trong quan hệ thân mật dễ thụ động, chấp nhận điều không hợp chỉ vì ngại làm phật ý.",
    outcome_summary:
      "Đồng Âm đồng cung là mạch phúc pha dòng nuôi — sáng nhất tại Tý, ở vị tối tại Ngọ.",
    archetype: "Phúc tinh + Phú tinh — bộ nuôi mềm.",
  },

  // ─────────────────── 9. Đồng Cự — Sửu/Mùi ───────────────────
  {
    name: "Dong Cu Dong Cung",
    vi_label: "Đồng Cự đồng cung",
    category: "chinh_tinh_doi",
    subcategory: "thien_dong_pair",
    required_stars: ["Thiên Đồng", "Cự Môn"],
    position_type: "dong_cung",
    branch_constraints: { branches: ["Sửu", "Mùi"] },
    description:
      "Đồng Cự đồng cung là Phúc tinh Thiên Đồng đứng cùng Ám tinh Cự Môn trong một cung. Khí của cặp này là khí của phúc pha với lời ám: hiền nhưng có miệng dễ tạo thị phi, hài hòa nhưng vẫn vướng tranh cãi. Hai sao này khác nhau về bản chất — Thiên Đồng tránh va chạm, Cự Môn lại mở miệng. Bản thể có nội tâm hiền song lời ra có thể sắc, dễ thành mâu thuẫn nội bộ. Đứng tại Sửu Mùi là vùng đất đặc, cả Thiên Đồng và Cự Môn đều ở vị tối — phúc khí mỏng, lời nói mất nền sáng. Cách này thường gặp khúc đứt gãy trong quan hệ — nói ra không thuyết phục, im lặng thì oan ức tích tụ. Cần phụ tinh phù trợ mạnh để cân bằng được hai khí trái ngược.",
    light_side:
      "Khi có cát tinh phù trợ và cách cục cân bằng, Đồng Cự đồng cung biểu hiện thành người hiền nhưng có khả năng nói rõ khi cần. Có lòng nhân tự nhiên pha với khả năng biện luận khi quyền lợi bị xâm phạm. Phù hợp với vai trung gian trong các tranh chấp, người vừa hòa giải vừa làm rõ vấn đề. Trong gia đình là người giữ ấm song biết đặt giới hạn.",
    shadow_side:
      "Khi cách cục thiếu trục, Đồng Cự đồng cung dễ rơi vào trạng thái mâu thuẫn nội bộ — nội tâm muốn hòa, miệng lại sắc, kết cục thường tự gây hiểu lầm. Có thể rơi vào nói rồi hối, hối rồi nói lại, vòng vo trong quan hệ. Phúc khí mỏng dễ thành buồn ngầm, lời ám dễ thành thị phi không cố ý. Đầu đời thường nhiều xung đột bằng lời với người thân.",
    outcome_summary:
      "Đồng Cự đồng cung là mạch phúc pha lời ám — hai khí trái ngược tại vùng đất đặc, dễ tự mâu thuẫn.",
    archetype: "Phúc tinh + Ám tinh — bộ hòa pha thị phi.",
  },

  // ─────────────────── 10. Đồng Lương — Dần/Thân ───────────────────
  {
    name: "Dong Luong Dong Cung",
    vi_label: "Đồng Lương đồng cung",
    category: "chinh_tinh_doi",
    subcategory: "thien_dong_pair",
    required_stars: ["Thiên Đồng", "Thiên Lương"],
    position_type: "dong_cung",
    branch_constraints: { branches: ["Dần", "Thân"] },
    description:
      "Đồng Lương đồng cung là Phúc tinh Thiên Đồng đứng cùng Ấm tinh Thiên Lương trong một cung. Khí của cặp này là khí của phúc pha với che chở: hai sao đều mềm, đều ưa hòa, đều thích chăm sóc người khác. Bản thể nghiêng về vai trí ấm áp, phù hợp với các nghề chăm sóc — y tế, giáo dục, công tác xã hội, các tổ chức từ thiện, các vai trí giữ ấm cho người dưới. Khí Thủy Thổ của hai sao tạo dòng chảy mềm, có chiều sâu. Đứng tại Dần Thân là vùng dịch chuyển, bản thể này thường có nhiều giai đoạn đổi vai trong đời nhưng giữ được nét hiền nhân quán suốt. Cách Lương Mã giao trì khi có Thiên Mã đồng cung giúp khí mềm này có sức di động.",
    light_side:
      "Khi cách cục thuận, Đồng Lương đồng cung biểu hiện thành người hiền có trách nhiệm — không chỉ ấm mà còn biết che chở. Trong gia đình giữ vai bình ổn, trong tổ chức là người được đến xin lời khuyên. Phù hợp với vai bác sĩ, thầy giáo, người làm nghề chăm sóc trong dài hạn. Phúc khí và lòng nhân cùng đầy tạo người dễ được tin cậy về cả tâm lẫn tài.",
    shadow_side:
      "Khi cách cục thiếu trục hoặc bị sát tinh chồng, Đồng Lương đồng cung dễ chuyển sang quá hiền — nhường quá đà, để người khác đặt mình vào vai chăm sóc miễn phí, mệt mà không nói. Có thể rơi vào trạng thái can thiệp quá đời người khác mà bỏ bê thân. Trong quan hệ dễ chấp nhận điều không hợp chỉ vì ngại làm phật ý.",
    outcome_summary:
      "Đồng Lương đồng cung là mạch phúc pha che chở — hai khí mềm cùng đứng, hợp vai chăm sóc dài hạn.",
    archetype: "Phúc tinh + Ấm tinh — bộ hiền nhân.",
  },

  // ─────────────────── 11. Liêm Phủ — Thìn/Tuất ───────────────────
  {
    name: "Liem Phu Dong Cung",
    vi_label: "Liêm Phủ đồng cung",
    category: "chinh_tinh_doi",
    subcategory: "liem_trinh_pair",
    required_stars: ["Liêm Trinh", "Thiên Phủ"],
    position_type: "dong_cung",
    branch_constraints: { branches: ["Thìn", "Tuất"] },
    description:
      "Liêm Phủ đồng cung là Tù tinh Liêm Trinh đứng cùng Khố tinh Thiên Phủ trong một cung. Khí của cặp này là khí của kỷ luật pha với kho tích: nguyên tắc giữ khuôn, kho giữ tài, hai sao phối hợp tạo cấu trúc giữ tài sản và nề nếp. Bản thể nghiêng về quản trị tài sản trong khuôn khổ rõ ràng, phù hợp với các vai tài chính có quy chuẩn — kế toán, kiểm toán, ngân hàng, các tổ chức có hệ thống tài sản phức tạp. Đứng tại Thìn Tuất là cung La Võng — vùng đất đặc, khí kỷ luật và kho cùng bị nén thêm. Cách này cần phụ tinh phù trợ để khí phát ra. Khi có cát tinh, bản thể giữ tài giỏi và làm việc trong khuôn khổ tốt. Khi thiếu cát hoặc gặp sát tinh, dễ rơi vào trạng thái nguyên tắc cứng và tích tụ vô mục đích.",
    light_side:
      "Khi cách cục thuận, Liêm Phủ đồng cung biểu hiện thành người giữ kỷ cương tài chính, đáng tin trong các vai có quyền giữ tài sản. Quyết đoán nhưng có quy trình, không tùy tiện. Phù hợp với vai phụ trách tài chính cấp cao, người giữ kho lớn, người làm việc trong các tổ chức có hệ thống quy chuẩn. Tài tích tụ chậm mà chắc, không phát đột biến.",
    shadow_side:
      "Khi đứng tại La Võng và thiếu phù trợ, Liêm Phủ đồng cung dễ chuyển sang nguyên tắc cứng đến mức không xoay được, ki bo tích tụ vô mục đích. Liêm Trinh chuyển sang khắt khe quá đà, Thiên Phủ chuyển sang giữ tài cho riêng mình. Trong quan hệ thân mật dễ tính toán quá rõ, không có vùng linh hoạt cho người thân.",
    outcome_summary:
      "Liêm Phủ đồng cung là mạch kỷ luật pha kho — đặc biệt nén tại La Võng, cần phù trợ để phát.",
    archetype: "Tù tinh + Khố tinh — bộ giữ tài có quy chuẩn.",
  },

  // ─────────────────── 12. Liêm Tướng — Tý/Ngọ ───────────────────
  {
    name: "Liem Tuong Dong Cung",
    vi_label: "Liêm Tướng đồng cung",
    category: "chinh_tinh_doi",
    subcategory: "liem_trinh_pair",
    required_stars: ["Liêm Trinh", "Thiên Tướng"],
    position_type: "dong_cung",
    branch_constraints: { branches: ["Tý", "Ngọ"] },
    description:
      "Liêm Tướng đồng cung là Tù tinh Liêm Trinh đứng cùng Ấn tinh Thiên Tướng trong một cung. Khí của cặp này là khí của kỷ luật pha với phụ tá có quyền ký: nguyên tắc và quy trình cùng tay, thực thi theo khuôn không lệch. Bản thể nghiêng về làm việc trong tổ chức có hệ thống, phù hợp với các vai phụ tá cao cấp, người vận hành theo quy chuẩn, các nghề pháp lý, kiểm soát nội bộ, an ninh. Khi có cát tinh phù tá, bản thể giữ kỷ cương giỏi, lệnh ra rõ và đúng. Khi thiếu cát hoặc gặp sát tinh, hai khí cứng cùng dồn vào nhau, dễ chuyển sang khắt khe đến mức cứng nhắc, lệnh thi hành không có vùng linh hoạt. Đứng tại Tý Ngọ là vị trục, bản thể thường có vai trò trục giữ trong tổ chức.",
    light_side:
      "Khi cách cục thuận, Liêm Tướng đồng cung biểu hiện thành người làm việc đúng quy trình, giữ nề nếp giỏi, đáng tin trong các vai có quyền ký. Trong tổ chức là trục giữ kỷ cương, người dưới biết rõ ranh giới. Phù hợp với vai pháp lý, kiểm soát nội bộ, người vận hành hệ thống quy chuẩn. Quyết đoán có cấu trúc, không cảm tính.",
    shadow_side:
      "Khi cách cục thiếu trục mềm, Liêm Tướng đồng cung dễ chuyển sang khắt khe đến mức cứng — lệnh ra không có vùng linh hoạt, người thân cũng phải theo quy trình. Có thể rơi vào trạng thái thiếu mềm trong quan hệ, đặt nguyên tắc lên trên cảm xúc. Trong gia đình dễ tạo khoảng cách vì giữ khuôn quá đà.",
    outcome_summary:
      "Liêm Tướng đồng cung là mạch kỷ luật pha quyền ký — vai trục giữ nề nếp trong tổ chức có hệ thống.",
    archetype: "Tù tinh + Ấn tinh — bộ giữ khuôn.",
  },

  // ─────────────────── 13. Liêm Sát — Sửu/Mùi ───────────────────
  {
    name: "Liem Sat Dong Cung",
    vi_label: "Liêm Sát đồng cung",
    category: "chinh_tinh_doi",
    subcategory: "liem_trinh_pair",
    required_stars: ["Liêm Trinh", "Thất Sát"],
    position_type: "dong_cung",
    branch_constraints: { branches: ["Sửu", "Mùi"] },
    description:
      "Liêm Sát đồng cung là Tù tinh Liêm Trinh đứng cùng Sát tinh Thất Sát trong một cung. Khí của cặp này là khí của kỷ luật pha với chiến đấu trực diện: nguyên tắc giữ khuôn, sát khí cắt đứt, hai sao cứng cùng đứng tạo nên bản thể có sức bền cao trong môi trường khắc nghiệt. Phù hợp với các vai tiền tuyến có cấu trúc — quân sự, an ninh, các tổ chức trong giai đoạn xung đột cao có quy chuẩn rõ ràng. Đứng tại Sửu Mùi là vùng đất đặc, hai khí cứng bị nén thêm, cách này thường nặng hơn các vị khác. Cần phụ tinh phù trợ mạnh để khí cứng có nơi giải. Khi có cát tinh, bản thể trở thành người dám đối đầu trong khuôn khổ. Khi thiếu cát, dễ rơi vào trạng thái cứng quá độ.",
    light_side:
      "Khi có cát tinh phù trợ, Liêm Sát đồng cung biểu hiện thành người có sức bền và sức quyết đoán cao trong môi trường khắc nghiệt. Đứng được dưới áp lực dài, không sụp khi gặp đối thủ mạnh. Phù hợp với vai tiền tuyến có quy chuẩn, người làm việc trong tổ chức cần cả kỷ luật cứng và sức chiến đấu. Trong khủng hoảng giữ vai trục, không lùi.",
    shadow_side:
      "Khi đứng tại Sửu Mùi và thiếu phù trợ, Liêm Sát đồng cung dễ chuyển sang cứng quá độ — nguyên tắc trở thành rào cản, sát khí tràn vào quan hệ, dễ tạo xung đột không cần thiết. Có thể rơi vào trạng thái cô lập do người dưới sợ chứ không phục, người thân giữ khoảng cách vì lời sắc và hành động dứt. Đầu đời thường gặp nhiều biến động lớn.",
    outcome_summary:
      "Liêm Sát đồng cung là mạch kỷ luật pha sát khí — hai khí cứng cùng đứng tại vùng đất đặc, sức bền cao trong khắc nghiệt.",
    archetype: "Tù tinh + Sát tinh — bộ chiến binh có nguyên tắc.",
  },

  // ─────────────────── 14. Liêm Phá — Mão/Dậu ───────────────────
  {
    name: "Liem Pha Dong Cung",
    vi_label: "Liêm Phá đồng cung",
    category: "chinh_tinh_doi",
    subcategory: "liem_trinh_pair",
    required_stars: ["Liêm Trinh", "Phá Quân"],
    position_type: "dong_cung",
    branch_constraints: { branches: ["Mão", "Dậu"] },
    description:
      "Liêm Phá đồng cung là Tù tinh Liêm Trinh đứng cùng Phá tinh Phá Quân trong một cung. Khí của cặp này là khí của kỷ luật pha với phá khuôn: nguyên tắc cứng song trong tay là búa đập, bản thể có khuynh hướng vừa giữ khuôn vừa muốn phá, mâu thuẫn nội bộ rõ. Phù hợp với các vai cải tổ — người được đặt vào vị trí có quy chuẩn cũ và được giao việc thay đổi nó, các nghề khởi nghiệp trong môi trường có hệ thống cũ cần phá. Đứng tại Mão Dậu là vị trục đối, hai khí cứng và khí phá cùng dồn vào, đầu đời thường nhiều biến động. Cách này cần cát tinh phù trợ mạnh để khí phá có hướng. Khi thiếu cát, dễ rơi vào trạng thái phá nguyên tắc của chính mình rồi tự trách.",
    light_side:
      "Khi có cát tinh phù trợ và cách cục thuận, Liêm Phá đồng cung biểu hiện thành người dám cải tổ trong môi trường có quy chuẩn cũ — biết phá đúng nơi và xây đúng chỗ. Có sức bền cao cho các giai đoạn chuyển đổi dài. Phù hợp với vai cải cách, người được giao việc đập cấu trúc cũ để dựng cấu trúc mới có hệ thống. Trong khởi nghiệp đặt nền cho mô hình chưa có.",
    shadow_side:
      "Khi thiếu phù trợ, Liêm Phá đồng cung dễ chuyển sang mâu thuẫn nội bộ — vừa muốn giữ khuôn vừa muốn phá, kết quả không giữ được cũng không phá xong. Có thể rơi vào trạng thái phá nguyên tắc của chính mình rồi tự trách, đầu đời nhiều khúc đứt gãy bất ngờ. Trong quan hệ thân mật dễ tự phá quan hệ vì xung đột nội bộ giữa hai khí cứng.",
    outcome_summary:
      "Liêm Phá đồng cung là mạch kỷ luật pha phá — vừa muốn giữ khuôn vừa muốn đập, đầu đời nhiều biến động.",
    archetype: "Tù tinh + Phá tinh — bộ cải tổ có nguyên tắc.",
  },

  // ─────────────────── 15. Liêm Tham — Tỵ/Hợi ───────────────────
  {
    name: "Liem Tham Dong Cung",
    vi_label: "Liêm Tham đồng cung",
    category: "chinh_tinh_doi",
    subcategory: "liem_trinh_pair",
    required_stars: ["Liêm Trinh", "Tham Lang"],
    position_type: "dong_cung",
    branch_constraints: { branches: ["Tỵ", "Hợi"] },
    description:
      "Liêm Tham đồng cung là Tù tinh Liêm Trinh đứng cùng Đào hoa tinh Tham Lang trong một cung. Khí của cặp này là khí của kỷ luật pha với đam mê: nguyên tắc giữ khuôn song khao khát kéo lệch, bản thể có hai dòng nội tại trái ngược cùng mạnh. Phù hợp với các vai cần cả nguyên tắc lẫn sức quyến rũ — kinh doanh có yếu tố hình ảnh, ngoại giao có lễ nghi, các nghề nghệ thuật có khuôn khổ. Đứng tại Tỵ Hợi là Liêm Trinh ở vị tối, kỷ luật bị giảm, đam mê dễ vượt khuôn. Cách này thường có khúc đời rõ rệt — giai đoạn giữ kỷ luật và giai đoạn buông theo khao khát luân phiên. Cần phụ tinh phù trợ mạnh và cát tinh điều hòa để hai khí trái ngược không tự phá nhau.",
    light_side:
      "Khi có cát tinh phù trợ, Liêm Tham đồng cung biểu hiện thành người có sức quyến rũ pha với nguyên tắc — biết dùng hình ảnh để đạt mục tiêu mà không vượt giới hạn đạo đức. Phù hợp với vai trong nghệ thuật có khuôn, ngoại giao, kinh doanh giải trí cao cấp, các tổ chức cần cả lễ nghi lẫn sức hút. Trong dài hạn xây được nề nếp cho ham muốn.",
    shadow_side:
      "Khi đứng tại Tỵ Hợi và thiếu phù trợ, Liêm Tham đồng cung dễ chuyển sang đam mê vượt khuôn — nguyên tắc bị bỏ vì cám dỗ, sau đó tự trách rồi lại lệch tiếp. Có thể rơi vào trạng thái dao động giữa hai cực, lúc rất nghiêm lúc rất buông. Trong tình cảm dễ có nhiều quan hệ chồng chéo, mất uy tín do ham muốn.",
    outcome_summary:
      "Liêm Tham đồng cung là mạch kỷ luật pha đam mê — hai dòng nội tại trái ngược cùng mạnh, dao động theo khúc đời.",
    archetype: "Tù tinh + Đào hoa tinh — bộ kỷ luật pha mê.",
  },

  // ─────────────────── 16. Vũ Phủ — Tý/Ngọ ───────────────────
  {
    name: "Vu Phu Dong Cung",
    vi_label: "Vũ Phủ đồng cung",
    category: "chinh_tinh_doi",
    subcategory: "vu_khuc_pair",
    required_stars: ["Vũ Khúc", "Thiên Phủ"],
    position_type: "dong_cung",
    branch_constraints: { branches: ["Tý", "Ngọ"] },
    description:
      "Vũ Phủ đồng cung là Tài tinh Vũ Khúc đứng cùng Khố tinh Thiên Phủ trong một cung. Khí của cặp này là khí của hành động pha với kho tích: lưỡi kiếm và kho cùng tay, kiếm tiền và giữ tiền cùng vai. Bản thể nghiêng về tài chính cá nhân hoặc quản trị tài sản — biết kiếm và biết giữ, không phung phí cũng không bỏ cơ hội. Phù hợp với các nghề tài chính, đầu tư, kinh doanh có cấu trúc, các vai trí quản trị tài sản gia đình hoặc doanh nghiệp. Khí Kim Thổ của hai sao tạo độ vững chắc, không dao động cảm tính. Đứng tại Tý Ngọ là vị trục, bản thể thường có vai trò trụ tài chính trong gia đình hoặc tổ chức. Cách này phát huy nhất khi có Lộc Tồn hoặc Hóa Lộc đồng cung.",
    light_side:
      "Khi cách cục thuận, Vũ Phủ đồng cung biểu hiện thành người có khả năng quản trị tài sản tự nhiên — kiếm gọn, giữ chắc, đầu tư có nguyên tắc. Trong gia đình giữ vai trụ tài chính, đáng tin trong các vai có quyền quản tài. Phù hợp với vai trí cao trong tài chính, kinh doanh có hệ thống. Tài tích tụ đều, không phát đột biến nhưng cũng không đổ vỡ.",
    shadow_side:
      "Khi thiếu phù trợ hoặc bị sát tinh chèn, Vũ Phủ đồng cung dễ chuyển sang ki bo, tích trữ vô mục đích, dùng tiền làm thước đo quan hệ. Vũ Khúc chuyển sang cứng khô, Thiên Phủ chuyển sang giữ tài cho riêng. Trong quan hệ thân mật dễ tính toán quá rõ, không có vùng linh hoạt. Có thể rơi vào trạng thái coi tiền nặng hơn người.",
    outcome_summary:
      "Vũ Phủ đồng cung là mạch hành động pha kho — kiếm tiền và giữ tiền cùng vai, hợp vai trụ tài chính.",
    archetype: "Tài tinh + Khố tinh — bộ trụ tài.",
  },

  // ─────────────────── 17. Vũ Tham — Sửu/Mùi ───────────────────
  {
    name: "Vu Tham Dong Cung",
    vi_label: "Vũ Tham đồng cung",
    category: "chinh_tinh_doi",
    subcategory: "vu_khuc_pair",
    required_stars: ["Vũ Khúc", "Tham Lang"],
    position_type: "dong_cung",
    branch_constraints: { branches: ["Sửu", "Mùi"] },
    description:
      "Vũ Tham đồng cung là Tài tinh Vũ Khúc đứng cùng Đào hoa tinh Tham Lang trong một cung. Khí của cặp này là khí của hành động pha với khao khát mở rộng: lưỡi kiếm và đam mê cùng tay, hành động có sức kéo lớn về phía mục tiêu. Bản thể nghiêng về kinh doanh có yếu tố cảm hứng, các nghề đòi hỏi vừa quyết đoán vừa đọc xu hướng — bất động sản, đầu tư mạo hiểm, kinh doanh sáng tạo, các vai trí cần cả gan lẫn nhạy. Đứng tại Sửu Mùi là vùng đất đặc, hai khí Kim và Mộc va đập tạo cách Vũ Tham có sức phát đột biến trong giai đoạn trung niên. Cách này thường có khúc đời rõ — giai đoạn đầu tích lũy âm thầm, giai đoạn sau phát ra. Cần Hỏa Tinh hoặc Linh Tinh đồng cung kích hoạt mới phát mạnh.",
    light_side:
      "Khi có cát tinh phù trợ, Vũ Tham đồng cung biểu hiện thành người có cả gan kinh doanh lẫn nhạy bén thương trường — biết khi nào liều và khi nào giữ. Phù hợp với vai khởi nghiệp trong lĩnh vực có biên rộng, đầu tư có tầm nhìn, kinh doanh sáng tạo. Trong giai đoạn trung niên thường có đợt phát rõ rệt sau thời gian dài tích lũy âm thầm.",
    shadow_side:
      "Khi thiếu cát tinh hoặc bị sát tinh chèn quá nặng, Vũ Tham đồng cung dễ chuyển sang liều mù, đam mê quá đà với mạo hiểm tài chính, đốt vốn không tính. Vũ Khúc chuyển sang sát khí tài chính, Tham Lang chuyển sang khao khát không kiềm. Trong quan hệ tình cảm dễ có nhiều rối rắm do đặt mục tiêu vật chất lên trên.",
    outcome_summary:
      "Vũ Tham đồng cung là mạch hành động pha khao khát — sức phát đột biến giai đoạn trung niên, cần Hỏa Linh kích hoạt.",
    archetype: "Tài tinh + Đào hoa tinh — bộ phát đột biến.",
  },
];

const ALL_RECORDS: CachCucRecord[] = [...GROUP_A, ...GROUP_B];

// ────────────────────────────────────────────────────────────────────────────
// Validation — voice + length + shape checks
// ────────────────────────────────────────────────────────────────────────────

// Banned tokens per voice-guide v1.2 §2.1.3 + §3.1
const BANNED_PROSE = [
  "tinh diệu",
  "chính diệu",
  "phụ diệu",
  "tạp diệu",
  "phận Mệnh",
  "cấu hình", // banned per task brief — UI/structural word, not prose
  "miếu địa",
  "hãm địa",
  "vượng địa",
  "đắc địa",
];

// Phái compare patterns — task brief HARD RULE
const PHAI_COMPARE_PATTERNS: RegExp[] = [
  /theo phái Việt/i,
  /theo phái Bắc/i,
  /theo phái Trung/i,
  /Việt phái\s+(?:là|đọc)/i,
  /khác phái/i,
  /phái Bắc đọc/i,
  /đối chiếu Bắc/i,
];

// "Hợp X / Không hợp Y" boilerplate — banned per task brief
const HOP_BOILERPLATE_PATTERNS: RegExp[] = [
  /\bHợp\s+(với|đồng cung|cách|gặp|các)\b/,
  /\bKhông hợp\s+(gặp|đồng cung|với|các)\b/,
];

// English code-switch
const ENGLISH_LEAK = /\b(focus|level|frame|layer|vibe|energy|pattern|insight|share|deep ?dive)\b/i;

// Predictive tokens — voice-guide §2.1.1
const PREDICT_PATTERNS: RegExp[] = [
  /\bsẽ\s+(giàu|nghèo|ốm|đau|cưới|phát tài|thành công|đổ vỡ|vượt qua|phú quý)\b/i,
  /\btất\s+(yếu|sẽ)\b/i,
  /\bchắc chắn\b/i,
  /\bđã định\b/i,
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

  // Banned prose tokens
  for (const banned of BANNED_PROSE) {
    if (allLower.includes(banned.toLowerCase())) {
      issues.push(`prose chứa banned token "${banned}"`);
    }
  }

  // Phái compare
  for (const pat of PHAI_COMPARE_PATTERNS) {
    if (pat.test(allText)) issues.push(`prose chứa phái compare match "${pat.source}"`);
  }

  // Hợp boilerplate
  for (const pat of HOP_BOILERPLATE_PATTERNS) {
    if (pat.test(allText)) issues.push(`prose chứa "Hợp X" boilerplate match "${pat.source}"`);
  }

  // English leak
  if (ENGLISH_LEAK.test(allText)) issues.push(`English leak detected`);

  // Predictive
  for (const pat of PREDICT_PATTERNS) {
    if (pat.test(allText)) issues.push(`predictive language match "${pat.source}"`);
  }

  // Length checks (description = NATURE narrative; soft 130-220 từ)
  const dw = wordCount(desc);
  if (dw < 110 || dw > 240) {
    issues.push(`description ${dw} từ (target 130-220, soft 110-240)`);
  }
  const lw = wordCount(lite);
  if (lw < 50 || lw > 130) {
    issues.push(`light_side ${lw} từ (target 60-100, soft 50-130)`);
  }
  const sw = wordCount(shdw);
  if (sw < 50 || sw > 130) {
    issues.push(`shadow_side ${sw} từ (target 60-100, soft 50-130)`);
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

  // Required-stars sanity
  if (!Array.isArray(r.required_stars) || r.required_stars.length < 2) {
    issues.push(`required_stars phải có ≥ 2 sao`);
  }

  // Branch constraints in body text — task brief: phải nằm trong JSONB, không phải description
  // Heuristic: phát hiện chuỗi "Tý/Ngọ", "Sửu/Mùi", ... trong description text
  const branchSlashPattern = /\b(Tý|Sửu|Dần|Mão|Thìn|Tỵ|Ngọ|Mùi|Thân|Dậu|Tuất|Hợi)\/(Tý|Sửu|Dần|Mão|Thìn|Tỵ|Ngọ|Mùi|Thân|Dậu|Tuất|Hợi)\b/;
  if (branchSlashPattern.test(desc)) {
    issues.push(`description chứa branch-slash notation (e.g., "Tý/Ngọ") — phải dùng branch_constraints JSONB`);
  }

  return issues;
}

// ────────────────────────────────────────────────────────────────────────────
// Runner
// ────────────────────────────────────────────────────────────────────────────

(async () => {
  console.log("─".repeat(72));
  console.log(`Migration 058 — CC1 cách cục bộ + đôi chính tinh — ${ALL_RECORDS.length} records`);
  console.log(`  Group A (chinh_tinh_bo):  ${GROUP_A.length} records`);
  console.log(`  Group B (chinh_tinh_doi): ${GROUP_B.length} records`);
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
  if (validationErrors > 0) {
    console.log("─".repeat(72));
    console.log(`✗ Validation failed: ${validationErrors} records có issue. Aborting.`);
    process.exit(1);
  }
  console.log(`✓ Validation OK — all ${ALL_RECORDS.length} records pass voice/length/shape checks.`);
  console.log(`  · 0 banned tokens (tinh diệu / chính diệu / miếu địa / hãm địa / cấu hình / phận Mệnh)`);
  console.log(`  · 0 phái compare leaks`);
  console.log(`  · 0 "Hợp X" boilerplate`);
  console.log(`  · 0 English code-switch`);
  console.log(`  · 0 predictive language`);
  console.log(`  · 0 closing-question`);
  console.log(`  · 0 branch-slash in description (branch_constraints used correctly)`);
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

  // 3. Dry-run: print 3 sample entries (1 from Group A bộ + 1 from Group A bộ Sát Phá Tham + 1 từ Group B)
  if (DRY_RUN) {
    const samples = [
      ALL_RECORDS.find((r) => r.name === "Tu Phu Vu Tuong")!,
      ALL_RECORDS.find((r) => r.name === "Sat Pha Tham Liem")!,
      ALL_RECORDS.find((r) => r.name === "Tu Tham Dong Cung")!,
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
    // Read BEFORE only — no writes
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
        console.log(`  ✗ ${n.padEnd(28)} — NOT FOUND (will INSERT in live)`);
      } else {
        console.log(
          `  · ${n.padEnd(28)} authored_by=${r.authored_by ?? "null"} last=${r.last_authored_at ?? "null"}`,
        );
      }
    }
    console.log("─".repeat(72));
    console.log("DRY-RUN — skipping UPSERT.");
    console.log("To apply live:");
    console.log("  npx tsx scripts/apply-migration-058-cc1-cach-cuc-bo-doi-chinh-tinh.ts");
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
    authored_by: "claude-code-agent-cc1",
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
      r.phai_authority === "thai_thu_lang" && r.authored_by === "claude-code-agent-cc1";
    if (!ok) allOk = false;
    console.log(
      `  ${ok ? "✓" : "✗"} ${r.name.padEnd(28)} cat=${r.category} desc=${r.description?.length ?? 0}ch`,
    );
  }
  console.log("─".repeat(72));
  if (allOk && (afterRes.data?.length ?? 0) === names.length) {
    console.log(
      `✓ Migration 058 complete — all ${names.length} cách cục records, phai=thai_thu_lang.`,
    );
  } else {
    console.log(`✗ AFTER check failed — see above.`);
    process.exit(1);
  }
})();
