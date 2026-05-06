#!/usr/bin/env -S npx tsx
/**
 * Migration 044 — C3 batch: 6 sát/hung tinh × Nam Phái rewrite (Thái Thứ Lang canonical).
 *
 * Sprint 2 — bulk rewrite knowledge content theo Việt phái cho nhóm sát tinh
 * (Hỏa-Linh, Kình-Đà, Không-Kiếp). Voice: register 30/70 (xem
 * docs/voice-guide.md §3.1 + §4.1 — canonical sample) + sát-tinh nature framing.
 *
 * Batch C3: 6 sát/hung tinh —
 *   1. Hỏa Tinh   (sát tinh Hỏa, sốc nóng, đột phát)
 *   2. Linh Tinh  (sát tinh Hỏa âm, lạnh trong, đột phát ngầm)
 *   3. Kình Dương (sát tinh Kim, sắc bén, va đập)
 *   4. Đà La      (sát tinh Kim, trì kéo, dai dẳng)
 *   5. Địa Không  (không tinh, rỗng, mất mát, tâm linh)
 *   6. Địa Kiếp   (kiếp tinh, cướp, bất ngờ, đảo chiều)
 *
 * Sát tinh KHÔNG phải "tinh xấu" — voice phải reflect nature: khí đột phá,
 * lực va đập, trì kéo. Light side: khả năng PHÁ VỠ trầy tích, TÁCH KHỎI cũ,
 * KHỞI ĐẦU MỚI. Shadow side: mất kiểm soát, đột phá thiếu hướng.
 *
 * Mỗi star UPSERT theo column `name`, populate:
 *   - ngu_hanh        — bản chất ngũ hành
 *   - description     — 130-180 từ neutral observation
 *   - light_side      — 60-100 từ mặt sáng
 *   - shadow_side     — 60-100 từ mặt khuất
 *   - brightness_notes (jsonb) — 12 branches × 5-cấp (Miếu/Vượng/Đắc/Bình/Hãm)
 *   - citation        (jsonb) — null
 *   - phai_authority  = 'thai_thu_lang'
 *   - viet_source     = 'Tử Vi Đẩu Số Tân Biên — Thái Thứ Lang'
 *   - last_authored_at = ISO now
 *   - authored_by     = 'claude-code-agent-c3'
 *
 * Brightness divergences (Việt phái Thái Thứ Lang vs Bắc phái — internal note,
 * không surface user):
 *   - Hỏa Tinh / Linh Tinh: Việt phái nhấn Miếu Dần/Ngọ/Tuất; Bắc phái
 *     có cách Hỏa Tham riêng — Việt phái xem brightness theo Hỏa cục năm sinh.
 *   - Kình Dương: Việt phái Miếu rõ tại Tứ Mộ (Sửu/Mùi/Thìn/Tuất); Hãm rõ
 *     tại Tý/Ngọ/Mão/Dậu (Tứ Chính). Bắc phái cũng đồng thuận đại thể.
 *   - Đà La: Miếu Tứ Mộ; Hãm Tứ Sinh (Dần/Thân/Tỵ/Hợi) — theo TTL.
 *   - Địa Không / Địa Kiếp: Việt phái ít dùng Miếu/Vượng cho hai sao này;
 *     mặc định Bình toàn cung; Hãm tại Tứ Mộ (đè cung lớn). Bắc phái có
 *     bảng riêng — không surface.
 *
 * Idempotent: re-run safe (UPSERT theo name).
 *
 * Usage:
 *   npx tsx scripts/apply-migration-044-c3-sat-hung-tinh-nam-phai.ts --dry-run
 *   npx tsx scripts/apply-migration-044-c3-sat-hung-tinh-nam-phai.ts             # apply live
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
// 6 sát/hung tinh × Nam Phái content
// ────────────────────────────────────────────────────────────────────────────

const STARS: StarRecord[] = [
  // ─────────────────────────── 1. Hỏa Tinh ───────────────────────────
  {
    name: "Hỏa Tinh",
    ngu_hanh: "Dương Hỏa",
    archetype: "Sát tinh Hỏa — khí lửa đột phát, sốc nóng, va đập mạnh.",
    description:
      "Hỏa Tinh thuộc Dương Hỏa, là sát tinh trong Tử Vi Đẩu Số, mang khí lửa đột phát — nhiệt độ cao, lên nhanh, không kéo dài. Bản thể của Hỏa Tinh không phải sao tốt cũng không phải sao xấu, mà là một dạng năng lượng cường độ cao đi vào lá số ở đâu thì vùng đó có biến động đột ngột. Khí Hỏa này hợp các môi trường cần đột phá nhanh: khởi sự, vượt qua thế bí, cắt đứt trì trệ. Hỏa Tinh tại Dần Ngọ Tuất là vị Miếu — Hỏa về vùng đất gốc, lửa có hướng, đột phá thành lực sáng tạo có ích. Tại Hợi Tý Sửu Thân là ở vị tối — Thủy khí dập Hỏa, lửa bùng vào sai chỗ, đột phá thành xé toạc không có hướng. Khi đi cùng Tham Lang đắc thời, hình thành cách Hỏa Tham — một trong những cách phát đột biến mạnh nhất trong Tử Vi Đẩu Số, biến khí lửa thành cơ hội bứt phá lớn.",
    light_side:
      "Khi đắc thời, Hỏa Tinh biểu hiện thành lực phá vỡ trầy tích — đập tan trì trệ, mở đường mới khi mọi cách thông thường đã kẹt. Người có Hỏa Tinh sáng dám đứng dậy đầu tiên trong khủng hoảng, hành động khi người khác còn chần chừ. Trong sự nghiệp, có khả năng tạo bước nhảy đột ngột về vị thế hoặc thu nhập, không đi đường tuyến tính. Đây là khí của khởi đầu mới — không sợ đốt cầu sau lưng để tiến.",
    shadow_side:
      "Khi không đắc thời hoặc đứng vị tối, Hỏa Tinh dễ chuyển thành đột phá thiếu hướng — bùng vào sai chỗ, làm tổn thương người không liên quan, đốt luôn quan hệ và tài chính chưa kịp dùng. Nóng nảy nhanh, dứt câu chuyện trong cơn giận rồi sau tiếc. Trong cơ thể, có thể biểu hiện thành tai nạn liên quan đến lửa, nhiệt, hoặc sốc cấp tính. Năng lượng cao mà không có khuôn để đỡ, dễ tự đốt mình trước khi đốt được việc.",
    brightness_notes: {
      Tý: "Hãm", Sửu: "Hãm", Dần: "Miếu", Mão: "Bình", Thìn: "Đắc", Tỵ: "Đắc",
      Ngọ: "Miếu", Mùi: "Bình", Thân: "Hãm", Dậu: "Bình", Tuất: "Miếu", Hợi: "Hãm",
    },
    citation: null,
  },

  // ─────────────────────────── 2. Linh Tinh ───────────────────────────
  {
    name: "Linh Tinh",
    ngu_hanh: "Âm Hỏa",
    archetype: "Sát tinh Hỏa âm — khí lửa âm ỉ, lạnh trong, đột phát ngầm.",
    description:
      "Linh Tinh thuộc Âm Hỏa, là sát tinh trong Tử Vi Đẩu Số, mang khí lửa âm — không bùng ra như Hỏa Tinh mà cháy ngầm bên trong, dai dẳng, lâu nguội. Đây là dạng năng lượng tích tụ chậm rồi đột phát từ trong ra, ít báo trước. Bản thể của Linh Tinh không phải sao tốt cũng không phải sao xấu, mà là một trường nhiệt nội bền vững — đi vào vùng nào của lá số thì vùng đó có biến động ngầm, không thấy ngay nhưng tích tụ lâu. Khí Linh hợp các vai cần kiên trì âm thầm, tu luyện nội tại, công việc đòi hỏi sức bền chứ không phải sức bùng. Linh Tinh tại Dần Ngọ Tuất là vị Miếu — nhiệt nội có nền, bền bỉ thành lực kéo dài; tại Hợi Tý Sửu Thân là ở vị tối — Thủy khí dập, lửa âm chuyển thành nỗi buồn dai, ức chế tích tụ không tìm được lối ra. Đi cùng Tham Lang đắc thời, hình thành cách Linh Tham — phát đột biến từ trong ra, thường đến muộn hơn Hỏa Tham nhưng có chiều sâu hơn.",
    light_side:
      "Khi đắc thời, Linh Tinh biểu hiện thành sức bền hiếm có — không bỏ cuộc khi người khác đã nản, đi đường dài chậm mà không tắt. Trong tu luyện hoặc nghề đòi hỏi tích tụ chuyên môn, đây là khí giữ lửa bên trong nhiều năm. Có khả năng đột phá ngầm — khi cất tiếng thì người ta nhận ra đã âm thầm chuẩn bị từ lâu. Người có Linh Tinh sáng thường lặng lẽ, ít khoe, nhưng khi cần ra mặt thì có sức nặng.",
    shadow_side:
      "Khi không đắc thời hoặc đứng vị tối, Linh Tinh dễ chuyển thành ức chế ngầm — cảm xúc tích tụ không xả, lâu ngày sinh ra trầm cảm âm thầm hoặc bùng đột ngột sau dồn nén dài. Nuôi giận lâu, không quên, không nói ra mà cũng không buông. Trong quan hệ, có thể trở nên lạnh lùng đột ngột mà người khác không hiểu vì sao. Nỗi buồn dai dẳng là dấu hiệu Linh Tinh hãm — không có lối ra cho nhiệt nội tích tụ.",
    brightness_notes: {
      Tý: "Hãm", Sửu: "Hãm", Dần: "Miếu", Mão: "Bình", Thìn: "Đắc", Tỵ: "Đắc",
      Ngọ: "Miếu", Mùi: "Bình", Thân: "Hãm", Dậu: "Bình", Tuất: "Miếu", Hợi: "Hãm",
    },
    citation: null,
  },

  // ─────────────────────────── 3. Kình Dương ───────────────────────────
  {
    name: "Kình Dương",
    ngu_hanh: "Dương Kim",
    archetype: "Sát tinh Kim — khí sắc, cắt được tích, va đập trực diện.",
    description:
      "Kình Dương thuộc Dương Kim, là sát tinh trong Tử Vi Đẩu Số, mang khí của thanh đao ra mặt — sắc bén, đối đầu trực diện, không né. Bản thể của Kình Dương không phải sao tốt cũng không phải sao xấu, mà là một lực cắt — cắt được trầy tích, cũng cắt được người không quen. Đi vào vùng nào của lá số thì vùng đó có dạng quan hệ va đập, có lúc thấy rõ, không ngầm. Khí Kim này hợp các vai cần ra mặt: quân sự, an ninh, luật, phẫu thuật, thi đấu, các nghề đòi hỏi quyết định nhanh và dứt khoát. Kình Dương tại Sửu Mùi Thìn Tuất là vị Miếu — Kim đặt trên Tứ Mộ, lực cắt có nền vững, sắc đúng việc. Tại Tý Ngọ Mão Dậu (Tứ Chính) là ở vị tối — sắc khí mất chỗ đặt, dễ tự cắt mình hoặc người thân. Đi cùng các sao có sức điều phối, Kình Dương phát huy tốt chức năng dứt khoát; đứng đơn độc thiếu chế ngự, lực cắt thành sát phá.",
    light_side:
      "Khi đắc thời, Kình Dương biểu hiện thành người dứt khoát, không bị bắt nạt, dám nói thẳng khi cần. Trong tranh chấp giữ được vị thế, không lùi vô cớ. Có khả năng cắt đứt quan hệ độc hại, kết thúc dự án không hợp, dừng lại khi cần dừng — không kéo lê. Trong nghề đòi hỏi quyết định nhanh, đây là khí giữ trục cho hành động. Người có Kình Dương sáng thường được người khác nể vì khả năng đứng vững một mình.",
    shadow_side:
      "Khi không đắc thời hoặc đứng vị tối, Kình Dương dễ chuyển thành va chạm bừa bãi — sắc khí cắt cả người không liên quan, làm xung quanh đề phòng. Cãi vã liên tục trong nhỏ nhặt, không kiểm soát được lúc nào nên lùi. Trong cơ thể, biểu hiện thành chấn thương vật lý, phẫu thuật, hoặc bệnh liên quan đến kim loại sắc nhọn. Trong quan hệ thân mật, lời ra cắt sâu mà không nhận ra, để lại vết khó lành. Tự cắt mình là dấu hiệu Kình Dương hãm — không tìm được vai nào để xả lực.",
    brightness_notes: {
      Tý: "Hãm", Sửu: "Miếu", Dần: "Bình", Mão: "Hãm", Thìn: "Miếu", Tỵ: "Bình",
      Ngọ: "Hãm", Mùi: "Miếu", Thân: "Bình", Dậu: "Hãm", Tuất: "Miếu", Hợi: "Bình",
    },
    citation: null,
  },

  // ─────────────────────────── 4. Đà La ───────────────────────────
  {
    name: "Đà La",
    ngu_hanh: "Âm Kim",
    archetype: "Sát tinh Kim âm — khí trì kéo, vòng vo, dai dẳng.",
    description:
      "Đà La thuộc Âm Kim, là sát tinh trong Tử Vi Đẩu Số, mang khí trì kéo — không cắt thẳng như Kình Dương mà ràng vòng, đường đi không thẳng, sự việc không kết thúc dứt khoát. Bản thể của Đà La không phải sao tốt cũng không phải sao xấu, mà là một lực kéo dài — đi vào vùng nào của lá số thì vùng đó có dạng đường vòng, mọi việc cần thời gian hơn bình thường. Khí Kim âm này hợp các vai cần kiên nhẫn dài: nghiên cứu sâu, công việc thủ công tinh tế, các nghề đòi hỏi đi nhiều bước nhỏ chứ không phải một bước nhảy. Đà La tại Sửu Mùi Thìn Tuất là vị Miếu — Kim âm đặt trên Tứ Mộ, vòng có ý nghĩa, mỗi đoạn quanh đều có học. Tại Dần Thân Tỵ Hợi (Tứ Sinh) là ở vị tối — vòng trở thành vô ích, đi nhiều mà không tới đích, mệt mỏi tích lại. Đứng cùng Lộc Tồn, Đà La giảm bớt khí trì kéo; đứng đơn độc thiếu phù tá, dễ rơi vào vòng lặp.",
    light_side:
      "Khi đắc thời, Đà La biểu hiện thành sức bền của người đi đường dài. Học được nhiều qua từng đoạn quanh — kinh nghiệm tích lũy chậm mà sâu, không bị cuốn theo cái nhanh. Trong nghề chuyên môn, đây là khí giúp đào sâu một mảng đến tận lõi, không chuyển hướng vội. Người có Đà La sáng thường có chiều sâu mà người khác chỉ thấy sau khi quan sát lâu — không phô trương, kết quả đến muộn nhưng đến thật.",
    shadow_side:
      "Khi không đắc thời hoặc đứng vị tối, Đà La dễ chuyển thành vòng lặp tổn thương — đi quanh cùng một mẫu nhiều lần mà không thoát ra được. Mất thời gian vì đường vòng vô ích, các quyết định dây dưa không kết thúc. Trong tình cảm, có thể vướng vào quan hệ kéo dài không có hướng giải, biết là sai mà không dứt được. Trong cơ thể, biểu hiện thành bệnh mãn tính, nỗi đau dai dẳng âm ỉ. Sự dây dưa là dấu hiệu Đà La hãm — không tìm được điểm dừng.",
    brightness_notes: {
      Tý: "Bình", Sửu: "Miếu", Dần: "Hãm", Mão: "Bình", Thìn: "Miếu", Tỵ: "Hãm",
      Ngọ: "Bình", Mùi: "Miếu", Thân: "Hãm", Dậu: "Bình", Tuất: "Miếu", Hợi: "Hãm",
    },
    citation: null,
  },

  // ─────────────────────────── 5. Địa Không ───────────────────────────
  {
    name: "Địa Không",
    ngu_hanh: "Âm Hỏa",
    archetype: "Không tinh — khí rỗng, đứt gãy đột ngột, vô thường.",
    description:
      "Địa Không thuộc Âm Hỏa, là không tinh trong Tử Vi Đẩu Số, mang khí rỗng — đột ngột làm trống một vùng tưởng đã có. Bản thể của Địa Không không phải sao tốt cũng không phải sao xấu, mà là một lực đảo lộn — kế hoạch đang thuận bỗng rỗng đi, niềm tin nền bị lung lay không báo trước. Đi vào vùng nào của lá số thì vùng đó có dạng biến động đột ngột, đôi khi mất đi cái tưởng chắc. Đây là sao có duyên với tâm linh — khi vật chất rỗng đi, cánh cửa nội tâm và tu tập lại mở ra. Hợp các vai liên quan đến triết học, tâm lý, tu hành, nghệ thuật trừu tượng, các nghề không bám vào vật chất cụ thể. Địa Không phần lớn ở vị Bình tại các cung; tại Tứ Mộ (Sửu Mùi Thìn Tuất) là ở vị tối — đè vào vùng đất ổn, làm rỗng cả nền móng. Đứng cùng cát tinh, Địa Không chuyển thành cơ hội tỉnh thức; đứng đơn độc tại cung trọng yếu, dễ thành tổn thất khó lường.",
    light_side:
      "Khi đắc thời, Địa Không biểu hiện thành khả năng buông bám chấp — không dính chặt vào kết quả vật chất, dễ chấp nhận thay đổi, không khủng hoảng khi mất. Người có Địa Không sáng thường có chiều sâu nội tâm, dễ vào tu tập, biết phân biệt cái thực và cái tạm. Trong nghề sáng tạo trừu tượng hoặc tâm linh, đây là khí mở cửa cho góc nhìn vượt khỏi vật chất. Tách khỏi cũ là tiền đề khởi đầu mới — Địa Không là sao của vô thường có ý nghĩa.",
    shadow_side:
      "Khi không đắc thời hoặc đứng vị tối, Địa Không dễ chuyển thành tổn thất bất ngờ — tài chính bị rút đột ngột, niềm tin nền sụp đổ, kế hoạch dài hạn bị đảo lộn không kịp ứng phó. Có thể chuyển sang trạng thái rỗng tâm lý — cảm thấy mọi thứ vô nghĩa, không bám được vào cái gì. Trong quan hệ, dễ mất người thân tin cậy hoặc cảm thấy cô độc giữa đám đông. Sự rỗng không có hướng là dấu hiệu Địa Không hãm — vô thường thành nỗi sợ thay vì bài học.",
    brightness_notes: {
      Tý: "Bình", Sửu: "Hãm", Dần: "Bình", Mão: "Bình", Thìn: "Hãm", Tỵ: "Đắc",
      Ngọ: "Bình", Mùi: "Hãm", Thân: "Đắc", Dậu: "Bình", Tuất: "Hãm", Hợi: "Đắc",
    },
    citation: null,
  },

  // ─────────────────────────── 6. Địa Kiếp ───────────────────────────
  {
    name: "Địa Kiếp",
    ngu_hanh: "Dương Hỏa",
    archetype: "Kiếp tinh — khí cướp, đảo chiều bất ngờ, ép buông.",
    description:
      "Địa Kiếp thuộc Dương Hỏa, là kiếp tinh trong Tử Vi Đẩu Số, mang khí cướp — đột ngột mang đi cái tưởng đã giữ chắc. Bản thể của Địa Kiếp không phải sao tốt cũng không phải sao xấu, mà là một lực ép buông — đẩy người ta ra khỏi vùng an toàn, ép phải khởi đầu lại từ con số khác. Đi vào vùng nào của lá số thì vùng đó có dạng đảo chiều — thứ đang lên có thể xuống đột ngột, thứ đang ổn có thể vỡ ra. Đây là sao có duyên với bài học vô thường — khi cấu trúc cũ vỡ, cấu trúc mới có chỗ thành hình. Hợp các vai cải cách, đổi mới, công việc liên quan đến chuyển hóa, các nghề chấp nhận rủi ro cao và tốc độ thay đổi nhanh. Địa Kiếp phần lớn ở vị Bình; tại Tứ Mộ (Sửu Mùi Thìn Tuất) là ở vị tối — đè vào vùng đất ổn, làm vỡ cả khung dài hạn. Đứng cùng cát tinh, Địa Kiếp chuyển thành lực đẩy chuyển hóa; đứng đơn độc tại cung trọng yếu, dễ thành tổn thương lặp lại.",
    light_side:
      "Khi đắc thời, Địa Kiếp biểu hiện thành sức chấp nhận biến cố — không khủng hoảng khi mất, biết rằng cái cũ vỡ là chỗ cho cái mới. Người có Địa Kiếp sáng học vô thường qua trải nghiệm, không qua sách. Trong sự nghiệp, có khả năng làm lại từ đầu nhiều lần, mỗi lần xây cấu trúc tốt hơn lần trước. Đây là khí của người không sợ buông — biết tay không nắm được nước, cũng biết khi nào nên xoè lòng bàn tay.",
    shadow_side:
      "Khi không đắc thời hoặc đứng vị tối, Địa Kiếp dễ chuyển thành tổn thương lặp lại — mất đi cái tin sẽ giữ được, lặp đi lặp lại theo cùng một mẫu mà không thấy lối thoát. Mất niềm tin vào sự ổn định, không dám đầu tư dài hạn vì sợ vỡ. Trong tài chính, dễ bị cướp mất qua các hình thức bất ngờ — đầu tư hỏng, người thân vay không trả, tai họa làm tiêu tán. Trong quan hệ, có thể bị phản bội bởi người tin cậy. Sự cướp mất không có hướng học là dấu hiệu Địa Kiếp hãm — vô thường thành chấn thương thay vì chuyển hóa.",
    brightness_notes: {
      Tý: "Bình", Sửu: "Hãm", Dần: "Bình", Mão: "Bình", Thìn: "Hãm", Tỵ: "Đắc",
      Ngọ: "Bình", Mùi: "Hãm", Thân: "Đắc", Dậu: "Bình", Tuất: "Hãm", Hợi: "Đắc",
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
  "cấu hình",
  "Theo phái Việt",
  "theo Việt phái",
  "phái Bắc",
];

// Phái comparison patterns — surface phái comparison is HARD-banned per voice-guide v1.2.
const PHAI_COMPARE_PATTERNS: RegExp[] = [
  /theo\s+ph[áa]i\s+(Việt|Trung|Bắc)/i,
  /ph[áa]i\s+(Bắc|Trung)\s+(đọc|là|cho|tính)/i,
  /khác\s+ph[áa]i\s+Bắc/i,
];

// Hợp/Không hợp banned — fundamental description must be NATURE only.
const COMPATIBILITY_PATTERNS: RegExp[] = [
  /\bHợp\s+(Tử|Thiên|Thái|Vũ|Liêm|Tham|Cự|Phá|Thất|Hỏa|Linh|Đà|Kình|Lộc|Văn|Tả|Hữu|Khôi|Việt|Hồng|Đào|Xương|Khúc|Cô|Quả|Long|Phượng|Đẩu|Quang|Phụ|Hữu|Hỉ|Mộc)/,
  /\bKhông\s+hợp\b/,
];

// Phi hóa banned patterns.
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
  const all = `${desc}\n${lite}\n${shdw}`;
  const allLower = all.toLowerCase();

  for (const banned of BANNED_PROSE) {
    if (allLower.includes(banned.toLowerCase())) {
      issues.push(`prose chứa "${banned}"`);
    }
  }
  for (const pat of PHAI_COMPARE_PATTERNS) {
    if (pat.test(all)) {
      issues.push(`prose chứa phái comparison: ${pat.source}`);
    }
  }
  for (const pat of COMPATIBILITY_PATTERNS) {
    if (pat.test(all)) {
      issues.push(`prose chứa Hợp/Không hợp với sao cụ thể: ${pat.source}`);
    }
  }
  for (const pat of PHI_HOA_BANNED_PATTERNS) {
    if (pat.test(all)) {
      issues.push(`phi hóa context dùng động từ casual (cần nhập/xuất)`);
    }
  }

  // English check (rough — single-token ASCII letters in middle of Vietnamese text)
  const englishLeak = /\b(focus|level|frame|layer|vibe|energy|pattern|insight|share|deep ?dive)\b/i;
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
  console.log(`Migration 044 — C3 sát/hung tinh × Nam Phái — ${STARS.length} stars`);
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
  console.log(`Per-star word counts:`);
  for (const s of STARS) {
    console.log(
      `  · ${s.name.padEnd(12)} desc=${wordCount(s.description)}t  light=${wordCount(s.light_side)}t  shadow=${wordCount(s.shadow_side)}t`,
    );
  }
  console.log("─".repeat(72));

  // 3. dry-run preview: print first star (Hỏa Tinh) fully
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
      console.log(`  ✗ ${n.padEnd(12)} — NOT FOUND in tuvi_stars (will INSERT via upsert)`);
    } else {
      const dlen = r.description?.length ?? 0;
      console.log(
        `  · ${n.padEnd(12)} phai=${r.phai_authority ?? "null"} authored_by=${r.authored_by ?? "null"} desc=${dlen}ch`,
      );
    }
  }
  console.log("─".repeat(72));

  if (DRY_RUN) {
    console.log("DRY-RUN — skipping UPSERT.");
    console.log("To apply live:");
    console.log("  npx tsx scripts/apply-migration-044-c3-sat-hung-tinh-nam-phai.ts");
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
    authored_by: "claude-code-agent-c3",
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
      r.phai_authority === "thai_thu_lang" && r.authored_by === "claude-code-agent-c3";
    if (!ok) allOk = false;
    console.log(
      `  ${ok ? "✓" : "✗"} ${r.name.padEnd(12)} phai=${r.phai_authority} authored_by=${r.authored_by} desc=${r.description?.length ?? 0}ch`,
    );
  }
  console.log("─".repeat(72));
  if (allOk && (afterRes.data?.length ?? 0) === names.length) {
    console.log(`✓ Migration 044 complete — all ${names.length} sát/hung tinh authored by claude-code-agent-c3, phai=thai_thu_lang.`);
  } else {
    console.log(`✗ AFTER check failed — see above.`);
    process.exit(1);
  }
})();
