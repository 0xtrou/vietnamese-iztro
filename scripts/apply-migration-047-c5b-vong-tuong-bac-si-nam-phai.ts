#!/usr/bin/env -S npx tsx
/**
 * Migration 047 — Sprint 2 Batch C5b: Vòng Tướng Tinh + Vòng Bác Sĩ × Nam Phái rewrite.
 *
 * Sprint 2 — bulk rewrite knowledge content theo Việt phái (Thái Thứ Lang là phái chính).
 * Voice: register 30/70 (xem docs/voice-guide.md §3.1 + §4.1 — canonical sample).
 *
 * Scope: 2 vòng phụ tinh đứng vai trong "triều đình / tổ chức" — mỗi sao là một chức năng,
 * không phải sao "tốt / xấu". Hao = tiêu hao là pha tự nhiên (chi tiêu, thanh lý), không phải loss.
 *
 *   Vòng Tướng Tinh (an theo chi năm sinh) — 12 vai:
 *     1. Tướng Quân    — sao thống lĩnh
 *     2. Tấu Thư       — sao tâu trình / văn thư
 *     3. Phi Liêm      — sao bay lượn / tiểu nhân ngầm
 *     4. Hỉ Thần       — sao vui mừng (KHÁC Thiên Hỷ)
 *     5. Bệnh Phù      — sao thị phi
 *     6. Đại Hao       — sao tiêu hao lớn
 *     7. Phục Binh     — sao lính ẩn
 *     8. Quan Phù      — sao quan tụng (KHÁC Quan Phủ)
 *     9. Tiểu Hao      — sao tiêu hao nhỏ
 *    10. Quan Phủ      — sao quan ngục
 *    11. Trực Phù      — sao chính ngạch
 *    12. Lực Sĩ        — sao võ tướng
 *
 *   Vòng Bác Sĩ (an theo Lộc Tồn) — 12 vai:
 *     1. Bác Sĩ        — sao học giả / chuyên môn
 *     2. Lực Sĩ        — overlap với Tướng Tinh
 *     3. Thanh Long    — sao long mạch (UNIQUE)
 *     4-12 overlap với Tướng Tinh: Tiểu Hao, Tướng Quân, Tấu Thư, Phi Liêm,
 *          Hỉ Thần, Bệnh Phù, Đại Hao, Phục Binh, Quan Phù
 *
 * Database state (queried 2026-05-06):
 *   - 11/15 names exist trong tuvi_stars: Tướng Quân, Tấu Thư, Phi Liêm, Hỉ Thần,
 *     Bệnh Phù, Đại Hao, Phục Binh, Quan Phù, Tiểu Hao, Quan Phủ, Thanh Long.
 *   - 4 names KHÔNG có row: Trực Phù, Lực Sĩ, Bác Sĩ, Hỷ Thần (alt spelling — Hỉ là canonical).
 *   - Per spec "Don't INSERT mới — chỉ UPSERT existing rows" — chỉ rewrite 11 rows hiện có.
 *
 * Mỗi star UPSERT theo column `name`, populate:
 *   - ngu_hanh         — bản chất ngũ hành (vòng phụ tinh — đa số là Hỏa/Thủy nhẹ)
 *   - description      — 80-130 từ: vai trò sao trong vòng + ánh xạ đời sống
 *   - light_side       — 40-80 từ
 *   - shadow_side      — 40-80 từ
 *   - brightness_notes — empty {} (vòng KHÔNG có brightness state per branch)
 *   - citation         — null
 *   - phai_authority   = 'thai_thu_lang'
 *   - viet_source      = 'Tử Vi Đẩu Số Tân Biên — Thái Thứ Lang'
 *   - last_authored_at = ISO now
 *   - authored_by      = 'claude-code-agent-c5b'
 *
 * Voice anchor — vai trò trong tổ chức / triều đình:
 *   - Tướng Quân = thống lĩnh, chỉ huy, đứng đầu trận
 *   - Tấu Thư    = giấy tờ, biên ghi, văn thư
 *   - Phi Liêm   = ẩn / tin đồn / tiểu nhân ngầm
 *   - Hỉ Thần    = vui mừng tròn đầy
 *   - Bệnh Phù   = thị phi nhỏ / mệt mỏi nhẹ
 *   - Đại Hao    = tiêu hao lớn — chi lớn, thanh lý — không phải xấu
 *   - Phục Binh  = ẩn nấp, đợi thời, sức ngầm
 *   - Quan Phù   = giấy tờ, lễ luật ràng buộc
 *   - Tiểu Hao   = tiêu hao nhỏ — rò rỉ chậm
 *   - Quan Phủ   = công đường, ngục, kỷ luật chính thức
 *   - Thanh Long = sinh khí mới, khởi đầu hứa hẹn
 *
 * KHÔNG moralize "sao xấu" — mỗi sao là chức năng. Hao = pha tự nhiên.
 *
 * Idempotent: re-run safe (UPSERT theo name).
 *
 * Usage:
 *   npx tsx scripts/apply-migration-047-c5b-vong-tuong-bac-si-nam-phai.ts --dry-run
 *   npx tsx scripts/apply-migration-047-c5b-vong-tuong-bac-si-nam-phai.ts             # apply live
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
interface StarRecord {
  name: string;
  category: "adjective";
  ngu_hanh: string;
  archetype: string;
  description: string;
  light_side: string;
  shadow_side: string;
  /** Vòng Tướng Tinh + Bác Sĩ KHÔNG có brightness state per branch — empty {}. */
  brightness_notes: Record<string, never>;
  citation: unknown | null;
}

// ────────────────────────────────────────────────────────────────────────────
// 11 vòng-stars × Nam Phái content
// (Trực Phù / Lực Sĩ / Bác Sĩ KHÔNG có row trong DB — skip per anti-pattern.)
// ────────────────────────────────────────────────────────────────────────────

const STARS: StarRecord[] = [
  // ─────────────────────────── 1. Tướng Quân ───────────────────────────
  {
    name: "Tướng Quân",
    category: "adjective",
    ngu_hanh: "Dương Mộc",
    archetype: "Sao thống lĩnh — vai dẫn đầu, ra lệnh, chịu trận.",
    description:
      "Tướng Quân thuộc Dương Mộc, đứng trong vòng Tướng Tinh và vòng Bác Sĩ. Khí của Tướng Quân là khí của vai cầm quân: dứt khoát, đứng đầu hàng, sẵn sàng chịu trận. Bản thể nghiêng về hành động hơn lời nói, hợp các vai chỉ huy nhỏ-vừa, dẫn dự án, đứng tuyến đầu trong nhóm. Khi cùng cung với cát tinh, khí thống lĩnh chuyển thành thủ lĩnh có chí, biết tổ chức quân ngũ. Khi đứng đơn độc thiếu phù tá hoặc gặp sát tinh nặng, khí dễ chuyển sang ép, làm mọi việc thành chiến trường nhỏ, va đập với người ngang vai.",
    light_side:
      "Khi đắc thời, Tướng Quân biểu hiện thành người có khí lãnh đạo tự nhiên, đứng tuyến đầu khi nhóm cần ra quyết định khó. Chịu trách nhiệm gọn, không đẩy việc cho người khác. Trong nhóm tạo cảm giác có chỉ huy đáng tin — biết khi nào tiến, khi nào lùi.",
    shadow_side:
      "Khi không đắc thời hoặc gặp sát tinh nặng, Tướng Quân dễ rơi vào trạng thái áp đặt, biến hợp tác thành đối đầu. Có thể nóng nảy, không nhịn được khi bị thách thức, đẩy mọi tranh luận thành thắng-thua. Trong quan hệ thân, dễ ra lệnh thay vì thương lượng.",
    brightness_notes: {},
    citation: null,
  },

  // ─────────────────────────── 2. Tấu Thư ───────────────────────────
  {
    name: "Tấu Thư",
    category: "adjective",
    ngu_hanh: "Âm Kim",
    archetype: "Sao văn thư — giấy tờ, biên ghi, thông tin chính thức.",
    description:
      "Tấu Thư thuộc Âm Kim, đứng trong vòng Tướng Tinh và vòng Bác Sĩ. Khí của Tấu Thư là khí của vai văn thư trong triều: ghi chép, soạn thảo, trình tấu, giữ giấy tờ chuẩn xác. Bản thể nghiêng về cẩn trọng từng câu chữ, hợp các vai biên tập, hành chính, pháp lý văn bản, viết lách trang trọng. Khi cùng cung với cát tinh, văn thư thành lực mềm — soạn thư hay, nói được lòng người. Khi đứng đơn độc thiếu phù tá, khí Kim dễ chuyển sang khô, từ ngữ chính xác mà thiếu hơi ấm; hoặc rơi vào trạng thái câu nệ tiểu tiết.",
    light_side:
      "Khi đắc thời, Tấu Thư biểu hiện thành người viết-nói khéo, soạn thư đúng tông, biên bản gọn gàng. Trong các tình huống cần văn bản chính thức — thư xin, biên bản, đơn từ — đều rõ và đúng. Có duyên với chữ nghĩa, làm việc với giấy tờ thấy thoải mái.",
    shadow_side:
      "Khi không đắc thời, Tấu Thư dễ chuyển sang câu nệ chữ nghĩa, đặt nguyên tắc trên hơi ấm. Có thể trở nên hình thức — viết đúng câu mà không chạm được người đọc. Trong tranh luận, dễ bám vào lời nói cụ thể thay vì hiểu ý người đối thoại.",
    brightness_notes: {},
    citation: null,
  },

  // ─────────────────────────── 3. Phi Liêm ───────────────────────────
  {
    name: "Phi Liêm",
    category: "adjective",
    ngu_hanh: "Dương Hỏa",
    archetype: "Sao bay lượn — gió đưa tin xa, tiểu nhân ngầm.",
    description:
      "Phi Liêm thuộc Dương Hỏa, đứng trong vòng Tướng Tinh và vòng Bác Sĩ. Khí của Phi Liêm là khí của tin tức bay xa: lan nhanh, không cần chứng kiến, đến nơi cần đến. Bản thể nghiêng về môi trường có dòng thông tin chuyển động — truyền thông, mạng lưới, tin đồn, kết nối từ xa. Khi cùng cung với cát tinh, khí Hỏa thành tiếng vang thuận — danh tiếng lan đúng người, tin tốt đến nhanh. Khi gặp sát tinh hoặc Hóa Kỵ, khí dễ chuyển sang tin đồn lệch, lời ra tiếng vào, có người ngầm gièm phía sau.",
    light_side:
      "Khi đắc thời, Phi Liêm biểu hiện thành người có tiếng vang nhẹ trong nhóm — được nhắc đến đúng lúc, có người trợ từ xa. Trong vai truyền thông, kết nối, làm việc liên tỉnh — khí Phi Liêm hợp dòng. Tin tốt đến nhanh, ít qua trung gian rườm.",
    shadow_side:
      "Khi không đắc thời, Phi Liêm dễ thành nguồn của tin đồn — có người nói xấu phía sau, tiếng vào tiếng ra không kiểm soát được. Có thể bị hiểu lầm vì lời truyền lệch tay. Trong môi trường nhiều người, dễ rơi vào trạng thái phải đỡ lời cho mình mà không biết lời từ đâu ra.",
    brightness_notes: {},
    citation: null,
  },

  // ─────────────────────────── 4. Hỉ Thần ───────────────────────────
  {
    name: "Hỉ Thần",
    category: "adjective",
    ngu_hanh: "Dương Hỏa",
    archetype: "Sao vui mừng — vị thần của tin vui, niềm hân hoan tròn đầy.",
    description:
      "Hỉ Thần thuộc Dương Hỏa, đứng trong vòng Tướng Tinh và vòng Bác Sĩ. Khác Thiên Hỷ ở chỗ Hỉ Thần thiên về niềm vui đến từ sự kiện chính thức — báo tin tốt, lễ nghi vui, công nhận xã hội — còn Thiên Hỷ thiên về duyên tình cảm. Khí của Hỉ Thần là khí ấm tự nhiên, không gượng. Bản thể hợp các môi trường có lễ vui, hoạt động ăn mừng, công bố thành quả. Khi cùng cung với cát tinh, khí vui thành dòng dài — tin vui đến đều, không khí gia đình ấm. Khi gặp sát tinh, khí có thể bị nén — vui ngắn rồi tắt, niềm vui không trọn vẹn.",
    light_side:
      "Khi đắc thời, Hỉ Thần biểu hiện thành người mang không khí vui đến nơi mình ở. Có duyên với các dịp lễ, công bố tin tốt. Trong gia đình tạo dòng vui hồn nhiên, không cần kịch bản. Đây là sao của niềm vui không cần lý do lớn.",
    shadow_side:
      "Khi không đắc thời, Hỉ Thần dễ chuyển sang vui bề ngoài che nội tâm chưa ổn. Có thể phụ thuộc vào sự kiện vui để giữ tâm trạng — khi không có lễ, không có tin tốt thì cảm thấy trống. Trong quan hệ, dễ chỉ giữ liên lạc khi vui, lùi khi có biến.",
    brightness_notes: {},
    citation: null,
  },

  // ─────────────────────────── 5. Bệnh Phù ───────────────────────────
  {
    name: "Bệnh Phù",
    category: "adjective",
    ngu_hanh: "Âm Thủy",
    archetype: "Sao thị phi — mệt mỏi nhẹ, suy giảm khí lực, chuyện rườm.",
    description:
      "Bệnh Phù thuộc Âm Thủy, đứng trong vòng Tướng Tinh và vòng Bác Sĩ. Khí của Bệnh Phù là khí của vai mệt nhẹ — bệnh nhỏ, thị phi vặt, chuyện lằng nhằng kéo dài. Không phải khí hung dữ mà là khí ám: không nguy nhưng làm chậm. Bản thể hợp đọc như tín hiệu cơ thể nhắc nghỉ ngơi, hoặc các chuyện nhỏ cần xử lý sớm trước khi tích thành lớn. Khi cùng cung với cát tinh, khí ám được giải — thị phi qua nhanh, mệt mỏi phục hồi đều. Khi gặp sát tinh hoặc Hóa Kỵ, khí ám tích lại — cảm giác kéo dài không rõ lý do, chuyện cũ lập lại.",
    light_side:
      "Khi đắc thời, Bệnh Phù biểu hiện như tín hiệu cơ thể nhắc nghỉ — biết lúc nào dừng lại, không ép sức quá mức. Trong nhóm, có khả năng phát hiện sớm các chuyện nhỏ rườm trước khi chúng tích thành lớn. Là sao của vai trò nhắc nhở chăm sóc bản thân.",
    shadow_side:
      "Khi không đắc thời, Bệnh Phù dễ chuyển sang trạng thái mệt mỏi không rõ lý do, kéo dài không khỏi hẳn. Có thể vướng thị phi vặt, lời ra tiếng vào trong nhóm nhỏ. Trong quan hệ, dễ rơi vào lằng nhằng cũ — chuyện đã giải quyết rồi vẫn quay lại.",
    brightness_notes: {},
    citation: null,
  },

  // ─────────────────────────── 6. Đại Hao ───────────────────────────
  {
    name: "Đại Hao",
    category: "adjective",
    ngu_hanh: "Dương Hỏa",
    archetype: "Sao tiêu hao lớn — pha chi lớn, thanh lý mạnh, đổi vòng.",
    description:
      "Đại Hao thuộc Dương Hỏa, đứng trong vòng Tướng Tinh và vòng Bác Sĩ. Khí của Đại Hao là khí của pha tiêu hao lớn — chi lớn, thanh lý mạnh, đổi vòng đời. Đây không phải khí hung dữ mà là pha tự nhiên: dòng chảy ra mạnh để dòng chảy vào sau đó có chỗ tụ. Bản thể hợp đọc như giai đoạn xả ra — bán tài sản cũ, kết thúc dự án dài, đầu tư lớn vào việc mới. Khi cùng cung với cát tinh, hao thành đầu tư có chiến lược — tiêu vì chuyển hóa. Khi gặp sát tinh hoặc Hóa Kỵ, hao chuyển sang chi không kiểm soát, mất mát đột ngột.",
    light_side:
      "Khi đắc thời, Đại Hao biểu hiện như khả năng dứt bỏ cái cũ để mở chỗ cho cái mới. Trong tài chính, biết đầu tư lớn đúng lúc — tiêu vì lý do rõ. Trong cảm xúc, có thể là pha kết thúc một quan hệ đã hết duyên một cách dứt khoát, không kéo lê.",
    shadow_side:
      "Khi không đắc thời, Đại Hao dễ chuyển sang chi không kiểm soát — tiền ra nhanh không có dòng vào tương xứng. Có thể là giai đoạn mất mát đột ngột, mất bạn, mất tài sản. Trong cảm xúc, dễ rơi vào trạng thái xả ra mà không thấy đáy.",
    brightness_notes: {},
    citation: null,
  },

  // ─────────────────────────── 7. Phục Binh ───────────────────────────
  {
    name: "Phục Binh",
    category: "adjective",
    ngu_hanh: "Âm Hỏa",
    archetype: "Sao lính ẩn — sức ngầm đợi thời, mai phục, đối thủ ẩn.",
    description:
      "Phục Binh thuộc Âm Hỏa, đứng trong vòng Tướng Tinh và vòng Bác Sĩ. Khí của Phục Binh là khí của vai lính nằm ẩn — không hiện trên mặt, đợi đúng lúc mới ra. Bản thể nghiêng về kế hoạch dài, hành động kín, hợp công việc cần kiên nhẫn và bí mật — nghiên cứu sâu, đầu tư dài hạn, thám hiểm, chiến lược ngầm. Khi cùng cung với cát tinh, sức ngầm thành lực dự trữ — đến lúc cần thì có. Khi gặp sát tinh, khí ngầm chuyển thành đối thủ kín — có người chống lại từ phía sau, hoặc bản thân rơi vào trạng thái cảnh giác quá mức, nghi ngờ người gần.",
    light_side:
      "Khi đắc thời, Phục Binh biểu hiện thành người biết đợi đúng lúc, có sức dự trữ ngầm. Trong nghề cần kiên nhẫn dài — nghiên cứu, đầu tư, kế hoạch nhiều năm — đều hợp. Có khả năng nhìn ra bước đi của người khác trước khi họ ra.",
    shadow_side:
      "Khi không đắc thời, Phục Binh dễ chuyển sang nghi ngờ — cảnh giác cả người không có ý xấu, sống trong thế phòng vệ. Có thể có đối thủ ngầm trong công việc, người chống từ phía sau. Trong quan hệ thân, khó cởi mở hết, luôn giữ một phần kín.",
    brightness_notes: {},
    citation: null,
  },

  // ─────────────────────────── 8. Quan Phù ───────────────────────────
  {
    name: "Quan Phù",
    category: "adjective",
    ngu_hanh: "Dương Hỏa",
    archetype: "Sao quan tụng — giấy tờ, lễ luật, ràng buộc xã hội chính thức.",
    description:
      "Quan Phù thuộc Dương Hỏa, đứng trong vòng Tướng Tinh và vòng Bác Sĩ. Khí của Quan Phù là khí của vai pháp-quan trong xã hội — giấy tờ chính thức, lễ luật, hợp đồng, ràng buộc xã hội rõ ràng. Khác Quan Phủ ở chỗ Quan Phù nhẹ hơn — thiên về thủ tục hành chính, công bố chính thức; Quan Phủ nặng hơn, nghiêng về kiện tụng và kỷ luật. Bản thể hợp đọc như giai đoạn cần xử lý giấy tờ chính thức — đăng ký, ký kết, chứng nhận. Khi cùng cát tinh, khí thành công nhận xã hội đúng thời. Khi gặp sát tinh, khí chuyển thành rườm rà thủ tục, vướng giấy tờ kéo dài.",
    light_side:
      "Khi đắc thời, Quan Phù biểu hiện như giai đoạn được công nhận chính thức — bằng cấp, chức vụ, hợp đồng quan trọng đến đúng lúc. Trong công việc liên quan luật, hành chính, quan hệ với cơ quan — đều hợp. Là sao của vai trò có cấu trúc rõ trong xã hội.",
    shadow_side:
      "Khi không đắc thời, Quan Phù dễ chuyển sang vướng thủ tục — giấy tờ kéo dài, gặp người trong cơ quan khó chịu. Có thể bị ràng buộc bởi cam kết cũ chưa giải quyết được. Trong quan hệ, dễ rơi vào trạng thái đặt nguyên tắc trên hơi ấm.",
    brightness_notes: {},
    citation: null,
  },

  // ─────────────────────────── 9. Tiểu Hao ───────────────────────────
  {
    name: "Tiểu Hao",
    category: "adjective",
    ngu_hanh: "Âm Hỏa",
    archetype: "Sao tiêu hao nhỏ — rò rỉ chậm, chi vặt tích lũy.",
    description:
      "Tiểu Hao thuộc Âm Hỏa, đứng trong vòng Tướng Tinh và vòng Bác Sĩ. Khí của Tiểu Hao là khí của pha tiêu hao nhỏ — rò rỉ chậm, chi vặt tích lũy, hao tổn không thấy ngay. Khác Đại Hao ở chỗ Tiểu Hao không xả lớn mà nhỏ giọt — kiểu chi tiêu vặt, năng lượng tản nhẹ, thời gian lãng phí từng chút. Bản thể hợp đọc như tín hiệu nhắc kiểm tra ngân sách, kiểm tra thói quen tiêu. Khi cùng cát tinh, hao chuyển thành chi tiêu hợp lý cho việc nhỏ cần thiết — lớp học, đồ dùng, chăm sóc. Khi gặp sát tinh, hao chuyển thành rò rỉ không kiểm soát, tiền vào không thấy đi đâu.",
    light_side:
      "Khi đắc thời, Tiểu Hao biểu hiện như khả năng nhận ra điểm rò rỉ trong dòng tài chính hoặc năng lượng. Là sao của thói quen kiểm soát tốt — biết đâu là chi cần, đâu là chi vặt. Trong nhóm có vai trò nhắc kiểm tra chi tiết.",
    shadow_side:
      "Khi không đắc thời, Tiểu Hao dễ chuyển sang trạng thái mất tiền vặt liên tục — không thấy đi đâu. Năng lượng tản đều — làm nhiều việc nhỏ mà không thấy thành quả lớn. Trong cảm xúc, dễ rơi vào trạng thái tiêu hao tinh thần qua các va chạm vặt.",
    brightness_notes: {},
    citation: null,
  },

  // ─────────────────────────── 10. Quan Phủ ───────────────────────────
  {
    name: "Quan Phủ",
    category: "adjective",
    ngu_hanh: "Dương Hỏa",
    archetype: "Sao quan ngục — công đường, kỷ luật chính thức, kiện tụng.",
    description:
      "Quan Phủ thuộc Dương Hỏa, đứng trong vòng Tướng Tinh và vòng Bác Sĩ. Khí của Quan Phủ là khí của vai công đường — kỷ luật chính thức, kiện tụng, lễ luật ràng buộc nặng hơn Quan Phù. Bản thể hợp đọc như giai đoạn có việc chính thức cần xử lý — kiện cáo, hợp đồng lớn, kỷ luật trong tổ chức. Khi cùng cát tinh và đứng đúng thời, khí công đường thành lực bảo vệ — luật đứng về phía bản thể, được cơ quan công nhận. Khi gặp sát tinh hoặc Hóa Kỵ, khí có thể chuyển sang vướng kiện tụng kéo dài, gặp người cứng nhắc trong cơ quan, kỷ luật bị siết.",
    light_side:
      "Khi đắc thời, Quan Phủ biểu hiện như khả năng đứng đúng phía luật — quyền lợi được bảo vệ chính thức, hợp đồng quan trọng được công nhận. Trong công việc liên quan tư pháp, quản trị tổ chức, kỷ luật — đều hợp. Là sao của vai trò trong cấu trúc chính thống.",
    shadow_side:
      "Khi không đắc thời, Quan Phủ dễ chuyển sang vướng kiện tụng — bị kiện hoặc phải kiện, va chạm với cơ quan. Có thể gặp người cứng nhắc trong tổ chức, bị siết kỷ luật. Trong quan hệ, dễ đặt lễ luật cao hơn linh hoạt, biến tình thân thành hợp đồng.",
    brightness_notes: {},
    citation: null,
  },

  // ─────────────────────────── 11. Thanh Long ───────────────────────────
  {
    name: "Thanh Long",
    category: "adjective",
    ngu_hanh: "Dương Mộc",
    archetype: "Sao long mạch — sinh khí mới, khởi đầu hứa hẹn, dòng chảy thuận.",
    description:
      "Thanh Long thuộc Dương Mộc, đứng trong vòng Bác Sĩ. Khí của Thanh Long là khí của rồng xanh trên long mạch — sinh khí tươi mới, khởi đầu thuận, dòng chảy có hướng đi lên. Bản thể hợp đọc như giai đoạn có dự án mới có triển vọng, người mới đến đúng lúc, không khí xung quanh tươi mở. Khi cùng cát tinh, khí Mộc thành dòng dài — sinh khí kéo dài, không tắt sớm. Khi gặp sát tinh hoặc Hóa Kỵ, khí có thể chuyển sang khởi đầu mạnh nhưng đuối giữa chừng, hoặc dòng chảy bị bẻ hướng giữa kỳ.",
    light_side:
      "Khi đắc thời, Thanh Long biểu hiện như giai đoạn có sinh khí mới — dự án khởi đầu thuận, người trợ đến đúng thời. Trong công việc, có cảm giác mọi việc đang đi đúng hướng, không phải gồng. Là sao của vai trò mở đầu — khởi xướng, đặt nền móng.",
    shadow_side:
      "Khi không đắc thời, Thanh Long dễ chuyển sang khởi đầu hứng khởi mà đuối giữa chừng — bắt đầu nhiều, hoàn thành ít. Có thể có cảm giác mọi việc đang đi rồi tự nhiên dừng. Trong quan hệ, dễ kết bạn nhanh nhưng giữ liên lạc kém.",
    brightness_notes: {},
    citation: null,
  },
];

// ────────────────────────────────────────────────────────────────────────────
// validation — voice/length sanity checks before live write
// ────────────────────────────────────────────────────────────────────────────

const BANNED_PROSE = [
  "tinh diệu",
  "chính diệu",
  "phụ diệu",
  "tạp diệu",
  "phận mệnh",
  "đăng đàn",
  "lạc hãm tột",
  "miếu địa",
  "hãm địa",
  "vượng địa",
  "đắc địa",
  "cấu hình",
  "theo phái việt",
  "theo phái nam",
  "phái bắc",
  "phái trung",
];

const PHI_HOA_BANNED_PATTERNS: RegExp[] = [
  /Hóa\s+(Lộc|Quyền|Khoa|Kỵ)[^.]*\b(bay vào|đáp xuống|rơi vào)\b/i,
  /\b(bay vào|đáp xuống|rơi vào)\b[^.]*Hóa\s+(Lộc|Quyền|Khoa|Kỵ)/i,
];

// "Hợp X / Không hợp Y" partner-specific banned (voice-guide §2.1.3 + star nature rule)
const PARTNER_BANNED_PATTERNS: RegExp[] = [
  /\bHợp\s+đồng cung\b/i,
  /\bKhông hợp\s+gặp\b/i,
];

function wordCount(s: string): number {
  return s.trim().split(/\s+/).length;
}

function validateStar(s: StarRecord): string[] {
  const issues: string[] = [];
  const desc = s.description;
  const lite = s.light_side;
  const shdw = s.shadow_side;
  const all = `${desc}\n${lite}\n${shdw}`.toLowerCase();

  for (const banned of BANNED_PROSE) {
    if (all.includes(banned.toLowerCase())) {
      issues.push(`prose chứa "${banned}"`);
    }
  }
  for (const pat of PHI_HOA_BANNED_PATTERNS) {
    if (pat.test(`${desc}\n${lite}\n${shdw}`)) {
      issues.push(`phi hóa context dùng động từ casual (cần nhập/xuất)`);
    }
  }
  for (const pat of PARTNER_BANNED_PATTERNS) {
    if (pat.test(`${desc}\n${lite}\n${shdw}`)) {
      issues.push(`partner-specific "Hợp/Không hợp" leak — cấm theo voice-guide §2.1.3`);
    }
  }
  // English check
  const englishLeak = /\b(focus|level|frame|layer|vibe|energy|pattern|insight|share|deep ?dive)\b/i;
  if (englishLeak.test(all)) issues.push(`English leak detected`);

  // length checks
  const dw = wordCount(desc);
  if (dw < 70 || dw > 145) issues.push(`description ${dw} từ (target 80-130, soft 70-145)`);
  const lw = wordCount(lite);
  if (lw < 35 || lw > 90) issues.push(`light_side ${lw} từ (target 40-80, soft 35-90)`);
  const sw = wordCount(shdw);
  if (sw < 35 || sw > 90) issues.push(`shadow_side ${sw} từ (target 40-80, soft 35-90)`);

  // brightness shape: must be empty {} for vòng stars (NO brightness state)
  const bnKeys = Object.keys(s.brightness_notes ?? {});
  if (bnKeys.length !== 0) {
    issues.push(`brightness_notes phải là {} cho vòng-stars (có ${bnKeys.length} keys)`);
  }

  // closing question detection
  for (const text of [desc, lite, shdw]) {
    const last = text.trim().slice(-1);
    if (last === "?") issues.push(`đoạn kết thúc bằng dấu hỏi`);
  }

  return issues;
}

// ────────────────────────────────────────────────────────────────────────────
// runner
// ────────────────────────────────────────────────────────────────────────────

(async () => {
  console.log("─".repeat(72));
  console.log(`Migration 047 — C5b vòng Tướng Tinh + Bác Sĩ × Nam Phái — ${STARS.length} stars`);
  console.log(`Mode: ${DRY_RUN ? "DRY-RUN (no DB write)" : "LIVE (UPSERT will execute)"}`);
  console.log("─".repeat(72));

  // 1. validate offline
  let validationErrors = 0;
  for (const s of STARS) {
    const issues = validateStar(s);
    if (issues.length) {
      validationErrors++;
      console.log(`  ✗ ${s.name}:`);
      issues.forEach((i) => console.log(`      · ${i}`));
    }
  }
  if (validationErrors > 0) {
    console.log(`─`.repeat(72));
    console.log(`✗ Validation failed: ${validationErrors} stars có issue. Aborting.`);
    process.exit(1);
  }
  console.log(`✓ Validation OK — all ${STARS.length} stars pass voice/length/shape checks.`);
  console.log("─".repeat(72));

  // 2. word count summary
  console.log("Word counts (description / light / shadow):");
  for (const s of STARS) {
    console.log(
      `  ${s.name.padEnd(14)} ${String(wordCount(s.description)).padStart(3)}w / ${String(wordCount(s.light_side)).padStart(3)}w / ${String(wordCount(s.shadow_side)).padStart(3)}w`,
    );
  }
  console.log("─".repeat(72));

  // 3. dry-run preview
  if (DRY_RUN) {
    const samples = ["Tướng Quân", "Phi Liêm", "Đại Hao"];
    for (const sname of samples) {
      const sample = STARS.find((s) => s.name === sname);
      if (!sample) continue;
      console.log(`SAMPLE OUTPUT — ${sample.name}:`);
      console.log("─".repeat(72));
      console.log(`name:              ${sample.name}`);
      console.log(`category:          ${sample.category}`);
      console.log(`ngu_hanh:          ${sample.ngu_hanh}`);
      console.log(`archetype:         ${sample.archetype}`);
      console.log(`description:       (${wordCount(sample.description)} từ)`);
      console.log(`  ${sample.description}`);
      console.log(`light_side:        (${wordCount(sample.light_side)} từ)`);
      console.log(`  ${sample.light_side}`);
      console.log(`shadow_side:       (${wordCount(sample.shadow_side)} từ)`);
      console.log(`  ${sample.shadow_side}`);
      console.log(`brightness_notes:  ${JSON.stringify(sample.brightness_notes)}`);
      console.log(`citation:          ${JSON.stringify(sample.citation)}`);
      console.log("─".repeat(72));
    }
  }

  // 4. live BEFORE state
  const sb = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!,
    { auth: { persistSession: false } },
  );

  const names = STARS.map((s) => s.name);
  const beforeRes = await sb
    .from("tuvi_stars")
    .select("name, phai_authority, authored_by, description, last_authored_at")
    .in("name", names);
  if (beforeRes.error) {
    console.error("Read BEFORE failed:", JSON.stringify(beforeRes.error, null, 2));
    process.exit(1);
  }
  const beforeMap = new Map((beforeRes.data ?? []).map((r) => [r.name, r]));
  console.log(`BEFORE state (${beforeRes.data?.length ?? 0}/${names.length} rows found):`);
  for (const n of names) {
    const r = beforeMap.get(n);
    if (!r) {
      console.log(`  ✗ ${n.padEnd(14)} — NOT FOUND in tuvi_stars (will be SKIPPED — no INSERT per spec)`);
    } else {
      const dlen = r.description?.length ?? 0;
      console.log(
        `  · ${n.padEnd(14)} phai=${r.phai_authority ?? "null"} authored_by=${r.authored_by ?? "null"} desc=${dlen}ch`,
      );
    }
  }
  console.log("─".repeat(72));

  if (DRY_RUN) {
    console.log("DRY-RUN — skipping UPSERT.");
    console.log("To apply live:");
    console.log("  npx tsx scripts/apply-migration-047-c5b-vong-tuong-bac-si-nam-phai.ts");
    return;
  }

  // 5. UPSERT — only stars that exist (anti-pattern: don't INSERT new)
  const existingNames = new Set((beforeRes.data ?? []).map((r) => r.name));
  const skipped = STARS.filter((s) => !existingNames.has(s.name)).map((s) => s.name);
  if (skipped.length) {
    console.log(`Skipping ${skipped.length} star(s) not in DB: ${skipped.join(", ")}`);
  }
  const toUpsert = STARS.filter((s) => existingNames.has(s.name));

  const now = new Date().toISOString();
  const rows = toUpsert.map((s) => ({
    name: s.name,
    category: s.category,
    ngu_hanh: s.ngu_hanh,
    archetype: s.archetype,
    description: s.description,
    light_side: s.light_side,
    shadow_side: s.shadow_side,
    brightness_notes: s.brightness_notes,
    citation: s.citation,
    phai_authority: "thai_thu_lang",
    viet_source: "Tử Vi Đẩu Số Tân Biên — Thái Thứ Lang",
    last_authored_at: now,
    authored_by: "claude-code-agent-c5b",
  }));

  const up = await sb.from("tuvi_stars").upsert(rows, { onConflict: "name" });
  if (up.error) {
    console.error("UPSERT failed:", JSON.stringify(up.error, null, 2));
    process.exit(1);
  }
  console.log(`✓ UPSERT applied — ${rows.length} rows.`);
  console.log("─".repeat(72));

  // 6. AFTER state
  const afterRes = await sb
    .from("tuvi_stars")
    .select("name, phai_authority, authored_by, description, last_authored_at")
    .in("name", rows.map((r) => r.name));
  if (afterRes.error) {
    console.error("Read AFTER failed:", JSON.stringify(afterRes.error, null, 2));
    process.exit(1);
  }

  console.log(`AFTER state:`);
  let allOk = true;
  for (const r of afterRes.data ?? []) {
    const ok =
      r.phai_authority === "thai_thu_lang" && r.authored_by === "claude-code-agent-c5b";
    if (!ok) allOk = false;
    console.log(
      `  ${ok ? "✓" : "✗"} ${r.name.padEnd(14)} phai=${r.phai_authority} authored_by=${r.authored_by} desc=${r.description?.length ?? 0}ch`,
    );
  }
  console.log("─".repeat(72));
  if (allOk && (afterRes.data?.length ?? 0) === rows.length) {
    console.log(`✓ Migration 047 complete — all ${rows.length} vòng-stars rewritten, phai=thai_thu_lang.`);
  } else {
    console.log(`✗ AFTER check failed — see above.`);
    process.exit(1);
  }
})();
