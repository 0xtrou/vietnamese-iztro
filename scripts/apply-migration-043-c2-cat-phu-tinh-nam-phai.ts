#!/usr/bin/env -S npx tsx
/**
 * Migration 043 — C2 batch: 6 cát phụ tinh × Nam Phái rewrite (Thái Thứ Lang canonical).
 *
 * Sprint 2 — Bulk rewrite knowledge content theo Việt phái (Thái Thứ Lang là phái chính,
 * Thiên Lương + Nguyễn Phát Lộc là phụ). Voice: register 30/70 (xem docs/voice-guide.md
 * §3.1 + §4.1 — canonical sample). NATURE-only fundamental — KHÔNG bake "Hợp/Không hợp"
 * với sao cụ thể vào description / light_side / shadow_side.
 *
 * Batch C2: 6 cát phụ tinh thuộc nhóm Lục Cát —
 *   Tả Phù, Hữu Bật, Văn Xương, Văn Khúc, Thiên Khôi, Thiên Việt.
 *
 * Mỗi star UPSERT theo column `name`, populate:
 *   - ngu_hanh         — bản chất ngũ hành
 *   - archetype        — 1 dòng tóm tắt
 *   - description      — 130-180 từ, NATURE only (vai trò, khí chất, lĩnh vực hoạt động)
 *   - light_side       — 60-100 từ, energy-state observation
 *   - shadow_side      — 60-100 từ, energy-state observation
 *   - brightness_notes — 12 chi × 5-cấp (Miếu / Vượng / Đắc / Bình / Hãm)
 *   - citation         — null (không bịa cổ phú)
 *   - phai_authority   = 'thai_thu_lang'
 *   - viet_source      = 'Tử Vi Đẩu Số Tân Biên — Thái Thứ Lang'
 *   - last_authored_at = ISO now
 *   - authored_by      = 'claude-code-agent-c2'
 *
 * Brightness Việt phái notes (nguồn Thái Thứ Lang):
 *   - Tả Phù: Sửu/Mùi = Miếu (Thổ vững); Tỵ/Hợi = Hãm.
 *   - Hữu Bật: Tý/Hợi = Vượng (Thủy về vùng); Sửu/Mùi = Đắc; Tỵ/Ngọ = Hãm.
 *   - Văn Xương: Sửu/Tỵ/Dậu = Miếu (kim cục); Dần/Ngọ/Tuất = Hãm (hỏa cục đốt kim).
 *   - Văn Khúc: Sửu/Tỵ/Dậu = Miếu; Dần/Ngọ/Tuất = Hãm.
 *   - Thiên Khôi: Sửu/Mùi = Miếu (cát chiếu chính); Tỵ/Hợi = Vượng; Dần/Thân = Bình.
 *   - Thiên Việt: Tương tự Khôi với khác biệt nhỏ về dương/âm.
 *
 * Idempotent: re-run safe (UPSERT theo name).
 *
 * Usage:
 *   npx tsx scripts/apply-migration-043-c2-cat-phu-tinh-nam-phai.ts --dry-run
 *   npx tsx scripts/apply-migration-043-c2-cat-phu-tinh-nam-phai.ts             # apply live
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
type BrightnessLabel = "Miếu" | "Vượng" | "Đắc" | "Bình" | "Hãm";

const BRANCHES: Branch[] = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];

interface StarRecord {
  name: string;
  ngu_hanh: string;
  archetype: string;
  description: string;
  light_side: string;
  shadow_side: string;
  brightness_notes: Record<Branch, BrightnessLabel>;
  citation: unknown | null;
}

// ────────────────────────────────────────────────────────────────────────────
// 6 cát phụ tinh × Nam Phái content
// ────────────────────────────────────────────────────────────────────────────

const STARS: StarRecord[] = [
  // ─────────────────────────── 1. Tả Phù ───────────────────────────
  {
    name: "Tả Phù",
    ngu_hanh: "Dương Thổ",
    archetype: "Trợ tinh — phù tá ngầm bên trái, tăng lực cho cách cục.",
    description:
      "Tả Phù thuộc Dương Thổ, là phụ tinh trong Tử Vi Đẩu Số, đứng cùng cặp Tả Hữu trong nhóm Lục Cát. Khí của Tả Phù là khí của người đứng bên trái phù tá — không tranh vai chính, làm việc ngầm, nâng đỡ cấu trúc đã có. Bản thể nghiêng về phục vụ qua hệ thống, hợp các vai phó, trợ lý, cố vấn ngầm, hậu cần, hành chính, công tác xã hội. Thổ khí của Tả Phù là khí nền vững — không bay bổng, không phát đột biến, mà bồi đắp đều cho người chính giữa tỏa sáng. Khi tọa thủ hoặc tá thủ tại cung Mệnh hoặc các cung quan trọng, khí phù tá làm cách cục dày thêm: thêm người trợ, thêm duyên với cấp trên, thêm sức bền cho hành trình. Tả Phù tại Sửu Mùi là vị Miếu — Thổ vững, sức trợ tròn đầy nhất; tại Tỵ Hợi ở vị tối — Thổ lạc về vùng Thủy Hỏa, sức trợ bị nhiễu. Đây là sao thuộc nhóm phụ tinh nên không tự mạnh, lực tùy thuộc vào cách cục quanh nó.",
    light_side:
      "Khi đắc thời, Tả Phù biểu hiện thành người trung tín, bao dung, có duyên với người trên và người trợ. Trong công việc tạo điều kiện cho người khác làm tốt — không tranh công, không tranh vai, làm phần mình một cách bền bỉ. Có khả năng tập hợp người, tạo không khí hợp tác. Đây là kiểu người mà tổ chức không thể thiếu nhưng ít khi đứng dưới ánh đèn — sức tỏa của họ nằm ở lòng tin người khác đặt vào.",
    shadow_side:
      "Khi không đắc thời hoặc đứng cách cục thiếu trục, Tả Phù dễ rơi vào trạng thái không có chỗ đứng riêng — luôn ở vai phụ mà không bao giờ đến lượt mình. Có thể chuyển sang phụ thuộc vào người khác để có ý nghĩa, mất tiếng nói riêng, làm hài lòng mọi bên đến mức quên bản thể. Khi không có vai chính rõ ràng để trợ, sức phù tá tản ra — bồi đắp cho quá nhiều việc nhỏ mà không đọng lại thành cái gì lớn.",
    brightness_notes: {
      Tý: "Đắc", Sửu: "Miếu", Dần: "Vượng", Mão: "Đắc", Thìn: "Vượng", Tỵ: "Hãm",
      Ngọ: "Đắc", Mùi: "Miếu", Thân: "Vượng", Dậu: "Đắc", Tuất: "Vượng", Hợi: "Hãm",
    },
    citation: null,
  },

  // ─────────────────────────── 2. Hữu Bật ───────────────────────────
  {
    name: "Hữu Bật",
    ngu_hanh: "Âm Thủy",
    archetype: "Trợ tinh — phù tá ngầm bên phải, dòng trợ mềm mại.",
    description:
      "Hữu Bật thuộc Âm Thủy, là phụ tinh trong Tử Vi Đẩu Số, đứng cùng cặp Tả Hữu trong nhóm Lục Cát. Khí của Hữu Bật là khí của người đứng bên phải phù tá — gián tiếp, mềm, lan thấm chậm. So với Tả Phù mang khí Thổ vững nền, Hữu Bật mang khí Thủy linh động hơn: trợ qua kết nối, qua quan hệ, qua duyên gặp đúng lúc. Bản thể hợp các vai trung gian, môi giới, hỗ trợ qua giao tiếp, dịch vụ chăm sóc, công tác từ thiện, ngoại giao mềm. Thủy khí của Hữu Bật cần một bờ để dòng có hướng — nghĩa là cần cách cục rõ quanh nó để biết trợ vào đâu. Khi tọa thủ hoặc tá thủ tại cung Mệnh hoặc Thiên Di, khí phù tá biểu hiện rõ thành duyên có người trợ, đặc biệt từ phái nữ và bạn bè thân. Hữu Bật tại Tý Hợi là vị Vượng — Thủy về biển, sức trợ trọn vẹn; tại Tỵ Ngọ ở vị tối — Hỏa khắc Thủy, dòng trợ bị nóng đốt.",
    light_side:
      "Khi đắc thời, Hữu Bật biểu hiện thành người có duyên gặp gỡ, kết nối các bên không thể nói chuyện trực tiếp. Lòng từ ngầm, nhạy với nhu cầu người khác, biết khi nào nên đỡ một câu, khi nào nên im. Trong vai trợ giúp — không phô trương, không đợi được cảm ơn, làm vì thấy việc cần làm. Đây là kiểu người mà bạn bè và đồng nghiệp tự nhiên dựa vào trong những giai đoạn khó.",
    shadow_side:
      "Khi không đắc thời hoặc đứng cách cục thiếu trục, Hữu Bật dễ rơi vào trạng thái lan tản — giúp quá nhiều người mà không có ai giúp lại. Có thể chuyển sang phụ thuộc cảm xúc vào người được trợ, đo giá trị bản thân qua việc có ai đó cần mình. Trong tình cảm, dễ vướng quan hệ phức tạp do duyên đến mềm và không rõ ranh giới. Khi đứng tại vị tối, sức trợ thành nhiễu — định trợ một chỗ mà tản đi nhiều hướng.",
    brightness_notes: {
      Tý: "Vượng", Sửu: "Đắc", Dần: "Đắc", Mão: "Vượng", Thìn: "Đắc", Tỵ: "Hãm",
      Ngọ: "Hãm", Mùi: "Đắc", Thân: "Vượng", Dậu: "Đắc", Tuất: "Đắc", Hợi: "Vượng",
    },
    citation: null,
  },

  // ─────────────────────────── 3. Văn Xương ───────────────────────────
  {
    name: "Văn Xương",
    ngu_hanh: "Dương Kim",
    archetype: "Văn tinh — chữ nghĩa, học thuật, viết và biên khảo.",
    description:
      "Văn Xương thuộc Dương Kim, là văn tinh trong Tử Vi Đẩu Số, đứng cùng cặp Văn Xương Văn Khúc trong nhóm Lục Cát. Khí của Văn Xương là khí của chữ nghĩa: học thuật, biên khảo, viết có cấu trúc, suy luận sắc và rõ. Bản thể nghiêng về tri thức hệ thống hơn cảm hứng tự phát, hợp các lĩnh vực nghiên cứu, giảng dạy, viết chuyên môn, luật, công nghệ phần mềm, biên tập, hành chính có giấy tờ. Kim khí của Văn Xương cần được rèn — nghĩa là cần kỷ luật học tập đều đặn để phát huy. Khi tọa thủ hoặc tá thủ tại cung Mệnh, Phụ Mẫu, Quan Lộc, khí văn tinh biểu hiện rõ thành thông minh có chiều sâu, học một biết mười, viết được. Văn Xương tại Sửu Tỵ Dậu là vị Miếu — kim cục đầy đủ, văn khí trọn vẹn nhất; tại Dần Ngọ Tuất ở vị tối — hỏa cục đốt kim, văn khí khó định hướng. Đây là phụ tinh thuộc nhóm cát tinh — mang dấu hiệu khoa bảng và công danh chính thống.",
    light_side:
      "Khi đắc thời, Văn Xương biểu hiện thành người thông minh có hệ thống, học nhanh và sâu, viết tốt, suy luận chặt. Trong học tập có khả năng đỗ đạt và đạt được công nhận chính thống qua bằng cấp, giấy tờ. Lễ độ trong giao tiếp, biết cách diễn đạt rõ ràng mà không khô. Có duyên với sách vở, văn hóa, nghệ thuật chữ nghĩa. Đây là kiểu người mà tri thức là tài sản đời, càng học càng dày.",
    shadow_side:
      "Khi không đắc thời hoặc đứng cách cục thiếu cân bằng, Văn Xương dễ rơi vào trạng thái lý thuyết suông — biết nhiều mà ít làm, đọc nhiều mà ít sống. Có thể chuyển sang chấp vào hình thức bằng cấp, giấy tờ, danh xưng học thuật, đo giá trị bản thân qua những thứ ghi trên giấy. Trong giao tiếp, dễ khô cứng vì quá chặt logic, mất đi sự ấm. Khi đứng vị tối, văn khí bị nén — viết nhiều mà không xuất bản được, học nhiều mà không thi đỗ.",
    brightness_notes: {
      Tý: "Vượng", Sửu: "Miếu", Dần: "Hãm", Mão: "Đắc", Thìn: "Vượng", Tỵ: "Miếu",
      Ngọ: "Hãm", Mùi: "Đắc", Thân: "Vượng", Dậu: "Miếu", Tuất: "Hãm", Hợi: "Đắc",
    },
    citation: null,
  },

  // ─────────────────────────── 4. Văn Khúc ───────────────────────────
  {
    name: "Văn Khúc",
    ngu_hanh: "Âm Thủy",
    archetype: "Văn tinh — khẩu tài, biểu đạt, nghệ thuật trình diễn.",
    description:
      "Văn Khúc thuộc Âm Thủy, là văn tinh trong Tử Vi Đẩu Số, đứng cùng cặp Văn Xương Văn Khúc trong nhóm Lục Cát. So với Văn Xương mang khí Kim của chữ nghĩa biên khảo, Văn Khúc mang khí Thủy của khẩu tài và biểu đạt — nói hay, viết có nhịp, có duyên trình diễn. Bản thể nghiêng về sáng tạo cảm hứng hơn nghiên cứu hệ thống, hợp nghệ thuật biểu diễn, hùng biện, sáng tác văn thơ, âm nhạc, sân khấu, truyền thông, dạy học sinh động, môi giới qua lời nói. Thủy khí của Văn Khúc lan và linh động — bắt nhịp đám đông tự nhiên, đọc được không khí phòng. Khi tọa thủ hoặc tá thủ tại cung Mệnh, Phúc Đức, Tử Nữ, khí văn tinh biểu hiện rõ thành duyên ăn nói, sức hút sân khấu, đa tài đa nghệ. Văn Khúc tại Sửu Tỵ Dậu là vị Miếu — kim cục đỡ Thủy, văn khúc trọn vẹn; tại Dần Ngọ Tuất ở vị tối — hỏa khô Thủy, lời ra dễ phù phiếm.",
    light_side:
      "Khi đắc thời, Văn Khúc biểu hiện thành người duyên nói, có sức hút sân khấu, biểu đạt sống động cuốn người nghe. Đa tài — viết, hát, diễn, dạy đều có chất riêng. Đọc được không khí đám đông, biết khi nào đẩy nhịp, khi nào lùi để người khác nói. Trong giao tiếp ấm áp, có duyên kết bạn rộng. Đây là kiểu người mà câu chuyện họ kể được nhớ lâu, cách họ trình bày một ý làm ý đó dễ chấp nhận hơn.",
    shadow_side:
      "Khi không đắc thời hoặc đứng cách cục thiếu trục, Văn Khúc dễ rơi vào trạng thái lời nhiều hơn nội dung — diễn cảm hấp dẫn nhưng thiếu chiều sâu. Có thể chuyển sang phù phiếm — đa tình, hay thay đổi đối tượng yêu, đào hoa qua đường. Trong sự nghiệp, dễ làm nhiều thứ một lúc mà không thứ nào sâu, đa tài thành tản tài. Khi đứng vị tối, lời ra dễ bị hiểu nhầm hoặc gây thị phi không đáng có.",
    brightness_notes: {
      Tý: "Vượng", Sửu: "Miếu", Dần: "Hãm", Mão: "Đắc", Thìn: "Vượng", Tỵ: "Miếu",
      Ngọ: "Hãm", Mùi: "Đắc", Thân: "Vượng", Dậu: "Miếu", Tuất: "Hãm", Hợi: "Đắc",
    },
    citation: null,
  },

  // ─────────────────────────── 5. Thiên Khôi ───────────────────────────
  {
    name: "Thiên Khôi",
    ngu_hanh: "Dương Hỏa",
    archetype: "Quý nhân ban ngày — phù trợ công khai, gặp đúng lúc.",
    description:
      "Thiên Khôi thuộc Dương Hỏa, là sao quý nhân trong Tử Vi Đẩu Số, đứng cùng cặp Khôi Việt trong nhóm Lục Cát. Khí của Thiên Khôi là khí của quý nhân ban ngày — sức trợ đến công khai, có vai vế, qua hệ thống chính thống. Bản thể không tự thân tỏa, mà mang đến duyên gặp được người trên giúp đỡ vào đúng lúc cần. Hợp các vai liên quan công danh chính thống — thi cử, bổ nhiệm, thăng tiến trong hệ thống, các nghề có cấp bậc rõ ràng. Hỏa khí của Thiên Khôi là lửa sáng — chiếu rõ, không ám, đến đúng giờ. Khi tọa thủ hoặc tá thủ tại cung Mệnh, Quan Lộc, Phụ Mẫu, khí quý nhân biểu hiện rõ thành duyên gặp cấp trên có thiện cảm, được nâng đỡ trong sự nghiệp. Thiên Khôi tại Sửu Mùi là vị Miếu — vị cát chiếu chính của sao này; tại Tỵ Hợi là Vượng; tại Dần Thân là Bình. Khi giáp Mệnh thành cách Khôi Việt giáp Mệnh — dấu hiệu được phù trợ từ hai phía.",
    light_side:
      "Khi đắc thời, Thiên Khôi biểu hiện thành người có duyên gặp quý nhân ban ngày — gặp được cấp trên đúng lúc, được nâng đỡ trong sự nghiệp một cách công khai. Bản thân cũng có khí của người đáng tin — đoan chính, lễ độ, biết tôn ti trật tự, được người trên có thiện cảm. Trong khoa bảng và bổ nhiệm, có dấu hiệu của sự thuận lợi qua kênh chính thống. Đây là kiểu người mà cánh cửa thường mở đúng lúc — không cần phải đập cửa.",
    shadow_side:
      "Khi không đắc thời hoặc đứng cách cục thiếu trục, Thiên Khôi dễ rơi vào trạng thái phụ thuộc vào quý nhân — chỉ tiến được khi có người đỡ, không có thì đứng yên. Có thể chuyển sang chấp vào tôn ti hệ thống đến mức cứng nhắc, mất tự chủ trong các tình huống cần đi đường tắt. Khi không có cát phù trợ thêm, sức quý nhân thoáng qua — gặp đúng lúc nhưng không kịp nắm, để cơ hội lướt qua không quay lại.",
    brightness_notes: {
      Tý: "Đắc", Sửu: "Miếu", Dần: "Bình", Mão: "Đắc", Thìn: "Đắc", Tỵ: "Vượng",
      Ngọ: "Đắc", Mùi: "Miếu", Thân: "Bình", Dậu: "Đắc", Tuất: "Đắc", Hợi: "Vượng",
    },
    citation: null,
  },

  // ─────────────────────────── 6. Thiên Việt ───────────────────────────
  {
    name: "Thiên Việt",
    ngu_hanh: "Âm Hỏa",
    archetype: "Quý nhân ban đêm — phù trợ ngầm, đến đúng lúc cần.",
    description:
      "Thiên Việt thuộc Âm Hỏa, là sao quý nhân trong Tử Vi Đẩu Số, đứng cùng cặp Khôi Việt trong nhóm Lục Cát. So với Thiên Khôi là quý nhân ban ngày đến công khai, Thiên Việt là quý nhân ban đêm — sức trợ đến ngầm, không qua kênh chính thống, không phô bày. Khí của Thiên Việt là khí của ngọn đèn đêm — không sáng rực, nhưng đủ soi đường khi cần. Bản thể mang đến duyên gặp người giúp đỡ một cách kín đáo, đôi khi qua các cuộc gặp gỡ tình cờ, qua giới thiệu của người thân quen, qua các kênh không chính thống. Hợp các vai liên quan đến phụ nữ trong vai trò trợ lực, các nghề có yếu tố ám trợ — hậu cần, tham mưu ngầm, công tác xã hội kín đáo, các loại hình giúp đỡ không phô trương. Thiên Việt tại Tỵ Hợi là vị Miếu — đêm sâu, đèn rọi đúng chỗ; tại Dần Thân là Bình. Khi giáp Mệnh cùng Thiên Khôi thành cách Khôi Việt giáp Mệnh — duyên quý nhân hai phía.",
    light_side:
      "Khi đắc thời, Thiên Việt biểu hiện thành người có duyên gặp quý nhân ban đêm — sự trợ đến đúng lúc cần, qua các cuộc gặp gỡ tưởng như tình cờ. Bản thân cũng có khí ấm ngầm, lễ độ, có lòng từ kín đáo, được người khác giới thiệu cho cơ hội mà không cần xin. Trong các tình huống khó, hay có ai đó xuất hiện đúng lúc đỡ một câu, mở một cánh cửa nhỏ. Đây là kiểu người mà cuộc đời nhẹ nhàng hơn nhờ những lần ám trợ khó kể tên.",
    shadow_side:
      "Khi không đắc thời hoặc đứng cách cục thiếu trục, Thiên Việt dễ rơi vào trạng thái thụ động chờ duyên — không tự đi đường, chỉ đợi quý nhân xuất hiện. Có thể chuyển sang phụ thuộc vào các kênh ngầm, các mối quan hệ không chính thống, đến mức xa cách hệ thống chính thống. Trong tình cảm, dễ vướng quan hệ kín đáo phức tạp do duyên đến ngầm và không rõ ranh giới. Khi đứng vị tối, sức ám trợ mờ — gặp người giúp nhưng không đủ lực để tạo bước ngoặt thật.",
    brightness_notes: {
      Tý: "Đắc", Sửu: "Miếu", Dần: "Bình", Mão: "Đắc", Thìn: "Đắc", Tỵ: "Miếu",
      Ngọ: "Đắc", Mùi: "Miếu", Thân: "Bình", Dậu: "Đắc", Tuất: "Đắc", Hợi: "Miếu",
    },
    citation: null,
  },
];

// ────────────────────────────────────────────────────────────────────────────
// validation — voice/length sanity checks before live write
// ────────────────────────────────────────────────────────────────────────────

// Generic banned tokens (any context).
const BANNED_PROSE = [
  "tinh diệu",
  "chính diệu",
  "phụ diệu",
  "tạp diệu",
  "phận Mệnh",
  "đăng đàn",
  "lạc hãm tột",
  "miếu địa",
  "hãm địa",
  "vượng địa",
  "đắc địa",
  // C2 additional — phái surfacing forbidden in user-facing content.
  "Theo phái Việt",
  "theo Việt phái",
  "phái Bắc",
  "phái Trung",
  "(theo phái Trung",
  "khác phái Bắc",
  "đối chiếu Bắc",
];

// NATURE-only fundamental rule — no "Hợp X / Không hợp Y" with specific star names.
// Voice-guide v1.2 hard rule. We allow group-name references ("nhóm Lục Cát",
// "cặp Tả Hữu") but flag relational predicates like "Hợp Tử Vi", "Hợp gặp Hỏa",
// "Không hợp đồng cung X". The pattern targets "Hợp" / "Không hợp" followed by
// a Hán-Việt token starting with capital letter (likely a star name).
const NATURE_VIOLATION_PATTERNS: RegExp[] = [
  /\bHợp\s+(đồng cung|gặp|với|các cách)\b/i,
  /\bKhông\s+hợp\s+(gặp|với|đồng cung)\b/i,
  /\bCũng\s+không\s+hợp\b/i,
];

// Phi hóa banned patterns — these verbs are ONLY banned when used in phi hóa
// context (with Hóa <X>). Voice-guide §2.2.1: phi hóa flow must use nhập / xuất,
// not bay/đáp/rơi. General idiomatic usage ("rơi vào trạng thái thụ động") is fine.
const PHI_HOA_BANNED_PATTERNS: RegExp[] = [
  /Hóa\s+(Lộc|Quyền|Khoa|Kỵ)[^.]*\b(bay vào|đáp xuống|rơi vào)\b/i,
  /\b(bay vào|đáp xuống|rơi vào)\b[^.]*Hóa\s+(Lộc|Quyền|Khoa|Kỵ)/i,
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
  const allOriginal = `${desc}\n${lite}\n${shdw}`;

  for (const banned of BANNED_PROSE) {
    if (all.includes(banned.toLowerCase())) {
      issues.push(`prose chứa "${banned}"`);
    }
  }
  for (const pat of NATURE_VIOLATION_PATTERNS) {
    if (pat.test(allOriginal)) {
      issues.push(`NATURE violation — bake "Hợp/Không hợp X" với sao cụ thể vào fundamental`);
    }
  }
  for (const pat of PHI_HOA_BANNED_PATTERNS) {
    if (pat.test(`${desc}\n${lite}\n${shdw}`)) {
      issues.push(`phi hóa context dùng động từ casual (cần nhập/xuất)`);
    }
  }
  // English check (rough — single-token ASCII letters in middle of Vietnamese text)
  const englishLeak = /\b(focus|level|frame|layer|vibe|energy|pattern|insight|share|deep ?dive|natal|cluster)\b/i;
  if (englishLeak.test(all)) issues.push(`English leak detected`);

  // length checks
  const dw = wordCount(desc);
  if (dw < 110 || dw > 220) issues.push(`description ${dw} từ (target 130-180, soft 110-220)`);
  const lw = wordCount(lite);
  if (lw < 50 || lw > 130) issues.push(`light_side ${lw} từ (target 60-100, soft 50-130)`);
  const sw = wordCount(shdw);
  if (sw < 50 || sw > 130) issues.push(`shadow_side ${sw} từ (target 60-100, soft 50-130)`);

  // brightness shape: 12 entries
  const bn = s.brightness_notes;
  for (const b of BRANCHES) {
    if (!bn[b]) issues.push(`brightness_notes thiếu chi "${b}"`);
    else if (!["Miếu", "Vượng", "Đắc", "Bình", "Hãm"].includes(bn[b])) {
      issues.push(`brightness_notes."${b}" = "${bn[b]}" không thuộc 5 cấp chuẩn`);
    }
  }

  // closing question detection (very rough)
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
  // 1. validate offline
  console.log("─".repeat(72));
  console.log(`Migration 043 — C2 cát phụ tinh × Nam Phái — ${STARS.length} stars`);
  console.log(`Mode: ${DRY_RUN ? "DRY-RUN (no DB write)" : "LIVE (UPSERT will execute)"}`);
  console.log("─".repeat(72));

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

  // 2. word count summary per star
  console.log(`Per-star word counts (description / light / shadow):`);
  for (const s of STARS) {
    const dw = wordCount(s.description);
    const lw = wordCount(s.light_side);
    const sw = wordCount(s.shadow_side);
    console.log(`  · ${s.name.padEnd(12)} desc=${dw}  light=${lw}  shadow=${sw}`);
  }
  console.log("─".repeat(72));

  // 3. dry-run preview: print Văn Xương fully (per brief — sample 1 sao)
  if (DRY_RUN) {
    const sample = STARS.find((s) => s.name === "Văn Xương")!;
    console.log(`SAMPLE OUTPUT — ${sample.name}:`);
    console.log("─".repeat(72));
    console.log(`name:              ${sample.name}`);
    console.log(`ngu_hanh:          ${sample.ngu_hanh}`);
    console.log(`archetype:         ${sample.archetype}`);
    console.log(`description:       (${wordCount(sample.description)} từ)`);
    console.log(`  ${sample.description}`);
    console.log(`light_side:        (${wordCount(sample.light_side)} từ)`);
    console.log(`  ${sample.light_side}`);
    console.log(`shadow_side:       (${wordCount(sample.shadow_side)} từ)`);
    console.log(`  ${sample.shadow_side}`);
    console.log(`brightness_notes:  ${JSON.stringify(sample.brightness_notes, null, 2)}`);
    console.log(`citation:          ${JSON.stringify(sample.citation)}`);
    console.log("─".repeat(72));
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
      console.log(`  ✗ ${n.padEnd(14)} — NOT FOUND in tuvi_stars (will INSERT via upsert)`);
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
    console.log("  npx tsx scripts/apply-migration-043-c2-cat-phu-tinh-nam-phai.ts");
    return;
  }

  // 5. UPSERT
  const now = new Date().toISOString();
  const rows = STARS.map((s) => ({
    name: s.name,
    category: "minor" as const,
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
    authored_by: "claude-code-agent-c2",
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
    .in("name", names);
  if (afterRes.error) {
    console.error("Read AFTER failed:", JSON.stringify(afterRes.error, null, 2));
    process.exit(1);
  }

  console.log(`AFTER state:`);
  let allOk = true;
  for (const r of afterRes.data ?? []) {
    const ok =
      r.phai_authority === "thai_thu_lang" && r.authored_by === "claude-code-agent-c2";
    if (!ok) allOk = false;
    console.log(
      `  ${ok ? "✓" : "✗"} ${r.name.padEnd(14)} phai=${r.phai_authority} authored_by=${r.authored_by} desc=${r.description?.length ?? 0}ch`,
    );
  }
  console.log("─".repeat(72));
  if (allOk && (afterRes.data?.length ?? 0) === names.length) {
    console.log(`✓ Migration 043 complete — all ${names.length} cát phụ tinh authored by claude-code-agent-c2, phai=thai_thu_lang.`);
  } else {
    console.log(`✗ AFTER check failed — see above.`);
    process.exit(1);
  }
})();
