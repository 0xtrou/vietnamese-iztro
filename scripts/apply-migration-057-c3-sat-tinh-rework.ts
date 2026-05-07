#!/usr/bin/env -S npx tsx
/**
 * Migration 057 — C3 retry: 6 sát tinh + Thiên Không (NEW) — brightness duality rework.
 *
 * Sprint 3 Task A retry — rework Migration 044 sát tinh content theo Option C
 * (brightness duality framing) + thêm Thiên Không (bại tinh vòng Thái Tuế).
 *
 * BRIGHTNESS DUALITY CONCEPT:
 *   - Sát tinh tại Miếu/Vượng = LỰC DỤNG TÍCH CỰC (kỷ luật, dũng cảm, hành động
 *     dứt khoát, sức bền, khả năng phá vỡ trầy tích).
 *   - Sát tinh tại Hãm = LỰC PHÁ HOẠI (xung đột, bộc phát, tổn thương, va đập
 *     không hướng).
 *   - Sát tinh tại Đắc/Bình = trung tính (cường độ vừa, dao động theo môi trường).
 *
 * Khác biệt với Migration 044: 044 viết light/shadow như "đắc thời / không đắc
 * thời" mơ hồ. 057 neo thẳng vào Miếu-Vượng vs Hãm — duality rõ ràng để LLM
 * khi luận giải không mặc định kết luận "sao xấu".
 *
 * 7 stars trong scope:
 *   1. Kình Dương   (Dương Kim — sát chủ chiến đấu)
 *   2. Đà La        (Âm Kim — sát chủ trì hoãn)
 *   3. Hỏa Tinh     (Dương Hỏa — sát chủ bộc phát)
 *   4. Linh Tinh    (Âm Hỏa — sát chủ ngầm)
 *   5. Địa Không    (Âm Hỏa — sát chủ rỗng)
 *   6. Địa Kiếp     (Dương Hỏa — sát chủ cướp đoạt)
 *   7. Thiên Không  (Dương Hỏa — bại tinh vòng Thái Tuế, sát chủ hư rỗng/chuyển pha) — NEW
 *
 * Mỗi star body gồm 3 phần (mapped vào schema cũ):
 *   - description (nature): bản chất sao, ngũ hành, vai trò trong Tử Vi, lĩnh
 *     vực hoạt động, có note ngắn về trạng thái Đắc/Bình (intermediate). KHÔNG
 *     "Hợp X / Không hợp Y" với sao cụ thể.
 *   - light_side (bright_side — Miếu/Vượng): lực dụng tích cực — kỷ luật, dũng
 *     cảm, hành động dứt khoát, sức bền.
 *   - shadow_side (Hãm): lực phá hoại — xung đột, bộc phát, tổn thương.
 *
 * Voice rules — strict:
 *   ✅ Register 30/70 + thuần Việt + brightness 5-cấp + duality framing
 *   ❌ KHÔNG: Hợp X / Không hợp Y / phái compare / English / "sao xấu" mặc định / predict
 *
 * Schema: UPSERT theo column `name` vào `tuvi_stars`.
 *   - Kình Dương / Đà La / Hỏa Tinh / Linh Tinh / Địa Không / Địa Kiếp:
 *     category = 'minor', đã tồn tại trong DB từ migration 044.
 *   - Thiên Không: category = 'adjective', KHÔNG tồn tại — INSERT mới qua UPSERT
 *     (clean approach — không phụ thuộc filter logic của migration 048).
 *   - phai_authority = 'thai_thu_lang'
 *   - viet_source    = 'Tử Vi Đẩu Số Tân Biên — Thái Thứ Lang'
 *   - authored_by    = 'claude-code-agent-c3-rework'
 *
 * Idempotent: re-run safe (UPSERT theo name).
 *
 * Usage:
 *   npx tsx scripts/apply-migration-057-c3-sat-tinh-rework.ts --dry-run
 *   npx tsx scripts/apply-migration-057-c3-sat-tinh-rework.ts             # apply live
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
  category: "minor" | "adjective";
  ngu_hanh: string;
  archetype: string;
  description: string; // nature only — NO Hợp X / Không hợp Y
  light_side: string; // bright_side: Miếu/Vượng = lực dụng tích cực
  shadow_side: string; // Hãm = lực phá hoại
  brightness_notes: Record<Branch, BrightnessLabel> | Record<string, never>;
  citation: unknown | null;
}

// ────────────────────────────────────────────────────────────────────────────
// 7 sát tinh × duality rework
// ────────────────────────────────────────────────────────────────────────────

const STARS: StarRecord[] = [
  // ─────────────────────────── 1. Kình Dương ───────────────────────────
  {
    name: "Kình Dương",
    category: "minor",
    ngu_hanh: "Dương Kim",
    archetype: "Sát tinh — chủ chiến đấu, lực cắt sắc bén.",
    description:
      "Kình Dương thuộc Dương Kim, là sát tinh trong Tử Vi Đẩu Số, mang khí của thanh đao ra mặt — sắc bén, đối đầu trực diện, không né. Bản thể là một lực cắt — đi vào vùng nào của lá số thì vùng đó có dạng quan hệ va đập, có tranh chấp ra mặt, không ngầm. Lĩnh vực hoạt động tự nhiên: quân sự, an ninh, luật, phẫu thuật, thi đấu, các nghề đòi hỏi quyết định nhanh và dứt khoát. Tại Sửu Mùi Thìn Tuất là vị Miếu — Kim đặt trên Tứ Mộ, lực cắt có nền vững. Tại Tý Ngọ Mão Dậu (Tứ Chính) là ở vị Hãm — sắc khí mất chỗ đặt, dễ xung đột bừa bãi. Tại Dần Thân Tỵ Hợi thường ở Bình — trung tính, dao động theo môi trường, không tô không khuyết.",
    light_side:
      "Khi tại Miếu hoặc Vượng (Sửu Mùi Thìn Tuất, hoặc khi đi cùng cát tinh có lực điều phối), Kình Dương biểu hiện thành lực dụng tích cực: kỷ luật cao, dám nói thẳng, dám đối đầu khi cần. Người có Kình Dương sáng dứt khoát trong quyết định, không bị bắt nạt, đứng vững trong tranh chấp. Có khả năng cắt đứt quan hệ độc hại, kết thúc dự án không hợp, dừng lại đúng lúc — không kéo lê. Trong nghề đòi hỏi hành động nhanh, đây là khí giữ trục cho quyết định. Sức tỏa đến từ khả năng đứng vững một mình.",
    shadow_side:
      "Khi tại Hãm (Tý Ngọ Mão Dậu), Kình Dương chuyển thành lực phá hoại: va chạm bừa bãi, sắc khí cắt cả người không liên quan. Cãi vã liên tục trong nhỏ nhặt, không kiểm soát được lúc nào nên lùi. Lời ra cắt sâu trong lúc nóng, để lại vết khó lành trong quan hệ thân mật. Trong cơ thể, biểu hiện thành chấn thương vật lý, phẫu thuật, hoặc bệnh liên quan đến kim loại sắc nhọn. Tự cắt mình là dấu hiệu Kình Dương Hãm rõ — không tìm được vai nào để xả lực, lực sắc quay vào trong.",
    brightness_notes: {
      Tý: "Hãm", Sửu: "Miếu", Dần: "Bình", Mão: "Hãm", Thìn: "Miếu", Tỵ: "Bình",
      Ngọ: "Hãm", Mùi: "Miếu", Thân: "Bình", Dậu: "Hãm", Tuất: "Miếu", Hợi: "Bình",
    },
    citation: null,
  },

  // ─────────────────────────── 2. Đà La ───────────────────────────
  {
    name: "Đà La",
    category: "minor",
    ngu_hanh: "Âm Kim",
    archetype: "Sát tinh — chủ trì hoãn, lực kéo dài vòng vo.",
    description:
      "Đà La thuộc Âm Kim, là sát tinh trong Tử Vi Đẩu Số, mang khí trì kéo — không cắt thẳng như Kình Dương mà ràng vòng, đường đi không thẳng. Bản thể là một lực kéo dài — đi vào vùng nào của lá số thì vùng đó có dạng đường vòng, mọi việc cần thời gian hơn bình thường. Lĩnh vực hoạt động tự nhiên: nghiên cứu sâu, thủ công tinh tế, các nghề đòi hỏi đi nhiều bước nhỏ. Tại Sửu Mùi Thìn Tuất là vị Miếu — Kim âm đặt trên Tứ Mộ, vòng có ý nghĩa, mỗi đoạn quanh đều có học. Tại Dần Thân Tỵ Hợi (Tứ Sinh) là ở vị Hãm — vòng trở thành vô ích, đi nhiều mà không tới đích. Tại Tý Ngọ Mão Dậu thường Bình — trung tính, có chiều dài nhưng chưa định hướng.",
    light_side:
      "Khi tại Miếu hoặc Vượng (Sửu Mùi Thìn Tuất, hoặc đi cùng Lộc Tồn giảm khí trì kéo), Đà La biểu hiện thành lực dụng tích cực: sức bền của người đi đường dài, kiên nhẫn cao, không bỏ cuộc khi người khác đã nản. Học được nhiều qua từng đoạn quanh — kinh nghiệm tích lũy chậm mà sâu, không bị cuốn theo cái nhanh. Trong nghề chuyên môn, đây là khí giúp đào sâu một mảng đến tận lõi, không chuyển hướng vội. Người có Đà La sáng có chiều sâu mà người khác chỉ thấy sau khi quan sát lâu — kết quả đến muộn nhưng đến thật.",
    shadow_side:
      "Khi tại Hãm (Dần Thân Tỵ Hợi), Đà La chuyển thành lực phá hoại: vòng lặp tổn thương — đi quanh cùng một mẫu nhiều lần mà không thoát ra được. Mất thời gian vì đường vòng vô ích, các quyết định dây dưa không kết thúc. Trong tình cảm, dễ vướng vào quan hệ kéo dài không có hướng giải, biết là sai mà không dứt được. Trong cơ thể, biểu hiện thành bệnh mãn tính, nỗi đau dai dẳng âm ỉ. Sự dây dưa là dấu hiệu Đà La Hãm rõ — không tìm được điểm dừng, khí trì kéo quay vào tự bào mòn.",
    brightness_notes: {
      Tý: "Bình", Sửu: "Miếu", Dần: "Hãm", Mão: "Bình", Thìn: "Miếu", Tỵ: "Hãm",
      Ngọ: "Bình", Mùi: "Miếu", Thân: "Hãm", Dậu: "Bình", Tuất: "Miếu", Hợi: "Hãm",
    },
    citation: null,
  },

  // ─────────────────────────── 3. Hỏa Tinh ───────────────────────────
  {
    name: "Hỏa Tinh",
    category: "minor",
    ngu_hanh: "Dương Hỏa",
    archetype: "Sát tinh — chủ bộc phát, khí lửa đột phát ra ngoài.",
    description:
      "Hỏa Tinh thuộc Dương Hỏa, là sát tinh trong Tử Vi Đẩu Số, mang khí lửa đột phát — nhiệt độ cao, lên nhanh, không kéo dài. Bản thể là một dạng năng lượng cường độ cao — đi vào vùng nào của lá số thì vùng đó có biến động đột ngột. Lĩnh vực hoạt động tự nhiên: khởi sự, vượt thế bí, cắt đứt trì trệ, các nghề cần đột phá nhanh. Tại Dần Ngọ Tuất là vị Miếu — Hỏa về vùng đất gốc, lửa có hướng. Tại Tỵ Thìn thường ở Đắc — đủ sáng, có chiều thuận nhưng cần điều kiện. Tại Hợi Tý Sửu Thân là ở vị Hãm — Thủy khí dập Hỏa, lửa bùng vào sai chỗ. Tại Mão Mùi Dậu thường Bình — dao động theo môi trường, chưa định hình rõ.",
    light_side:
      "Khi tại Miếu hoặc Vượng (Dần Ngọ Tuất), Hỏa Tinh biểu hiện thành lực dụng tích cực: dũng cảm, hành động dứt khoát, dám đứng dậy đầu tiên trong khủng hoảng. Có khả năng phá vỡ trầy tích — đập tan trì trệ, mở đường mới khi mọi cách thông thường đã kẹt. Trong sự nghiệp, có sức tạo bước nhảy đột ngột về vị thế hoặc thu nhập, không đi đường tuyến tính. Đây là khí của khởi đầu mới — không sợ đốt cầu sau lưng để tiến. Khi đi cùng Tham Lang đắc thời, hình thành cách Hỏa Tham — biến khí lửa thành cơ hội bứt phá lớn.",
    shadow_side:
      "Khi tại Hãm (Hợi Tý Sửu Thân), Hỏa Tinh chuyển thành lực phá hoại: bộc phát thiếu hướng — bùng vào sai chỗ, làm tổn thương người không liên quan, đốt luôn quan hệ và tài chính chưa kịp dùng. Nóng nảy nhanh, dứt câu chuyện trong cơn giận rồi sau tiếc. Trong cơ thể, có thể biểu hiện thành tai nạn liên quan đến lửa, nhiệt, hoặc sốc cấp tính. Năng lượng cao mà không có khuôn để đỡ, dễ tự đốt mình trước khi đốt được việc. Đây là Hỏa Tinh Hãm rõ — lực bộc phát không có vai nào nhận.",
    brightness_notes: {
      Tý: "Hãm", Sửu: "Hãm", Dần: "Miếu", Mão: "Bình", Thìn: "Đắc", Tỵ: "Đắc",
      Ngọ: "Miếu", Mùi: "Bình", Thân: "Hãm", Dậu: "Bình", Tuất: "Miếu", Hợi: "Hãm",
    },
    citation: null,
  },

  // ─────────────────────────── 4. Linh Tinh ───────────────────────────
  {
    name: "Linh Tinh",
    category: "minor",
    ngu_hanh: "Âm Hỏa",
    archetype: "Sát tinh — chủ ngầm, khí lửa âm ỉ cháy bên trong.",
    description:
      "Linh Tinh thuộc Âm Hỏa, là sát tinh trong Tử Vi Đẩu Số, mang khí lửa âm — không bùng ra như Hỏa Tinh mà cháy ngầm bên trong, dai dẳng, lâu nguội. Bản thể là một trường nhiệt nội bền vững — đi vào vùng nào của lá số thì vùng đó có biến động ngầm, không thấy ngay nhưng tích tụ lâu. Lĩnh vực hoạt động tự nhiên: tu luyện nội tại, công việc đòi hỏi sức bền chứ không phải sức bùng, các nghề cần kiên trì âm thầm. Tại Dần Ngọ Tuất là vị Miếu — nhiệt nội có nền. Tại Thìn Tỵ thường ở Đắc — đủ sức bền, cần điều kiện. Tại Hợi Tý Sửu Thân là ở vị Hãm — Thủy khí dập, lửa âm chuyển thành nỗi buồn dai. Tại Mão Mùi Dậu thường Bình.",
    light_side:
      "Khi tại Miếu hoặc Vượng (Dần Ngọ Tuất), Linh Tinh biểu hiện thành lực dụng tích cực: sức bền hiếm có — không bỏ cuộc khi người khác đã nản, đi đường dài chậm mà không tắt. Trong tu luyện hoặc nghề đòi hỏi tích tụ chuyên môn, đây là khí giữ lửa bên trong nhiều năm. Có khả năng đột phá ngầm — khi cất tiếng thì người ta nhận ra đã âm thầm chuẩn bị từ lâu. Người có Linh Tinh sáng thường lặng lẽ, ít khoe, nhưng khi cần ra mặt thì có sức nặng. Khi đi cùng Tham Lang đắc thời, hình thành cách Linh Tham — phát đột biến từ trong ra, có chiều sâu hơn Hỏa Tham.",
    shadow_side:
      "Khi tại Hãm (Hợi Tý Sửu Thân), Linh Tinh chuyển thành lực phá hoại: ức chế ngầm — cảm xúc tích tụ không xả, lâu ngày sinh ra trầm cảm âm thầm hoặc bùng đột ngột sau dồn nén dài. Nuôi giận lâu, không quên, không nói ra mà cũng không buông. Trong quan hệ, có thể trở nên lạnh lùng đột ngột mà người khác không hiểu vì sao. Nỗi buồn dai dẳng và xa cách lặng là dấu hiệu Linh Tinh Hãm rõ — không có lối ra cho nhiệt nội tích tụ, lửa âm quay vào đốt trong.",
    brightness_notes: {
      Tý: "Hãm", Sửu: "Hãm", Dần: "Miếu", Mão: "Bình", Thìn: "Đắc", Tỵ: "Đắc",
      Ngọ: "Miếu", Mùi: "Bình", Thân: "Hãm", Dậu: "Bình", Tuất: "Miếu", Hợi: "Hãm",
    },
    citation: null,
  },

  // ─────────────────────────── 5. Địa Không ───────────────────────────
  {
    name: "Địa Không",
    category: "minor",
    ngu_hanh: "Âm Hỏa",
    archetype: "Sát tinh — chủ rỗng, đứt gãy đột ngột làm trống vùng tưởng đã có.",
    description:
      "Địa Không thuộc Âm Hỏa, là sát tinh kiêm không tinh trong Tử Vi Đẩu Số, mang khí rỗng — đột ngột làm trống một vùng tưởng đã có. Bản thể là một lực đảo lộn — kế hoạch đang thuận bỗng rỗng đi, niềm tin nền bị lung lay không báo trước. Lĩnh vực hoạt động tự nhiên: triết học, tâm lý, tu hành, nghệ thuật trừu tượng, các nghề không bám vào vật chất cụ thể. Đây là sao có duyên với tâm linh — khi vật chất rỗng đi, cánh cửa nội tâm và tu tập lại mở ra. Tại Tỵ Thân Hợi thường ở Đắc — khí rỗng có hướng học. Tại Tứ Mộ (Sửu Mùi Thìn Tuất) là ở vị Hãm — đè vào vùng đất ổn, làm rỗng cả nền móng. Tại Tý Dần Mão Ngọ Dậu thường Bình — dao động theo môi trường.",
    light_side:
      "Khi tại Đắc/Vượng (Tỵ Thân Hợi, hoặc đi cùng cát tinh có khí thiêng), Địa Không biểu hiện thành lực dụng tích cực: khả năng buông bám chấp — không dính chặt vào kết quả vật chất, dễ chấp nhận thay đổi, không khủng hoảng khi mất. Người có Địa Không sáng có chiều sâu nội tâm, dễ vào tu tập, biết phân biệt cái thực và cái tạm. Trong nghề sáng tạo trừu tượng hoặc tâm linh, đây là khí mở cửa cho góc nhìn vượt khỏi vật chất. Tách khỏi cũ là tiền đề khởi đầu mới — Địa Không là sao của vô thường có ý nghĩa.",
    shadow_side:
      "Khi tại Hãm (Tứ Mộ — Sửu Mùi Thìn Tuất), Địa Không chuyển thành lực phá hoại: tổn thất bất ngờ — tài chính bị rút đột ngột, niềm tin nền sụp đổ, kế hoạch dài hạn bị đảo lộn không kịp ứng phó. Có thể chuyển sang trạng thái rỗng tâm lý — cảm thấy mọi thứ vô nghĩa, không bám được vào cái gì. Trong quan hệ, dễ mất người thân tin cậy hoặc cảm thấy cô độc giữa đám đông. Sự rỗng không có hướng học là dấu hiệu Địa Không Hãm rõ — vô thường thành nỗi sợ thay vì bài học.",
    brightness_notes: {
      Tý: "Bình", Sửu: "Hãm", Dần: "Bình", Mão: "Bình", Thìn: "Hãm", Tỵ: "Đắc",
      Ngọ: "Bình", Mùi: "Hãm", Thân: "Đắc", Dậu: "Bình", Tuất: "Hãm", Hợi: "Đắc",
    },
    citation: null,
  },

  // ─────────────────────────── 6. Địa Kiếp ───────────────────────────
  {
    name: "Địa Kiếp",
    category: "minor",
    ngu_hanh: "Dương Hỏa",
    archetype: "Sát tinh — chủ cướp đoạt, đảo chiều bất ngờ ép buông cái đang giữ.",
    description:
      "Địa Kiếp thuộc Dương Hỏa, là sát tinh kiêm kiếp tinh trong Tử Vi Đẩu Số, mang khí cướp — đột ngột mang đi cái tưởng đã giữ chắc. Bản thể là một lực ép buông — đẩy người ta ra khỏi vùng an toàn, ép phải khởi đầu lại từ con số khác. Đi vào vùng nào của lá số thì vùng đó có dạng đảo chiều — thứ đang lên có thể xuống đột ngột, thứ đang ổn có thể vỡ ra. Lĩnh vực hoạt động tự nhiên: cải cách, đổi mới, công việc liên quan đến chuyển hóa, các nghề chấp nhận rủi ro cao và tốc độ thay đổi nhanh. Tại Tỵ Thân Hợi thường ở Đắc — khí cướp có hướng học. Tại Tứ Mộ (Sửu Mùi Thìn Tuất) là ở vị Hãm — đè vào vùng đất ổn, làm vỡ cả khung dài hạn. Tại Tý Dần Mão Ngọ Dậu thường Bình.",
    light_side:
      "Khi tại Đắc/Vượng (Tỵ Thân Hợi, hoặc đi cùng cát tinh chuyển hóa), Địa Kiếp biểu hiện thành lực dụng tích cực: sức chấp nhận biến cố — không khủng hoảng khi mất, biết rằng cái cũ vỡ là chỗ cho cái mới. Người có Địa Kiếp sáng học vô thường qua trải nghiệm, không qua sách. Trong sự nghiệp, có khả năng làm lại từ đầu nhiều lần, mỗi lần xây cấu trúc tốt hơn lần trước. Đây là khí của người không sợ buông — biết tay không nắm được nước, cũng biết khi nào nên xoè lòng bàn tay. Lực ép buông trở thành kỷ luật chuyển hóa.",
    shadow_side:
      "Khi tại Hãm (Tứ Mộ — Sửu Mùi Thìn Tuất), Địa Kiếp chuyển thành lực phá hoại: tổn thương lặp lại — mất đi cái tin sẽ giữ được, lặp đi lặp lại theo cùng một mẫu mà không thấy lối thoát. Mất niềm tin vào sự ổn định, không dám đầu tư dài hạn vì sợ vỡ. Trong tài chính, dễ bị cướp mất qua các hình thức bất ngờ — đầu tư hỏng, người thân vay không trả, tai họa làm tiêu tán. Trong quan hệ, có thể bị phản bội bởi người tin cậy. Sự cướp mất không có hướng học là dấu hiệu Địa Kiếp Hãm rõ — vô thường thành chấn thương thay vì chuyển hóa.",
    brightness_notes: {
      Tý: "Bình", Sửu: "Hãm", Dần: "Bình", Mão: "Bình", Thìn: "Hãm", Tỵ: "Đắc",
      Ngọ: "Bình", Mùi: "Hãm", Thân: "Đắc", Dậu: "Bình", Tuất: "Hãm", Hợi: "Đắc",
    },
    citation: null,
  },

  // ─────────────────────────── 7. Thiên Không (NEW) ───────────────────────────
  {
    name: "Thiên Không",
    category: "adjective",
    ngu_hanh: "Dương Hỏa",
    archetype: "Bại tinh vòng Thái Tuế — chủ hư rỗng, chuyển pha, làm tan ảo tưởng.",
    description:
      "Thiên Không thuộc Dương Hỏa, là bại tinh trong vòng Thái Tuế của Tử Vi Đẩu Số, đứng kề Thái Tuế và mang khí hư rỗng. Khác Địa Không (sát tinh chính làm rỗng vật chất), Thiên Không tinh tế hơn — làm tan ảo tưởng, gỡ kỳ vọng nền, chuyển pha nội tâm khi vùng đời sống cũ không còn ý nghĩa. Bản thể là một lực dọn chỗ — đi vào vùng nào của lá số thì vùng đó có dạng kỳ vọng cũ tự nhiên rời đi, làm trống chỗ cho điều khác. Lĩnh vực hoạt động tự nhiên: triết học, nghệ thuật, các nghề liên quan đến chuyển pha cuộc đời, công tác tâm lý hoặc tu học. Thiên Không phần lớn ở vị Bình tại các cung — không có thang Miếu/Vượng riêng. Tại Tứ Mộ (Sửu Mùi Thìn Tuất) là ở vị Hãm — làm trống cả nền móng đang cần ổn.",
    light_side:
      "Khi đi cùng cát tinh hoặc tại các cung không phải Tứ Mộ, Thiên Không biểu hiện thành lực dụng tích cực: khả năng buông kỳ vọng cũ một cách tự nhiên, không cố giữ điều đã hết duyên. Người có Thiên Không sáng dễ chấp nhận chuyển pha cuộc đời — biết khi nào một giai đoạn đã xong, không bám lại. Có duyên với các bài học về vô thường, hợp các vai trò chuyển hóa nội tâm cho mình hoặc người khác. Đây là khí gỡ chấp — làm cho cái rỗng có hướng học, không thành mất mát mà thành chỗ trống có ý nghĩa.",
    shadow_side:
      "Khi tại Hãm (Tứ Mộ — Sửu Mùi Thìn Tuất) hoặc đi cùng nhiều sát tinh khác, Thiên Không chuyển thành lực phá hoại: rỗng tâm lý kéo dài — mất hứng thú với việc đang làm, mất ý nghĩa của các vai trò đã chọn, không tìm được điều gì đáng giữ. Có thể chuyển sang trạng thái mơ mộng thoát ly thực tế — dùng kỳ vọng ảo để tránh đối diện điều đang có. Trong sự nghiệp, dễ bỏ dở giữa chừng vì cảm thấy 'không còn ý nghĩa'. Khí hư rỗng không có hướng học là dấu hiệu Thiên Không Hãm rõ — chuyển pha thành mất phương hướng thay vì gỡ chấp.",
    brightness_notes: {
      Tý: "Bình", Sửu: "Hãm", Dần: "Bình", Mão: "Bình", Thìn: "Hãm", Tỵ: "Bình",
      Ngọ: "Bình", Mùi: "Hãm", Thân: "Bình", Dậu: "Bình", Tuất: "Hãm", Hợi: "Bình",
    },
    citation: null,
  },
];

// ────────────────────────────────────────────────────────────────────────────
// validation — voice/length sanity checks
// ────────────────────────────────────────────────────────────────────────────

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
  "phái Trung",
  "sao xấu",
  "sao tốt", // duality framing — không default tốt/xấu
  "sao xui",
  "sao may",
];

const PHAI_COMPARE_PATTERNS: RegExp[] = [
  /theo\s+ph[áa]i\s+(Việt|Trung|Bắc)/i,
  /ph[áa]i\s+(Bắc|Trung)\s+(đọc|là|cho|tính)/i,
  /khác\s+ph[áa]i\s+Bắc/i,
];

const COMPATIBILITY_PATTERNS: RegExp[] = [
  /\bHợp\s+(Tử|Thiên|Thái|Vũ|Liêm|Tham|Cự|Phá|Thất|Hỏa|Linh|Đà|Kình|Lộc|Văn|Tả|Hữu|Khôi|Việt|Hồng|Đào|Xương|Khúc|Cô|Quả|Long|Phượng|Đẩu|Quang|Phụ|Hữu|Hỉ|Mộc)/,
  /\bKhông\s+hợp\b/,
];

const PHI_HOA_BANNED_PATTERNS: RegExp[] = [
  /Hóa\s+(Lộc|Quyền|Khoa|Kỵ)[^.]*\b(bay vào|đáp xuống|rơi vào)\b/i,
  /\b(bay vào|đáp xuống|rơi vào)\b[^.]*Hóa\s+(Lộc|Quyền|Khoa|Kỵ)/i,
];

// Predict patterns — sát tinh không được mặc định predict tổn thương sẽ xảy ra.
const PREDICT_PATTERNS: RegExp[] = [
  /\bsẽ\s+(giàu|ốm|cưới|chết|phát|đổ|thành|vượt)/i,
  /\bchắc chắn\s+sẽ/i,
  /\btất yếu\b/i,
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
  for (const pat of PREDICT_PATTERNS) {
    if (pat.test(all)) {
      issues.push(`prose chứa predict pattern: ${pat.source}`);
    }
  }

  // English leak check
  const englishLeak = /\b(focus|level|frame|layer|vibe|energy|pattern|insight|share|deep ?dive)\b/i;
  if (englishLeak.test(all)) issues.push(`English leak detected`);

  // length checks
  const dw = wordCount(desc);
  if (dw < 110 || dw > 230) issues.push(`description ${dw} từ (target 130-200, soft 110-230)`);
  const lw = wordCount(lite);
  if (lw < 50 || lw > 140) issues.push(`light_side ${lw} từ (target 70-120, soft 50-140)`);
  const sw = wordCount(shdw);
  if (sw < 50 || sw > 140) issues.push(`shadow_side ${sw} từ (target 70-120, soft 50-140)`);

  // brightness shape: 12 entries (only for stars with brightness state)
  const bn = s.brightness_notes as Record<string, string>;
  if (Object.keys(bn).length > 0) {
    for (const b of BRANCHES) {
      if (!bn[b]) issues.push(`brightness_notes thiếu chi "${b}"`);
      else if (!["Miếu", "Vượng", "Đắc", "Bình", "Hãm"].includes(bn[b])) {
        issues.push(`brightness_notes."${b}" = "${bn[b]}" không thuộc 5 cấp chuẩn`);
      }
    }
  }

  // duality framing check — light_side phải đề cập Miếu/Vượng, shadow_side phải đề cập Hãm
  if (!/Miếu|Vượng|Đắc|sáng|đắc thời/.test(lite)) {
    issues.push(`light_side không neo brightness duality (cần đề cập Miếu/Vượng/Đắc/sáng)`);
  }
  if (!/Hãm|tối|không đắc/.test(shdw)) {
    issues.push(`shadow_side không neo brightness duality (cần đề cập Hãm/tối)`);
  }

  // closing question detection
  for (const text of [desc, lite, shdw]) {
    const last = text.trim().slice(-1);
    if (last === "?") issues.push(`đoạn kết thúc bằng dấu hỏi`);
  }

  return issues;
}

// ────────────────────────────────────────────────────────────────────────────
// runner — clean approach: own UPSERT logic, không phụ thuộc filter migration 048.
// ────────────────────────────────────────────────────────────────────────────

(async () => {
  // 1. validate offline
  console.log("─".repeat(72));
  console.log(`Migration 057 — C3 sát tinh brightness duality rework — ${STARS.length} stars`);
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
  console.log(`✓ Validation OK — all ${STARS.length} stars pass voice/length/duality/shape checks.`);
  console.log("─".repeat(72));

  // 2. word count summary
  console.log(`Per-star word counts:`);
  for (const s of STARS) {
    console.log(
      `  · ${s.name.padEnd(12)} cat=${s.category.padEnd(10)} desc=${wordCount(s.description)}t  light=${wordCount(s.light_side)}t  shadow=${wordCount(s.shadow_side)}t`,
    );
  }
  console.log("─".repeat(72));

  // 3. dry-run sample print: Kình Dương (canonical sample)
  if (DRY_RUN) {
    const sample = STARS[0];
    console.log(`SAMPLE OUTPUT — ${sample.name} (Miếu vs Hãm duality):`);
    console.log("─".repeat(72));
    console.log(`name:              ${sample.name}`);
    console.log(`category:          ${sample.category}`);
    console.log(`ngu_hanh:          ${sample.ngu_hanh}`);
    console.log(`archetype:         ${sample.archetype}`);
    console.log(`description:       (${wordCount(sample.description)} từ — nature only)`);
    console.log(`  ${sample.description}`);
    console.log(`light_side:        (${wordCount(sample.light_side)} từ — Miếu/Vượng = lực dụng tích cực)`);
    console.log(`  ${sample.light_side}`);
    console.log(`shadow_side:       (${wordCount(sample.shadow_side)} từ — Hãm = lực phá hoại)`);
    console.log(`  ${sample.shadow_side}`);
    console.log(`brightness_notes:  ${JSON.stringify(sample.brightness_notes, null, 2)}`);
    console.log(`citation:          ${JSON.stringify(sample.citation)}`);
    console.log("─".repeat(72));

    // Also show Thiên Không (NEW star)
    const thienKhong = STARS.find((s) => s.name === "Thiên Không");
    if (thienKhong) {
      console.log(`SAMPLE OUTPUT — ${thienKhong.name} (NEW — bại tinh vòng Thái Tuế):`);
      console.log("─".repeat(72));
      console.log(`name:              ${thienKhong.name}`);
      console.log(`category:          ${thienKhong.category}`);
      console.log(`ngu_hanh:          ${thienKhong.ngu_hanh}`);
      console.log(`archetype:         ${thienKhong.archetype}`);
      console.log(`description:       (${wordCount(thienKhong.description)} từ)`);
      console.log(`  ${thienKhong.description}`);
      console.log("─".repeat(72));
    }
  }

  // 4. live BEFORE state — clean approach: KHÔNG filter, INSERT new Thiên Không qua UPSERT.
  const sb = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!,
    { auth: { persistSession: false } },
  );

  const names = STARS.map((s) => s.name);
  const beforeRes = await sb
    .from("tuvi_stars")
    .select("name, category, phai_authority, authored_by, description, last_authored_at")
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
      console.log(`  ＋ ${n.padEnd(12)} — NOT FOUND in tuvi_stars (will INSERT new via UPSERT)`);
    } else {
      const dlen = r.description?.length ?? 0;
      console.log(
        `  · ${n.padEnd(12)} cat=${r.category ?? "null"} phai=${r.phai_authority ?? "null"} authored_by=${r.authored_by ?? "null"} desc=${dlen}ch`,
      );
    }
  }
  console.log("─".repeat(72));

  if (DRY_RUN) {
    console.log("DRY-RUN — skipping UPSERT.");
    console.log("To apply live:");
    console.log("  npx tsx scripts/apply-migration-057-c3-sat-tinh-rework.ts");
    return;
  }

  // 5. UPSERT — clean: 7 stars all-in, including new Thiên Không. KHÔNG filter.
  const now = new Date().toISOString();
  const rows = STARS.map((s) => ({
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
    authored_by: "claude-code-agent-c3-rework",
  }));

  const up = await sb.from("tuvi_stars").upsert(rows, { onConflict: "name" });
  if (up.error) {
    console.error("UPSERT failed:", JSON.stringify(up.error, null, 2));
    process.exit(1);
  }
  console.log(`✓ UPSERT applied — ${rows.length} rows (including new Thiên Không).`);
  console.log("─".repeat(72));

  // 6. AFTER state
  const afterRes = await sb
    .from("tuvi_stars")
    .select("name, category, phai_authority, authored_by, description, last_authored_at")
    .in("name", names);
  if (afterRes.error) {
    console.error("Read AFTER failed:", JSON.stringify(afterRes.error, null, 2));
    process.exit(1);
  }

  console.log(`AFTER state:`);
  let allOk = true;
  for (const r of afterRes.data ?? []) {
    const ok =
      r.phai_authority === "thai_thu_lang" && r.authored_by === "claude-code-agent-c3-rework";
    if (!ok) allOk = false;
    console.log(
      `  ${ok ? "✓" : "✗"} ${r.name.padEnd(12)} cat=${r.category} phai=${r.phai_authority} authored_by=${r.authored_by} desc=${r.description?.length ?? 0}ch`,
    );
  }
  console.log("─".repeat(72));
  if (allOk && (afterRes.data?.length ?? 0) === names.length) {
    console.log(`✓ Migration 057 complete — all ${names.length} sát tinh authored by claude-code-agent-c3-rework, phai=thai_thu_lang.`);
  } else {
    console.log(`✗ AFTER check failed — see above.`);
    process.exit(1);
  }
})();
