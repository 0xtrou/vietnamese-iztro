#!/usr/bin/env -S npx tsx
/**
 * Migration 046 — C5a batch: 12 sao vòng Trường Sinh × Nam Phái rewrite
 * (Thái Thứ Lang canonical).
 *
 * Sprint 2 — bulk rewrite knowledge content theo Việt phái. Voice: register
 * 30/70 (xem docs/voice-guide.md §3.1 + §4.1 — canonical sample).
 *
 * Scope C5a: 12 pha của vòng Trường Sinh — KHÔNG phải sao đơn lẻ, mỗi cái
 * là MỘT PHA của chu kỳ tự nhiên xoay quanh 12 cung. Vòng được an theo cục
 * (Thủy nhị cục, Mộc tam cục, Kim tứ cục, Thổ ngũ cục, Hỏa lục cục) và giới
 * tính (dương nam âm nữ thuận hành, âm nam dương nữ nghịch hành).
 *
 * 12 pha theo thứ tự chu kỳ:
 *   1.  Trường Sinh — pha khởi đầu, sinh ra
 *   2.  Mộc Dục     — pha tắm gội, thanh tẩy / dậy thì
 *   3.  Quan Đới    — pha mặc áo / lễ trưởng thành / thiết lập vị thế
 *   4.  Lâm Quan    — pha sắp lên ngôi / chuẩn bị đỉnh
 *   5.  Đế Vượng    — pha đỉnh / quyền lực / khí thịnh nhất
 *   6.  Suy         — pha bắt đầu xuống / khí giảm
 *   7.  Bệnh        — pha yếu / có vấn đề / nội suy
 *   8.  Tử          — pha kết thúc chu kỳ / hoàn tất / tan rã
 *   9.  Mộ          — pha thu khí / chôn cất / kho thu trữ
 *  10.  Tuyệt       — pha tận diệt / khoảng trống
 *  11.  Thai        — pha thai nghén / hình thành mới
 *  12.  Dưỡng       — pha nuôi dưỡng / chuẩn bị sinh ra
 *
 * Ngũ hành theo từng pha (ánh xạ tự nhiên — Thủy sinh khởi, Mộc trưởng,
 * Hỏa đỉnh, Kim thu, Thổ chuyển):
 *   Trường Sinh — Dương Thủy  (sinh khí, nguồn nước khởi)
 *   Mộc Dục     — Âm Thủy     (thanh tẩy)
 *   Quan Đới    — Dương Mộc   (mặc áo, bao bọc lễ)
 *   Lâm Quan    — Âm Mộc      (cây sắp đứng, chuẩn bị lên)
 *   Đế Vượng    — Dương Hỏa   (đỉnh khí, lửa thịnh)
 *   Suy         — Âm Hỏa      (lửa giảm)
 *   Bệnh        — Âm Thổ      (suy yếu, nội suy)
 *   Tử          — Dương Kim   (cắt, hoàn tất)
 *   Mộ          — Âm Kim      (kho thu, cất giữ)
 *   Tuyệt       — Dương Thổ   (đất trống, khoảng vắng)
 *   Thai        — Âm Thủy     (thai nghén, mầm)
 *   Dưỡng       — Dương Thủy  (nuôi nước, chuẩn bị sinh)
 *
 * Schema (UPSERT theo column `name`):
 *   - ngu_hanh        — bản chất ngũ hành theo pha
 *   - archetype       — tagline ngắn về VAI TRÒ TRONG VÒNG
 *   - description     — 80-130 từ: vai trò pha + ánh xạ đời sống + khí chất
 *   - light_side      — 40-80 từ: biểu hiện positive khi pha hài hòa
 *   - shadow_side     — 40-80 từ: biểu hiện shadow khi pha bị nén / đứng đơn độc
 *   - brightness_notes (jsonb) — empty {} (vòng KHÔNG có brightness state per chi)
 *   - citation        (jsonb) — null
 *   - phai_authority  = 'thai_thu_lang'
 *   - viet_source     = 'Tử Vi Đẩu Số Tân Biên — Thái Thứ Lang'
 *   - last_authored_at = ISO now
 *   - authored_by     = 'claude-code-agent-c5a'
 *
 * Voice approach — VÒNG KHÔNG PHẢI SAO ĐƠN LẺ:
 *   - Emphasize VAI TRÒ TRONG VÒNG ("Đế Vượng là pha đỉnh", "Mộ là pha thu khí")
 *   - ÁNH XẠ ĐỜI SỐNG ("Mộc Dục là dậy thì / thanh tẩy")
 *   - KHÍ CHẤT NỘI TẠI của pha
 *   - KHÔNG dùng "sao tốt / sao xấu" — mỗi pha là khoảnh khắc tự nhiên
 *   - KHÔNG moralize Tử / Suy / Tuyệt thành "xấu"
 *
 * Idempotent: re-run safe (UPSERT theo name).
 *
 * Usage:
 *   npx tsx scripts/apply-migration-046-c5a-vong-truong-sinh-nam-phai.ts --dry-run
 *   npx tsx scripts/apply-migration-046-c5a-vong-truong-sinh-nam-phai.ts             # apply live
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

interface PhaseRecord {
  name: string;
  ngu_hanh: string;
  archetype: string;
  description: string;
  light_side: string;
  shadow_side: string;
  /** brightness_notes empty for vòng — KHÔNG có brightness state per chi. */
  brightness_notes: Record<string, never>;
  citation: unknown | null;
}

// ────────────────────────────────────────────────────────────────────────────
// 12 pha vòng Trường Sinh × Nam Phái content
// ────────────────────────────────────────────────────────────────────────────

const PHASES: PhaseRecord[] = [
  // ─────────────────────────── 1. Trường Sinh ───────────────────────────
  {
    name: "Trường Sinh",
    ngu_hanh: "Dương Thủy",
    archetype: "Pha khởi đầu — sinh ra, mở vòng, khí non bắt đầu lưu thông.",
    description:
      "Trường Sinh là pha mở đầu của vòng Trường Sinh, thuộc Dương Thủy. Khí của pha là khí của một mầm vừa nẩy: tươi, non, đầy tiềm năng nhưng chưa định hình rõ. Trong vòng đời, Trường Sinh ánh xạ giai đoạn được sinh ra, được đón nhận, được khởi đầu một chu kỳ mới — không nhất thiết là tuổi sơ sinh, mà là bất cứ thời điểm nào khí mới được mở. Cung có Trường Sinh thường mang sắc thái khởi đầu, có chỗ để lớn, có không gian phát triển. Bản thể nghiêng về dễ gần, có sức sống tự nhiên, tin vào tương lai. Khi đứng cùng cát tinh, khí sinh được phù trợ, mở rộng đều. Khi đứng cùng sát tinh nặng, khí non dễ bị tổn — chưa kịp lớn đã chịu va.",
    light_side:
      "Khi pha hài hòa, Trường Sinh biểu hiện thành sức sống mở, tinh thần đón nhận điều mới, niềm tin vào khởi đầu. Có khí dễ thân, dễ được người khác giúp khi mới bước chân. Trong giai đoạn đại hạn hoặc lưu niên gặp Trường Sinh, dễ có cơ hội mở chương mới — đổi việc, chuyển nơi, bắt đầu một quan hệ. Đây là khí làm không khí trở nên sáng và nhẹ.",
    shadow_side:
      "Khi pha bị nén hoặc đứng cùng sát tinh quá nặng, khí non của Trường Sinh dễ chuyển sang non yếu — chưa kịp đủ lực đã phải gánh việc lớn. Có thể biểu hiện thành cả tin, thiếu phòng vệ, dễ bị lợi dụng trong giai đoạn khởi đầu. Người gặp pha này đơn độc dễ rơi vào mơ mộng kéo dài — thấy tiềm năng nhiều mà không định hình được hướng đi cụ thể.",
    brightness_notes: {},
    citation: null,
  },

  // ─────────────────────────── 2. Mộc Dục ───────────────────────────
  {
    name: "Mộc Dục",
    ngu_hanh: "Âm Thủy",
    archetype: "Pha tắm gội — thanh tẩy, dậy thì, khí non chuyển động mạnh.",
    description:
      "Mộc Dục là pha thứ hai của vòng, thuộc Âm Thủy, ánh xạ giai đoạn tắm gội sau sinh — và rộng hơn, ánh xạ tuổi dậy thì. Khí của pha là khí thanh tẩy: nước rửa lớp cũ, để lộ ra hình hài mới. Trong đời sống, Mộc Dục biểu hiện ở các giai đoạn lột xác — đổi vóc, đổi giọng, đổi mong muốn, đổi cách nhìn. Cung có Mộc Dục thường mang khí dao động: hấp dẫn, giàu sức hút, song cũng dễ rối vì nội tâm chưa kịp ổn. Bản thể nghiêng về nhạy cảm, mở với cảm xúc và hấp dẫn lứa đôi, dễ động lòng. Cổ thư thường xếp Mộc Dục vào nhóm 'đào hoa pha' — không phải đào hoa nghĩa hôn nhân, mà là đào hoa nghĩa khí mềm và dễ rung.",
    light_side:
      "Khi pha hài hòa, Mộc Dục biểu hiện thành sức hút mềm, có khí thanh tươi, dễ kết nối tình cảm. Tô lên ngoại hình một sắc trẻ trung và sạch sẽ. Là pha tốt cho quá trình chuyển hoá — khi cũ rơi, mới hiện. Trong giai đoạn lưu niên gặp Mộc Dục, dễ có khoảnh khắc nhận ra mình đang lột xác, không còn giống phiên bản trước.",
    shadow_side:
      "Khi pha đi cùng sát tinh hoặc đứng đơn độc, khí mềm của Mộc Dục dễ chuyển sang dễ bị cuốn — yêu nhanh, gắn bó nhanh, khó giữ chiều sâu. Có thể biểu hiện thành đa cảm, dao động cảm xúc, không định được tâm. Người gặp pha này nặng dễ rơi vào những mối quan hệ ngắn, đẹp lúc đầu mà tan nhanh khi nhịp lắng xuống.",
    brightness_notes: {},
    citation: null,
  },

  // ─────────────────────────── 3. Quan Đới ───────────────────────────
  {
    name: "Quan Đới",
    ngu_hanh: "Dương Mộc",
    archetype: "Pha mặc áo — lễ trưởng thành, thiết lập vị thế xã hội.",
    description:
      "Quan Đới là pha thứ ba, thuộc Dương Mộc, ánh xạ giai đoạn được mặc áo lễ — bước qua nghi thức trưởng thành, được thừa nhận trong cộng đồng. Khí của pha là khí của một thanh niên đứng dậy với áo mới: có hình tướng, có vai trò, bắt đầu được người khác nhìn nhận. Trong đời sống, Quan Đới biểu hiện ở các giai đoạn thiết lập vị thế xã hội — tốt nghiệp, được nhận vào tổ chức, có chức danh đầu tiên, có gia đình riêng. Cung có Quan Đới mang khí trang trọng và chính thức — không còn là khởi đầu non, đã bước vào sân chơi có quy tắc. Bản thể nghiêng về có ý thức về vai diễn, biết giữ tư thế, có khí tự trọng.",
    light_side:
      "Khi pha hài hòa, Quan Đới biểu hiện thành người có tư thế, biết cách hiện diện trong vai trò mình mặc. Có khí đáng tin cậy, được người khác trao trách nhiệm. Tốt cho các giai đoạn nhận chức, nhận vai mới, được công nhận chính thức. Trong sự nghiệp, là khí giúp người ta được nhìn thấy như một thành viên đủ tư cách của một nhóm.",
    shadow_side:
      "Khi pha đi cùng sát tinh hoặc đứng cách cục bị nén, khí trang trọng của Quan Đới dễ chuyển sang cứng nhắc — quá chú trọng hình tướng, vai diễn, danh phận, đến mức quên mất bản thể. Có thể biểu hiện thành ham thể diện, sĩ diện hão, sợ mất mặt. Người gặp pha này nặng dễ giam mình vào áo mặc — không dám thay đổi vai vì sợ mất danh đã có.",
    brightness_notes: {},
    citation: null,
  },

  // ─────────────────────────── 4. Lâm Quan ───────────────────────────
  {
    name: "Lâm Quan",
    ngu_hanh: "Âm Mộc",
    archetype: "Pha sắp lên ngôi — vào việc, chuẩn bị đỉnh, khí dồn cho hành động.",
    description:
      "Lâm Quan là pha thứ tư, thuộc Âm Mộc, ánh xạ giai đoạn sắp được lên ngôi — đã có đủ tư cách, đã rèn đủ lực, sắp bước vào vị trí đỉnh. Khí của pha là khí của người đứng ngay trước cửa lớn, sắp gánh trọng trách. Trong đời sống, Lâm Quan biểu hiện ở các giai đoạn vào việc thực sự — sau giai đoạn học và chuẩn bị, giờ là lúc nhận trọng trách lớn nhất từ trước tới giờ. Cung có Lâm Quan mang khí có lực, có hướng, có sự chín. Bản thể nghiêng về có chí, có hoài bão rõ, biết mình muốn gì và sẵn sàng đi tới đó. Cổ thư xếp Lâm Quan vào pha có khí tốt cho công danh — vì lực đã đủ, chỉ chờ thời.",
    light_side:
      "Khi pha hài hòa, Lâm Quan biểu hiện thành người có lực hành động, có chí lớn, dám gánh trọng trách. Có khí của người sẵn sàng vào sân, không trốn việc, không lùi bước trước thử thách. Tốt cho các giai đoạn nhận vị trí lãnh đạo lần đầu, hoặc cho khởi nghiệp ở tuổi đã đủ chín. Là pha đầy lực và có hướng đi rõ.",
    shadow_side:
      "Khi pha đi cùng sát tinh nặng hoặc đứng cách cục thiếu phù trợ, khí có lực của Lâm Quan dễ chuyển sang nóng vội — muốn lên ngay, không chờ được đúng thời. Có thể biểu hiện thành chấp công, đua tranh quá mức, đặt mục tiêu trước người khác. Người gặp pha này đơn độc dễ kiệt sức vì gánh quá sớm — chưa đủ điều kiện đã ép mình lên đỉnh.",
    brightness_notes: {},
    citation: null,
  },

  // ─────────────────────────── 5. Đế Vượng ───────────────────────────
  {
    name: "Đế Vượng",
    ngu_hanh: "Dương Hỏa",
    archetype: "Pha đỉnh — khí thịnh nhất, chiếm vị trí trung tâm, lực đầy.",
    description:
      "Đế Vượng là pha thứ năm và là đỉnh của vòng, thuộc Dương Hỏa. Khí của pha là khí thịnh nhất trong toàn vòng: lực đầy, tự tin chiếm vị trí trung tâm, được người khác công nhận như một trục. Trong đời sống, Đế Vượng ánh xạ những giai đoạn đỉnh cao của một chu kỳ — tuổi vàng của nghề, đỉnh phong độ thể lực, thời điểm có quyền và có ảnh hưởng nhất. Cung có Đế Vượng mang khí mạnh, sáng, có sức tỏa rộng. Bản thể nghiêng về tự chủ, không nương ai, có khí thủ lĩnh tự nhiên. Cổ thư đánh giá Đế Vượng là pha có khí tốt nhất cho công danh — nhưng cũng nhấn mạnh: đỉnh nào rồi cũng xuống, và pha đỉnh thường chứa sẵn mầm của pha suy.",
    light_side:
      "Khi pha hài hòa, Đế Vượng biểu hiện thành người có khí thủ lĩnh tự nhiên — đứng giữa nhóm mà người khác tự xếp vai. Có lực, có quyết đoán, có sức tỏa làm người xung quanh tin theo. Tốt cho các giai đoạn nắm quyền, ra quyết định lớn, được công nhận đỉnh trong lĩnh vực mình theo đuổi. Là khí của vai chính trong câu chuyện đời.",
    shadow_side:
      "Khi pha đi cùng sát tinh nặng hoặc đứng cách cục cô lập, khí đỉnh của Đế Vượng dễ chuyển sang ngạo mạn — coi mình hơn người, không nghe ai, áp đặt ý mình lên cả nhóm. Có thể biểu hiện thành cô đơn trên đỉnh — càng cao càng ít bạn. Người gặp pha này nặng dễ rơi vào ảo tưởng quyền lực, không nhận ra rằng đỉnh đang sắp chuyển sang pha sau.",
    brightness_notes: {},
    citation: null,
  },

  // ─────────────────────────── 6. Suy ───────────────────────────
  {
    name: "Suy",
    ngu_hanh: "Âm Hỏa",
    archetype: "Pha bắt đầu xuống — sau đỉnh, khí giảm, lửa nhỏ lại.",
    description:
      "Suy là pha thứ sáu, thuộc Âm Hỏa, ánh xạ giai đoạn ngay sau đỉnh — khí bắt đầu xuống, lực giảm dần. Đây không phải pha xấu, chỉ là pha tự nhiên kế tiếp Đế Vượng. Khí của pha là khí của người đã qua đỉnh phong độ: vẫn còn lực, vẫn còn vai trò, song không còn ở vị trí trung tâm như trước. Trong đời sống, Suy ánh xạ những giai đoạn chuyển từ đỉnh sang pha trầm hơn — sau khi đã có thành tựu lớn, giờ là lúc chậm lại, nhường sân, chuyển vai. Cung có Suy mang khí điềm tĩnh hơn, ít náo nhiệt hơn các pha trước. Bản thể nghiêng về có chiêm nghiệm, biết nhìn lại, có sự chấp nhận về quy luật xuống lên.",
    light_side:
      "Khi pha hài hòa, Suy biểu hiện thành người có khí điềm tĩnh, biết chấp nhận chuyển nhịp, không cố giữ đỉnh khi đỉnh đã qua. Có khí trí tuệ của người đã đi qua nhiều — không cay đắng vì mất hào quang, mà yên lặng nhường sân cho lớp sau. Tốt cho các giai đoạn chuyển vai trò — từ chính sang cố vấn, từ làm sang dạy.",
    shadow_side:
      "Khi pha đi cùng sát tinh nặng hoặc đứng cách cục bị nén, khí xuống của Suy dễ chuyển sang chán nản kéo dài — bám lấy hào quang cũ, không chịu chuyển nhịp, sinh khí oán. Có thể biểu hiện thành mệt mỏi sớm, mất hứng thú với những việc từng yêu, cảm giác mọi thứ đang phai dần mà không chỗ nào để đặt lực mới.",
    brightness_notes: {},
    citation: null,
  },

  // ─────────────────────────── 7. Bệnh ───────────────────────────
  {
    name: "Bệnh",
    ngu_hanh: "Âm Thổ",
    archetype: "Pha yếu — có vấn đề, nội suy, khí kẹt trong cơ thể hoặc tâm.",
    description:
      "Bệnh là pha thứ bảy, thuộc Âm Thổ, ánh xạ giai đoạn lực đã giảm sâu — không chỉ xuống mà có vấn đề thực sự, có chỗ kẹt. Đây là pha của nội suy, nơi khí không lưu thông trơn, sinh ra điểm tắc. Trong đời sống, Bệnh ánh xạ giai đoạn cơ thể bắt đầu báo, hoặc tâm có chỗ trầm uẩn không tự gỡ được. Cung có Bệnh mang khí lặng, có chiều sâu nội tại, song cũng dễ tích tụ nỗi niềm. Bản thể nghiêng về nhạy với nỗi đau — của mình và của người khác. Cổ thư không xếp Bệnh thành pha xấu một chiều: pha này chứa khí của người đã đi qua tổn thương, nếu được chuyển hoá đúng, sẽ thành chiều sâu. Khi không được chuyển hoá, khí kẹt sẽ thành các đợt tâm bệnh hoặc thân bệnh kéo dài.",
    light_side:
      "Khi pha được chuyển hoá đúng, Bệnh biểu hiện thành người có chiều sâu nội tâm, hiểu nỗi đau của người khác, có khí từ bi tự nhiên. Là pha của những người làm nghề chữa lành, tâm lý, y học, các vai chăm sóc. Có khí lắng — không nông, không hời hợt. Tốt cho các giai đoạn quay vào trong, học cách lắng nghe cơ thể và tâm mình.",
    shadow_side:
      "Khi pha đi cùng sát tinh hoặc đứng đơn độc, khí kẹt của Bệnh dễ chuyển sang các đợt thân bệnh hoặc tâm bệnh kéo dài — sinh lực giảm, hứng thú mất, dễ rơi vào trầm cảm thầm. Có thể biểu hiện thành tự giam mình vào nỗi niềm, không chia sẻ được, ngày càng co lại. Người gặp pha này nặng cần đặc biệt chú ý đến sức khỏe và đời sống nội tâm.",
    brightness_notes: {},
    citation: null,
  },

  // ─────────────────────────── 8. Tử ───────────────────────────
  {
    name: "Tử",
    ngu_hanh: "Dương Kim",
    archetype: "Pha kết thúc — hoàn tất một chu kỳ, không phải cái chết theo nghĩa đen.",
    description:
      "Tử là pha thứ tám, thuộc Dương Kim, ánh xạ giai đoạn kết thúc một chu kỳ. Quan trọng: đây không phải cái chết theo nghĩa đen, mà là sự hoàn tất một vòng để chuẩn bị cho vòng sau. Khí của pha là khí cắt — gọn, dứt khoát, không kéo dài thêm. Trong đời sống, Tử biểu hiện ở các giai đoạn buông một chương — kết thúc một công việc, đóng một quan hệ, dừng một dự án dài hơi. Cung có Tử mang khí khô và sắc, không còn dao động cảm xúc của các pha trước. Bản thể nghiêng về biết buông, không bám, có khí dứt khoát. Cổ thư không xếp Tử thành pha xấu một chiều — pha này chứa khí của người biết đóng cửa đúng lúc, nhường chỗ cho khí mới được sinh ra.",
    light_side:
      "Khi pha hài hòa, Tử biểu hiện thành người biết kết thúc một chương đúng lúc, không kéo dài cái đã hết hạn. Có khí dứt khoát, không bám víu, không nuối tiếc dai dẳng. Tốt cho các giai đoạn cần buông — đóng dự án, kết thúc một mối quan hệ đã hết duyên, chuyển nghề. Là pha mở đường cho chu kỳ sau bằng cách chấp nhận chu kỳ này đã đủ.",
    shadow_side:
      "Khi pha đi cùng sát tinh nặng hoặc đứng đơn độc, khí cắt của Tử dễ chuyển sang lạnh — buông quá nhanh, đóng cửa với người và việc trước khi thực sự cần. Có thể biểu hiện thành xa cách cảm xúc, khó gắn bó dài, hay rút lui khi quan hệ chớm sâu. Người gặp pha này nặng đôi khi sinh ra cảm giác trống rỗng kéo dài — đã kết thúc nhưng chưa biết mở cái mới ở đâu.",
    brightness_notes: {},
    citation: null,
  },

  // ─────────────────────────── 9. Mộ ───────────────────────────
  {
    name: "Mộ",
    ngu_hanh: "Âm Kim",
    archetype: "Pha thu khí — sau kết thúc, năng lượng quay vào kho, tích tụ chứ không phát.",
    description:
      "Mộ là pha thứ chín, thuộc Âm Kim, ánh xạ giai đoạn thu khí sau khi chu kỳ đã kết thúc. Khí của pha là khí của một kho được đóng lại: bên trong có đủ thứ — kinh nghiệm, kỷ niệm, bài học, nguồn lực — song tất cả đều ở trạng thái cất giữ, không phát ra ngoài. Trong đời sống, Mộ ánh xạ các giai đoạn rút về, tổng kết, lưu trữ. Cung có Mộ mang khí trầm và đặc, có chiều sâu nhưng ít hiển lộ. Bản thể nghiêng về kín, biết giữ, không khoa trương, có chiều dày bên trong mà người ngoài khó đọc thấy. Cổ thư xếp Mộ vào nhóm pha có khí tài tích tụ — không phát, không tiêu, mà trữ lại cho các giai đoạn sau.",
    light_side:
      "Khi pha hài hòa, Mộ biểu hiện thành người có chiều sâu, biết giữ, biết tích lũy lâu dài. Có khí kín đáo — không khoe nhưng có nhiều, không nói nhưng đã đi qua. Tốt cho các vai liên quan đến lưu trữ, kế thừa, quản lý tài sản dài hạn, công việc cần kiên nhẫn nhiều năm. Là pha của người làm việc thầm lặng mà bền.",
    shadow_side:
      "Khi pha đi cùng sát tinh hoặc đứng đơn độc, khí thu của Mộ dễ chuyển sang đóng kín quá mức — không chia sẻ, không cho ai vào, sinh khí cô. Có thể biểu hiện thành ki bo, ôm chặt cái đã có, không dám đầu tư cho cái mới. Người gặp pha này nặng dễ rơi vào trạng thái tự cô lập — biết nhiều mà không truyền, có nhiều mà không cho.",
    brightness_notes: {},
    citation: null,
  },

  // ─────────────────────────── 10. Tuyệt ───────────────────────────
  {
    name: "Tuyệt",
    ngu_hanh: "Dương Thổ",
    archetype: "Pha tận diệt — khoảng trống giữa hai chu kỳ, không còn gì để giữ.",
    description:
      "Tuyệt là pha thứ mười, thuộc Dương Thổ, ánh xạ khoảng trống giữa hai chu kỳ. Khí của pha là khí của một khoảng vắng: kho đã đóng, thứ gì cần giữ đã giữ, thứ gì cần buông đã buông — giờ là khoảng không trước khi mầm mới hình thành. Trong đời sống, Tuyệt ánh xạ các giai đoạn không có gì rõ ràng để bám — không vai trò mới, không quan hệ mới, chỉ có yên tĩnh hoặc trống trải. Cung có Tuyệt mang khí lạnh và rộng, không có điểm tựa cụ thể. Bản thể nghiêng về dễ rơi vào trạng thái không định hướng, song cũng có khả năng nhìn rõ mọi thứ thoát khỏi tầng vai diễn. Đây là pha cần thiết — không có Tuyệt thì không có chỗ cho Thai sinh.",
    light_side:
      "Khi pha được tiếp nhận đúng, Tuyệt biểu hiện thành sự buông tuyệt đối — thấy rõ mọi thứ ở đời đều có chu kỳ, không bám víu kết quả. Có khí thoát, có chiều sâu chiêm nghiệm. Là pha hợp với những giai đoạn rút khỏi sân khấu, đi vào yên lặng, để hỏi lại câu hỏi gốc về mình. Trong đạo, đây là pha khí buông xả tự nhiên.",
    shadow_side:
      "Khi pha đi cùng sát tinh hoặc đứng đơn độc, khoảng trống của Tuyệt dễ chuyển sang lạc lõng — không thấy ý nghĩa, không thấy điểm tựa, sinh trầm cảm hư vô. Có thể biểu hiện thành cảm giác mất phương hướng kéo dài, không biết đi đâu về đâu. Người gặp pha này nặng đôi khi rơi vào trạng thái buông luôn cả những thứ đáng giữ — buông quan hệ, buông sự nghiệp, mà không có cái mới thay vào.",
    brightness_notes: {},
    citation: null,
  },

  // ─────────────────────────── 11. Thai ───────────────────────────
  {
    name: "Thai",
    ngu_hanh: "Âm Thủy",
    archetype: "Pha thai nghén — mầm mới hình thành trong bóng tối, chưa hiển lộ.",
    description:
      "Thai là pha thứ mười một, thuộc Âm Thủy, ánh xạ giai đoạn mầm mới đang hình thành nhưng chưa hiển lộ ra ngoài. Khí của pha là khí của một bào thai: được nuôi trong tối, kín đáo, đầy tiềm năng nhưng chưa thấy hình hài. Trong đời sống, Thai ánh xạ các giai đoạn ý tưởng đang manh nha, dự án đang được thai nghén, hướng đi mới đang được hình thành mà chưa nói ra với ai. Cung có Thai mang khí kín, có chiều sâu, có điều gì đó đang chuyển bên dưới mà bề mặt còn yên. Bản thể nghiêng về có nhiều ý nghĩ trong đầu, có nhiều dự định trong tâm, song chưa sẵn sàng phơi bày. Cổ thư xếp Thai vào pha có khí ấp ủ — cần được bảo vệ, không nên kéo ra ánh sáng quá sớm.",
    light_side:
      "Khi pha hài hòa, Thai biểu hiện thành người có khả năng ấp ủ ý tưởng lâu dài, không vội nói ra trước khi đủ chín. Có khí sáng tạo bên trong, có nhiều dự định đang chuyển. Tốt cho các giai đoạn lập kế hoạch dài hạn, học một điều mới, chuẩn bị một bước ngoặt mà chưa đến lúc thực hiện. Là pha của người làm việc trong bóng tối trước khi đưa ra sản phẩm.",
    shadow_side:
      "Khi pha đi cùng sát tinh hoặc đứng đơn độc, khí ấp ủ của Thai dễ chuyển sang cất giấu quá nặng — không bao giờ đưa ra, ý tưởng nằm mãi trong đầu mà không thành hình. Có thể biểu hiện thành mưu mô vụng, hành xử không minh bạch, giữ nhiều bí mật làm khó người gần. Người gặp pha này nặng dễ rơi vào trạng thái chuẩn bị mãi không xong — chờ thời mãi không hành động.",
    brightness_notes: {},
    citation: null,
  },

  // ─────────────────────────── 12. Dưỡng ───────────────────────────
  {
    name: "Dưỡng",
    ngu_hanh: "Dương Thủy",
    archetype: "Pha nuôi dưỡng — chuẩn bị sinh ra, mầm đã rõ chỉ chờ ngày mở vòng.",
    description:
      "Dưỡng là pha thứ mười hai và là pha cuối của vòng, thuộc Dương Thủy. Khí của pha là khí nuôi: mầm đã hình thành ở Thai, giờ được nuôi đủ lực để sắp được sinh ra ở Trường Sinh kế tiếp. Trong đời sống, Dưỡng ánh xạ các giai đoạn cuối của một quá trình chuẩn bị — đã có ý tưởng, đã có kế hoạch, giờ đang dồn nguồn lực để sẵn sàng ra mắt. Cung có Dưỡng mang khí ấm và chậm, có sự chăm chút, có tính bao bọc. Bản thể nghiêng về biết nuôi — nuôi mình, nuôi người, nuôi việc. Có khí từ ái, biết chăm sóc, biết kiên nhẫn chờ đến lúc đủ chín. Cổ thư xếp Dưỡng là pha có khí phúc — không phát mạnh, song bền và dày.",
    light_side:
      "Khi pha hài hòa, Dưỡng biểu hiện thành người có khí nuôi dưỡng tự nhiên — biết chăm sóc, biết chờ đợi, biết tích lũy đủ trước khi tung ra. Có khí từ ái, làm người gần cảm thấy được bao bọc. Tốt cho các vai làm cha mẹ, nuôi dạy, đào tạo, các nghề liên quan đến chăm sóc dài hạn. Là pha mở đường êm cho chu kỳ kế tiếp.",
    shadow_side:
      "Khi pha đi cùng sát tinh hoặc đứng cách cục bị nén, khí nuôi của Dưỡng dễ chuyển sang nuông quá mức — chăm chút đến mức người được chăm không tự lập được. Có thể biểu hiện thành can thiệp quá sâu vào đời người khác, vai bao đồng, không rút lui được khi cần. Người gặp pha này nặng dễ kiệt sức vì gánh nuôi cho nhiều người — quên nuôi chính mình.",
    brightness_notes: {},
    citation: null,
  },
];

// ────────────────────────────────────────────────────────────────────────────
// validation — voice/length sanity checks before live write
// ────────────────────────────────────────────────────────────────────────────

// Generic banned tokens (all lowercase for matching).
const BANNED_PROSE = [
  "tinh diệu",
  "chính diệu",
  "phụ diệu",
  "tạp diệu",
  "phận mệnh",
  "đăng đàn",
  "miếu địa",
  "hãm địa",
  "vượng địa",
  "đắc địa",
  "theo phái việt",
  "theo phái bắc",
  "theo phái trung",
  "phái trung",
  "phái bắc",
  "đối chiếu phái",
  "hợp x",
  "không hợp y",
  "cấu hình",
  "sao tốt",
  "sao xấu",
];

// Phi hóa banned patterns — phi hóa context phải dùng nhập / xuất, không dùng
// bay / đáp / rơi cho phi hóa flow.
const PHI_HOA_BANNED_PATTERNS: RegExp[] = [
  /Hóa\s+(Lộc|Quyền|Khoa|Kỵ)[^.]*\b(bay vào|đáp xuống|rơi vào)\b/i,
  /\b(bay vào|đáp xuống|rơi vào)\b[^.]*Hóa\s+(Lộc|Quyền|Khoa|Kỵ)/i,
];

function wordCount(s: string): number {
  return s.trim().split(/\s+/).length;
}

function validatePhase(p: PhaseRecord): string[] {
  const issues: string[] = [];
  const desc = p.description;
  const lite = p.light_side;
  const shdw = p.shadow_side;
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

  // length checks — vòng pha: desc 80-130 từ (soft 70-150), light/shadow 40-80 từ (soft 35-100)
  const dw = wordCount(desc);
  if (dw < 70 || dw > 150) issues.push(`description ${dw} từ (target 80-130, soft 70-150)`);
  const lw = wordCount(lite);
  if (lw < 35 || lw > 100) issues.push(`light_side ${lw} từ (target 40-80, soft 35-100)`);
  const sw = wordCount(shdw);
  if (sw < 35 || sw > 100) issues.push(`shadow_side ${sw} từ (target 40-80, soft 35-100)`);

  // brightness_notes: phải là empty {} cho vòng (vòng KHÔNG có brightness state per chi)
  const bnKeys = Object.keys(p.brightness_notes ?? {});
  if (bnKeys.length !== 0) {
    issues.push(`brightness_notes phải empty {} cho vòng (có ${bnKeys.length} keys)`);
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
  // 1. validate offline
  console.log("─".repeat(72));
  console.log(`Migration 046 — C5a vòng Trường Sinh × Nam Phái — ${PHASES.length} pha`);
  console.log(`Mode: ${DRY_RUN ? "DRY-RUN (no DB write)" : "LIVE (UPSERT will execute)"}`);
  console.log("─".repeat(72));

  let validationErrors = 0;
  for (const p of PHASES) {
    const issues = validatePhase(p);
    if (issues.length) {
      validationErrors++;
      console.log(`  ✗ ${p.name}:`);
      issues.forEach((i) => console.log(`      · ${i}`));
    }
  }
  if (validationErrors > 0) {
    console.log(`─`.repeat(72));
    console.log(`✗ Validation failed: ${validationErrors} pha có issue. Aborting.`);
    process.exit(1);
  }
  console.log(`✓ Validation OK — all ${PHASES.length} pha pass voice/length/shape checks.`);
  console.log("─".repeat(72));

  // 2. word count summary per pha
  console.log("Per-pha word counts:");
  for (const p of PHASES) {
    const dw = wordCount(p.description);
    const lw = wordCount(p.light_side);
    const sw = wordCount(p.shadow_side);
    console.log(`  · ${p.name.padEnd(14)} desc=${dw} light=${lw} shadow=${sw}`);
  }
  console.log("─".repeat(72));

  // 3. dry-run preview: print 2 samples (Trường Sinh + Tử)
  if (DRY_RUN) {
    const sampleNames = ["Trường Sinh", "Tử"];
    for (const sn of sampleNames) {
      const sample = PHASES.find((p) => p.name === sn);
      if (!sample) continue;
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

  const names = PHASES.map((p) => p.name);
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
      console.log(`  ✗ ${n.padEnd(14)} — NOT FOUND in tuvi_stars (will SKIP — refusing to INSERT new rows)`);
    } else {
      const dlen = r.description?.length ?? 0;
      console.log(
        `  · ${n.padEnd(14)} phai=${r.phai_authority ?? "null"} authored_by=${r.authored_by ?? "null"} desc=${dlen}ch`,
      );
    }
  }
  console.log("─".repeat(72));

  // Filter out pha not present in DB — instructions explicit: SKIP, no INSERT new
  const presentNames = new Set((beforeRes.data ?? []).map((r) => r.name));
  const toUpsert = PHASES.filter((p) => presentNames.has(p.name));
  const toSkip = PHASES.filter((p) => !presentNames.has(p.name)).map((p) => p.name);
  if (toSkip.length > 0) {
    console.log(`Skipping ${toSkip.length} pha not in DB: ${toSkip.join(", ")}`);
    console.log("─".repeat(72));
  }

  if (DRY_RUN) {
    console.log("DRY-RUN — skipping UPSERT.");
    console.log("To apply live:");
    console.log("  npx tsx scripts/apply-migration-046-c5a-vong-truong-sinh-nam-phai.ts");
    return;
  }

  if (toUpsert.length === 0) {
    console.log("Nothing to upsert. Exiting.");
    return;
  }

  // 5. UPSERT
  const now = new Date().toISOString();
  const rows = toUpsert.map((p) => ({
    name: p.name,
    category: "adjective" as const,   // Vòng Trường Sinh = adjective stars
    ngu_hanh: p.ngu_hanh,
    archetype: p.archetype,
    description: p.description,
    light_side: p.light_side,
    shadow_side: p.shadow_side,
    brightness_notes: p.brightness_notes,
    citation: p.citation,
    phai_authority: "thai_thu_lang",
    viet_source: "Tử Vi Đẩu Số Tân Biên — Thái Thứ Lang",
    last_authored_at: now,
    authored_by: "claude-code-agent-c5a",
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
      r.phai_authority === "thai_thu_lang" && r.authored_by === "claude-code-agent-c5a";
    if (!ok) allOk = false;
    console.log(
      `  ${ok ? "✓" : "✗"} ${r.name.padEnd(14)} phai=${r.phai_authority} authored_by=${r.authored_by} desc=${r.description?.length ?? 0}ch`,
    );
  }
  console.log("─".repeat(72));
  if (allOk && (afterRes.data?.length ?? 0) === rows.length) {
    console.log(`✓ Migration 046 complete — all ${rows.length} pha vòng Trường Sinh authored by claude-code-agent-c5a, phai=thai_thu_lang.`);
  } else {
    console.log(`✗ AFTER check failed — see above.`);
    process.exit(1);
  }
})();
