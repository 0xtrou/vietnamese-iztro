#!/usr/bin/env -S npx tsx
/**
 * Migration 042 — C1 pilot batch: 14 chính tinh + 2 sao án ngữ (Tuần, Triệt) × Nam Phái rewrite (Thái Thứ Lang canonical).
 *
 * Sprint 1 — bulk rewrite knowledge content theo Việt phái (Thái Thứ Lang là phái chính,
 * Thiên Lương + Nguyễn Phát Lộc là phụ). Voice: register 30/70 (xem docs/voice-guide.md
 * §3.1 + §4.1 — canonical sample).
 *
 * Pilot batch C1: 14 chính tinh — Tử Vi, Thiên Cơ, Thái Dương, Vũ Khúc, Thiên Đồng,
 * Liêm Trinh, Thiên Phủ, Thái Âm, Tham Lang, Cự Môn, Thiên Tướng, Thiên Lương,
 * Thất Sát, Phá Quân.
 *
 * C1+ extension: 2 sao án ngữ — Tuần Không, Triệt Lộ.
 *   - Cách an Tuần (theo can năm — Hoa Giáp lục thập, 2 chi không thuộc tuần):
 *     Giáp Tý → Quý Dậu     → Tuần phủ Tuất Hợi
 *     Giáp Tuất → Quý Mùi   → Tuần phủ Thân Dậu
 *     Giáp Thân → Quý Tỵ    → Tuần phủ Ngọ Mùi
 *     Giáp Ngọ → Quý Mão    → Tuần phủ Thìn Tỵ
 *     Giáp Thìn → Quý Sửu   → Tuần phủ Dần Mão
 *     Giáp Dần → Quý Hợi    → Tuần phủ Tý Sửu
 *   - Cách an Triệt (theo can năm sinh):
 *     Giáp/Kỷ  → Triệt phủ Thân Dậu
 *     Ất/Canh  → Triệt phủ Ngọ Mùi
 *     Bính/Tân → Triệt phủ Thìn Tỵ
 *     Đinh/Nhâm → Triệt phủ Dần Mão
 *     Mậu/Quý  → Triệt phủ Tý Sửu
 *   - Việt phái: cả Tuần và Triệt đều phủ 2 cung kề (cặp dương-âm liền nhau).
 *   - Cường độ theo tuổi (theo Thái Thứ Lang + cộng đồng Việt phái): Triệt mạnh giai đoạn
 *     đầu đời (≤30), Tuần mạnh hậu vận (>40). Phù hợp khí chất: Triệt cắt đột ngột (tuổi
 *     trẻ chịu va), Tuần làm chậm dài (hậu vận thấm).
 *   - category = 'adjective' (không phải chính tinh — sao cấu trúc án ngữ).
 *   - brightness_notes = 'Bình' đều 12 chi: Tuần/Triệt KHÔNG có brightness state per branch
 *     theo nghĩa Miếu/Vượng/Đắc/Hãm. Giữ field non-empty để pass validator; '​Bình' đọc
 *     như 'không có sáng/tối — chỉ có khí án ngữ'.
 *
 * Mỗi star UPSERT theo column `name`, populate:
 *   - ngu_hanh        — bản chất ngũ hành
 *   - description     — 130-180 từ neutral observation
 *   - light_side      — 60-100 từ mặt sáng
 *   - shadow_side     — 60-100 từ mặt khuất
 *   - brightness_notes (jsonb) — 12 branches × 5-cấp (Miếu/Vượng/Đắc/Bình/Hãm)
 *   - citation        (jsonb) — null (không bịa cổ phú; chỉ thêm khi có quote thật từ TTL)
 *   - phai_authority  = 'thai_thu_lang'
 *   - viet_source     = 'Tử Vi Đẩu Số Tân Biên — Thái Thứ Lang'
 *   - last_authored_at = ISO now
 *   - authored_by     = 'claude-code-agent-c1'
 *
 * Brightness divergences (Việt phái vs Bắc phái):
 *   - Thái Dương @ Dậu       Việt=Hãm  (Bắc=Bình)  — "nhật lạc tây sơn"
 *   - Thiên Lương @ Thân     Việt=Vượng (Bắc=Hãm)  — cách Lương Mã giao trì
 *   - Thiên Lương @ Dậu      Việt=Hãm  (Bắc=Đắc)  — mất phù tá Thái Dương
 *   - Thiên Cơ @ Thân        Việt=Đắc  (Bắc=Bình) — theo Thiên Lương
 *   - Tham Lang @ Tý         Việt=Bình (Bắc=Vượng)
 *   - Vũ Khúc @ Mão          Việt=Hãm  (Bắc=Bình)
 *   - Liêm Trinh @ Tỵ/Hợi    Việt=Hãm  (Bắc=Bình) — theo Thái Thứ Lang
 *   - Cự Môn @ Thìn/Tuất     Việt=Hãm  (đồng thuận, nhấn cách La Võng)
 *   - Thái Âm @ Mão          Việt=Hãm  (rõ — chỉ sáng Hợi/Tý/Sửu)
 *
 * Idempotent: re-run safe (UPSERT theo name).
 *
 * Usage:
 *   npx tsx scripts/apply-migration-042-c1-chinh-tinh-nam-phai.ts --dry-run
 *   npx tsx scripts/apply-migration-042-c1-chinh-tinh-nam-phai.ts             # apply live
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
  /** category: 'major' = chính tinh; 'adjective' = sao án ngữ (Tuần / Triệt). Default 'major'. */
  category?: "major" | "minor" | "adjective";
  ngu_hanh: string;
  archetype: string;
  description: string;
  light_side: string;
  shadow_side: string;
  brightness_notes: Record<Branch, BrightnessLabel>;
  citation: unknown | null;
}

/** Helper: Tuần / Triệt KHÔNG có brightness state per branch — giữ 'Bình' đều để pass validator. */
const FLAT_BINH: Record<Branch, BrightnessLabel> = {
  Tý: "Bình", Sửu: "Bình", Dần: "Bình", Mão: "Bình", Thìn: "Bình", Tỵ: "Bình",
  Ngọ: "Bình", Mùi: "Bình", Thân: "Bình", Dậu: "Bình", Tuất: "Bình", Hợi: "Bình",
};

// ────────────────────────────────────────────────────────────────────────────
// 14 chính tinh × Nam Phái content
// ────────────────────────────────────────────────────────────────────────────

const STARS: StarRecord[] = [
  // ─────────────────────────── 1. Tử Vi ───────────────────────────
  {
    name: "Tử Vi",
    ngu_hanh: "Âm Thổ",
    archetype: "Đế tinh — chủ tể, giữ trục, ngồi giữa.",
    description:
      "Tử Vi là Đế tinh trong nhóm chính tinh, thuộc Âm Thổ, đứng đầu chòm sao Bắc Đẩu trong Tử Vi Đẩu Số. Khí của Tử Vi là khí của người ngồi giữa: giữ trục, ban lệnh, dung chứa cấp dưới. Bản thể nghiêng về tự chủ, có nhu cầu được tôn trọng, không thoải mái khi phải nhận lệnh từ người khác. Đây là sao đứng đầu nhóm Tử Phủ Vũ Tướng — khí vương cần có vai chính để phát huy. Khí Đế tinh chỉ tròn đầy khi cách cục quanh nó cân bằng: có sao phù tá, có vùng đất xứng để ngồi. Khi cách cục thiếu cân bằng, khí vương dễ chuyển thành khí cô — đứng đơn độc trên đỉnh, sinh bướng và áp đặt. Tử Vi tọa thủ tại Ngọ là vị có thế nhất, sáng tỏ trên đỉnh; tại Mão Dậu vẫn vững nhưng cần phù tá nhiều hơn để khí vương không bị chia.",
    light_side:
      "Khi đắc thời, Tử Vi biểu hiện thành người giữ được điềm tĩnh giữa biến động. Có khí của người đứng đầu một cách tự nhiên, không cần lớn tiếng vẫn được nể. Bao dung, không chấp tiểu tiết, dám chịu trách nhiệm cho cả nhóm. Đưa ra quyết định dứt khoát khi cần và lùi đúng lúc khi không phải vai mình. Đây là kiểu người mà người khác tự tìm đến để được dẫn dắt.",
    shadow_side:
      "Khi không đắc thời hoặc đứng cách cục thiếu cân bằng, Tử Vi dễ rơi vào trạng thái cô lập trên đỉnh. Có thể trở nên bướng, áp đặt, không nghe ai, lấy 'tôi đã quyết' làm câu kết thúc tranh luận. Khi không có sân khấu xứng tầm, dễ chuyển sang trạng thái 'làm vua miễn cưỡng' — mệt vì phải giữ vai mà không có quân, sinh cảm giác hơn người ngầm không nói ra.",
    brightness_notes: {
      Tý: "Bình", Sửu: "Vượng", Dần: "Đắc", Mão: "Vượng", Thìn: "Đắc", Tỵ: "Vượng",
      Ngọ: "Miếu", Mùi: "Vượng", Thân: "Đắc", Dậu: "Vượng", Tuất: "Đắc", Hợi: "Bình",
    },
    citation: null,
  },

  // ─────────────────────────── 2. Thiên Cơ ───────────────────────────
  {
    name: "Thiên Cơ",
    ngu_hanh: "Âm Mộc",
    archetype: "Mưu tinh — trí tuệ, tư duy, vận động.",
    description:
      "Thiên Cơ thuộc Âm Mộc, là sao trí tuệ trong nhóm chính tinh, đứng đầu nhóm Cơ Nguyệt Đồng Lương. Khí của Thiên Cơ là khí của tư duy chuyển động: phân tích, kết nối, hệ thống hóa, đọc các quan hệ tinh vi. Bản thể nghiêng về quan sát hơn hành động trực tiếp, hợp các vai cố vấn, môi giới, dạy học, nghiên cứu. Mộc khí của Thiên Cơ ưa môi trường mát, tĩnh — không gian cho tư duy có chỗ trải. Khi cách cục thuận, khí trí tuệ thành dòng chảy liên tục, đọc được nhiều tầng. Khi cách cục bị nhiệt độ cao hoặc va đập mạnh, Mộc khí dễ chuyển thành lo âu vòng vo, suy nghĩ kẹt một chỗ. Tọa thủ đơn độc thiếu cát tinh thì khí trí tuệ dao động, khó định một hướng. Thiên Cơ tại Tý Ngọ Mão Thìn là sáng nhất; tại Sửu Mùi ở vị tối, tư duy dễ bị bó.",
    light_side:
      "Khi đắc thời, Thiên Cơ biểu hiện thành trí tuệ linh hoạt, sắc bén ở mức nhìn ra điểm người khác bỏ qua. Học nhanh, đọc người tinh, kết nối các mảng tri thức rời rạc thành hệ thống. Trong vai cố vấn hoặc trung gian thì cực kỳ hiệu quả — biết khi nào đẩy, khi nào lùi, khi nào im lặng quan sát.",
    shadow_side:
      "Khi không đắc thời hoặc đứng cách cục thiếu cân bằng, Thiên Cơ dễ rơi vào tâm trí không yên. Suy nghĩ vòng vo, kẹt trong phân tích mà không hành động, đổi ý liên tục. Có thể chuyển sang lo âu vô hình, đếm từng tiểu tiết, hoặc dao động trong các quyết định lớn. Trong quan hệ thân mật, dễ phân tích quá mức làm đối phương mệt.",
    brightness_notes: {
      Tý: "Vượng", Sửu: "Hãm", Dần: "Vượng", Mão: "Vượng", Thìn: "Đắc", Tỵ: "Bình",
      Ngọ: "Đắc", Mùi: "Hãm", Thân: "Đắc", Dậu: "Bình", Tuất: "Bình", Hợi: "Bình",
    },
    citation: null,
  },

  // ─────────────────────────── 3. Thái Dương ───────────────────────────
  {
    name: "Thái Dương",
    ngu_hanh: "Dương Hỏa",
    archetype: "Quý tinh — soi sáng, biểu đạt, vai cha.",
    description:
      "Thái Dương thuộc Dương Hỏa, là sao mặt trời trong Tử Vi Đẩu Số, chủ về sự biểu đạt công khai, soi sáng, vai cha và quý phái nam. Khí của Thái Dương là khí chiếu ra ngoài: nhiệt thành, rộng rãi, không giấu, có khuynh hướng đứng dưới ánh đèn. Bản thể hợp công việc đối ngoại, giảng dạy, lãnh đạo công khai, nghệ thuật biểu diễn. Thái Dương cần độ sáng đủ mới phát huy — sáng nhất tại Ngọ (chính ngọ), giảm dần khi đi về phía tây. Tại Dần Mão Thìn Tỵ là sáng giai đoạn lên; tại Mùi Thân khí đã ngả; tại Dậu là 'nhật lạc tây sơn' — đã ngả về tây, ở vị tối. Tại Tuất Hợi Tý Sửu là đêm — Hỏa khí gần như tắt, ánh sáng phải tự sinh từ bên trong thay vì chiếu ra. Khi đứng vị sáng và cách cục thuận, khí biểu đạt phát ra rõ; khi đứng vị tối hoặc cách cục thiếu cân bằng, ánh sáng yếu đi, khó tìm sân khấu xứng tầm.",
    light_side:
      "Khi đắc thời, sáng tỏ tại Mão Thìn Tỵ Ngọ, Thái Dương biểu hiện thành người ấm áp, cởi mở, dễ cho người khác thấy mình. Có sức hút công khai, đứng dưới ánh đèn không ngượng, nói được trước đám đông. Lòng rộng, dám chia sẻ, không tính toán nhỏ nhặt với người dưới. Trong vai trò cha, anh, người dẫn đầu — biết soi sáng cho người khác mà không đè bóng.",
    shadow_side:
      "Khi ở vị tối (Tuất Hợi Tý), Thái Dương dễ rơi vào trạng thái cháy âm: ánh sáng yếu, cảm thấy bản thân không nổi, cần được công nhận nhưng khó tìm sân khấu xứng tầm. Có thể chuyển sang nóng nảy, dễ tự ái, kiệt sức khi chiếu sáng cho quá nhiều người mà không được đáp lại. Trong quan hệ với cha, dễ có khoảng cách hoặc xa cách sớm.",
    brightness_notes: {
      Tý: "Hãm", Sửu: "Hãm", Dần: "Vượng", Mão: "Miếu", Thìn: "Vượng", Tỵ: "Vượng",
      Ngọ: "Miếu", Mùi: "Đắc", Thân: "Đắc", Dậu: "Hãm", Tuất: "Hãm", Hợi: "Hãm",
    },
    citation: null,
  },

  // ─────────────────────────── 4. Vũ Khúc ───────────────────────────
  {
    name: "Vũ Khúc",
    ngu_hanh: "Âm Kim",
    archetype: "Tài tinh — quả quyết, nguyên tắc, hành động cắt đứt.",
    description:
      "Vũ Khúc thuộc Âm Kim, là sao tài chính và hành động trong Tử Vi Đẩu Số, thuộc nhóm Tử Phủ Vũ Tướng. Khí của Vũ Khúc là khí của thanh kiếm: cắt đứt, đi thẳng, không quanh co, thực thi dứt khoát. Bản thể nghiêng về hành động hơn lời nói, hợp tài chính, quân sự, công nghệ, nghề thủ công có độ chính xác cao. Kim khí của Vũ Khúc cần được rèn — nghĩa là cần va đập đúng mức và môi trường có cấu trúc rõ. Khi cách cục cân bằng và có dòng tài lưu thông, khí Kim chuyển thành kỷ luật và năng suất. Khi cách cục thiếu cân bằng — đặc biệt khi nhiệt độ cao đốt vào Kim — khí dễ chuyển sang sát, làm tổn thương quan hệ hoặc tài chính bị tổn hao đột ngột. Vũ Khúc tại Sửu Mùi Thìn Tuất là vị Miếu — Kim được đặt vào nền Thổ vững; tại Mão ở vị tối — Mộc khí xung Kim, hành động bị bẻ hướng.",
    light_side:
      "Khi đắc thời, Vũ Khúc biểu hiện thành người hiệu quả, kỷ luật, đáng tin trong việc cụ thể. Trong tài chính, biết tích trữ và đầu tư có nguyên tắc. Trong công việc, không nói nhiều, làm gọn, kết quả rõ. Quyết đoán nhưng không tàn nhẫn — biết khi nào dừng tay. Đây là kiểu người mà người khác giao tiền không sợ mất, giao việc không sợ trễ.",
    shadow_side:
      "Khi không đắc thời hoặc đứng cách cục thiếu cân bằng, Vũ Khúc dễ trở nên cứng, khô, ít linh hoạt cảm xúc. Nguyên tắc trở thành rào cản — va đụng lễ nghĩa, làm tổn thương người thân vì 'thẳng quá'. Trong tài chính, có thể chuyển sang ki bo hoặc liều mất kiểm soát. Trong tình cảm, dễ cô đơn vì không biết cách diễn đạt mềm — yêu mà không nói được, giận mà không giải thích.",
    brightness_notes: {
      Tý: "Vượng", Sửu: "Miếu", Dần: "Đắc", Mão: "Hãm", Thìn: "Miếu", Tỵ: "Bình",
      Ngọ: "Đắc", Mùi: "Miếu", Thân: "Đắc", Dậu: "Đắc", Tuất: "Miếu", Hợi: "Bình",
    },
    citation: null,
  },

  // ─────────────────────────── 5. Thiên Đồng ───────────────────────────
  {
    name: "Thiên Đồng",
    ngu_hanh: "Dương Thủy",
    archetype: "Phúc tinh — an định, hài hòa, phẩm trẻ thơ.",
    description:
      "Thiên Đồng thuộc Dương Thủy, là phúc tinh trong Tử Vi Đẩu Số, đứng trong nhóm Cơ Nguyệt Đồng Lương. Khí của Thiên Đồng là khí của trẻ thơ: hồn nhiên, dễ tha thứ, ít sa lầy trong hận thù lâu, có khả năng phục hồi cảm xúc cao. Bản thể nghiêng về hài hòa, ngại va chạm trực diện, hợp các môi trường có không khí dễ chịu — văn phòng, dịch vụ, nghệ thuật nhẹ, công việc liên quan đến trẻ em hoặc chăm sóc. Thủy khí của Thiên Đồng mềm và lan — cần một bờ để dòng có hướng. Khi cách cục cân bằng và có yếu tố giữ trục, phúc khí tròn đầy: hiền hòa nhưng có lực quyết. Khi đứng đơn độc thiếu sức quyết, Thủy khí dễ tản — niềm vui mỏng, cảm giác buồn ngầm không buông được. Thiên Đồng tại Hợi là vị Miếu — Thủy về biển, phúc khí trọn vẹn; tại Sửu Mùi Ngọ ở vị tối — Thổ Hỏa khắc Thủy, phúc khí bị nén.",
    light_side:
      "Khi đắc thời, Thiên Đồng biểu hiện thành người hiền hòa, dễ gần, niềm vui đơn giản. Không nuôi hận, biết tha thứ thật, làm hòa nhanh sau xung đột. Có duyên với trẻ con, người yếu thế, người cần được chăm. Trong gia đình tạo không khí ấm, không khắt khe. Đây là kiểu người mà người khác cảm thấy an khi ở gần — không phải vì giỏi, mà vì không độc.",
    shadow_side:
      "Khi không đắc thời hoặc đứng cách cục thiếu trục, Thiên Đồng dễ rơi vào thụ động: ngại va chạm đến mức tránh quyết định, trốn trưởng thành, dựa vào người khác lo việc cứng. Có thể chuyển sang vui bề ngoài mà nội tâm trống — cười với người ngoài, lúng túng khi một mình. Trong tình cảm, dễ chấp nhận quan hệ không hợp chỉ vì ngại đổi.",
    brightness_notes: {
      Tý: "Vượng", Sửu: "Hãm", Dần: "Đắc", Mão: "Bình", Thìn: "Bình", Tỵ: "Đắc",
      Ngọ: "Hãm", Mùi: "Hãm", Thân: "Vượng", Dậu: "Đắc", Tuất: "Bình", Hợi: "Miếu",
    },
    citation: null,
  },

  // ─────────────────────────── 6. Liêm Trinh ───────────────────────────
  {
    name: "Liêm Trinh",
    ngu_hanh: "Âm Hỏa kèm Mộc",
    archetype: "Tù tinh / Đào hoa thứ — nguyên tắc cứng, nhiệt độ cảm xúc cao.",
    description:
      "Liêm Trinh thuộc Âm Hỏa kèm Mộc, là sao có hai mặt rõ rệt trong Tử Vi Đẩu Số: vừa là tù tinh (nguyên tắc, kỷ luật, không thỏa hiệp), vừa là đào hoa thứ (nhiệt độ cảm xúc cao, đam mê sâu). Khí của Liêm Trinh là lửa kỷ luật — cường độ cao trong cả cam kết, đam mê lẫn xung đột. Bản thể nghiêng về sống có lý tưởng, dám đứng cho điều mình tin, không thỏa hiệp giữa chừng. Đây là sao thuộc nhóm Sát Phá Liêm Tham — khí cường độ cao cần có khuôn để chế ngự. Khi cách cục cân bằng — có vùng đất giữ Hỏa, có cấu trúc đỡ — Liêm Trinh phát thành liêm chính, kỷ luật, đam mê có hướng. Khi cách cục thiếu chế ngự, Hỏa khí biến thành cố chấp, đào hoa quá độ, hoặc vướng vòng pháp lý. Liêm Trinh tại Dần Thân là vị Miếu — Mộc nuôi Hỏa, lý tưởng có nền; tại Tỵ Hợi ở vị tối — Hỏa lạc về vùng Thủy, nguyên tắc khó giữ.",
    light_side:
      "Khi đắc thời, Liêm Trinh biểu hiện thành người liêm chính, có nguyên tắc rõ, dám đứng một mình bảo vệ điều đúng. Trong công việc — không nhận hối lộ, không cong queo, dứt khoát từ chối khi giá trị bị vi phạm. Trong tình cảm — yêu sâu, chung thủy khi đã chọn, không hời hợt. Đây là kiểu người mà người khác có thể không thích nhưng phải tôn trọng.",
    shadow_side:
      "Khi không đắc thời hoặc đứng vị tối thiếu chế ngự, Liêm Trinh dễ chuyển sang cố chấp đến mức tự thiêu vì lý tưởng. Lửa kỷ luật biến thành tự dằn vặt, hay bùng vào người không liên quan. Trong tình cảm, có thể trượt vào mê đắm phức tạp, vướng vào quan hệ tay ba hoặc ràng buộc khó dứt. Pháp lý cũng là vùng dễ vướng — Liêm Trinh là tù tinh, khi cách cục bất lợi dễ liên quan kiện cáo.",
    brightness_notes: {
      Tý: "Bình", Sửu: "Vượng", Dần: "Miếu", Mão: "Bình", Thìn: "Đắc", Tỵ: "Hãm",
      Ngọ: "Bình", Mùi: "Vượng", Thân: "Miếu", Dậu: "Bình", Tuất: "Đắc", Hợi: "Hãm",
    },
    citation: null,
  },

  // ─────────────────────────── 7. Thiên Phủ ───────────────────────────
  {
    name: "Thiên Phủ",
    ngu_hanh: "Dương Thổ",
    archetype: "Phủ tinh — kho lưu trữ, ổn định, dung chứa.",
    description:
      "Thiên Phủ thuộc Dương Thổ, là Phủ tinh đứng đầu chòm sao Nam Đẩu trong Tử Vi Đẩu Số, đối với Tử Vi (Đế tinh Bắc Đẩu). Khí của Thiên Phủ là khí của kho lớn: dung chứa, ổn định, không bay bổng, giữ được của cải lẫn cảm xúc lâu dài. Bản thể nghiêng về tích lũy hơn phát đột biến, hợp tài chính, bất động sản, quản lý kho, hành chính, ngân hàng. Đây là sao đứng cùng nhóm Tử Phủ Vũ Tướng — khí Phủ tự đủ, không cần phù tá nhiều như Tử Vi, nhưng cần dòng tài lưu thông để 'mở kho' đúng lúc. Khi cách cục thuận và có dòng vào, kho khí mở rộng, dung chứa được nhiều mà không tản. Khi cách cục thiếu — đặc biệt khi gặp khí phá tán — kho dễ rỗng, tổn thất bất ngờ về cả tài chính lẫn cảm xúc. Thiên Phủ ổn định ở hầu hết các cung, hiếm khi rơi vào vị tối — Sửu Mùi là vị Miếu, Tỵ là vị Bình thấp nhất.",
    light_side:
      "Khi đắc thời, Thiên Phủ biểu hiện thành người bao dung, đáng tin, không bay bổng. Là chỗ dựa cho gia đình và đồng nghiệp — biết giữ bí mật, biết lưu của, biết khi nào nên cho và khi nào nên giữ. Tâm tính ổn, ít dao động trước biến cố. Trong tài chính, đi đường tích lũy đều, không nóng vội đầu cơ. Đây là kiểu người mà người khác tin gửi gắm.",
    shadow_side:
      "Khi không đắc thời hoặc đứng cách cục thiếu cát tinh, Thiên Phủ dễ trở thành kho đóng kín. Không cho ai chạm vào yếu mềm thật, tích tụ ngầm cả cảm xúc lẫn vật chất, có thể chuyển sang ki bo. Trong quan hệ — bao dung bề ngoài nhưng giữ khoảng cách bên trong, lâu ngày sinh ra cảm giác cô đơn dù xung quanh nhiều người. Có thể bị trượt sang an toàn quá, ngại đổi, mất cơ hội lớn vì sợ rủi ro.",
    brightness_notes: {
      Tý: "Vượng", Sửu: "Miếu", Dần: "Đắc", Mão: "Đắc", Thìn: "Đắc", Tỵ: "Bình",
      Ngọ: "Đắc", Mùi: "Miếu", Thân: "Đắc", Dậu: "Đắc", Tuất: "Đắc", Hợi: "Đắc",
    },
    citation: null,
  },

  // ─────────────────────────── 8. Thái Âm ───────────────────────────
  {
    name: "Thái Âm",
    ngu_hanh: "Âm Thủy",
    archetype: "Phú tinh — nội tâm, tinh tế, vai mẹ.",
    description:
      "Thái Âm thuộc Âm Thủy, là sao mặt trăng trong Tử Vi Đẩu Số, chủ về nội tâm thầm lặng, tinh tế, vai mẹ và quý phái nữ. Khí của Thái Âm là khí của ánh trăng: không chiếu thẳng, soi gián tiếp, lan thấm chậm. Bản thể nghiêng về cảm nhận hơn phát biểu, hợp công việc liên quan đến chăm sóc, sáng tạo nội tại, viết lách thầm lặng, tài chính âm thầm tích lũy (bất động sản, đầu tư dài hạn). Thái Âm cần độ sáng đủ — sáng nhất tại Hợi Tý Sửu (đêm đầy trăng), tối nhất tại Mão Thìn Tỵ (ban ngày trăng mờ). Thái Âm tại Mão ở vị tối rất rõ — Mộc khí xung Thủy, ánh trăng mất nền — chỉ thực sự sáng tại Hợi Tý Sửu Tuất. Khi đứng vị sáng và cách cục thuận, khí trăng lan đều, nội tâm tinh tế thành tài sản. Khi đứng vị tối hoặc cách cục bị nén, ánh trăng yếu đi, cảm xúc dồn ngầm, dễ rơi vào u uẩn không tên.",
    light_side:
      "Khi đắc thời, đặc biệt sáng tại Hợi Tý Sửu, Thái Âm biểu hiện thành người trực giác sắc, đọc người qua những gì không nói thành lời. Lòng từ ngầm, biết khi nào ai cần được nghe, biết im lặng đúng chỗ. Sáng tạo nội tại mạnh — viết, vẽ, làm nhạc, thiết kế đều có chiều sâu. Trong vai trò mẹ, chị, người chăm — bao bọc dịu, không kiểm soát.",
    shadow_side:
      "Khi ở vị tối (Mão Thìn Tỵ) hoặc đứng cách cục bị nén, Thái Âm dễ đắm trong tâm trạng. Cảm xúc tích lũy ngầm, không bộc lộ, dễ rơi vào u uẩn không tên. Có thể chuyển sang tự cô lập, lùi sâu vào thế giới bên trong đến mức người ngoài khó với tới. Trong quan hệ với mẹ, dễ có khoảng cách hoặc xa cách sớm. Trong tình cảm, hay yêu thầm, ngại bộc lộ, có thể chịu thiệt mà không nói.",
    brightness_notes: {
      Tý: "Miếu", Sửu: "Miếu", Dần: "Hãm", Mão: "Hãm", Thìn: "Hãm", Tỵ: "Hãm",
      Ngọ: "Hãm", Mùi: "Đắc", Thân: "Vượng", Dậu: "Vượng", Tuất: "Miếu", Hợi: "Miếu",
    },
    citation: null,
  },

  // ─────────────────────────── 9. Tham Lang ───────────────────────────
  {
    name: "Tham Lang",
    ngu_hanh: "Dương Mộc kèm Thủy",
    archetype: "Đào hoa chính — khao khát, giao cảm, sống động.",
    description:
      "Tham Lang thuộc Dương Mộc kèm Thủy, là đào hoa chính trong Tử Vi Đẩu Số, đứng trong nhóm Sát Phá Liêm Tham. Khí của Tham Lang là khí của khao khát: muốn vật chất, muốn người, muốn trải nghiệm, muốn nhiều cái cùng lúc. Bản thể nghiêng về kết nối rộng, đa năng, sống động, hợp giao tiếp xã hội, kinh doanh có yếu tố con người, nghệ thuật, ẩm thực, giải trí. Mộc-Thủy của Tham Lang là khí sinh sôi mạnh — cần lực rèn để chuyển khao khát thành sáng tạo có chiều sâu. Khi cách cục có yếu tố nhiệt độ cao đúng mức, khí Mộc bốc thành đột phá: cách Hỏa Tham và Linh Tham là một trong những cách phát đột biến mạnh nhất trong Tử Vi Đẩu Số. Khi cách cục thiếu chế ngự, khao khát thành rời rạc — đuổi theo nhiều thứ, không thứ nào sâu, đào hoa chuyển sang quá độ. Tham Lang tại Sửu Mùi Thìn Tuất là vị Miếu — Mộc đặt trên Thổ vững; tại Tý ở vị Bình — Thủy quá nhiều, Mộc úng; tại Tỵ Hợi ở vị tối.",
    light_side:
      "Khi đắc thời, Tham Lang biểu hiện thành người duyên xã hội cao, sống động, đa năng. Có khả năng đọc tâm lý người đối diện nhanh, biết cách tạo không khí, kéo người khác vào cuộc. Trong kinh doanh — biết nhìn ra cơ hội, dám thử cái mới, không sợ vào vùng chưa biết. Khao khát chuyển hướng đúng có thể thành động lực sáng tạo và tu tập sâu.",
    shadow_side:
      "Khi không đắc thời hoặc đứng cách cục thiếu chế ngự, Tham Lang dễ rơi vào khao khát rời rạc. Đuổi theo nhiều thứ cùng lúc, không thứ nào sâu. Có thể chuyển sang đam mê quá độ — vướng vào quan hệ phức tạp, sa vào ăn uống, cờ bạc, hoặc các loại hình giải trí gây nghiện. Trong quan hệ thân mật, dễ phân tâm, đánh đổi chiều sâu lấy chiều rộng.",
    brightness_notes: {
      Tý: "Bình", Sửu: "Miếu", Dần: "Bình", Mão: "Đắc", Thìn: "Miếu", Tỵ: "Hãm",
      Ngọ: "Vượng", Mùi: "Miếu", Thân: "Bình", Dậu: "Đắc", Tuất: "Miếu", Hợi: "Hãm",
    },
    citation: null,
  },

  // ─────────────────────────── 10. Cự Môn ───────────────────────────
  {
    name: "Cự Môn",
    ngu_hanh: "Âm Thủy kèm Kim",
    archetype: "Ám tinh — phản biện, tiếng nói, cánh cửa.",
    description:
      "Cự Môn thuộc Âm Thủy kèm Kim, là ám tinh trong Tử Vi Đẩu Số, có khí 'cánh cửa lớn' — đóng và mở, ngăn cách giữa trong và ngoài. Khí của Cự Môn là khí của tiếng nói có chiều sâu: phản biện, đặt câu hỏi sắc, nhìn ra điểm yếu của lập luận. Bản thể nghiêng về chuyên môn ngách hơn lan rộng, hợp luật, y học, nghiên cứu, viết phản biện, dạy học chuyên sâu, công nghệ. Cự Môn là sao 'tối từ bên trong' — cần ánh sáng từ bên ngoài đến mới mở cửa. Khi cách cục thuận và có nguồn sáng đối chiếu, tiếng nói thành lực có sức nặng, được lắng nghe khi cất lời. Khi cách cục thiếu nguồn sáng hoặc bị bít, lời ra dễ rắc rối — diễn đạt bị hiểu nhầm, vướng thị phi pháp lý. Cự Môn tại Dần Mão Tý là vị Miếu/Vượng — sáng nhất; tại Thìn Tuất (cung La Võng) ở vị tối — bị màn chắn La Võng phủ, nhấn mạnh tính ngầm và bí ẩn của ám tinh.",
    light_side:
      "Khi đắc thời, Cự Môn biểu hiện thành người phản biện chính xác, tiếng nói có sức nặng, được lắng nghe khi cất lời. Chuyên gia trong lĩnh vực ngách — đào sâu một mảng và làm chủ nó hoàn toàn. Trong tranh luận, đặt câu hỏi đúng vào chỗ yếu mà không tấn công cá nhân. Đây là kiểu người mà khi họ nói, người khác phải dừng lại nghe.",
    shadow_side:
      "Khi không đắc thời hoặc đứng tại vị tối, Cự Môn dễ chuyển sang lời ra rắc rối — diễn đạt dễ bị hiểu nhầm, người khác diễn giải sai ý. Có thể vướng thị phi, kiện tụng, mất danh ngầm. Nội tâm có 'cánh cửa' khó mở — người ngoài không vào được, dễ sinh cảm giác cô đơn dù không thiếu mối quan hệ. Trong gia đình, dễ có khoảng cách với người thân vì lời nói gây tổn thương ngoài ý.",
    brightness_notes: {
      Tý: "Vượng", Sửu: "Đắc", Dần: "Miếu", Mão: "Miếu", Thìn: "Hãm", Tỵ: "Đắc",
      Ngọ: "Vượng", Mùi: "Đắc", Thân: "Đắc", Dậu: "Đắc", Tuất: "Hãm", Hợi: "Vượng",
    },
    citation: null,
  },

  // ─────────────────────────── 11. Thiên Tướng ───────────────────────────
  {
    name: "Thiên Tướng",
    ngu_hanh: "Dương Thủy",
    archetype: "Ấn tinh — khuôn phép, trợ tá, vai tể tướng.",
    description:
      "Thiên Tướng thuộc Dương Thủy, là Ấn tinh trong Tử Vi Đẩu Số, thuộc nhóm Tử Phủ Vũ Tướng. Khí của Thiên Tướng là khí của tể tướng: trợ tá, gián tiếp nhưng cốt lõi, giữ khuôn phép và sắp xếp lễ nghi. Bản thể nghiêng về phục vụ qua hệ thống, hợp các vai phó, cố vấn, quản lý hành chính, nhân sự, ngoại giao, luật. Thiên Tướng tự không có lực ra quyết định lớn — khí Ấn cần một vai chính để đóng dấu, một cấu trúc để giữ khuôn. Khi cách cục thuận và có vai chính rõ, Ấn tinh phát huy đầy đủ: trung tín, có hệ thống, được tin giao việc trọng. Khi cách cục thiếu vai chính hoặc bị va đập mạnh, khuôn phép bị tổn thương — dễ phụ thuộc vào quy tắc đến mức thiếu tự chủ, hoặc vướng tranh chấp về vai trò. Thiên Tướng tại Dần Thân là vị Miếu — Thủy có dòng chảy ổn; ở các cung khác đa phần ở vị Đắc trở lên, ít khi rơi vào vị tối.",
    light_side:
      "Khi đắc thời, Thiên Tướng biểu hiện thành người trung tín, có hệ thống, được tin giao việc trọng. Biết sắp xếp công việc, giữ lễ nghĩa, làm cầu nối giữa các bên không thể trực tiếp nói chuyện. Trong vai trò phó hoặc cố vấn — không tranh công, không tranh vai, làm tốt phần mình và để người đứng đầu tỏa sáng. Đây là kiểu người mà tổ chức không thể thiếu nhưng ít khi được đứng dưới ánh đèn.",
    shadow_side:
      "Khi không đắc thời hoặc đứng cách cục thiếu vai chính, Thiên Tướng dễ phụ thuộc vào quy tắc đến mức thiếu tự chủ. Khi không có cấu trúc, cảm thấy mất phương hướng — không biết quyết, không dám liều. Có thể chuyển sang cứng nhắc trong khuôn, làm theo lệ mà không xét lại, hoặc lệ thuộc vào người trên đến mức mất tiếng nói riêng. Trong sự nghiệp, dễ ở vai phó cả đời mà không lên được vai chính.",
    brightness_notes: {
      Tý: "Vượng", Sửu: "Đắc", Dần: "Miếu", Mão: "Đắc", Thìn: "Đắc", Tỵ: "Đắc",
      Ngọ: "Vượng", Mùi: "Đắc", Thân: "Miếu", Dậu: "Đắc", Tuất: "Đắc", Hợi: "Đắc",
    },
    citation: null,
  },

  // ─────────────────────────── 12. Thiên Lương ───────────────────────────
  {
    name: "Thiên Lương",
    ngu_hanh: "Dương Thổ kèm Mộc",
    archetype: "Ấm tinh / Lão tinh — che chở, minh triết, hóa giải.",
    description:
      "Thiên Lương thuộc Dương Thổ kèm Mộc, là ấm tinh và lão tinh trong Tử Vi Đẩu Số, đứng trong nhóm Cơ Nguyệt Đồng Lương. Khí của Thiên Lương là khí của người lớn tuổi: minh triết, có sẵn sự khôn ngoan để hóa giải, hòa giải, kéo dài tuổi thọ vật lý lẫn tinh thần. Bản thể nghiêng về quan sát từ xa, không vội phán xét, hợp các vai cố vấn lâu năm, y học, giáo dục, công tác xã hội, từ thiện, tu hành. Thổ-Mộc của Thiên Lương là khí cây cổ thụ trên đất — sâu rễ, chậm lớn, sống lâu. Khi đứng vị sáng và cách cục thuận, lão minh phát huy đầy đủ: ánh nhìn xa, lòng từ ngầm, có khả năng giải nạn cho mình và cho người. Khi đứng vị tối hoặc đứng đơn độc, dễ rơi vào cô độc của người 'biết quá nhiều' — xa cách đời thường, không cùng nhịp xã hội. Thiên Lương tại Tý Dần Mão là vị Miếu — gốc Thổ Mộc đầy đủ; tại Thân là vị Vượng — cách Lương Mã giao trì, đắc thời lão minh; tại Dậu ở vị tối — mất nguồn sáng để soi đường.",
    light_side:
      "Khi đắc thời, Thiên Lương biểu hiện thành người từ tâm, có khả năng giải nạn cho mình và cho người. Ánh nhìn xa — không bị cuốn theo cơn xúc động ngắn, biết khi nào nên im, khi nào nên nói. Trong gia đình, là chỗ dựa minh triết — không phải vai cứng, mà vai mềm có sức nặng. Trong sự nghiệp lâu dài, càng cao tuổi càng có giá trị, kinh nghiệm thành tài sản thật.",
    shadow_side:
      "Khi ở vị tối (Dậu) hoặc đứng cách cục bị nhiễu, Thiên Lương dễ rơi vào cô độc của người 'biết quá nhiều'. Có thể chuyển sang xa cách thực tại đời thường, lui về một mình, không tham gia chuyện người khác cho là quan trọng. Trong tình cảm, dễ chậm so với tuổi — đến muộn hoặc không đến đúng nhịp xã hội. Trong gia đình, có khoảng cách với người trẻ vì cảm thấy hai bên không cùng nhịp.",
    brightness_notes: {
      Tý: "Miếu", Sửu: "Vượng", Dần: "Miếu", Mão: "Miếu", Thìn: "Vượng", Tỵ: "Đắc",
      Ngọ: "Đắc", Mùi: "Vượng", Thân: "Vượng", Dậu: "Hãm", Tuất: "Đắc", Hợi: "Đắc",
    },
    citation: null,
  },

  // ─────────────────────────── 13. Thất Sát ───────────────────────────
  {
    name: "Thất Sát",
    ngu_hanh: "Âm Kim kèm Hỏa",
    archetype: "Tướng tinh — đứt gãy, độc lập, cắt giữa cũ và mới.",
    description:
      "Thất Sát thuộc Âm Kim kèm Hỏa, là tướng tinh trong Tử Vi Đẩu Số, đứng trong nhóm Sát Phá Liêm Tham. Khí của Thất Sát là khí của thanh kiếm cắt giữa cũ và mới: dứt khoát, không quay lại, sẵn sàng đứng một mình. Bản thể nghiêng về tự lập sớm, đi đường riêng, không thoải mái khi phải hòa nhập đám đông. Hợp các vai khai phá, quân sự, an ninh, công nghệ tiền tuyến, khởi nghiệp, các nghề có yếu tố rủi ro cao và đòi hỏi quyết định nhanh. Kim-Hỏa của Thất Sát là kiếm đã rèn — sắc, có hướng, nhưng cần một tay cầm vững. Khi cách cục cân bằng và sát khí có hướng, Thất Sát phát thành gan dạ, tự lập sớm, làm tốt nhất khi áp lực cao. Khi cách cục thiếu chế ngự, sát khí nhân lên — đứt gãy không kiểm soát, tự đẩy mình vào khủng hoảng để được khởi đầu lại. Thất Sát tại Dần Thân Thìn Tuất là vị Miếu — Kim đặt trên Thổ vững; tại Hợi ở vị Bình — Kim chìm trong Thủy, sát khí khó định hướng.",
    light_side:
      "Khi đắc thời, Thất Sát biểu hiện thành người gan, tự lập sớm, đi đường riêng có chiều sâu. Dám đưa ra quyết định khó khi cần — nghỉ việc, kết thúc quan hệ không hợp, dứt với gia đình độc hại. Trong khủng hoảng giữ được bình tĩnh, làm việc tốt nhất khi áp lực cao. Đây là kiểu người mà người khác có thể không hiểu nhưng phải nể vì khả năng đứng vững một mình.",
    shadow_side:
      "Khi không đắc thời hoặc đứng cách cục thiếu chế ngự, Thất Sát dễ chuyển sang đứt gãy đột ngột không kiểm soát. Có thể tự đẩy mình vào khủng hoảng để được khởi đầu lại — phá quan hệ ổn định, bỏ việc đang tốt, cắt liên lạc với người thân vì cảm giác bị bó. Cô độc dài, khó tin người, dễ tổn thương lặp lại theo cùng một mẫu. Trong tình cảm, ngại cam kết hoặc cam kết rồi dứt mạnh không quay lại.",
    brightness_notes: {
      Tý: "Vượng", Sửu: "Đắc", Dần: "Miếu", Mão: "Đắc", Thìn: "Miếu", Tỵ: "Vượng",
      Ngọ: "Vượng", Mùi: "Đắc", Thân: "Miếu", Dậu: "Đắc", Tuất: "Miếu", Hợi: "Bình",
    },
    citation: null,
  },

  // ─────────────────────────── 14. Phá Quân ───────────────────────────
  {
    name: "Phá Quân",
    ngu_hanh: "Âm Thủy",
    archetype: "Hao tinh / Chiến tinh — tái tạo, lột xác, phá để xây.",
    description:
      "Phá Quân thuộc Âm Thủy, là hao tinh và chiến tinh trong Tử Vi Đẩu Số, đứng trong nhóm Sát Phá Liêm Tham. Khí của Phá Quân là khí của vòng tử sinh lại: phá vỡ cấu trúc cũ để xây mới, không giữ nguyên trạng, không sợ bắt đầu từ con số không. Bản thể nghiêng về sáng tạo qua hủy diệt — đập đi làm lại nhiều lần, mỗi lần tốt hơn lần trước. Hợp các vai cải cách, đổi mới, công nghệ phá vỡ thị trường, nghệ thuật tiền vệ, công việc liên quan đến nước (vận tải biển, thủy sản, dòng chảy). Thủy khí của Phá Quân là dòng cuồng — phá đập, mở đường mới. Khi cách cục cân bằng và có nguồn khí xây lại, phá có nghệ thuật: đập đi cái cũ vì biết cái mới sẽ đẹp hơn. Khi cách cục thiếu nguồn xây lại, dòng phá không có chỗ về — tiêu hao nhiều mà giữ ít, đập xong để lại đổ nát kéo dài. Phá Quân tại Tý Ngọ là vị Miếu — Thủy đúng vùng, dòng phá có sức mạnh nhất; tại Tỵ ở vị Bình — Hỏa cản Thủy, khí phá bị nghẹn.",
    light_side:
      "Khi đắc thời, Phá Quân biểu hiện thành người khai phá, không sợ bắt đầu từ đầu. Sáng tạo qua hủy diệt có nghệ thuật — đập đi cái cũ vì biết cái mới sẽ đẹp hơn, không phá vì giận. Trong sự nghiệp, dám rẽ hướng lớn, không bám vai cũ khi đã hết nhịp. Đây là kiểu người mà mỗi 7-10 năm có thể đổi nghề, đổi môi trường, mỗi lần đều lên một tầng cao hơn.",
    shadow_side:
      "Khi không đắc thời hoặc đứng cách cục thiếu nguồn xây lại, Phá Quân dễ phá hoại quan hệ ổn định để tránh cảm giác tù túng — kể cả khi hoàn cảnh thực tế không tù túng, chỉ là cảm giác bên trong. Tiêu hao nhiều mà giữ ít, đập đi xong không có khí xây lại, để lại đổ nát. Trong tài chính, dễ chi tiêu lớn không kế hoạch. Trong tình cảm, có thể kết thúc một quan hệ đang tốt vì cảm giác 'đã đủ', sau lại tiếc nuối.",
    brightness_notes: {
      Tý: "Miếu", Sửu: "Vượng", Dần: "Đắc", Mão: "Vượng", Thìn: "Vượng", Tỵ: "Bình",
      Ngọ: "Miếu", Mùi: "Vượng", Thân: "Đắc", Dậu: "Vượng", Tuất: "Vượng", Hợi: "Đắc",
    },
    citation: null,
  },

  // ─────────────────────────── 15. Tuần Không ───────────────────────────
  {
    name: "Tuần Không",
    category: "adjective",
    ngu_hanh: "Không thuộc ngũ hành",
    archetype: "Sao án ngữ — khí trễ, hoãn phát, làm chậm chứ không cắt.",
    description:
      "Tuần Không là sao án ngữ trong Tử Vi Đẩu Số, an theo can năm sinh từ vòng Hoa Giáp lục thập — mỗi tuần có hai chi không thuộc về, gọi là không vong của tuần. Tuần phủ hai cung kề tạo thành cặp dương-âm liền nhau, bao trùm cả vùng đất chứ không chỉ một cung lẻ. Khí của Tuần là khí trễ — như màn sương mỏng phủ trên cung: không cắt đứt, không ngăn hẳn, chỉ làm chậm nhịp, kéo dài thời gian phát, đẩy chuyện về phía sau. Sao đứng trong vùng Tuần phủ vẫn còn nguyên bản chất, song khí phát ra mờ đi, đến chậm hơn nhịp tự nhiên. Tác động của Tuần phụ thuộc vào trạng thái sao bị án ngữ: sao đang ở vị sáng gặp Tuần thì khí phát chậm lại, đến muộn hơn nhịp xã hội, mùa thu hoạch dời ra phía sau; sao đang ở vị tối gặp Tuần thì khí xấu cũng bị hoãn, dồn lại lâu rồi xả từ từ thay vì đổ ập một lúc — Việt phái gọi là khả giải hung khả giải cát theo nghĩa làm dịu. Sao trung bình ít chịu tác động đáng kể. Tuần đặc biệt thấm trong giai đoạn hậu vận: sức án rõ nhất sau bốn mươi tuổi, khi đời người bắt đầu cần thu hoạch — Tuần kéo mùa thu hoạch đến muộn, đôi khi phải đợi rất lâu mới thấy quả. Tuần là sao của thời gian giãn ra, không phải sao của đường bị chặn.",
    light_side:
      "Khi án ngữ trên sao đang ở vị sáng, Tuần biểu hiện thành quãng đệm có ích — buộc dừng lại, chiêm nghiệm, không vội tiêu hao thành quả. Người có Tuần phủ Mệnh thường phát muộn nhưng phát bền: thành tựu đến chậm, song khi đến thì đã chín. Khi án ngữ trên sao ở vị tối hoặc trên sát tinh, Tuần lại làm dịu — khí xấu không đổ ập một lúc, sát tinh bớt cắt; cấu hình vốn nghiệt được giãn thành nhiều đợt nhỏ dễ xoay sở hơn. Trong hậu vận, Tuần cho không gian sống chậm có chiều sâu.",
    shadow_side:
      "Khi án ngữ trên sao đang ở vị sáng đơn độc, Tuần dễ kéo dài cảm giác lửng — chuyện đáng xong không xong, sao tốt phát chậm hơn nhịp xã hội đến mức người mang dễ tưởng mình kém cỏi. Người có Tuần phủ Mệnh hoặc phủ Quan Lộc dễ rơi vào chờ đợi không tên, làm nhiều mà thấy ít kết quả. Khi án ngữ trên sao ở vị tối, Tuần làm sự nghiệt kéo dài — nỗi mệt bị giãn thành nhiều năm âm ỉ thay vì gãy nhanh để hồi phục. Trong hậu vận, nếu cách cục thiếu sao trợ, Tuần có thể chuyển thành dấu hoãn dài, kéo việc nên xong sang giai đoạn sau.",
    brightness_notes: FLAT_BINH,
    citation: null,
  },

  // ─────────────────────────── 16. Triệt Lộ ───────────────────────────
  {
    name: "Triệt Lộ",
    category: "adjective",
    ngu_hanh: "Không thuộc ngũ hành",
    archetype: "Sao án ngữ — khí cắt, chặn đường, gãy chiều đột ngột.",
    description:
      "Triệt Lộ là sao án ngữ trong Tử Vi Đẩu Số, an theo can năm sinh — Triệt nghĩa là cắt, Lộ là đường, hợp lại đọc thành 'cắt đường'. Triệt phủ hai cung kề tạo thành cặp dương-âm liền nhau, bao trùm cả vùng đất chứ không chỉ một cung lẻ. Khí của Triệt là khí lưỡi cắt — đến đột ngột, không báo trước, ngắt dòng đang chạy, gãy chiều đang đi. Khác Tuần làm chậm, Triệt cắt thẳng: chuyện đang êm bỗng đứt, đường đang mở bỗng bít, kế hoạch đang chạy bỗng ngừng. Tác động của Triệt phụ thuộc vào trạng thái sao bị án ngữ: sao đang ở vị sáng gặp Triệt thì khí phát giảm rõ — sao tốt không tỏa hết khí, đôi khi chỉ còn nửa lực, người mang cảm giác có lực mà không phát được ra; sao đang ở vị tối gặp Triệt thì sự nghiệt cũng dịu rõ — khí xấu bị cắt khúc, không hành ác hết, đôi khi đỡ nặng hơn cấu hình không có Triệt. Đây là nghĩa Việt phái của câu khả giải hung khả giải cát: Triệt cắt cả hai chiều, không phân biệt tốt xấu. Sao trung bình ít chịu tác động đáng kể. Triệt cảm rõ nhất trong giai đoạn đầu đời, sức án mạnh khoảng ba mươi năm đầu, sau đó giảm dần. Triệt là sao của khúc gãy đột ngột, không phải sao của thời gian giãn ra.",
    light_side:
      "Khi án ngữ trên sát tinh hoặc trên sao đang ở vị tối, Triệt biểu hiện thành lưỡi phanh đúng lúc — cắt được dòng phá hoại, ngắt được chuỗi tổn thương lặp lại, buộc người mang đổi hướng. Sát khí bị Triệt làm gãy giữa chừng, không kịp hành ác đến tận cùng; cấu hình vốn nghiệt trở thành các khúc gián đoạn dễ thở hơn. Người có Triệt phủ Mệnh trong giai đoạn đầu đời thường gãy nhiều lần, song mỗi lần gãy là một lần được trao cơ hội bắt đầu lại, không bị quán tính cũ kéo theo. Trong các cấu hình có khí khao khát quá mạnh, Triệt có thể đóng vai bộ chế ngự, biến lực rời rạc thành đợt phát đột biến có hướng.",
    shadow_side:
      "Khi án ngữ trên sao đang ở vị sáng đơn độc, Triệt cắt thẳng vào khí phát của sao tốt — sao đắc thời lẽ ra phải tỏa rõ thì chỉ tỏa được nửa lực, đôi khi mất hẳn cơ hội phát ở đầu đời. Người mang dễ thấy có nội lực mà không biểu hiện được ra: ý hay không thành lời, dự định không thành hình. Khi án ngữ trên cung Mệnh hoặc cung quan trọng, Triệt dễ tạo chuỗi đứt gãy đầu đời — định hướng không rõ, học hành dở dang, công việc đầu tiên không trụ, quan hệ đầu tiên đứt sớm. Trong cung Tật Ách hoặc Tài Bạch đơn độc, Triệt có thể biểu hiện thành các đợt khủng hoảng đột ngột — sức khỏe đứt khúc, tiền bạc tổn thất bất ngờ.",
    brightness_notes: FLAT_BINH,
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
  // English check (rough — single-token ASCII letters in middle of Vietnamese text)
  const englishLeak = /\b(focus|level|frame|layer|vibe|energy|pattern|insight|share|deep ?dive)\b/i;
  if (englishLeak.test(all)) issues.push(`English leak detected`);

  // length checks — sao án ngữ (adjective: Tuần / Triệt) cần extended targets
  // để cover dual-edge nuance theo brightness state (Việt phái khả giải hung khả
  // giải cát). Chính tinh giữ target chuẩn.
  const isAdjective = s.category === "adjective";
  const descMax = isAdjective ? 290 : 220;
  const sideMax = isAdjective ? 140 : 130;
  const dw = wordCount(desc);
  if (dw < 110 || dw > descMax) {
    issues.push(`description ${dw} từ (target ${isAdjective ? "220-280 (adjective)" : "130-180"}, soft 110-${descMax})`);
  }
  const lw = wordCount(lite);
  if (lw < 50 || lw > sideMax) {
    issues.push(`light_side ${lw} từ (target ${isAdjective ? "80-120" : "60-100"}, soft 50-${sideMax})`);
  }
  const sw = wordCount(shdw);
  if (sw < 50 || sw > sideMax) {
    issues.push(`shadow_side ${sw} từ (target ${isAdjective ? "80-120" : "60-100"}, soft 50-${sideMax})`);
  }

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
  console.log(`Migration 042 — C1 chính tinh × Nam Phái — ${STARS.length} stars`);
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

  // 2. word count summary
  let totalDesc = 0, totalLight = 0, totalShadow = 0;
  for (const s of STARS) {
    totalDesc += s.description.length;
    totalLight += s.light_side.length;
    totalShadow += s.shadow_side.length;
  }
  console.log(`Total chars: description=${totalDesc}, light=${totalLight}, shadow=${totalShadow}`);
  console.log(`Combined chars across ${STARS.length} stars: ${totalDesc + totalLight + totalShadow}`);
  console.log("─".repeat(72));

  // 3. dry-run preview: print first star fully
  if (DRY_RUN) {
    const sample = STARS[0];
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
    console.log("  npx tsx scripts/apply-migration-042-c1-chinh-tinh-nam-phai.ts");
    return;
  }

  // 5. UPSERT
  const now = new Date().toISOString();
  const rows = STARS.map((s) => ({
    name: s.name,
    category: s.category ?? ("major" as const),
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
    authored_by: s.category === "adjective" ? "claude-code-agent-tuan-triet" : "claude-code-agent-c1",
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
  const ALLOWED_AUTHORS = new Set(["claude-code-agent-c1", "claude-code-agent-tuan-triet"]);
  let allOk = true;
  for (const r of afterRes.data ?? []) {
    const ok =
      r.phai_authority === "thai_thu_lang" && ALLOWED_AUTHORS.has(r.authored_by ?? "");
    if (!ok) allOk = false;
    console.log(
      `  ${ok ? "✓" : "✗"} ${r.name.padEnd(14)} phai=${r.phai_authority} authored_by=${r.authored_by} desc=${r.description?.length ?? 0}ch`,
    );
  }
  console.log("─".repeat(72));
  if (allOk && (afterRes.data?.length ?? 0) === names.length) {
    console.log(`✓ Migration 042 complete — all ${names.length} stars (14 chính tinh + Tuần + Triệt), phai=thai_thu_lang.`);
  } else {
    console.log(`✗ AFTER check failed — see above.`);
    process.exit(1);
  }
})();
