#!/usr/bin/env -S npx tsx
/**
 * Migration 048 — C5c batch: sao lẻ + Tứ Linh + tạp tinh còn lại × Nam Phái rewrite
 * (Thái Thứ Lang canonical).
 *
 * Sprint 2 — bulk rewrite knowledge content theo Việt phái. Voice: register 30/70
 * (xem docs/voice-guide.md §3.1 + §4.1 — canonical sample).
 *
 * Scope C5c: 46 sao lẻ còn lại trong tuvi_stars (UPSERT update — KHÔNG insert mới).
 * Excluded vì đã rewrite ở các batch trước:
 *   - C1   (16 sao): 14 chính tinh + Tuần Không + Triệt Lộ
 *   - C2   ( 6 sao): Tả Phù, Hữu Bật, Văn Xương, Văn Khúc, Thiên Khôi, Thiên Việt
 *   - C3   ( 6 sao): Hỏa Tinh, Linh Tinh, Kình Dương, Đà La, Địa Không, Địa Kiếp
 *   - C4   (10 sao): Lộc Tồn, Thiên Mã, Hồng Loan, Thiên Hỷ, Hàm Trì, Thiên Hình,
 *                    Thiên Riêu, Thiên Diêu, Cô Thần, Quả Tú
 *   - C5a  (12 sao): Vòng Trường Sinh — Trường Sinh, Mộc Dục, Quan Đới, Lâm Quan,
 *                    Đế Vượng, Suy, Bệnh, Tử, Mộ, Tuyệt, Thai, Dưỡng
 *   - C5b  (11 sao): Vòng Tướng Tinh + Bác Sĩ — Tướng Quân, Tấu Thư, Phi Liêm,
 *                    Hỉ Thần, Bệnh Phù, Đại Hao, Phục Binh, Quan Phù, Tiểu Hao,
 *                    Quan Phủ, Thanh Long
 *
 * Groups trong scope C5c:
 *   A. Tứ Linh chầu Thái Tuế ( 4): Long Trì, Phượng Các, Bạch Hổ, Hoa Cái
 *   B. Văn quý / cát phụ nhẹ (12): Tam Thai, Bát Tọa, Thiên Quan, Thiên Phúc,
 *                                  Thiên Tài, Thiên Thọ, Thiên Trù, Đài Phụ,
 *                                  Phong Cáo, Ân Quang, Thiên Quý, Thiên Vu
 *   C. Khốc Hư              ( 2): Thiên Khốc, Thiên Hư
 *   D. Đức tinh             ( 3): Thiên Đức, Long Đức, Phúc Đức
 *   E. Giải tinh            ( 2): Niên Giải, Giải Thần
 *   F. Vòng Thái Tuế        (12): Thái Tuế, Tang Môn, Điếu Khách, Phan Án,
 *                                 Tuế Dịch, Tức Thần, Hối Khí, Tuế Kiện, Vong Thần,
 *                                 Tướng Tinh, Quán Tác, Lưu Hà
 *   G. Vòng sát + sát lẻ    ( 8): Kiếp Sát, Tai Sát, Nguyệt Sát, Thiên Sát,
 *                                 Chỉ Bối, Không Vong, Âm Sát, Phá Toái
 *   H. Thương Sứ + bệnh tinh( 3): Thiên Thương, Thiên Sứ, Thiên Nguyệt
 *
 * SKIPPED (mentioned in task spec but không có trong DB):
 *   - Quốc Ấn, Đường Phù, Thai Phụ, Nguyệt Đức, Lưu Hỷ, Lưu Hồng, Lưu Lộc, Lưu Mã,
 *     Chú Tước, Huyền Vũ — không có row trong tuvi_stars, KHÔNG insert mới (per spec).
 *
 * Mỗi star UPSERT theo column `name`, populate:
 *   - description     —  80-130 từ (bản chất sao + lĩnh vực ảnh hưởng)
 *   - light_side      —  40-80 từ
 *   - shadow_side     —  40-80 từ
 *   - brightness_notes (jsonb) — empty {} (đa phần sao tạp KHÔNG có brightness state)
 *   - citation        (jsonb) — null
 *   - phai_authority  = 'thai_thu_lang'
 *   - viet_source     = 'Tử Vi Đẩu Số Tân Biên — Thái Thứ Lang'
 *   - last_authored_at = ISO now
 *   - authored_by     = 'claude-code-agent-c5c'
 *
 * Voice rules (STRICT — per task spec):
 *   ✅ Register 30/70 + thuần Việt + NATURE only + KHÔNG phái compare + KHÔNG predict
 *   ❌ Forbidden: tinh diệu / chính diệu / phận Mệnh / cấu hình / Hợp X / Không hợp Y /
 *      Theo phái Việt / English code-switch
 *
 * Group voice notes:
 *   A. Tứ Linh: "khí phụ" / "ấn dấu" / "thanh khí" — KHÔNG predict "may mắn".
 *   B. Văn quý: cát phụ nhẹ — "ấn vị / công danh chính ngạch / phong tặng / ban chỉ".
 *   C. Khốc Hư: cô độc + tài hoa — KHÔNG "đời u uẩn / định mệnh khóc".
 *      Voice: "khí trầm + nội tài hoa".
 *   D. Đức tinh: cát phù về phúc khí.
 *   E. Giải tinh: hóa giải nhẹ — KHÔNG predict "thoát nạn".
 *   F. Vòng Thái Tuế: vận hung khí — Tang Môn/Điếu Khách/Kiếp Sát voice mô tả ENERGY
 *      (vận buồn / cản trở / tổn hao), KHÔNG "tai nạn / chết chóc".
 *   G. Sát lẻ: tương tự — energy mô tả, không moralize.
 *   H. Thương Sứ: bệnh tinh / hao tổn — energy mô tả.
 *
 * Idempotent: re-run safe (UPSERT theo name).
 *
 * Usage:
 *   npx tsx scripts/apply-migration-048-c5c-sao-le-nam-phai.ts --dry-run
 *   npx tsx scripts/apply-migration-048-c5c-sao-le-nam-phai.ts             # apply live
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
  group: "A" | "B" | "C" | "D" | "E" | "F" | "G" | "H";
  category: "adjective" | "minor";
  ngu_hanh: string;
  archetype: string;
  description: string;
  light_side: string;
  shadow_side: string;
}

// ────────────────────────────────────────────────────────────────────────────
// 46 sao lẻ × Nam Phái content
// ────────────────────────────────────────────────────────────────────────────

const STARS: StarRecord[] = [
  // ═══════════════════════════════════════════════════════════════════════
  // GROUP A — Tứ Linh chầu Thái Tuế (4 sao)
  // ═══════════════════════════════════════════════════════════════════════

  {
    name: "Long Trì",
    group: "A",
    category: "adjective",
    ngu_hanh: "Dương Thủy",
    archetype: "Tứ linh — khí thanh tao, ấn dấu thiêng.",
    description:
      "Long Trì thuộc Dương Thủy, là một trong nhóm Tứ Linh chầu quanh Thái Tuế trong Tử Vi Đẩu Số, đi cặp với Phượng Các qua trục đối. Khí của Long Trì là khí ao rồng — thanh, sâu, có ấn dấu thiêng. Bản thể nghiêng về phẩm cách trang nhã, lễ nghi, có duyên với chữ nghĩa và các vai trò mang tính chính ngạch. Đứng tại Mệnh hoặc Phúc Đức, sao này tô lên một sắc trầm có khí thanh — không phô, không khoa trương. Khi đi cùng cát tinh, khí Long Trì giúp người ta giữ được tư cách trong các tình huống cần phẩm hạnh. Đứng đơn độc thì khí phụ nhẹ, không định hình được cách cục.",
    light_side:
      "Khi đắc thời, Long Trì biểu hiện thành phẩm cách trang nhã, lời nói có chừng mực, cử chỉ có lễ. Có duyên với các vai chính ngạch — học thuật, hành chính, ngoại giao. Sức tỏa đến từ phẩm chất bên trong, không cần tự khoe. Đây là kiểu khí làm người đối diện tự nhiên giữ ý.",
    shadow_side:
      "Khi cách cục bị nén hoặc đứng đơn độc thiếu trục, Long Trì khí thanh chuyển thành xa cách — giữ kẽ quá đến mức khó gần, ngại bộc lộ cảm xúc tự nhiên. Có thể chuyển sang tự nâng mình lên trên người khác trong âm thầm, sinh khí kiêu ngầm không nói ra.",
  },

  {
    name: "Phượng Các",
    group: "A",
    category: "adjective",
    ngu_hanh: "Dương Thổ",
    archetype: "Tứ linh — khí thẩm mỹ, vẻ phụng múa.",
    description:
      "Phượng Các thuộc Dương Thổ, là một trong nhóm Tứ Linh chầu Thái Tuế, đi cặp với Long Trì qua trục đối. Khí của Phượng Các là khí phụng vũ — thẩm mỹ tinh, có duyên hình thức, biết phô bày đúng lúc. Bản thể nghiêng về cảm thụ cái đẹp, hợp các nghề nghệ thuật, thiết kế, biểu diễn, hoặc các vai trò có yếu tố hình ảnh. Đứng tại Mệnh hoặc các cung Tài, Quan, sao này tô lên một sắc duyên dáng. Khi đi cùng cát tinh, khí phụng giúp người ta có khả năng tạo dáng cho công việc và quan hệ. Đứng đơn độc thì khí phụ nhẹ, chỉ tô màu mà không định khung.",
    light_side:
      "Khi đắc thời, Phượng Các biểu hiện thành gu thẩm mỹ tinh, biết phô vẻ đúng lúc, có duyên hình thức. Trong nghệ thuật và các nghề liên quan đến hình ảnh, có lợi thế tự nhiên. Sức tỏa của Phượng Các là vẻ duyên dáng — không hung hăng, không lạnh lùng, vừa đủ để được nhớ.",
    shadow_side:
      "Khi cách cục thiếu chiều sâu, Phượng Các dễ chuyển sang chú trọng hình thức quá mức, đầu tư vẻ ngoài hơn nội dung. Có thể chuyển sang khí phù phiếm — đẹp ngoài, rỗng trong. Trong quan hệ, dễ bị cuốn theo những gì lấp lánh mà bỏ qua giá trị bền.",
  },

  {
    name: "Bạch Hổ",
    group: "A",
    category: "adjective",
    ngu_hanh: "Âm Kim",
    archetype: "Tứ linh — khí uy mãnh, thanh kim.",
    description:
      "Bạch Hổ thuộc Âm Kim, là một trong nhóm Tứ Linh chầu Thái Tuế, đi cặp với Long Trì và Phượng Các trong cách cục tứ linh. Khí của Bạch Hổ là khí hổ trắng — uy mãnh, sắc, có lực dứt khoát. Bản thể nghiêng về tính cương trực, dám đương đầu, hợp các vai có yếu tố quyền lực, võ tướng, an ninh, kiểm soát. Đứng tại Mệnh hoặc Quan Lộc, sao này tô lên một sắc nghiêm khắc và có lực. Khi đi cùng cát tinh, khí hổ giúp người ta có thẩm quyền tự nhiên trong nhóm. Khi đứng cách cục thiếu chế ngự hoặc đi cùng sao gây xung động, khí kim này dễ chuyển sang tang sự — Bạch Hổ trong cổ thư còn được luận là sao chỉ tang ma khi nặng.",
    light_side:
      "Khi đắc thời, Bạch Hổ biểu hiện thành thẩm quyền tự nhiên, dám đứng ra khi cần, không né va chạm chính đáng. Trong nhóm, có khí làm người khác tự nhiên nghe theo — không cần lớn tiếng. Hợp các vai trò an ninh, kiểm soát, công lý. Đây là kiểu khí cho phép giữ trật tự mà không tàn nhẫn.",
    shadow_side:
      "Khi cách cục thiếu chế ngự, Bạch Hổ dễ chuyển sang khí sát — cứng và hung, làm người đối diện sợ thay vì nể. Có thể chuyển sang dễ va chạm, dễ kích động khi bị đụng vào nguyên tắc. Trong giai đoạn lưu niên gặp Bạch Hổ tại các cung quan trọng, có thể trùng với các sự kiện tang khó hoặc va đập đáng tiếc.",
  },

  {
    name: "Hoa Cái",
    group: "A",
    category: "adjective",
    ngu_hanh: "Dương Mộc",
    archetype: "Tứ linh — khí lọng che, ấn thiêng tâm linh.",
    description:
      "Hoa Cái thuộc Dương Mộc, là một trong nhóm Tứ Linh, đại diện cho lọng che của bậc cao quý hoặc ấn dấu tâm linh. Khí của Hoa Cái là khí trầm thiêng — không phô, có chiều sâu nội tâm, có duyên với các đề tài tâm linh, triết lý, học thuật. Bản thể nghiêng về sống ẩn, hợp các vai trí thức, nghiên cứu, tu học, viết lách chiều sâu. Đứng tại Mệnh hoặc Phúc Đức, sao này tô lên một sắc cô đơn quý phái — người chọn ở trong, không chen ra ngoài. Khi đi cùng cát tinh và sao có khí thiêng, khí Hoa Cái chuyển thành chiều sâu trí tuệ và tu tập. Đứng đơn độc thiếu chế ngự, khí này có thể tô đậm khoảng cách với đám đông.",
    light_side:
      "Khi đắc thời, Hoa Cái biểu hiện thành chiều sâu nội tâm, sống chậm và sâu, có duyên với các đề tài tinh thần. Hợp các vai nghiên cứu, viết lách, tu tập, công tác liên quan đến văn hóa truyền thống. Sức tỏa đến từ phẩm chất ẩn — không cần phô ra mà người tinh ý vẫn nhận ra.",
    shadow_side:
      "Khi cách cục bị nén, Hoa Cái dễ chuyển sang cô lập tự chọn — biết là cần kết nối nhưng vẫn rút về một mình theo phản xạ. Có thể chuyển sang khí kiêu ngầm — không nói ra nhưng cảm thấy mình ở tầng khác với đám đông. Trong quan hệ thân mật, dễ tạo khoảng cách vì khó chia sẻ tầng sâu.",
  },

  // ═══════════════════════════════════════════════════════════════════════
  // GROUP B — Văn quý / cát phụ nhẹ (12 sao)
  // ═══════════════════════════════════════════════════════════════════════

  {
    name: "Tam Thai",
    group: "B",
    category: "adjective",
    ngu_hanh: "Dương Thổ",
    archetype: "Cát phụ — ấn vị, công danh chính ngạch.",
    description:
      "Tam Thai thuộc Dương Thổ, là cát phụ tinh trong Tử Vi Đẩu Số, đi cặp với Bát Tọa. Khí của Tam Thai là khí ấn vị — chỉ ngôi vị chính ngạch, được công nhận bằng giấy tờ và thẩm quyền. Bản thể nghiêng về con đường sự nghiệp có cấu trúc rõ — học hành đầy đủ, thăng tiến qua hệ thống, đạt được vị trí qua quy trình chuẩn. Đứng tại Mệnh hoặc Quan Lộc, sao này tô lên sắc thái nghiêm chỉnh và đáng tin trong vai chính. Khi đi cùng cát tinh, khí ấn này giúp công danh đi thẳng. Đứng đơn độc thì khí phụ nhẹ, chỉ tô màu mà không quyết định kết quả.",
    light_side:
      "Khi đắc thời, Tam Thai biểu hiện thành người có khí của vai chính ngạch — đáng tin trong các vị trí đòi hỏi tư cách. Trong sự nghiệp, hợp con đường có cấu trúc rõ, thăng tiến qua hệ thống. Có khí nghiêm chỉnh tự nhiên, làm người trên dễ giao việc lớn.",
    shadow_side:
      "Khi đứng cách cục thiếu cát tinh phù trợ, Tam Thai khí ấn yếu đi, không đủ lực đẩy công danh. Có thể chuyển sang khí thận trọng quá mức, ngại đi đường tắt khi cần. Trong giai đoạn cách cục bị nén, dễ rơi vào trạng thái có danh nhưng không đủ thực, ngồi vai mà không đủ quyền.",
  },

  {
    name: "Bát Tọa",
    group: "B",
    category: "adjective",
    ngu_hanh: "Âm Thổ",
    archetype: "Cát phụ — ngôi tọa, ổn định vai trò.",
    description:
      "Bát Tọa thuộc Âm Thổ, là cát phụ tinh đi cặp với Tam Thai trong Tử Vi Đẩu Số. Khí của Bát Tọa là khí ngôi tọa — chỉ chỗ ngồi vững chắc, vai trò ổn định, được giao quyền lâu dài. Bản thể nghiêng về sự bền — không thay đổi liên tục, gắn với một vai trò thì giữ được lâu. Đứng tại Mệnh hoặc Quan Lộc, sao này tô lên sắc thái ổn định, đáng tin về dài hạn. Khi đi cùng Tam Thai và cát tinh, tổ hợp tạo thành cách cục có ngôi vị chính thống. Đứng đơn độc thì khí phụ nhẹ, chỉ tô thêm tính bền cho cung mà nó tá thủ.",
    light_side:
      "Khi đắc thời, Bát Tọa biểu hiện thành sự bền vững trong vai trò — không nhảy việc, không đổi chỗ ngồi liên tục. Có khí đáng tin về dài hạn, người trên giao việc dài hạn không lo. Trong gia đình, là chỗ dựa ổn định cho người thân.",
    shadow_side:
      "Khi cách cục thiếu khí lưu thông, Bát Tọa dễ chuyển sang khí tĩnh quá — bám một chỗ khi nhịp đã hết, ngại đổi khi cần. Có thể chuyển sang khí thụ động, ngồi yên đến mức bỏ lỡ cơ hội. Trong sự nghiệp, dễ chấp nhận vị trí không còn phù hợp chỉ vì ngại di chuyển.",
  },

  {
    name: "Thiên Quan",
    group: "B",
    category: "adjective",
    ngu_hanh: "Dương Thổ",
    archetype: "Cát phụ — quý nhân quan trường, ấn quan.",
    description:
      "Thiên Quan thuộc Dương Thổ, là cát phụ tinh trong Tử Vi Đẩu Số, đi cặp với Thiên Phúc. Khí của Thiên Quan là khí quan trường — quý nhân giúp đỡ trên đường công danh, ấn dấu của chức vụ chính thống. Bản thể hợp con đường công chức, hành chính, các vai có quyền hạn được nhà nước hoặc tổ chức công nhận. Đứng tại Mệnh hoặc Quan Lộc, sao này tô lên sắc thái đứng đắn và đáng tin trong hệ thống. Khi đi cùng cát tinh, khí Thiên Quan giúp con đường công danh có quý nhân âm trợ ở các giai đoạn quan trọng. Đứng đơn độc thì khí phụ nhẹ.",
    light_side:
      "Khi đắc thời, Thiên Quan biểu hiện thành con đường công danh có quý nhân âm trợ — không cần xin xỏ vẫn có người mở đường. Hợp các vai chính thống trong hệ thống. Có khí đứng đắn tự nhiên, làm việc cảm thấy yên tâm.",
    shadow_side:
      "Khi cách cục thiếu phù trợ, Thiên Quan khí quý yếu đi, quý nhân đến trễ hoặc không đủ lực. Có thể chuyển sang khí dựa dẫm — chờ người mở đường thay vì tự mở. Trong giai đoạn cách cục bị nén, dễ rơi vào trạng thái có vai mà không đủ thực quyền.",
  },

  {
    name: "Thiên Phúc",
    group: "B",
    category: "adjective",
    ngu_hanh: "Dương Thổ",
    archetype: "Cát phụ — phúc khí, quý nhân hậu trường.",
    description:
      "Thiên Phúc thuộc Dương Thổ, là cát phụ tinh đi cặp với Thiên Quan trong Tử Vi Đẩu Số. Khí của Thiên Phúc là khí phúc đức — quý nhân hậu trường, không lộ diện rõ mà đến đúng lúc cần. Bản thể nghiêng về sự được phù trợ ngầm trong cuộc đời — gặp nạn có người đỡ, lúc khó có chỗ dựa. Đứng tại Mệnh hoặc Phúc Đức, sao này tô lên sắc thái an ổn, có khí phúc trong các giai đoạn dài. Khi đi cùng cát tinh, khí phúc tròn đầy, đời sống bớt phần khắc nghiệt. Đứng đơn độc thì khí phụ nhẹ, chỉ tô thêm phần lành cho cung mà nó tá thủ.",
    light_side:
      "Khi đắc thời, Thiên Phúc biểu hiện thành đời sống có phần lành — gặp khó có người giúp, không phải tự gánh tất cả. Có khí an ổn tự nhiên, không bị các va đập lớn dồn dập. Trong gia đình, có duyên được người thân quan tâm âm thầm.",
    shadow_side:
      "Khi cách cục thiếu cát tinh khác phù trợ, Thiên Phúc khí phúc mỏng — vẫn có nhưng không đủ đỡ các va đập lớn. Có thể chuyển sang khí dễ ỷ vào phúc, ngại tự lực. Trong giai đoạn cách cục bị nén, phần phúc đến chậm hoặc không đủ đỡ được sóng lớn.",
  },

  {
    name: "Thiên Tài",
    group: "B",
    category: "adjective",
    ngu_hanh: "Âm Mộc",
    archetype: "Cát phụ — tài năng riêng, sở trường ngầm.",
    description:
      "Thiên Tài thuộc Âm Mộc, là cát phụ tinh trong Tử Vi Đẩu Số, đi cặp với Thiên Thọ. Khí của Thiên Tài là khí tài năng riêng — sở trường ngầm, năng khiếu không phô ra mà có chiều sâu. Bản thể có một khoảnh nghề hoặc một khả năng đặc biệt mà người khác không thấy ngay. Đứng tại Mệnh hoặc Quan Lộc, sao này tô lên sắc thái có vốn liếng riêng — thường là vốn trí tuệ, học thuật, hoặc kỹ năng chuyên sâu. Khi đi cùng cát tinh và Văn Xương Văn Khúc, khí tài này phát huy thành sự nghiệp dựa trên tri thức. Đứng đơn độc thì khí phụ nhẹ, chỉ tô thêm sắc thái có khả năng riêng.",
    light_side:
      "Khi đắc thời, Thiên Tài biểu hiện thành người có sở trường rõ — biết mình giỏi gì và làm được điều đó tốt hơn người. Hợp các nghề đòi hỏi tri thức chuyên sâu hoặc kỹ năng đặc biệt. Sức tỏa đến từ chất lượng công việc, không cần tự khoe.",
    shadow_side:
      "Khi cách cục thiếu phù trợ, Thiên Tài khí tài năng dễ ngầm quá — không phô ra, không được công nhận, sinh khí không được hiểu. Có thể chuyển sang khí tự ti khi thấy người khác phô được mà mình không. Trong giai đoạn cách cục bị nén, sở trường có thể bị bỏ phí.",
  },

  {
    name: "Thiên Thọ",
    group: "B",
    category: "adjective",
    ngu_hanh: "Âm Thổ",
    archetype: "Cát phụ — phúc thọ, dài hơi sức khỏe.",
    description:
      "Thiên Thọ thuộc Âm Thổ, là cát phụ tinh đi cặp với Thiên Tài trong Tử Vi Đẩu Số. Khí của Thiên Thọ là khí thọ — sức khỏe có dự trữ, đời sống có chiều dài, dáng đi vững. Bản thể nghiêng về thể chất có khí dày, ít bệnh nặng, nếu có cũng phục hồi được. Đứng tại Mệnh hoặc Tật Ách, sao này tô lên sắc thái thể chất ổn định trong dài hạn. Khi đi cùng cát tinh và sao phúc đức, khí thọ tròn đầy. Đứng đơn độc thì khí phụ nhẹ, chỉ tô thêm phần dài hơi cho cung mà nó tá thủ. Đây là sao chỉ chiều dài, không chỉ chiều rộng — đời sống dài và bền chứ không nhất định là nhiều biến cố.",
    light_side:
      "Khi đắc thời, Thiên Thọ biểu hiện thành thể chất bền, sức khỏe phục hồi nhanh, đời sống có chiều dài. Hợp các giai đoạn cần dài hơi — học sâu, làm nghề lâu năm, nuôi gia đình bền. Có khí dáng đi vững, cử chỉ có thần thái thong thả.",
    shadow_side:
      "Khi cách cục bị nén hoặc đi cùng sao bại, Thiên Thọ khí thọ giảm — không nghĩa là chết sớm, mà là sức khỏe có hao tổn dài hạn cần để ý. Có thể chuyển sang khí ỷ vào thể chất tốt mà chểnh mảng giữ gìn, đến giai đoạn sau thì hối.",
  },

  {
    name: "Thiên Trù",
    group: "B",
    category: "adjective",
    ngu_hanh: "Dương Thổ",
    archetype: "Cát phụ — bếp ăn, phúc về ẩm thực.",
    description:
      "Thiên Trù thuộc Dương Thổ, là cát phụ tinh trong Tử Vi Đẩu Số, chỉ khí bếp ăn và phúc về ẩm thực. Khí của Thiên Trù là khí no đủ — không phải giàu nhưng không thiếu cái ăn, có duyên với các nghề liên quan đến ẩm thực, dịch vụ ăn uống, nông sản. Bản thể nghiêng về sự đủ đầy ở mức cơ bản — đời sống ít thiếu vật chất hằng ngày. Đứng tại Mệnh hoặc Tài Bạch, sao này tô lên sắc thái no ấm. Khi đi cùng cát tinh, khí trù chuyển thành khả năng kinh doanh ẩm thực hoặc các vai có yếu tố nuôi người. Đứng đơn độc thì khí phụ nhẹ, chỉ tô thêm phần đủ ăn.",
    light_side:
      "Khi đắc thời, Thiên Trù biểu hiện thành đời sống đủ ăn đủ mặc, hiếm khi thiếu cái thiết yếu. Có duyên với nghề ẩm thực hoặc các vai nuôi người — đầu bếp, dịch vụ ăn uống, nông trại. Trong gia đình, có khí làm bữa ăn ấm.",
    shadow_side:
      "Khi cách cục thiếu phù trợ, Thiên Trù chỉ giữ được mức đủ — khó vượt lên thành dư dả lớn. Có thể chuyển sang khí an phận, ăn no rồi không lo nữa, ngại đi xa khỏi vùng quen. Trong sự nghiệp, dễ chấp nhận mức đủ thay vì mở rộng.",
  },

  {
    name: "Đài Phụ",
    group: "B",
    category: "adjective",
    ngu_hanh: "Dương Thổ",
    archetype: "Cát phụ — phong tặng, ấn vị nhỏ.",
    description:
      "Đài Phụ thuộc Dương Thổ, là cát phụ tinh trong Tử Vi Đẩu Số, đi cặp với Phong Cáo. Khí của Đài Phụ là khí phong tặng — được trao danh hiệu, ấn vị nhỏ trong hệ thống. Bản thể có duyên với các bằng khen, chứng chỉ, danh hiệu chính thức nhưng ở quy mô vừa phải. Đứng tại Mệnh hoặc Quan Lộc, sao này tô lên sắc thái có giấy tờ chứng nhận đầy đủ trên đường sự nghiệp. Khi đi cùng Phong Cáo và cát tinh, cặp Đài Phụ — Phong Cáo tạo cách cục có khí phong tặng đầy đủ — danh hiệu, bằng cấp, ấn quan đi cùng nhau. Đứng đơn độc thì khí phụ nhẹ, chỉ tô thêm phần được công nhận.",
    light_side:
      "Khi đắc thời, Đài Phụ biểu hiện thành con đường có giấy tờ chứng nhận đầy đủ — bằng cấp, chứng chỉ, danh hiệu. Trong sự nghiệp, có lợi thế khi cần trình bày tư cách. Có khí đứng đắn trong các vai có yếu tố hành chính.",
    shadow_side:
      "Khi cách cục thiếu cát tinh khác, Đài Phụ khí phong tặng yếu đi, danh hiệu nhỏ và không đủ đẩy lên cao. Có thể chuyển sang khí chú trọng giấy tờ quá mức, đầu tư bằng cấp hơn năng lực thật. Trong giai đoạn cách cục bị nén, dễ rơi vào trạng thái có danh không đủ thực.",
  },

  {
    name: "Phong Cáo",
    group: "B",
    category: "adjective",
    ngu_hanh: "Âm Thổ",
    archetype: "Cát phụ — ban chỉ, sắc lệnh, văn chính thức.",
    description:
      "Phong Cáo thuộc Âm Thổ, là cát phụ tinh đi cặp với Đài Phụ trong Tử Vi Đẩu Số. Khí của Phong Cáo là khí ban chỉ — sắc lệnh, văn bản chính thức, được trao quyền hành qua giấy tờ. Bản thể có duyên với các vai trò cần văn bản và quyền hạn được cấp xuống — quản lý cấp trung, hành chính, các nghề có yếu tố giấy tờ chính thức. Đứng tại Mệnh hoặc Quan Lộc, sao này tô lên sắc thái có thẩm quyền được giao. Khi đi cùng Đài Phụ và cát tinh, tổ hợp tạo thành cách cục phong tặng đầy đủ — danh và quyền đi đôi. Đứng đơn độc thì khí phụ nhẹ.",
    light_side:
      "Khi đắc thời, Phong Cáo biểu hiện thành thẩm quyền được giao chính thức — không phải tự xưng mà có giấy tờ chứng nhận. Hợp các vai quản lý có quyền ra quyết định trong phạm vi được trao. Có khí trang trọng trong cách thực thi công việc.",
    shadow_side:
      "Khi cách cục thiếu phù trợ, Phong Cáo khí ban chỉ yếu đi, quyền hạn nhỏ và bị giới hạn. Có thể chuyển sang khí cứng nhắc với văn bản — bám quy trình đến mức không linh hoạt. Trong giai đoạn cách cục bị nén, dễ rơi vào trạng thái có giấy mà không đủ lực thực thi.",
  },

  {
    name: "Ân Quang",
    group: "B",
    category: "adjective",
    ngu_hanh: "Dương Hỏa",
    archetype: "Cát phụ — ánh sáng nhẹ, được công nhận âm thầm.",
    description:
      "Ân Quang thuộc Dương Hỏa, là cát phụ tinh trong Tử Vi Đẩu Số, đi cặp với Thiên Quý. Khí của Ân Quang là khí ánh sáng nhẹ — được người trên hoặc xã hội công nhận âm thầm, có duyên với các giải thưởng nhỏ và sự ghi nhận không phô trương. Bản thể có khí được nâng đỡ một cách lặng lẽ, không cần tự đẩy. Đứng tại Mệnh hoặc Quan Lộc, sao này tô lên sắc thái có duyên gặp người tốt vào những giai đoạn quan trọng. Khi đi cùng Thiên Quý và cát tinh, tổ hợp tạo thành cách cục có ân huệ ngầm — quý nhân âm trợ liên tục. Đứng đơn độc thì khí phụ nhẹ.",
    light_side:
      "Khi đắc thời, Ân Quang biểu hiện thành đời sống có quý nhân âm trợ — gặp khó có người tự nguyện giúp mà không cần xin. Trong sự nghiệp, có duyên gặp người trên đỡ đầu một cách kín đáo. Có khí được nâng đỡ tự nhiên, không phải đấu đá để có chỗ.",
    shadow_side:
      "Khi cách cục thiếu phù trợ, Ân Quang khí ánh sáng yếu — quý nhân đến chậm hoặc không đủ lực. Có thể chuyển sang khí dựa dẫm vào sự đỡ đầu, không tự đứng được khi không có người trên. Trong giai đoạn cách cục bị nén, dễ rơi vào trạng thái chờ ân huệ không đến.",
  },

  {
    name: "Thiên Quý",
    group: "B",
    category: "adjective",
    ngu_hanh: "Dương Thổ",
    archetype: "Cát phụ — quý hiển, thanh quý.",
    description:
      "Thiên Quý thuộc Dương Thổ, là cát phụ tinh đi cặp với Ân Quang trong Tử Vi Đẩu Số. Khí của Thiên Quý là khí thanh quý — phẩm cách thanh tao, có duyên với các vai trò trong giới trí thức, nghệ thuật, học thuật. Bản thể có khí trang nhã, không hợp môi trường ồn ào hoặc giành giật thô. Đứng tại Mệnh hoặc Phúc Đức, sao này tô lên sắc thái cao quý ngầm — không tự khoe nhưng người tinh ý nhận ra. Khi đi cùng Ân Quang và cát tinh, cặp này tạo khí có ân huệ ngầm và phẩm cách quý phái. Đứng đơn độc thì khí phụ nhẹ.",
    light_side:
      "Khi đắc thời, Thiên Quý biểu hiện thành phẩm cách thanh tao, có duyên với giới trí thức và nghệ thuật. Trong giao tiếp, có khí làm người đối diện tự nhiên giữ ý. Hợp các vai trò trong môi trường có chiều sâu văn hóa.",
    shadow_side:
      "Khi cách cục thiếu phù trợ, Thiên Quý khí quý yếu đi, không đủ lực để đẩy thành vai trò cao. Có thể chuyển sang khí kiêu ngầm — không tham gia vào những việc cảm thấy thấp tầm, sinh khoảng cách với người xung quanh. Trong môi trường thực tế, dễ bị coi là xa lạ.",
  },

  {
    name: "Thiên Vu",
    group: "B",
    category: "adjective",
    ngu_hanh: "Âm Mộc",
    archetype: "Cát phụ — sách vở, học vấn thuần.",
    description:
      "Thiên Vu thuộc Âm Mộc, là cát phụ tinh trong Tử Vi Đẩu Số, chỉ khí sách vở và học vấn thuần. Khí của Thiên Vu là khí trí tuệ tích lũy — học hành chăm chỉ, có duyên với chữ nghĩa, hợp các nghề liên quan đến giáo dục, học thuật, nghiên cứu, viết lách. Bản thể nghiêng về kiên trì học, không học một lần mà có dự trữ tri thức dài hạn. Đứng tại Mệnh hoặc Phụ Mẫu, sao này tô lên sắc thái có chiều sâu học vấn. Khi đi cùng Văn Xương Văn Khúc và cát tinh, tổ hợp tạo thành cách cục văn chương đầy đủ. Đứng đơn độc thì khí phụ nhẹ, chỉ tô thêm phần ham học cho cung mà nó tá thủ.",
    light_side:
      "Khi đắc thời, Thiên Vu biểu hiện thành chiều sâu học vấn — không học một lần mà có dự trữ tri thức dài hạn. Hợp các nghề giáo dục, nghiên cứu, viết lách. Có khí kiên trì với chữ nghĩa, không bỏ giữa chừng.",
    shadow_side:
      "Khi cách cục thiếu phù trợ, Thiên Vu khí học có thể chuyển sang học mà không hành — đọc nhiều, biết nhiều, nhưng không vận dụng. Có thể trở thành mọt sách, ngại bước ra khỏi vùng tri thức để va chạm thực tế. Trong sự nghiệp, dễ bị động khi chỉ dựa vào lý thuyết.",
  },

  // ═══════════════════════════════════════════════════════════════════════
  // GROUP C — Khốc Hư (2 sao)
  // ═══════════════════════════════════════════════════════════════════════

  {
    name: "Thiên Khốc",
    group: "C",
    category: "adjective",
    ngu_hanh: "Dương Kim",
    archetype: "Khí trầm — nội tâm sâu, tài hoa ngầm.",
    description:
      "Thiên Khốc thuộc Dương Kim, là sao chỉ khí trầm trong Tử Vi Đẩu Số, đi cặp với Thiên Hư qua trục đối. Khí của Thiên Khốc là khí trầm sâu — không phải u uẩn mà là chiều sâu nội tâm, có khả năng cảm nhận tầng cảm xúc tinh tế. Bản thể nghiêng về suy nghĩ kỹ, sống chậm, có tài hoa ngầm trong các đề tài liên quan đến văn chương, tâm lý, chiều sâu cảm xúc. Đứng tại Mệnh hoặc Phúc Đức, sao này tô lên sắc thái nội tâm có chiều, không phô ra ngoài. Khi đi cùng cát tinh và Văn Xương, khí trầm chuyển thành tài năng văn chương có chiều sâu. Đứng đơn độc thiếu phù trợ, khí này có thể tô đậm phần trầm mặc, ít chia sẻ.",
    light_side:
      "Khi đắc thời, Thiên Khốc biểu hiện thành chiều sâu nội tâm và khả năng cảm thụ tinh tế. Hợp các nghề liên quan đến văn chương, tâm lý, công tác xã hội với người dễ tổn thương. Sức tỏa đến từ phần lắng — người tiếp xúc cảm thấy được hiểu mà không cần nói nhiều.",
    shadow_side:
      "Khi cách cục bị nén hoặc đứng đơn độc, Thiên Khốc dễ chuyển sang trầm tư quá mức — kẹt trong suy nghĩ sâu, không chia sẻ được, sinh khí cô lập âm thầm. Có thể chuyển sang nhạy cảm thái quá với cảm xúc tiêu cực, dễ chìm vào những tầng buồn không cần thiết.",
  },

  {
    name: "Thiên Hư",
    group: "C",
    category: "adjective",
    ngu_hanh: "Âm Thổ",
    archetype: "Khí trống — nội tâm rỗng, cần lấp đầy.",
    description:
      "Thiên Hư thuộc Âm Thổ, là sao chỉ khí trống trong Tử Vi Đẩu Số, đi cặp với Thiên Khốc qua trục đối. Khí của Thiên Hư là khí trống — cảm giác có khoảng rỗng bên trong cần được lấp đầy bằng tri thức, trải nghiệm, hoặc tu tập. Bản thể nghiêng về tìm kiếm chiều sâu — không thỏa mãn với bề mặt, hay đặt câu hỏi lớn về ý nghĩa. Đứng tại Mệnh hoặc Phúc Đức, sao này tô lên sắc thái khao khát tinh thần. Khi đi cùng cát tinh và sao có khí thiêng, khí trống chuyển thành chiều sâu triết lý và tu tập. Đứng đơn độc thiếu chế ngự, khí này có thể tô đậm cảm giác trống không kéo dài.",
    light_side:
      "Khi đắc thời, Thiên Hư biểu hiện thành khao khát chiều sâu — luôn tìm kiếm ý nghĩa lớn hơn, hợp các đề tài triết lý, tâm linh, học thuật. Sức tỏa đến từ phần đặt câu hỏi đúng, không thỏa mãn với câu trả lời dễ. Trong tu tập, có động lực tự nhiên để đi sâu.",
    shadow_side:
      "Khi cách cục bị nén, Thiên Hư khí trống có thể chuyển sang trống rỗng kéo dài — cảm thấy việc gì cũng không đủ, sinh khí buồn ngầm không nguyên do. Có thể chuyển sang lấp đầy bằng cách sai — đam mê quá mức, chạy theo các kích thích bề mặt mà vẫn không lấp được.",
  },

  // ═══════════════════════════════════════════════════════════════════════
  // GROUP D — Đức tinh (3 sao)
  // ═══════════════════════════════════════════════════════════════════════

  {
    name: "Thiên Đức",
    group: "D",
    category: "adjective",
    ngu_hanh: "Dương Hỏa",
    archetype: "Đức tinh — phúc khí trời, hóa giải nhẹ.",
    description:
      "Thiên Đức thuộc Dương Hỏa, là đức tinh trong Tử Vi Đẩu Số, chỉ khí phúc do trời ban — không do người tự tạo mà có sẵn trong cách cục. Khí của Thiên Đức là khí lành ấm — đi đến đâu cũng có người yêu mến, gặp khó có người đỡ. Bản thể có khí ấm tự nhiên, hợp các vai có yếu tố nuôi người, giáo dục, công tác xã hội. Đứng tại Mệnh hoặc Phúc Đức, sao này tô lên sắc thái có phần lành — đời sống bớt khắc nghiệt, các va đập lớn được giảm bớt. Khi đi cùng cát tinh và các đức tinh khác như Long Đức, tổ hợp tạo thành cách cục có phúc khí dày. Đứng đơn độc thì khí phụ nhẹ.",
    light_side:
      "Khi đắc thời, Thiên Đức biểu hiện thành đời sống có phần lành — ít gặp các va đập tột độ, có người trợ vào lúc cần. Có khí ấm tự nhiên, làm người xung quanh muốn giúp đỡ. Hợp các vai trò có yếu tố nuôi người, giáo dục, từ thiện.",
    shadow_side:
      "Khi cách cục thiếu khí lưu thông, Thiên Đức khí lành mỏng, không đủ đỡ các va đập lớn. Có thể chuyển sang khí ỷ vào phúc — chờ phần lành đến mà ngại tự tạo. Trong giai đoạn cách cục bị nén, phần đức đến chậm hoặc không kịp.",
  },

  {
    name: "Long Đức",
    group: "D",
    category: "adjective",
    ngu_hanh: "Dương Thủy",
    archetype: "Đức tinh — phúc rồng, thanh khí cao quý.",
    description:
      "Long Đức thuộc Dương Thủy, là đức tinh trong Tử Vi Đẩu Số, đi cùng nhóm với Thiên Đức và Phúc Đức. Khí của Long Đức là khí phúc rồng — phúc đến từ phẩm cách thanh tao, được người trọng vì tư cách chứ không vì tài vật. Bản thể có khí thanh quý, hợp các vai trí thức, học thuật, các môi trường có chiều sâu văn hóa. Đứng tại Mệnh hoặc Phúc Đức, sao này tô lên sắc thái phẩm hạnh được công nhận âm thầm. Khi đi cùng cát tinh và các đức tinh khác, tổ hợp tạo thành cách cục phúc đức đầy đủ — phẩm cách và phúc khí đi đôi. Đứng đơn độc thì khí phụ nhẹ.",
    light_side:
      "Khi đắc thời, Long Đức biểu hiện thành phúc đến từ phẩm cách — được người trọng vì tư cách, không cần tự đẩy. Hợp các vai trong giới trí thức, học thuật. Có khí thanh quý làm môi trường quanh mình tự nhiên có chiều sâu văn hóa.",
    shadow_side:
      "Khi cách cục thiếu cát tinh khác, Long Đức khí phúc mỏng — phẩm cách giữ được nhưng không đủ đẩy thành thực tài. Có thể chuyển sang khí giữ kẽ quá mức, kiêu ngầm trong âm thầm. Trong môi trường thực tế cần va chạm, dễ bị coi là xa lạ.",
  },

  {
    name: "Phúc Đức",
    group: "D",
    category: "adjective",
    ngu_hanh: "Dương Thổ",
    archetype: "Đức tinh — phúc tích từ tổ tiên, hậu vận lành.",
    description:
      "Phúc Đức thuộc Dương Thổ, là đức tinh trong Tử Vi Đẩu Số, chỉ khí phúc tích lũy từ tổ tiên và phần phúc đức bản thân tạo trong đời. Sao này (cùng tên cung Phúc Đức) là một trong các cát tinh chỉ phúc khí dài hạn. Khí của Phúc Đức là khí dày — không bùng phát mà thấm dần, đặc biệt biểu hiện rõ ở hậu vận. Bản thể có khí lành tự nhiên, hợp các giai đoạn dài cần kiên trì. Đứng tại Mệnh hoặc Phúc Đức, sao này tô lên sắc thái có phúc dày, đời sống về sau lành hơn về trước. Khi đi cùng cát tinh và các đức tinh khác, tổ hợp tạo thành cách cục phúc khí đầy đủ. Đứng đơn độc thì khí phụ nhẹ.",
    light_side:
      "Khi đắc thời, Phúc Đức biểu hiện thành phúc dày — đời sống về hậu vận lành hơn trước, gặp khó có phần đỡ ngầm. Có khí kiên trì tự nhiên, không bỏ giữa chừng các việc đáng làm. Trong gia đình, là chỗ dựa âm thầm cho người thân qua các thế hệ.",
    shadow_side:
      "Khi cách cục thiếu khí lưu thông, Phúc Đức khí phúc đến chậm — phần lành phải chờ hậu vận, giai đoạn đầu khá vất. Có thể chuyển sang khí ỷ vào phúc tổ tiên, ngại tự tạo phúc mới. Trong các giai đoạn cách cục bị nén, phần đức cần thời gian dài để biểu hiện.",
  },

  // ═══════════════════════════════════════════════════════════════════════
  // GROUP E — Giải tinh (2 sao)
  // ═══════════════════════════════════════════════════════════════════════

  {
    name: "Niên Giải",
    group: "E",
    category: "adjective",
    ngu_hanh: "Dương Mộc",
    archetype: "Giải tinh — hóa giải nhẹ trong năm.",
    description:
      "Niên Giải thuộc Dương Mộc, là giải tinh trong Tử Vi Đẩu Số, được an theo chi năm sinh. Khí của Niên Giải là khí hóa giải nhẹ — làm dịu các va đập trong giai đoạn lưu niên, giảm bớt phần khắc nghiệt của các sao sát đi qua. Bản thể không phải sao chủ định cách cục mà là sao điều hòa — đứng cạnh các sao sát thì làm khí sát giảm bớt, đứng cạnh các sao cát thì không làm gì đặc biệt. Đứng tại các cung Tật Ách hoặc Thiên Di, sao này tô lên khả năng thoát khỏi các tình huống khó. Khi đi cùng cát tinh, khí giải này phát huy mạnh hơn. Đứng đơn độc thì khí phụ nhẹ.",
    light_side:
      "Khi đắc thời, Niên Giải biểu hiện thành khả năng thoát khỏi các tình huống khó tự nhiên — không phải nhờ may mắn mà nhờ phản xạ tránh được hoặc gặp người giúp đúng lúc. Có khí điều hòa, làm người đối diện cảm thấy bớt căng. Hợp các vai hòa giải, trung gian, công tác xã hội.",
    shadow_side:
      "Khi cách cục thiếu cát tinh phù trợ, Niên Giải khí hóa giải yếu — không đủ lực làm dịu các va đập lớn. Có thể chuyển sang khí trông chờ vào yếu tố ngoài, ngại tự đối mặt với khó khăn. Trong giai đoạn lưu niên gặp sát mạnh, phần giải có thể không đủ.",
  },

  {
    name: "Giải Thần",
    group: "E",
    category: "adjective",
    ngu_hanh: "Dương Thổ",
    archetype: "Giải tinh — hóa giải sát khí, làm dịu xung đột.",
    description:
      "Giải Thần thuộc Dương Thổ, là giải tinh trong Tử Vi Đẩu Số, có khí hóa giải mạnh hơn Niên Giải. Khí của Giải Thần là khí làm dịu — hóa giải các va đập của sao sát, đặc biệt khi đứng cạnh các sao có khí xung động. Bản thể có khí trung gian — hiện diện làm bớt căng cho cách cục quanh nó. Đứng tại Mệnh hoặc Tật Ách, sao này tô lên sắc thái biết tránh tình huống nguy hiểm và gỡ rối khi cần. Khi đi cùng cát tinh, khí giải này phát huy đầy đủ — có khả năng làm trung gian cho các xung đột. Đứng đơn độc thì khí phụ nhẹ, chỉ giảm bớt phần căng cho cung mà nó tá thủ.",
    light_side:
      "Khi đắc thời, Giải Thần biểu hiện thành khả năng làm trung gian — biết khi nào nói và khi nào lùi, có khí làm dịu các xung đột quanh mình. Hợp các vai hòa giải, ngoại giao, công tác xã hội. Có phản xạ tránh tình huống nguy hiểm trước khi nó xảy ra.",
    shadow_side:
      "Khi cách cục thiếu cát tinh phù trợ, Giải Thần khí giải yếu đi — không đủ lực hóa giải các sát mạnh. Có thể chuyển sang khí né tránh quá mức — ngại đối mặt với xung đột chính đáng, sinh khí thỏa hiệp khi không nên. Trong giai đoạn cách cục bị nén, phần giải đến chậm.",
  },

  // ═══════════════════════════════════════════════════════════════════════
  // GROUP F — Vòng Thái Tuế (12 sao)
  // ═══════════════════════════════════════════════════════════════════════

  {
    name: "Thái Tuế",
    group: "F",
    category: "adjective",
    ngu_hanh: "Âm Hỏa",
    archetype: "Vòng đại tuế — sao chủ năm, khí cương quyết.",
    description:
      "Thái Tuế thuộc Âm Hỏa, là sao đứng đầu vòng Thái Tuế trong Tử Vi Đẩu Số, an theo chi năm sinh, là sao chủ của năm. Khí của Thái Tuế là khí cương quyết — có ý chí cao, không chịu lùi khi đã quyết, hợp các vai trò cần đứng ra chịu trách nhiệm. Bản thể nghiêng về tự chủ và bảo vệ ý kiến mình. Đứng tại Mệnh, sao này tô lên khí ngang tàng có nguyên tắc. Trong lưu niên, năm gặp Thái Tuế thường là năm bản lĩnh được thử thách, có biến động và quyết định lớn. Khi đi cùng cát tinh, khí Thái Tuế chuyển thành lực thực thi mạnh. Khi đứng cách cục thiếu chế ngự, khí này dễ chuyển sang khẩu thiệt — tranh cãi, va chạm với người khác.",
    light_side:
      "Khi đắc thời, Thái Tuế biểu hiện thành ý chí mạnh, dám đứng ra khi cần, không né va chạm chính đáng. Có khí lãnh đạo trong các tình huống cần quyết. Hợp các vai trò đòi hỏi bản lĩnh — chính trị, quản lý, công lý.",
    shadow_side:
      "Khi cách cục thiếu chế ngự, Thái Tuế dễ chuyển sang khẩu thiệt — tranh cãi với người khác về những việc nhỏ, sinh nhiều mâu thuẫn không cần thiết. Có thể chuyển sang khí cứng đầu, không nghe ai. Trong lưu niên, năm gặp Thái Tuế nặng có thể trùng với các giai đoạn căng thẳng nội tâm và va chạm với cấp trên hoặc người thân.",
  },

  {
    name: "Tang Môn",
    group: "F",
    category: "adjective",
    ngu_hanh: "Âm Mộc",
    archetype: "Vòng đại tuế — khí buồn, mất mát, tang sự.",
    description:
      "Tang Môn thuộc Âm Mộc, là sao trong vòng Thái Tuế, đi cùng nhóm với Điếu Khách. Khí của Tang Môn là khí buồn — chỉ các giai đoạn có mất mát, chia ly, hoặc tâm trạng trầm xuống. Đây không phải sao báo điềm cụ thể mà là sao mô tả năng lượng buồn của một thời kỳ. Bản thể đi qua các giai đoạn lưu niên gặp Tang Môn thường có tâm trạng lắng, dễ nghĩ về những gì đã mất. Đứng tại các cung quan trọng, sao này tô lên sắc thái nội tâm có chiều buồn ngầm. Khi đi cùng cát tinh, khí buồn được hóa giải bớt, chuyển thành chiều sâu cảm xúc. Đứng đơn độc đi cùng sát tinh, khí này có thể tô đậm các giai đoạn khó khăn về cảm xúc.",
    light_side:
      "Trong khía cạnh tích cực, khí Tang Môn cho phép người ta đi sâu vào nỗi buồn để hiểu mình rõ hơn. Đây là khí của các giai đoạn ngẫm lại — biết trân trọng những gì còn, biết tiễn đưa những gì đã hết. Hợp các nghề có yếu tố tâm lý, công tác xã hội với người mất mát.",
    shadow_side:
      "Khi cách cục bị nén hoặc đi cùng sát tinh, Tang Môn khí buồn dày lên, dễ chuyển sang trầm cảm tâm lý hoặc tâm trạng chùng kéo dài. Trong lưu niên, năm gặp Tang Môn nặng có thể trùng với các giai đoạn chia ly hoặc mất mát trong gia đình. Cần được giữ ấm bằng các quan hệ thân tín và chăm sóc tâm lý.",
  },

  {
    name: "Điếu Khách",
    group: "F",
    category: "adjective",
    ngu_hanh: "Dương Hỏa",
    archetype: "Vòng đại tuế — khí phúng viếng, thăm hỏi tang sự.",
    description:
      "Điếu Khách thuộc Dương Hỏa, là sao trong vòng Thái Tuế, đi cặp với Tang Môn qua trục. Khí của Điếu Khách là khí phúng viếng — chỉ các giai đoạn có tang sự xảy ra trong vòng quan hệ, hoặc các tình huống cần đi thăm hỏi người buồn. Bản thể nghiêng về vai hỗ trợ tinh thần — biết an ủi, biết ngồi với người đang khó. Đứng tại các cung quan trọng, sao này tô lên sắc thái có duyên với các nghề liên quan đến chăm sóc cuối đời, công tác từ thiện. Khi đi cùng cát tinh, khí phúng chuyển thành lòng trắc ẩn và khả năng đồng hành. Đứng đơn độc đi cùng sát tinh, khí này có thể tô đậm các giai đoạn có nhiều việc tang trong vòng quan hệ.",
    light_side:
      "Trong khía cạnh tích cực, Điếu Khách biểu hiện thành lòng trắc ẩn — biết ngồi với người đang khó, không né tránh các tình huống nặng cảm xúc. Hợp các nghề chăm sóc cuối đời, tâm lý, công tác xã hội. Có khí làm người buồn cảm thấy được hiểu.",
    shadow_side:
      "Khi cách cục bị nén hoặc đi cùng sát tinh, Điếu Khách trong lưu niên có thể trùng với các giai đoạn có nhiều tin buồn trong vòng quan hệ. Có thể chuyển sang khí thấm buồn của người khác đến mức ảnh hưởng tâm trạng mình. Cần biết tách bạch giữa đồng cảm và mang gánh.",
  },

  {
    name: "Phan Án",
    group: "F",
    category: "adjective",
    ngu_hanh: "Dương Thổ",
    archetype: "Vòng đại tuế — khí kết án, tranh tụng.",
    description:
      "Phan Án thuộc Dương Thổ, là sao trong vòng Thái Tuế, có khí liên quan đến tranh tụng và quy kết. Khí của Phan Án là khí phán xét — chỉ các tình huống có tranh chấp, kiện cáo, hoặc các giai đoạn bị xét đoán. Bản thể nghiêng về có ý kiến rõ ràng về đúng sai, không thỏa hiệp dễ. Đứng tại các cung quan hệ, sao này tô lên sắc thái có khả năng bị vướng vào tranh tụng nhỏ trong các giai đoạn lưu niên. Khi đi cùng cát tinh và Thiên Hình, khí này chuyển thành khả năng làm nghề luật. Đứng đơn độc đi cùng sát tinh, khí này có thể tô đậm các va chạm pháp lý nhẹ.",
    light_side:
      "Trong khía cạnh tích cực, Phan Án biểu hiện thành khả năng phân định đúng sai rõ ràng — biết ai có lý, ai sai, không hùa theo đám đông. Hợp các nghề luật, kiểm toán, công tác có yếu tố phán xét chính ngạch. Có khí cương trực trong các tình huống cần đứng về lẽ phải.",
    shadow_side:
      "Khi cách cục bị nén hoặc đi cùng sát tinh, Phan Án trong lưu niên có thể trùng với các giai đoạn có tranh chấp nhỏ — kiện cáo về hợp đồng, mâu thuẫn về tài sản. Có thể chuyển sang khí cứng nhắc trong việc giữ lý của mình, không nhường khi nên nhường.",
  },

  {
    name: "Tuế Dịch",
    group: "F",
    category: "adjective",
    ngu_hanh: "Dương Hỏa",
    archetype: "Vòng đại tuế — khí dịch chuyển trong năm.",
    description:
      "Tuế Dịch thuộc Dương Hỏa, là sao trong vòng Thái Tuế, có khí liên quan đến dịch chuyển và biến đổi. Khí của Tuế Dịch là khí thay đổi — chỉ các giai đoạn lưu niên có biến động về chỗ ở, công việc, hoặc môi trường sống. Bản thể đi qua giai đoạn gặp Tuế Dịch thường có động lực đổi mới — không yên với cái đang có, muốn chuyển sang vùng đất mới. Đứng tại các cung như Thiên Di hoặc Quan Lộc, sao này tô lên sắc thái có nhịp dịch chuyển. Khi đi cùng cát tinh và Thiên Mã, tổ hợp tạo thành cách cục có lực di chuyển mạnh. Đứng đơn độc đi cùng sát tinh, khí này có thể tô đậm phần xáo trộn không cần thiết.",
    light_side:
      "Khi đắc thời, Tuế Dịch biểu hiện thành lực đổi mới — không bám vào cái đã hết nhịp, dám chuyển sang môi trường mới khi cần. Hợp các nghề có yếu tố di chuyển — du lịch, vận chuyển, ngoại thương. Có khí linh hoạt làm thích nghi nhanh.",
    shadow_side:
      "Khi cách cục bị nén, Tuế Dịch khí dịch chuyển có thể chuyển sang xáo trộn không định hướng — đổi liên tục mà không sâu vào việc nào. Trong lưu niên, năm gặp Tuế Dịch nặng có thể trùng với các giai đoạn không yên về chỗ ở hoặc công việc.",
  },

  {
    name: "Tức Thần",
    group: "F",
    category: "adjective",
    ngu_hanh: "Âm Thủy",
    archetype: "Vòng đại tuế — khí ngừng nghỉ, lắng xuống.",
    description:
      "Tức Thần thuộc Âm Thủy, là sao trong vòng Thái Tuế, có khí ngừng nghỉ. Khí của Tức Thần là khí lắng — chỉ các giai đoạn lưu niên có nhịp chậm lại, không phải chững mà là dừng để thở. Bản thể đi qua giai đoạn gặp Tức Thần thường có nhu cầu nghỉ ngơi, đánh giá lại, không vội đẩy việc. Đứng tại các cung quan trọng, sao này tô lên sắc thái có khả năng biết khi nào nên dừng. Khi đi cùng cát tinh, khí lắng chuyển thành thời gian tu tập và phục hồi. Đứng đơn độc đi cùng sát tinh, khí này có thể tô đậm phần trì trệ kéo dài.",
    light_side:
      "Khi đắc thời, Tức Thần biểu hiện thành khả năng biết khi nào nên dừng — không đẩy việc khi không phải lúc. Hợp các giai đoạn cần nghỉ ngơi, tu tập, đánh giá lại. Có khí điềm tĩnh tự nhiên trong các tình huống cần kiên nhẫn.",
    shadow_side:
      "Khi cách cục bị nén, Tức Thần khí lắng có thể chuyển sang trì trệ — dừng quá lâu khi nên đi tiếp. Có thể chuyển sang khí thụ động, không khởi động được khi nhịp đã hết. Trong lưu niên, năm gặp Tức Thần nặng có thể trùng với các giai đoạn cảm thấy mất động lực.",
  },

  {
    name: "Hối Khí",
    group: "F",
    category: "adjective",
    ngu_hanh: "Âm Thổ",
    archetype: "Vòng đại tuế — khí hối tiếc, ngẫm lại.",
    description:
      "Hối Khí thuộc Âm Thổ, là sao trong vòng Thái Tuế, có khí hối tiếc và ngẫm lại. Khí của Hối Khí là khí nhìn lại — chỉ các giai đoạn lưu niên có nhiều suy ngẫm về quá khứ, đánh giá lại các quyết định đã làm. Bản thể đi qua giai đoạn gặp Hối Khí thường có nhu cầu nhìn lại con đường — không phải dằn vặt mà là rút bài học. Đứng tại các cung Phúc Đức hoặc Tật Ách, sao này tô lên sắc thái có chiều sâu suy nghiệm. Khi đi cùng cát tinh và sao có khí học, khí hối chuyển thành sự trưởng thành nội tâm. Đứng đơn độc đi cùng sát tinh, khí này có thể tô đậm phần dằn vặt kéo dài.",
    light_side:
      "Khi đắc thời, Hối Khí biểu hiện thành khả năng tự ngẫm — biết rút bài học từ những việc đã qua, không lặp lại lỗi cũ. Hợp các giai đoạn cần nhìn lại con đường để định hướng tiếp. Có khí trưởng thành nội tâm tự nhiên qua thời gian.",
    shadow_side:
      "Khi cách cục bị nén, Hối Khí dễ chuyển sang dằn vặt — kẹt lại trong các quyết định cũ không thay đổi được, sinh khí buồn ngầm về quá khứ. Có thể chuyển sang tự trách quá mức, không cho phép mình tha thứ cho lỗi đã qua. Trong giai đoạn lưu niên nặng, có thể trùng với các giai đoạn tâm trạng chùng.",
  },

  {
    name: "Tuế Kiện",
    group: "F",
    category: "adjective",
    ngu_hanh: "Dương Thổ",
    archetype: "Vòng đại tuế — khí kiện tụng, tranh chấp.",
    description:
      "Tuế Kiện thuộc Dương Thổ, là sao trong vòng Thái Tuế, có khí kiện tụng. Khí của Tuế Kiện là khí tranh tụng — chỉ các giai đoạn lưu niên có khả năng vướng vào kiện cáo, tranh chấp về tài sản hoặc hợp đồng. Bản thể đi qua giai đoạn gặp Tuế Kiện thường có các tình huống cần xử lý qua hệ thống pháp lý hoặc văn bản chính thức. Đứng tại các cung Tài Bạch hoặc Điền Trạch, sao này tô lên sắc thái có khả năng vướng tranh chấp nhỏ về tài chính. Khi đi cùng cát tinh và Thiên Hình, khí kiện chuyển thành khả năng làm nghề luật hoặc xử lý hồ sơ. Đứng đơn độc đi cùng sát tinh, khí này có thể tô đậm các va chạm pháp lý.",
    light_side:
      "Khi đắc thời, Tuế Kiện biểu hiện thành khả năng xử lý các tình huống cần qua hệ thống — có lợi thế trong các nghề luật, hành chính, kiểm toán. Có khí tỉnh táo trong các va chạm pháp lý — biết khi nào nên kiện và khi nào nên thỏa thuận.",
    shadow_side:
      "Khi cách cục bị nén hoặc đi cùng sát tinh, Tuế Kiện trong lưu niên có thể trùng với các giai đoạn vướng kiện cáo nhỏ — tranh chấp hợp đồng, mâu thuẫn về quyền sở hữu. Có thể chuyển sang khí dễ kiện cáo, sinh nhiều mâu thuẫn pháp lý không cần thiết.",
  },

  {
    name: "Vong Thần",
    group: "F",
    category: "adjective",
    ngu_hanh: "Âm Thủy",
    archetype: "Vòng đại tuế — khí thoát mất, đi xa quê.",
    description:
      "Vong Thần thuộc Âm Thủy, là sao trong vòng Thái Tuế, có khí thoát mất. Khí của Vong Thần là khí xa quê — chỉ các giai đoạn lưu niên có khả năng phải rời xa nguồn gốc, đi lập nghiệp ở vùng khác hoặc rời gia đình. Bản thể đi qua giai đoạn gặp Vong Thần thường có nhu cầu tách khỏi môi trường cũ để tìm cơ hội mới. Đứng tại các cung Thiên Di hoặc Phụ Mẫu, sao này tô lên sắc thái có duyên với việc xa nhà. Khi đi cùng cát tinh và Thiên Mã, khí thoát chuyển thành cơ hội phát triển ở vùng đất mới. Đứng đơn độc đi cùng sát tinh, khí này có thể tô đậm cảm giác mất gốc.",
    light_side:
      "Khi đắc thời, Vong Thần biểu hiện thành dám đi xa để tìm cơ hội — không bám vào quê cũ khi nhịp đã hết. Hợp các nghề liên quan đến di chuyển, làm việc xa nhà, du học, di cư. Có khí tự lập tự nhiên — biết tự đứng khi không có gia đình bên cạnh.",
    shadow_side:
      "Khi cách cục bị nén, Vong Thần khí thoát có thể chuyển sang cảm giác mất gốc — đi xa rồi không tìm được nơi thuộc về, sinh khí cô đơn dài hạn. Có thể chuyển sang khí phiêu bạt — đi nhiều mà không định cư được. Trong lưu niên gặp Vong Thần nặng, có thể trùng với các giai đoạn rời xa người thân.",
  },

  {
    name: "Tướng Tinh",
    group: "F",
    category: "adjective",
    ngu_hanh: "Dương Mộc",
    archetype: "Vòng đại tuế — khí thủ lĩnh, đứng đầu nhóm.",
    description:
      "Tướng Tinh thuộc Dương Mộc, là sao đứng đầu vòng Tướng Tinh trong Tử Vi Đẩu Số (vòng phụ của Thái Tuế). Khí của Tướng Tinh là khí thủ lĩnh — đứng đầu nhóm, có khả năng tổ chức và dẫn dắt. Bản thể nghiêng về vai chủ đạo, không thoải mái khi phải đứng sau. Đứng tại Mệnh hoặc Quan Lộc, sao này tô lên sắc thái có khí lãnh đạo trong nhóm nhỏ. Khi đi cùng cát tinh và các sao quân tử, khí tướng chuyển thành lực tổ chức bền — biết phân vai, biết giao việc. Đứng đơn độc đi cùng sát tinh, khí này có thể tô đậm phần áp đặt khi không có quân theo.",
    light_side:
      "Khi đắc thời, Tướng Tinh biểu hiện thành khả năng tổ chức và dẫn dắt nhóm — biết phân vai, biết giao việc, biết khi nào đẩy ai. Hợp các vai quản lý cấp trung, trưởng nhóm, đội trưởng. Có khí làm người dưới tự nhiên nghe theo.",
    shadow_side:
      "Khi cách cục thiếu chế ngự, Tướng Tinh dễ chuyển sang áp đặt — không nghe ý kiến khác, ép nhóm theo mình. Có thể chuyển sang khí cô lập trên đỉnh khi không tìm được người xứng làm phó. Trong các vai không có quyền hạn rõ, dễ va chạm với cấp trên thực sự.",
  },

  {
    name: "Quán Tác",
    group: "F",
    category: "adjective",
    ngu_hanh: "Dương Kim",
    archetype: "Vòng đại tuế — khí giam giữ, bó buộc.",
    description:
      "Quán Tác thuộc Dương Kim, là sao trong vòng Thái Tuế, có khí giam giữ và bó buộc. Khí của Quán Tác là khí áp lực — chỉ các giai đoạn lưu niên có cảm giác bị bó hẹp, không di chuyển được, vướng vào các tình huống ràng buộc khó thoát. Bản thể đi qua giai đoạn gặp Quán Tác thường có cảm giác bị giam trong vai diễn không phù hợp hoặc môi trường không thoải mái. Đứng tại các cung quan hệ, sao này tô lên sắc thái có cam kết khó tháo. Khi đi cùng cát tinh, khí áp lực chuyển thành kỷ luật và sự kiên trì giữ cam kết. Đứng đơn độc đi cùng sát tinh, khí này có thể tô đậm phần ngột ngạt kéo dài.",
    light_side:
      "Trong khía cạnh tích cực, Quán Tác biểu hiện thành khả năng giữ cam kết khó — không bỏ giữa chừng các trách nhiệm đã nhận. Hợp các vai có yếu tố trách nhiệm dài hạn — chăm người yếu, giữ chức vụ khó. Có khí kiên trì tự nhiên qua các giai đoạn áp lực.",
    shadow_side:
      "Khi cách cục bị nén, Quán Tác khí giam giữ dày lên — cảm giác bị bó trong vai diễn không phù hợp, không thoát ra được. Trong lưu niên, năm gặp Quán Tác nặng có thể trùng với các giai đoạn vướng vào hợp đồng khó hủy hoặc cam kết ngột ngạt.",
  },

  {
    name: "Lưu Hà",
    group: "F",
    category: "adjective",
    ngu_hanh: "Âm Thủy",
    archetype: "Vòng đại tuế — khí trôi chảy, hao tổn ngầm.",
    description:
      "Lưu Hà thuộc Âm Thủy, là sao trong vòng Thái Tuế, có khí trôi chảy và hao tổn ngầm. Khí của Lưu Hà là khí dòng nước trôi — chỉ các giai đoạn có hao hụt nhỏ kéo dài, tài sản hoặc sức khỏe rỉ đi từng chút. Bản thể đi qua giai đoạn gặp Lưu Hà thường có cảm giác có thứ gì đó đang chảy đi mà khó nắm. Đứng tại các cung Tài Bạch hoặc Tật Ách, sao này tô lên sắc thái cần để ý đến hao mòn ngầm. Khi đi cùng cát tinh, khí trôi chuyển thành nhịp lưu thông tài chính lành mạnh. Đứng đơn độc đi cùng sát tinh, khí này có thể tô đậm phần thâm hụt không nhìn thấy ngay.",
    light_side:
      "Trong khía cạnh tích cực, Lưu Hà biểu hiện thành khả năng nhận ra các hao mòn ngầm — biết kiểm tra dòng chảy tài chính và sức khỏe để điều chỉnh kịp. Hợp các nghề liên quan đến kiểm soát dòng chảy — kế toán, kiểm toán, y tế dự phòng.",
    shadow_side:
      "Khi cách cục bị nén hoặc đi cùng sát tinh, Lưu Hà khí trôi dày lên — tài sản rỉ đi qua các khoản chi nhỏ không kiểm soát, sức khỏe có hao tổn ngầm khó phát hiện. Trong lưu niên, năm gặp Lưu Hà nặng có thể trùng với các giai đoạn cần để ý đến quản lý chi tiêu và kiểm tra sức khỏe định kỳ.",
  },

  // ═══════════════════════════════════════════════════════════════════════
  // GROUP G — Vòng sát + sát lẻ (8 sao)
  // ═══════════════════════════════════════════════════════════════════════

  {
    name: "Kiếp Sát",
    group: "G",
    category: "adjective",
    ngu_hanh: "Âm Hỏa",
    archetype: "Sao sát — khí cướp đoạt, mất mát đột ngột.",
    description:
      "Kiếp Sát thuộc Âm Hỏa, là sao sát trong vòng Tướng Tinh của Tử Vi Đẩu Số. Khí của Kiếp Sát là khí cướp đoạt — chỉ các tình huống có mất mát đột ngột về tài sản, quan hệ, hoặc sức khỏe. Bản thể đi qua giai đoạn gặp Kiếp Sát thường có các va đập bất ngờ — mất việc đột ngột, hỏng hợp đồng, mất đồ. Đứng tại các cung Tài Bạch hoặc Tật Ách, sao này tô lên sắc thái có khả năng vướng các tổn thất không lường trước. Khi đi cùng cát tinh và sao có khí giải, khí kiếp được hóa giải bớt, chuyển thành khả năng chấp nhận mất mát mà không gãy. Đứng đơn độc đi cùng sát tinh khác, khí này có thể tô đậm phần biến cố trong lưu niên.",
    light_side:
      "Trong khía cạnh tích cực, Kiếp Sát biểu hiện thành khả năng buông bỏ — biết chấp nhận mất mát khi không thể giữ, không bám vào cái đã đi. Hợp các giai đoạn cần làm sạch — bỏ các quan hệ độc, các tài sản gánh nặng. Có khí chấp nhận tự nhiên qua các va đập.",
    shadow_side:
      "Khi cách cục bị nén hoặc đi cùng các sát tinh khác, Kiếp Sát trong lưu niên có thể trùng với các giai đoạn có biến cố tài sản — mất mát đột ngột, hỏng kế hoạch lớn. Có thể chuyển sang khí lo sợ liên tục về việc mất, sinh khí phòng vệ quá mức trong giao tiếp tài chính.",
  },

  {
    name: "Tai Sát",
    group: "G",
    category: "adjective",
    ngu_hanh: "Âm Hỏa",
    archetype: "Sao sát — khí va đập, tổn hao bất ngờ.",
    description:
      "Tai Sát thuộc Âm Hỏa, là sao sát trong vòng Tướng Tinh, đi cùng nhóm với Kiếp Sát và Thiên Sát. Khí của Tai Sát là khí va đập — chỉ các tình huống có tổn hao bất ngờ, tai nạn nhỏ, hoặc các sự kiện ngoài kế hoạch làm hao tổn sức lực. Bản thể đi qua giai đoạn gặp Tai Sát thường có các va chạm vật lý hoặc tinh thần không định trước. Đứng tại các cung Tật Ách hoặc Thiên Di, sao này tô lên sắc thái cần để ý đến an toàn. Khi đi cùng cát tinh và sao giải, khí va được hóa giải bớt — biết tránh tình huống nguy hiểm. Đứng đơn độc đi cùng sát tinh khác, khí này có thể tô đậm các giai đoạn có biến cố nhỏ liên tục.",
    light_side:
      "Trong khía cạnh tích cực, Tai Sát biểu hiện thành khả năng tỉnh táo trong các tình huống nguy hiểm — biết tránh trước khi va đập xảy ra. Có khí cảnh giác tự nhiên trong các môi trường có rủi ro. Hợp các nghề có yếu tố an toàn, kiểm soát rủi ro.",
    shadow_side:
      "Khi cách cục bị nén hoặc đi cùng sát tinh khác, Tai Sát trong lưu niên có thể trùng với các giai đoạn có nhiều tổn hao nhỏ liên tục — va chạm giao thông nhẹ, hỏng đồ, ốm vặt kéo dài. Có thể chuyển sang khí lo lắng quá mức về an toàn, sinh khí phòng vệ ngột ngạt.",
  },

  {
    name: "Nguyệt Sát",
    group: "G",
    category: "adjective",
    ngu_hanh: "Âm Thổ",
    archetype: "Sao sát — khí nhỏ giọt, hao tổn từng chút.",
    description:
      "Nguyệt Sát thuộc Âm Thổ, là sao sát trong vòng Tướng Tinh, có khí hao tổn từng chút theo nhịp tháng. Khí của Nguyệt Sát là khí thấm dần — chỉ các giai đoạn có hao mòn ngầm về sức khỏe hoặc tài chính, không bùng phát mà rỉ qua thời gian. Bản thể đi qua giai đoạn gặp Nguyệt Sát thường có các vấn đề nhỏ tích lũy — không nguy hiểm cấp tính nhưng kéo dài thì nặng. Đứng tại các cung Tật Ách hoặc Tài Bạch, sao này tô lên sắc thái cần để ý đến các khoản hao tổn chậm. Khi đi cùng cát tinh và sao giải, khí hao được điều hòa. Đứng đơn độc đi cùng sát tinh khác, khí này có thể tô đậm phần thâm hụt dài hạn.",
    light_side:
      "Trong khía cạnh tích cực, Nguyệt Sát biểu hiện thành khả năng nhận ra các hao tổn nhỏ kịp thời — biết điều chỉnh trước khi thành vấn đề lớn. Hợp các nghề liên quan đến quản lý dài hạn, kiểm soát chất lượng, y tế dự phòng. Có khí cẩn thận tự nhiên với các chi tiết nhỏ.",
    shadow_side:
      "Khi cách cục bị nén hoặc đi cùng sát tinh khác, Nguyệt Sát có thể tô đậm các vấn đề mãn tính — sức khỏe có chỗ rỉ kéo dài, tài chính có thâm hụt nhỏ tích lũy. Có thể chuyển sang khí lo âu mãn tính về các vấn đề chưa rõ thành hình.",
  },

  {
    name: "Thiên Sát",
    group: "G",
    category: "adjective",
    ngu_hanh: "Dương Hỏa",
    archetype: "Sao sát — khí cắt đoạn, ngắt mạch.",
    description:
      "Thiên Sát thuộc Dương Hỏa, là sao sát trong vòng Tướng Tinh. Khí của Thiên Sát là khí cắt đoạn — chỉ các tình huống có sự đứt mạch đột ngột, dừng lại bất ngờ, hoặc kết thúc khi chưa muốn. Bản thể đi qua giai đoạn gặp Thiên Sát thường có các sự kiện làm chấm dứt giai đoạn cũ — kết thúc một quan hệ, một dự án, một chương đời. Đứng tại các cung quan hệ hoặc Quan Lộc, sao này tô lên sắc thái có khả năng có biến cố ngắt mạch. Khi đi cùng cát tinh, khí cắt chuyển thành khả năng dứt khoát đóng các chương cũ. Đứng đơn độc đi cùng sát tinh khác, khí này có thể tô đậm phần đứt gãy đột ngột.",
    light_side:
      "Trong khía cạnh tích cực, Thiên Sát biểu hiện thành khả năng dứt khoát kết thúc — không kéo dài các quan hệ hoặc dự án đã không còn nhịp. Có khí cắt gọt rõ ràng — biết khi nào nên dừng. Hợp các giai đoạn cần làm sạch để mở chương mới.",
    shadow_side:
      "Khi cách cục bị nén hoặc đi cùng sát tinh khác, Thiên Sát trong lưu niên có thể trùng với các giai đoạn có biến cố làm thay đổi đột ngột — kết thúc công việc bất ngờ, chia tay khi chưa sẵn sàng. Có thể chuyển sang khí sợ kết thúc, ngại đóng các chương dù biết cần đóng.",
  },

  {
    name: "Chỉ Bối",
    group: "G",
    category: "adjective",
    ngu_hanh: "Âm Mộc",
    archetype: "Sao sát nhẹ — khí cản trở, làm chậm.",
    description:
      "Chỉ Bối thuộc Âm Mộc, là sao sát nhẹ trong Tử Vi Đẩu Số, có khí cản trở. Khí của Chỉ Bối là khí làm chậm — chỉ các tình huống có lực cản khiến công việc không tiến triển như mong, gặp các vướng nhỏ liên tục. Bản thể đi qua giai đoạn gặp Chỉ Bối thường có cảm giác mọi việc chậm hơn dự tính, các đầu mối khó nối với nhau. Đứng tại các cung Quan Lộc hoặc Thiên Di, sao này tô lên sắc thái cần kiên nhẫn với tiến độ. Khi đi cùng cát tinh và sao giải, khí cản chuyển thành khả năng đi chậm mà chắc. Đứng đơn độc đi cùng sát tinh khác, khí này có thể tô đậm phần trì trệ kéo dài.",
    light_side:
      "Trong khía cạnh tích cực, Chỉ Bối biểu hiện thành khả năng kiên nhẫn — biết chấp nhận tiến độ chậm khi không thể đẩy nhanh, không nóng vội phá hỏng cấu trúc. Hợp các giai đoạn cần xây nền móng dài hạn. Có khí điềm tĩnh trong các tình huống nhiều cản trở.",
    shadow_side:
      "Khi cách cục bị nén hoặc đi cùng sát tinh khác, Chỉ Bối trong lưu niên có thể tô đậm phần trì trệ — kế hoạch bị trễ liên tục, các vướng nhỏ tích lũy thành cản trở lớn. Có thể chuyển sang khí nản, mất động lực đẩy việc khi gặp nhiều cản liên tiếp.",
  },

  {
    name: "Không Vong",
    group: "G",
    category: "adjective",
    ngu_hanh: "Âm Thổ",
    archetype: "Sao án ngữ — khí trống vô, hóa hư không.",
    description:
      "Không Vong thuộc Âm Thổ, là sao án ngữ trong Tử Vi Đẩu Số, có khí làm hư không hóa giải các sao quanh nó. Khí của Không Vong là khí trống — không phải buồn mà là làm cho các năng lượng quanh nó không tụ được, dễ tan đi. Bản thể đi qua giai đoạn gặp Không Vong thường có cảm giác công sức đổ ra mà kết quả không tụ. Đứng tại các cung quan trọng, sao này tô lên sắc thái có khí hao tán. Khi đi cùng sao có khí xấu, Không Vong có thể hóa giải bớt phần xấu. Khi đi cùng cát tinh, khí cát có thể bị tan bớt — đây là sao 'cứu hung mà cũng giảm cát'. Đứng đơn độc thì khí phụ nhẹ, chỉ tô thêm phần tan cho cung mà nó tá thủ.",
    light_side:
      "Trong khía cạnh tích cực, Không Vong biểu hiện thành khả năng buông — biết không cần giữ tất cả, biết để mọi thứ tự tan khi đến lúc. Hợp các đề tài tâm linh và tu tập về tính không. Có khí hóa giải bớt các sát mạnh khi đứng cạnh sao xấu. Trong tu tập, là khí giúp người ta không bám.",
    shadow_side:
      "Khi đứng cạnh cát tinh hoặc cách cục cần tụ khí, Không Vong làm khí cát bị tan — công sức đổ ra không tụ thành kết quả, các cát tinh quanh nó mất bớt lực. Có thể chuyển sang khí thất vọng kéo dài khi cố gắng mà không thấy kết quả tương xứng.",
  },

  {
    name: "Âm Sát",
    group: "G",
    category: "adjective",
    ngu_hanh: "Âm Thủy",
    archetype: "Sát phụ — khí ám ngầm, ảnh hưởng âm.",
    description:
      "Âm Sát thuộc Âm Thủy, là sát phụ tinh trong Tử Vi Đẩu Số, có khí âm ngầm. Khí của Âm Sát là khí ám — chỉ các ảnh hưởng âm khó nhìn thấy ngay, làm cách cục quanh nó có sắc thái nặng. Bản thể đi qua giai đoạn gặp Âm Sát thường có cảm giác môi trường có gì đó không lành nhưng chưa thấy rõ. Đứng tại các cung Tật Ách hoặc Phúc Đức, sao này tô lên sắc thái cần để ý đến các yếu tố vô hình ảnh hưởng tâm trạng. Khi đi cùng cát tinh và sao giải, khí ám được điều hòa. Đứng đơn độc đi cùng sát tinh khác, khí này có thể tô đậm phần u ám tâm lý.",
    light_side:
      "Trong khía cạnh tích cực, Âm Sát biểu hiện thành khả năng nhạy bén với các tín hiệu vô hình — đọc được không khí của môi trường, nhận ra điều không lành trước khi nó hiện rõ. Hợp các nghề liên quan đến tâm linh, tâm lý chiều sâu. Có khí cảnh giác tự nhiên với các nguồn năng lượng âm.",
    shadow_side:
      "Khi cách cục bị nén hoặc đi cùng sát tinh khác, Âm Sát có thể tô đậm phần u ám tâm lý — cảm thấy môi trường nặng, tâm trạng chùng không rõ nguyên do. Có thể chuyển sang khí dễ bị ảnh hưởng bởi nguồn năng lượng tiêu cực bên ngoài, cần học cách tự lọc.",
  },

  {
    name: "Phá Toái",
    group: "G",
    category: "adjective",
    ngu_hanh: "Âm Hỏa",
    archetype: "Sao sát nhẹ — khí vỡ vụn, tổn hại nhỏ.",
    description:
      "Phá Toái thuộc Âm Hỏa, là sao sát nhẹ trong Tử Vi Đẩu Số, có khí phá vụn. Khí của Phá Toái là khí vỡ nhỏ — chỉ các tổn thất nhỏ liên tục về vật chất, đồ dùng, hoặc các quan hệ ngoại vi. Bản thể đi qua giai đoạn gặp Phá Toái thường có các hỏng hóc nhỏ — đồ dùng vỡ, hợp đồng nhỏ trục trặc, các va chạm nhẹ. Đứng tại các cung Tài Bạch hoặc Điền Trạch, sao này tô lên sắc thái cần để ý đến hao tổn vật chất nhỏ. Khi đi cùng cát tinh và sao giải, khí phá được điều hòa, chuyển thành khả năng chấp nhận hao tổn nhỏ mà không phiền. Đứng đơn độc đi cùng sát tinh khác, khí này có thể tô đậm phần phiền nhiễu nhỏ.",
    light_side:
      "Trong khía cạnh tích cực, Phá Toái biểu hiện thành khả năng chấp nhận hao tổn nhỏ — không phiền lòng vì vài đồ vỡ hoặc hợp đồng nhỏ trục trặc. Có khí điềm tĩnh tự nhiên với các phiền nhiễu hằng ngày. Hợp tâm thế biết đời sống có nhiều hao mòn nhỏ là chuyện bình thường.",
    shadow_side:
      "Khi cách cục bị nén hoặc đi cùng sát tinh khác, Phá Toái có thể tô đậm phần phiền nhiễu nhỏ liên tục — mọi thứ đều có chỗ trục trặc, đồ dùng hay vỡ, hợp đồng hay sai sót nhỏ. Có thể chuyển sang khí cáu kỉnh với các tiểu tiết, sinh tâm trạng chùng vì các phiền nhỏ tích lũy.",
  },

  // ═══════════════════════════════════════════════════════════════════════
  // GROUP H — Thương Sứ + bệnh tinh (3 sao)
  // ═══════════════════════════════════════════════════════════════════════

  {
    name: "Thiên Thương",
    group: "H",
    category: "adjective",
    ngu_hanh: "Dương Thủy",
    archetype: "Hung tinh nhẹ — khí tổn thương, hao tổn.",
    description:
      "Thiên Thương thuộc Dương Thủy, là hung tinh nhẹ trong Tử Vi Đẩu Số, đi cặp với Thiên Sứ ở hai bên cung Mệnh trong cấu trúc Thương Sứ. Khí của Thiên Thương là khí tổn thương — chỉ các tình huống có hao tổn về sức khỏe hoặc cảm xúc. Bản thể đi qua giai đoạn gặp Thiên Thương thường có cảm giác có gì đó bị tổn — chấn thương nhỏ, vết thương cũ tái phát, hoặc cảm xúc chùng. Đứng tại các cung Tật Ách hoặc Phúc Đức, sao này tô lên sắc thái cần để ý đến chăm sóc bản thân. Khi đi cùng cát tinh và sao giải, khí thương được điều hòa. Đứng đơn độc đi cùng sát tinh khác, khí này có thể tô đậm phần hao tổn kéo dài.",
    light_side:
      "Trong khía cạnh tích cực, Thiên Thương biểu hiện thành khả năng nhận ra dấu hiệu tổn thương sớm — biết khi nào cần dừng, khi nào cần chữa. Hợp các nghề liên quan đến chăm sóc sức khỏe, tâm lý, công tác xã hội với người tổn thương. Có khí đồng cảm tự nhiên với người đang khó.",
    shadow_side:
      "Khi cách cục bị nén hoặc đi cùng sát tinh khác, Thiên Thương có thể tô đậm phần hao tổn — sức khỏe có chỗ rỉ kéo dài, các vết thương cũ tái phát. Trong giai đoạn lưu niên, có thể trùng với các thời kỳ cảm xúc chùng vì các tổn thương cũ chưa lành.",
  },

  {
    name: "Thiên Sứ",
    group: "H",
    category: "adjective",
    ngu_hanh: "Âm Thủy",
    archetype: "Hung tinh nhẹ — khí điềm báo, dấu hiệu xấu nhỏ.",
    description:
      "Thiên Sứ thuộc Âm Thủy, là hung tinh nhẹ trong Tử Vi Đẩu Số, đi cặp với Thiên Thương trong cấu trúc Thương Sứ ở hai bên cung Mệnh. Khí của Thiên Sứ là khí điềm — chỉ các dấu hiệu nhỏ báo trước biến cố, các cảnh báo ngầm trước khi sự việc rõ ràng. Bản thể đi qua giai đoạn gặp Thiên Sứ thường có các giấc mơ kỳ lạ hoặc cảm giác trực giác mạnh báo trước điều gì đó. Đứng tại các cung Tật Ách hoặc Phúc Đức, sao này tô lên sắc thái có nhạy bén với các tín hiệu vô hình. Khi đi cùng cát tinh và sao giải, khí điềm chuyển thành trực giác hữu ích. Đứng đơn độc đi cùng sát tinh khác, khí này có thể tô đậm phần lo âu về điềm xấu.",
    light_side:
      "Trong khía cạnh tích cực, Thiên Sứ biểu hiện thành trực giác mạnh — biết tránh tình huống nguy hiểm trước khi nó hiện ra, đọc được các tín hiệu cảnh báo ngầm. Hợp các nghề tâm linh, tâm lý chiều sâu, các vai cần đọc không khí. Có khí nhạy bén tự nhiên với những gì sắp đến.",
    shadow_side:
      "Khi cách cục bị nén hoặc đi cùng sát tinh khác, Thiên Sứ có thể tô đậm phần lo âu — quá nhạy với các điềm xấu, sống trong tâm trạng đề phòng liên tục. Có thể chuyển sang khí thấy điềm trong mọi việc, sinh khí mê tín và lo lắng quá mức về điều chưa xảy ra.",
  },

  {
    name: "Thiên Nguyệt",
    group: "H",
    category: "adjective",
    ngu_hanh: "Âm Hỏa",
    archetype: "Bệnh tinh — khí ốm vặt, sức khỏe có vấn đề.",
    description:
      "Thiên Nguyệt thuộc Âm Hỏa, là bệnh tinh trong Tử Vi Đẩu Số. Khí của Thiên Nguyệt là khí bệnh tật — chỉ các vấn đề sức khỏe nhỏ kéo dài hoặc các giai đoạn dễ ốm vặt. Bản thể đi qua giai đoạn gặp Thiên Nguyệt thường có các trận ốm nhẹ liên tiếp hoặc thể chất có chỗ rỉ ngầm. Đứng tại các cung Tật Ách hoặc Phụ Mẫu, sao này tô lên sắc thái cần để ý đến sức khỏe gia đình. Khi đi cùng cát tinh và Thiên Đức, khí bệnh được hóa giải bớt — biết phòng và chữa kịp. Đứng đơn độc đi cùng sát tinh khác, khí này có thể tô đậm phần thể chất yếu hoặc bệnh mãn tính.",
    light_side:
      "Trong khía cạnh tích cực, Thiên Nguyệt biểu hiện thành khả năng nhận ra dấu hiệu sức khỏe sớm — biết phòng, biết chữa kịp khi vấn đề còn nhỏ. Hợp các nghề liên quan đến y tế dự phòng, chăm sóc bệnh nhân mãn tính. Có khí cẩn thận tự nhiên với việc giữ gìn cơ thể.",
    shadow_side:
      "Khi cách cục bị nén hoặc đi cùng sát tinh khác, Thiên Nguyệt có thể tô đậm phần ốm vặt kéo dài — thể chất có chỗ rỉ liên tục, các bệnh nhỏ tái phát. Có thể chuyển sang khí lo lắng quá mức về sức khỏe, sinh tâm thế bệnh hoạn. Trong giai đoạn lưu niên, có thể trùng với các thời kỳ cần chăm sóc sức khỏe nghiêm túc hơn.",
  },
];

// ────────────────────────────────────────────────────────────────────────────
// validation — voice/length sanity checks before live write
// ────────────────────────────────────────────────────────────────────────────

// Generic banned tokens (any context) — voice-guide §2.1.3 + §2.2.3 + decisions chốt v1.2.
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
  // Phái comparison ban (HARD RULE v1.2):
  "theo phái Việt",
  "theo phái Bắc",
  "theo phái Trung",
  "theo phái việt",
  "phái Bắc",
  "phái Trung",
  // Predicate-style "cấu hình" ban (per task spec — replace with "cách cục"):
  "cấu hình",
  // "Hợp X / Không hợp Y" partner-specific bans (HARD RULE v1.2 NATURE-only):
  "Hợp đồng cung",
  "Không hợp gặp",
  "Khi gặp Hóa",
  "Khi có Tả Hữu",
  "Khi có Khôi Việt",
  "Hợp các cách",
];

// Phi hóa banned patterns — voice-guide §2.2.1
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
      issues.push(`prose chứa banned token "${banned}"`);
    }
  }
  for (const pat of PHI_HOA_BANNED_PATTERNS) {
    if (pat.test(`${desc}\n${lite}\n${shdw}`)) {
      issues.push(`phi hóa context dùng động từ casual (cần nhập/xuất)`);
    }
  }
  // English check (rough)
  const englishLeak = /\b(focus|level|frame|layer|vibe|energy|pattern|insight|share|deep ?dive)\b/i;
  if (englishLeak.test(all)) issues.push(`English leak detected`);

  // Predict-language soft check
  const predictLeak = /\b(sẽ giàu|sẽ ốm|sẽ cưới|sẽ phát|sẽ thành công|sẽ đổ vỡ|chắc chắn sẽ|tất sẽ|tất yếu)\b/i;
  if (predictLeak.test(all)) issues.push(`predict-language leak detected`);

  // length checks — sao lẻ: desc 80-130 từ, light/shadow 40-80 từ (per task spec)
  const dw = wordCount(desc);
  if (dw < 75 || dw > 145) issues.push(`description ${dw} từ (target 80-130, soft 75-145)`);
  const lw = wordCount(lite);
  if (lw < 35 || lw > 95) issues.push(`light_side ${lw} từ (target 40-80, soft 35-95)`);
  const sw = wordCount(shdw);
  if (sw < 35 || sw > 95) issues.push(`shadow_side ${sw} từ (target 40-80, soft 35-95)`);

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
  console.log(`Migration 048 — C5c sao lẻ + Tứ Linh + tạp tinh × Nam Phái — ${STARS.length} stars`);
  console.log(`Mode: ${DRY_RUN ? "DRY-RUN (no DB write)" : "LIVE (UPSERT will execute)"}`);
  console.log("─".repeat(72));

  // group breakdown
  const groups = new Map<string, string[]>();
  for (const s of STARS) {
    if (!groups.has(s.group)) groups.set(s.group, []);
    groups.get(s.group)!.push(s.name);
  }
  for (const [g, names] of [...groups.entries()].sort()) {
    console.log(`Group ${g} (${names.length}): ${names.join(", ")}`);
  }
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
  console.log("Per-star word counts:");
  for (const s of STARS) {
    const dw = wordCount(s.description);
    const lw = wordCount(s.light_side);
    const sw = wordCount(s.shadow_side);
    console.log(`  · [${s.group}] ${s.name.padEnd(14)} desc=${dw} light=${lw} shadow=${sw}`);
  }
  console.log("─".repeat(72));

  // 3. dry-run preview: 1 sample per group
  if (DRY_RUN) {
    const sampleNames: Record<string, string> = {
      A: "Long Trì",
      B: "Tam Thai",
      C: "Thiên Khốc",
      D: "Thiên Đức",
      E: "Niên Giải",
      F: "Tang Môn",
      G: "Kiếp Sát",
      H: "Thiên Thương",
    };
    for (const [g, sn] of Object.entries(sampleNames)) {
      const sample = STARS.find((s) => s.name === sn);
      if (!sample) continue;
      console.log(`SAMPLE [Group ${g}] — ${sample.name}:`);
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
      console.log(`  ✗ ${n.padEnd(14)} — NOT FOUND in tuvi_stars (will SKIP — no INSERT)`);
    } else {
      const dlen = r.description?.length ?? 0;
      console.log(
        `  · ${n.padEnd(14)} phai=${r.phai_authority ?? "null"} authored_by=${r.authored_by ?? "null"} desc=${dlen}ch`,
      );
    }
  }
  console.log("─".repeat(72));

  // Filter out stars not present in DB
  const presentNames = new Set((beforeRes.data ?? []).map((r) => r.name));
  const toUpsert = STARS.filter((s) => presentNames.has(s.name));
  const toSkip = STARS.filter((s) => !presentNames.has(s.name)).map((s) => s.name);
  if (toSkip.length > 0) {
    console.log(`Skipping ${toSkip.length} stars not in DB: ${toSkip.join(", ")}`);
    console.log("─".repeat(72));
  }

  if (DRY_RUN) {
    console.log("DRY-RUN — skipping UPSERT.");
    console.log("To apply live:");
    console.log("  npx tsx scripts/apply-migration-048-c5c-sao-le-nam-phai.ts");
    return;
  }

  if (toUpsert.length === 0) {
    console.log("Nothing to upsert. Exiting.");
    return;
  }

  // 5. UPSERT
  const now = new Date().toISOString();
  const rows = toUpsert.map((s) => ({
    name: s.name,
    category: s.category,
    ngu_hanh: s.ngu_hanh,
    archetype: s.archetype,
    description: s.description,
    light_side: s.light_side,
    shadow_side: s.shadow_side,
    brightness_notes: {} as Record<string, never>,
    citation: null,
    phai_authority: "thai_thu_lang",
    viet_source: "Tử Vi Đẩu Số Tân Biên — Thái Thứ Lang",
    last_authored_at: now,
    authored_by: "claude-code-agent-c5c",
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
      r.phai_authority === "thai_thu_lang" && r.authored_by === "claude-code-agent-c5c";
    if (!ok) allOk = false;
    console.log(
      `  ${ok ? "✓" : "✗"} ${r.name.padEnd(14)} phai=${r.phai_authority} authored_by=${r.authored_by} desc=${r.description?.length ?? 0}ch`,
    );
  }
  console.log("─".repeat(72));
  if (allOk && (afterRes.data?.length ?? 0) === rows.length) {
    console.log(`✓ Migration 048 complete — all ${rows.length} sao lẻ authored by claude-code-agent-c5c, phai=thai_thu_lang.`);
  } else {
    console.log(`✗ AFTER check failed — see above.`);
    process.exit(1);
  }
})();
