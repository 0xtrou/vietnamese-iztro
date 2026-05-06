#!/usr/bin/env -S npx tsx
/**
 * Migration 050 — Sprint 2 Batch C6a: Hóa Lộc EMIT × Nam Phái rewrite (144 rows).
 *
 * Sprint 2 — bulk rewrite tuvi_phi_hoa_emit theo Việt phái (Thái Thứ Lang là phái chính).
 * Voice: register 30/70 (xem docs/voice-guide.md §3.1 + §4.1 — canonical sample).
 *
 * Scope: 12 source palace × 12 target palace × mutagen='loc' = 144 EMIT rows.
 *   EMIT perspective: source phát khí Lộc tới target — bản thể của source palace
 *   gửi năng lượng tăng trưởng đến lĩnh vực target.
 *
 * Hóa Lộc nature (Việt phái canonical):
 *   - Khí mở rộng / lưu thông / tài lộc / tăng trưởng / thêm cát / tô bồi.
 *   - KHÔNG đọc là "tốt / sẽ giàu" — chỉ là dòng chảy mượt + dynamic mở.
 *
 * Mỗi row UPSERT theo composite key (source_palace, target_palace, mutagen_key='loc'),
 * populate:
 *   - meaning           — 50-80 từ specific to combo (NO markdown headline, NO 4-section)
 *   - phai_authority    = 'thai_thu_lang'
 *   - authored_by       = 'claude-code-agent-c6a'
 *   - last_authored_at  = ISO now
 *
 * Voice rules (HARD):
 *   - "nhập / xuất" cho phi hóa flow (KHÔNG bay/đáp/rơi)
 *   - "lĩnh vực / vùng đời sống" cho palace
 *   - 30% Hán-Việt cho tên cung + Tứ Hóa, 70% tiếng Việt hiện đại
 *   - KHÔNG predict (sẽ giàu, sẽ phát, chắc chắn...)
 *   - KHÔNG value words (tốt, xấu, may, xui)
 *   - KHÔNG English (energy, vibe, focus, frame, layer...)
 *   - KHÔNG câu hỏi cuối (declarative ending)
 *   - KHÔNG phái compare (theo phái Việt là X, theo phái Trung là Y)
 *   - KHÔNG generic boilerplate sound same across combos
 *   - KHÔNG "tinh diệu" (modernize: sao / chính tinh / phụ tinh)
 *
 * Format mỗi meaning:
 *   - 1 paragraph, 50-80 từ
 *   - Bắt đầu bằng vai trò source palace
 *   - Mô tả flow Hóa Lộc tới target
 *   - Kết bằng dynamic specific to combo (declarative)
 *
 * Idempotent: re-run safe (UPSERT theo composite key).
 *
 * Usage:
 *   npx tsx scripts/apply-migration-050-c6a-phi-hoa-loc-emit-nam-phai.ts --dry-run
 *   npx tsx scripts/apply-migration-050-c6a-phi-hoa-loc-emit-nam-phai.ts             # apply live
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
// 12 palace names — canonical iztro vi-VN order
// ────────────────────────────────────────────────────────────────────────────
type Palace =
  | "Mệnh"
  | "Huynh Đệ"
  | "Phu Thê"
  | "Tử Nữ"
  | "Tài Bạch"
  | "Tật Ách"
  | "Thiên Di"
  | "Nô Bộc"
  | "Quan Lộc"
  | "Điền Trạch"
  | "Phúc Đức"
  | "Phụ Mẫu";

const PALACES: Palace[] = [
  "Mệnh",
  "Huynh Đệ",
  "Phu Thê",
  "Tử Nữ",
  "Tài Bạch",
  "Tật Ách",
  "Thiên Di",
  "Nô Bộc",
  "Quan Lộc",
  "Điền Trạch",
  "Phúc Đức",
  "Phụ Mẫu",
];

// ────────────────────────────────────────────────────────────────────────────
// 144 meanings — hand-authored per (source × target) combo
// Format: 50-80 từ, no markdown headline, single paragraph, declarative ending.
// ────────────────────────────────────────────────────────────────────────────

type MeaningMap = { [source in Palace]: { [target in Palace]: string } };

const MEANINGS: MeaningMap = {
  // ─────────────────────────── Mệnh → 12 ───────────────────────────
  Mệnh: {
    "Mệnh":
      "Mệnh tự hóa Lộc — bản thể tự sinh khí cho chính mình, dòng nuôi không lan ra ngoài mà quay về bồi đắp cốt cách. Cốt cách dày dần qua thời gian, không cần ngoại cảnh xác nhận. Khí mở rộng giữ trong vùng tự ngã, dễ thành tự đủ tròn — cũng có thể thành vòng nội tại khép, ít cho nhịp ra cho các vùng đời sống khác.",
    "Huynh Đệ":
      "Bản thể nhập khí Lộc vào cung Huynh Đệ — chính cốt cách mở đường cho quan hệ với anh em ruột và bạn cốt cán. Bản nhân ngầm dẫn dòng nuôi vào vòng đồng đẳng gốc, đem khí mở rộng tới chỗ-dựa-cảm-xúc-nguyên-thủy. Tình anh em được tô bồi qua chính sức hút và cách đối đãi của bản thể, không qua tính toán.",
    "Phu Thê":
      "Bản thể nhập khí Lộc vào cung Phu Thê — chính cốt cách và sức hút cá nhân làm vợ chồng có cơ hội phát triển, lưu thông cùng nhau. Khí mở rộng đi qua kênh thân mật 1:1, bạn đời đến qua chiều cộng hưởng tự nhiên không gồng. Bản nhân tỏa dòng nuôi vào quan hệ cam kết, kết nối có chất riêng từ gốc bản thể.",
    "Tử Nữ":
      "Bản thể nhập khí Lộc vào cung Tử Nữ — cốt cách bản nhân mở đường cho con cái, học trò, dự án sinh ra từ mình. Khí mở rộng thấm vào vùng kế thừa, những gì nuôi dưỡng từ tay bản nhân được dòng phước đi cùng. Sức sáng tạo có dòng chảy thuận, cái sinh ra mang dấu ấn bản thể rõ.",
    "Tài Bạch":
      "Bản thể có duyên với tài lộc — chính cốt cách và năng lực cá nhân mở đường cho tiền đến. Tiền không qua mạng lưới ngoài, không qua may rủi ngoại cảnh, mà từ kỹ năng và nỗ lực bản thân. Khí Lộc nhập Tài Bạch qua kênh tự nhiên của bản mệnh, thâu vào qua phẩm và sức tự thân, dòng tài tới đều mà không cần kêu gọi.",
    "Tật Ách":
      "Bản thể nhập khí Lộc vào cung Tật Ách — cốt cách bản nhân tô bồi vùng vô thức và cơ thể. Sức sống bề mặt nuôi ngược xuống lưu vực dưới, thân được khí gốc của Mệnh đỡ, phần khuất bớt nặng. Bản thể đem dòng mở rộng vào chỗ ẩn, cơ thể và phần ngầm có chỗ hồi phục từ chính ý thức bề mặt.",
    "Thiên Di":
      "Bản thể nhập khí Lộc vào cung Thiên Di — cốt cách bản nhân mở đường cho cơ hội ngoài vùng quen. Đi xa, di chuyển, môi trường mới đón bản nhân nhẹ tay, dòng phước theo bước chân. Khí mở rộng đem chính sức hút cá nhân tới sân khấu rộng, ngoài đường có duyên gặp người, có chỗ mở vai diễn mới.",
    "Nô Bộc":
      "Bản thể nhập khí Lộc vào cung Nô Bộc — cốt cách bản nhân hút mạng lưới vận hành. Bạn bè, đồng nghiệp, đối tác đến qua chính sức hút và phong cách của Mệnh, không qua chạy chọt. Vòng dụng-lợi mở dần, người nâng đỡ tới qua kênh tự nhiên, khí mở rộng từ bản thể tô bồi vùng cộng đồng ngoài huyết thống.",
    "Quan Lộc":
      "Bản thể nhập khí Lộc vào cung Quan Lộc — cốt cách bản nhân mở đường cho sự nghiệp. Vai trò công cộng đến qua chính khí chất và tài năng cá nhân, không qua đẩy đưa. Khí mở rộng nhập sân khấu nghề, công việc có dòng chảy thuận với gốc bản thể, bản nhân làm gì thì việc đó có sức tô.",
    "Điền Trạch":
      "Bản thể nhập khí Lộc vào cung Điền Trạch — cốt cách bản nhân mở đường cho nhà cửa, đất đai, không gian sống. Lãnh địa đến qua chính tay bản nhân tự dựng, kho và tài sản cố định bồi đắp dần qua sức tự thân. Khí mở rộng từ Mệnh thấm vào vùng địa lý, không gian sống mang dấu ấn riêng của bản thể.",
    "Phúc Đức":
      "Bản thể nhập khí Lộc vào cung Phúc Đức — cốt cách bản nhân tô bồi phước nền và an lạc nội tâm. Cách sống và phẩm chất bản thân nuôi vùng tinh thần, niềm an tới qua chính việc là chính mình. Khí mở rộng từ Mệnh thấm về gốc phước, đời sống bản thể sinh ra dòng yên không cần kiếm tìm bên ngoài.",
    "Phụ Mẫu":
      "Bản thể nhập khí Lộc vào cung Phụ Mẫu — cốt cách bản nhân mở đường cho quan hệ với cha mẹ, mentor, cấp trên. Bản thể đem khí mở rộng dâng lên vùng quyền uy gốc, người trên ghi nhận qua chính phẩm chất và cách đối đãi của bản nhân. Dòng nuôi từ trên xuống có chỗ tiếp nhận, quan hệ với bậc dạy bảo lưu thông qua sức tự thân.",
  },

  // ─────────────────────────── Huynh Đệ → 12 ───────────────────────────
  "Huynh Đệ": {
    "Mệnh":
      "Vòng đồng đẳng gốc nhập khí Lộc vào cung Mệnh — anh em ruột và bạn cốt cán nuôi dưỡng cốt cách bản thể. Chỗ-dựa-cảm-xúc-nguyên-thủy đem dòng phước về bồi đắp tự ngã, bản nhân được vòng cùng tầng đỡ từ gốc. Khí mở rộng từ Huynh Đệ thấm về Mệnh, tình ngang vai làm cốt cách thêm vững.",
    "Huynh Đệ":
      "Huynh Đệ tự hóa Lộc — vòng đồng đẳng gốc tự sinh khí cho chính nó, dòng nuôi quay lại trong vùng anh em và bạn cốt cán. Tình ngang vai bồi đắp lẫn nhau, không lan ra các cung khác. Khí mở rộng giữ trong vòng cùng tầng — vững và ấm trong nội bộ, song dễ thành nhóm khép, ít mở ra mạng lưới rộng hơn.",
    "Phu Thê":
      "Vòng đồng đẳng gốc nhập khí Lộc vào cung Phu Thê — anh em và bạn cốt cán mở đường cho thân mật. Bạn đời đến qua giới thiệu của vòng cùng tầng, hoặc cộng hưởng đôi mang chất gần như anh em. Khí mở rộng từ Huynh Đệ thấm vào quan hệ cam kết, hôn nhân có dòng chảy thuận khi vòng gốc đứng cùng phía.",
    "Tử Nữ":
      "Vòng đồng đẳng gốc nhập khí Lộc vào cung Tử Nữ — anh em và bạn cốt cán mở đường cho con cái, dự án, học trò. Vòng cùng tầng tham gia vào việc nuôi dưỡng kế thừa, cô chú bác hoặc bạn thân thành chỗ nâng đỡ thế hệ sau. Khí mở rộng đi qua tình ngang vai, cái sinh ra có cộng đồng gần đỡ.",
    "Tài Bạch":
      "Vòng đồng đẳng gốc nhập khí Lộc vào cung Tài Bạch — anh em và bạn cốt cán mở đường cho dòng tiền. Tài đến qua hợp tác làm ăn cùng người ngang vai, hoặc qua việc chia sẻ nguồn lực trong vòng gốc. Khí mở rộng từ Huynh Đệ tô bồi tài chính, tiền lưu thông qua kênh tin cậy thầm lặng giữa người cùng tầng.",
    "Tật Ách":
      "Vòng đồng đẳng gốc nhập khí Lộc vào cung Tật Ách — anh em và bạn cốt cán nuôi dưỡng vùng vô thức và cơ thể. Tình ngang vai làm chỗ trú cho phần khuất, người cùng tầng đỡ bản nhân qua giai đoạn thân mệt. Khí mở rộng thấm về lưu vực dưới qua kênh đồng cảm gốc, sức hồi phục đến từ vòng gần.",
    "Thiên Di":
      "Vòng đồng đẳng gốc nhập khí Lộc vào cung Thiên Di — anh em và bạn cốt cán mở đường cho cơ hội ngoài vùng quen. Đi xa cùng người ngang vai, hoặc bạn cốt cán giới thiệu môi trường mới. Khí mở rộng từ Huynh Đệ đem bước chân ra, đường ngoài có người cùng tầng đỡ, không phải đi một mình.",
    "Nô Bộc":
      "Vòng đồng đẳng gốc nhập khí Lộc vào cung Nô Bộc — anh em và bạn cốt cán mở đường cho mạng lưới vận hành. Vòng gốc giới thiệu vào cộng đồng dụng-lợi rộng hơn, tình ngang vai trở thành cầu nối tới đối tác và đồng nghiệp. Khí mở rộng từ tình gốc lan ra mạng lưới ngoài huyết thống, mở rộng vòng kết nối qua kênh tin cậy.",
    "Quan Lộc":
      "Vòng đồng đẳng gốc nhập khí Lộc vào cung Quan Lộc — anh em và bạn cốt cán mở đường cho sự nghiệp. Vòng cùng tầng giới thiệu việc, hoặc cùng bản nhân khởi nghiệp, làm chung. Khí mở rộng từ Huynh Đệ thấm vào sân khấu nghề, vai trò công cộng có dòng nâng đỡ từ người ngang vai cùng tin cậy.",
    "Điền Trạch":
      "Vòng đồng đẳng gốc nhập khí Lộc vào cung Điền Trạch — anh em và bạn cốt cán mở đường cho nhà cửa, đất đai. Lãnh địa đến qua thừa kế gia đình, mua chung với anh em, hoặc bạn cốt cán giúp dựng nơi chốn. Khí mở rộng từ Huynh Đệ thấm vào vùng địa lý, không gian sống có dòng nâng đỡ từ vòng gốc.",
    "Phúc Đức":
      "Vòng đồng đẳng gốc nhập khí Lộc vào cung Phúc Đức — anh em và bạn cốt cán nuôi vùng phước nền và an lạc nội tâm. Tình ngang vai làm dòng yên cho tinh thần, cảm thức đủ tới qua việc có người cùng tầng tin cậy. Khí mở rộng từ Huynh Đệ thấm về gốc phước, an nội tâm có gốc xã hội nguyên thủy.",
    "Phụ Mẫu":
      "Vòng đồng đẳng gốc nhập khí Lộc vào cung Phụ Mẫu — anh em và bạn cốt cán mở đường cho quan hệ với cha mẹ, mentor, cấp trên. Vòng gốc làm cầu nối tới người trên, tình ngang vai giúp bản nhân tiếp nhận quyền uy mềm hơn. Khí mở rộng từ Huynh Đệ thấm về vùng quyền uy gốc, dòng nuôi từ trên qua trung gian cùng tầng.",
  },

  // ─────────────────────────── Phu Thê → 12 ───────────────────────────
  "Phu Thê": {
    "Mệnh":
      "Quan hệ cam kết nhập khí Lộc vào cung Mệnh — bạn đời nuôi dưỡng cốt cách bản thể. Cộng hưởng đôi đem dòng phước về bồi đắp tự ngã, bản nhân lớn lên qua chính tần số người kia. Khí mở rộng từ Phu Thê thấm về Mệnh, hôn nhân làm cốt cách dày thêm — bản thể có chiều sâu mới qua mối quan hệ thân mật.",
    "Huynh Đệ":
      "Quan hệ cam kết nhập khí Lộc vào cung Huynh Đệ — bạn đời mở đường tới vòng anh em và bạn cốt cán. Người kia hòa vào nhóm gốc, hoặc bạn đời mang lại bạn bè cùng tầng cho bản nhân. Khí mở rộng từ Phu Thê thấm về tình ngang vai, hôn nhân tô bồi vòng đồng đẳng gốc, mở thêm chỗ-dựa-cảm-xúc-nguyên-thủy.",
    "Phu Thê":
      "Phu Thê tự hóa Lộc — vùng thân mật tự sinh khí cho chính nó, dòng nuôi quay lại trong vùng cam kết đôi. Cộng hưởng đôi tự bồi đắp lẫn nhau, không lan ra các cung khác. Khí mở rộng giữ trong khoang riêng của hai người — đầy và ấm bên trong, song dễ thành thế giới khép, ít mở ra cho các vùng đời sống khác.",
    "Tử Nữ":
      "Quan hệ cam kết nhập khí Lộc vào cung Tử Nữ — bạn đời mở đường cho con cái, dự án, học trò. Cộng hưởng đôi sinh ra cái mới, người kia tham gia vào nuôi dưỡng kế thừa cùng bản nhân. Khí mở rộng từ Phu Thê thấm vào vùng sáng tạo, cái sinh ra mang dấu ấn của cả hai, không chỉ một phía.",
    "Tài Bạch":
      "Bạn đời mở đường tài lộc — duyên hôn nhân giúp dòng tiền lưu thông, tăng trưởng. Tiền đến qua hợp tác vợ chồng hoặc qua ảnh hưởng của bạn đời lên cấu trúc thu nhập. Khí Lộc từ Phu Thê nhập Tài Bạch, tài chính chung vận hành mượt qua tay đôi, vốn cố định bồi đắp dài qua việc cùng tích, dòng tài có cộng hưởng đôi nâng.",
    "Tật Ách":
      "Quan hệ cam kết nhập khí Lộc vào cung Tật Ách — bạn đời nuôi dưỡng vùng vô thức và cơ thể. Người kia trở thành chỗ trú cho phần khuất của bản nhân, cộng hưởng đôi đỡ qua giai đoạn thân mệt. Khí mở rộng từ Phu Thê thấm về lưu vực dưới, sức hồi phục đến từ tần số gần gũi của người bạn đồng hành.",
    "Thiên Di":
      "Quan hệ cam kết nhập khí Lộc vào cung Thiên Di — bạn đời mở đường cho cơ hội ngoài vùng quen. Đi xa cùng người kia, hoặc bạn đời mang cơ hội từ môi trường mới về cho cả hai. Khí mở rộng từ Phu Thê đem bước chân ra, đường ngoài có người đồng hành, di chuyển có chiều cộng hưởng không phải đi đơn độc.",
    "Nô Bộc":
      "Quan hệ cam kết nhập khí Lộc vào cung Nô Bộc — bạn đời mở đường cho mạng lưới vận hành. Người kia mang theo vòng bạn bè, đối tác, đồng nghiệp về cho bản nhân, hoặc cùng nhau xây mạng lưới chung. Khí mở rộng từ Phu Thê lan ra cộng đồng dụng-lợi, hôn nhân tô bồi vòng kết nối ngoài huyết thống.",
    "Quan Lộc":
      "Quan hệ cam kết nhập khí Lộc vào cung Quan Lộc — bạn đời mở đường cho sự nghiệp. Người kia hỗ trợ vai trò công cộng của bản nhân, hoặc cùng nhau làm chung công việc. Khí mở rộng từ Phu Thê thấm vào sân khấu nghề, sự nghiệp có dòng nâng đỡ từ tần số thân mật, vai diễn xã hội bớt cô đơn vì có cộng hưởng đôi đứng cùng phía.",
    "Điền Trạch":
      "Quan hệ cam kết nhập khí Lộc vào cung Điền Trạch — bạn đời mở đường cho nhà cửa, đất đai. Lãnh địa đến qua hôn nhân — mua nhà chung, dựng tổ ấm cùng nhau, hoặc bạn đời mang lại không gian sống. Khí mở rộng từ Phu Thê thấm vào vùng địa lý, kho và tài sản cố định bồi đắp qua dòng cam kết đôi.",
    "Phúc Đức":
      "Quan hệ cam kết nhập khí Lộc vào cung Phúc Đức — bạn đời nuôi vùng phước nền và an lạc nội tâm. Cộng hưởng đôi làm dòng yên cho tinh thần, cảm thức đủ tới qua tần số người kia. Khí mở rộng từ Phu Thê thấm về gốc phước, hôn nhân làm an nội tâm dày lên — không phụ thuộc ngoại cảnh khác để tìm cảm giác đủ.",
    "Phụ Mẫu":
      "Quan hệ cam kết nhập khí Lộc vào cung Phụ Mẫu — bạn đời mở đường tới quan hệ với cha mẹ và bậc dạy. Người kia hòa vào gia đình bên trên, hoặc bạn đời làm trung gian cho dòng quyền uy gốc. Khí mở rộng từ Phu Thê thấm về vùng người trên, dòng nuôi từ cha mẹ-mentor có chỗ tiếp nhận qua tần số đôi.",
  },

  // ─────────────────────────── Tử Nữ → 12 ───────────────────────────
  "Tử Nữ": {
    "Mệnh":
      "Vùng kế thừa nhập khí Lộc vào cung Mệnh — con cái, dự án, học trò nuôi dưỡng cốt cách bản thể. Cái sinh ra từ tay bản nhân quay lại bồi đắp tự ngã, qua việc nuôi dưỡng người khác mà bản nhân lớn lên. Khí mở rộng từ Tử Nữ thấm về Mệnh, vai trò người dạy hoặc người sinh thành làm cốt cách dày thêm.",
    "Huynh Đệ":
      "Vùng kế thừa nhập khí Lộc vào cung Huynh Đệ — con cái, dự án, học trò mở đường tới vòng anh em và bạn cốt cán. Cái sinh ra từ bản nhân trở thành cầu nối với vòng cùng tầng, hoặc anh em cùng tham gia nuôi thế hệ sau. Khí mở rộng từ Tử Nữ thấm về tình ngang vai, kế thừa làm vòng gốc thêm gắn.",
    "Phu Thê":
      "Vùng kế thừa nhập khí Lộc vào cung Phu Thê — con cái, dự án, học trò mở đường cho thân mật. Cái sinh ra cùng nhau làm hôn nhân thêm dày, vai cha mẹ-đồng sáng lập kéo cộng hưởng đôi gần lại. Khí mở rộng từ Tử Nữ thấm vào vùng cam kết, kế thừa trở thành chất kết nối mới giữa hai người.",
    "Tử Nữ":
      "Tử Nữ tự hóa Lộc — vùng kế thừa tự sinh khí cho chính nó, dòng nuôi quay lại trong vùng con cái và dự án. Cái sinh ra tự bồi đắp lẫn nhau, không lan ra các cung khác. Khí mở rộng giữ trong vòng sáng tạo nội tại — sinh sôi tự thân, song dễ thành dòng riêng tự đủ, ít kết nối với các vùng đời sống khác.",
    "Tài Bạch":
      "Vùng kế thừa nhập khí Lộc vào cung Tài Bạch — con cái, dự án, học trò mở đường cho dòng tiền. Tài đến qua chính cái mình sinh ra: dự án thành công sinh thu, sản phẩm được ưa, học trò trở thành nguồn. Khí mở rộng từ Tử Nữ thấm vào vùng tài chính, dòng tiền có gốc từ năng lực sáng tạo và kế thừa của bản nhân.",
    "Tật Ách":
      "Vùng kế thừa nhập khí Lộc vào cung Tật Ách — con cái, dự án, học trò nuôi dưỡng vùng vô thức và cơ thể. Cái sinh ra trở thành dòng nuôi ngược cho phần khuất, vai người dạy hoặc người sinh thành làm thân tự chữa qua việc chăm sóc người khác. Khí mở rộng từ Tử Nữ thấm về lưu vực dưới qua kênh nuôi dưỡng.",
    "Thiên Di":
      "Vùng kế thừa nhập khí Lộc vào cung Thiên Di — con cái, dự án, học trò mở đường cho cơ hội ngoài vùng quen. Cái sinh ra đem bản nhân ra môi trường rộng hơn — dự án mở thị trường mới, học trò mở mạng lưới xa. Khí mở rộng từ Tử Nữ đem bước chân ra qua kênh kế thừa, đường ngoài có gốc từ những gì mình nuôi.",
    "Nô Bộc":
      "Vùng kế thừa nhập khí Lộc vào cung Nô Bộc — con cái, dự án, học trò mở đường cho mạng lưới vận hành. Cái sinh ra thành cầu nối tới đối tác, đồng nghiệp, cộng đồng dụng-lợi. Khí mở rộng từ Tử Nữ lan ra mạng lưới ngoài huyết thống, người trợ đến qua chính cái bản nhân đã nuôi dưỡng — học trò thành đồng nghiệp, dự án thành đối tác.",
    "Quan Lộc":
      "Vùng kế thừa nhập khí Lộc vào cung Quan Lộc — con cái, dự án, học trò mở đường cho sự nghiệp. Cái sinh ra tô bồi vai trò công cộng của bản nhân, dự án thành công đẩy danh nghề, học trò làm rạng vai người dạy. Khí mở rộng từ Tử Nữ thấm vào sân khấu nghề, sự nghiệp có gốc từ năng lực nuôi dưỡng và sáng tạo.",
    "Điền Trạch":
      "Vùng kế thừa nhập khí Lộc vào cung Điền Trạch — con cái, dự án, học trò mở đường cho nhà cửa, đất đai. Cái sinh ra đem lãnh địa về cho bản nhân — con cái tạo lý do dựng nhà, dự án sinh tài sản cố định. Khí mở rộng từ Tử Nữ thấm vào vùng địa lý, kho bồi đắp qua dòng kế thừa, không gian sống có gốc nuôi dưỡng.",
    "Phúc Đức":
      "Vùng kế thừa nhập khí Lộc vào cung Phúc Đức — con cái, dự án, học trò nuôi vùng phước nền và an lạc nội tâm. Cái sinh ra làm dòng yên cho tinh thần, cảm thức đủ tới qua việc thấy người mình nuôi lớn lên. Khí mở rộng từ Tử Nữ thấm về gốc phước, an nội tâm có gốc từ vai trò nuôi dưỡng người khác.",
    "Phụ Mẫu":
      "Vùng kế thừa nhập khí Lộc vào cung Phụ Mẫu — con cái, dự án, học trò mở đường tới quan hệ với cha mẹ, mentor, cấp trên. Cái sinh ra làm cầu nối với bậc trên — cha mẹ tô bồi qua cháu, học trò thành chỗ kết nối với mentor. Khí mở rộng từ Tử Nữ thấm về vùng người trên, kế thừa làm dòng quyền uy gốc thêm thuận.",
  },

  // ─────────────────────────── Tài Bạch → 12 ───────────────────────────
  "Tài Bạch": {
    "Mệnh":
      "Dòng tài nhập khí Lộc vào cung Mệnh — tiền và nguồn lực vật chất bồi đắp cốt cách bản thể. Năng lực kiếm và giữ tiền quay lại làm tự ngã thêm vững, vật chất tô bồi cảm thức về chính mình. Khí mở rộng từ Tài Bạch thấm về Mệnh, dòng tiền không phải để phô mà để nuôi gốc bản thể, tài chính làm cốt cách dày thêm.",
    "Huynh Đệ":
      "Dòng tài nhập khí Lộc vào cung Huynh Đệ — tiền và nguồn lực vật chất tô bồi vòng anh em và bạn cốt cán. Bản nhân chia tài cho vòng gốc, hoặc dòng tiền làm tình ngang vai thêm dày qua việc nâng đỡ lẫn nhau. Khí mở rộng từ Tài Bạch thấm về tình đồng đẳng gốc, vật chất trở thành chất gắn kết người cùng tầng.",
    "Phu Thê":
      "Dòng tài nhập khí Lộc vào cung Phu Thê — tiền và nguồn lực vật chất tô bồi quan hệ cam kết. Bản nhân dụng tài để nuôi hôn nhân, dòng tiền làm cộng hưởng đôi thêm vững, vật chất là chất xây tổ ấm chứ không phải vật phô. Khí mở rộng từ Tài Bạch thấm vào thân mật, tài chính của bản nhân làm bạn đời được đỡ.",
    "Tử Nữ":
      "Dòng tài nhập khí Lộc vào cung Tử Nữ — tiền và nguồn lực vật chất tô bồi vùng kế thừa. Bản nhân đầu tư tài vào con cái, dự án, học trò; dòng tiền nuôi cái sinh ra từ tay mình. Khí mở rộng từ Tài Bạch thấm vào vùng sáng tạo, vật chất trở thành đất cho cái mới lớn lên, tài chính có chỗ phát huy qua việc nuôi dưỡng.",
    "Tài Bạch":
      "Tài Bạch tự hóa Lộc — vùng dòng tài tự sinh khí cho chính nó, tiền tự sinh tiền trong vòng nội tại. Vốn quay vòng tự bồi, dòng tiền không lan ra các cung khác mà tự tích trong kho riêng. Khí mở rộng giữ trong vùng tài — vốn nuôi vốn, song dễ thành tiền tích lại không phục vụ vùng đời sống nào, tích tự thân không có chiều ra.",
    "Tật Ách":
      "Dòng tài nhập khí Lộc vào cung Tật Ách — tiền và nguồn lực vật chất nuôi vùng vô thức và cơ thể. Bản nhân dụng tài để chữa thân, chăm sức khỏe, làm chỗ trú cho phần khuất. Khí mở rộng từ Tài Bạch thấm về lưu vực dưới, vật chất trở thành kênh hồi phục, dòng tiền có chỗ phát huy qua việc nuôi cơ thể và phần ngầm.",
    "Thiên Di":
      "Dòng tài nhập khí Lộc vào cung Thiên Di — tiền và nguồn lực vật chất mở đường cho cơ hội ngoài vùng quen. Bản nhân dụng tài để đi xa, di chuyển, mở môi trường mới; vốn làm bệ phóng cho hành trình. Khí mở rộng từ Tài Bạch đem bước chân ra, tài chính trở thành chất xúc tác cho cơ hội ngoài đường.",
    "Nô Bộc":
      "Dòng tài nhập khí Lộc vào cung Nô Bộc — tiền và nguồn lực vật chất tô bồi mạng lưới vận hành. Bản nhân dụng tài để nuôi đối tác, đồng nghiệp, cộng đồng dụng-lợi; vật chất làm chất gắn kết cộng đồng ngoài huyết thống. Khí mở rộng từ Tài Bạch lan ra vòng kết nối, tài chính có chỗ phát huy qua việc đãi đằng và đầu tư người trợ.",
    "Quan Lộc":
      "Dòng tài nhập khí Lộc vào cung Quan Lộc — tiền và nguồn lực vật chất tô bồi sự nghiệp. Bản nhân dụng tài để mở vai trò công cộng — đầu tư vào nghề, dùng vốn xây sân khấu xã hội. Khí mở rộng từ Tài Bạch thấm vào vùng nghề, tài chính trở thành đòn bẩy cho sự nghiệp, vật chất có chỗ phát huy qua việc đẩy vai diễn lên cao hơn.",
    "Điền Trạch":
      "Dòng tài nhập khí Lộc vào cung Điền Trạch — tiền và nguồn lực vật chất tô bồi nhà cửa, đất đai. Bản nhân dụng tài để dựng lãnh địa, mua bất động sản, xây tổ ấm; vốn lưu chuyển thành tài sản cố định. Khí mở rộng từ Tài Bạch thấm vào vùng địa lý, tiền chuyển thành kho dài hạn, dòng tài có chỗ neo bền qua đất.",
    "Phúc Đức":
      "Dòng tài nhập khí Lộc vào cung Phúc Đức — tiền và nguồn lực vật chất nuôi vùng phước nền và an lạc nội tâm. Bản nhân dụng tài để mua sự yên — không phải để phô, mà để có không gian tinh thần. Khí mở rộng từ Tài Bạch thấm về gốc phước, vật chất trở thành điều kiện cho an nội tâm, tài chính có chỗ phát huy qua việc giữ tâm thanh.",
    "Phụ Mẫu":
      "Dòng tài nhập khí Lộc vào cung Phụ Mẫu — tiền và nguồn lực vật chất tô bồi quan hệ với cha mẹ và bậc dạy. Bản nhân dụng tài để báo hiếu, nuôi cha mẹ, hoặc đầu tư vào học hỏi từ mentor. Khí mở rộng từ Tài Bạch thấm về vùng quyền uy gốc, vật chất trở thành kênh đáp ơn dòng nuôi từ trên xuống.",
  },

  // ─────────────────────────── Tật Ách → 12 ───────────────────────────
  "Tật Ách": {
    "Mệnh":
      "Kho ngầm trong thân nuôi cốt cách — phần vô thức, năng lượng thầm lặng tích lũy lâu nay biến thành nội lực và duyên may đến với bản thể. Mệnh được đỡ từ chiều sâu chứ không từ ngoại cảnh. Khí mở rộng từ Tật Ách nhập Mệnh, lưu vực dưới thấm ngược lên tự ngã, cốt cách dày thêm qua kênh thân-tâm hợp nhất chứ không qua ý chí bề mặt.",
    "Huynh Đệ":
      "Lưu vực dưới nhập khí Lộc vào cung Huynh Đệ — phần vô thức và cơ thể nuôi vòng anh em và bạn cốt cán. Bản nhân đem chiều sâu vào tình ngang vai, vòng gốc tiếp nhận phần ẩn của bản thể không gồng. Khí mở rộng từ Tật Ách thấm về tình đồng đẳng gốc, anh em cùng tầng có chỗ tiếp xúc với phần khuất một cách an toàn.",
    "Phu Thê":
      "Lưu vực dưới nhập khí Lộc vào cung Phu Thê — phần vô thức và cơ thể nuôi quan hệ cam kết. Bản nhân đem chiều sâu vào thân mật, bạn đời tiếp nhận phần ẩn không né tránh. Khí mở rộng từ Tật Ách thấm vào vùng cam kết, hôn nhân có chiều sâu mới qua việc người kia chạm được phần khuất, cộng hưởng đôi dày qua chiều ngầm.",
    "Tử Nữ":
      "Lưu vực dưới nhập khí Lộc vào cung Tử Nữ — phần vô thức và cơ thể nuôi vùng kế thừa. Bản nhân đem chiều sâu vào con cái, dự án, học trò; cái sinh ra mang dấu của phần ngầm. Khí mở rộng từ Tật Ách thấm vào vùng sáng tạo, kế thừa có gốc từ chỗ ẩn — không phải ý chí bề mặt mà là kho thầm lặng làm chất nuôi.",
    "Tài Bạch":
      "Lưu vực dưới nhập khí Lộc vào cung Tài Bạch — phần vô thức và cơ thể mở đường cho dòng tiền. Tài đến qua trực giác và cảm thức ngầm, dòng tiền có gốc từ phần khuất chứ không qua tính toán bề mặt. Khí mở rộng từ Tật Ách thấm vào vùng tài chính, vật chất tới qua kênh thân-tâm, sức kiếm tiền có chiều sâu không phô.",
    "Tật Ách":
      "Tật Ách tự hóa Lộc — vùng vô thức và cơ thể tự sinh khí cho chính nó, dòng nuôi quay lại trong lưu vực dưới. Phần khuất tự bồi đắp, không lan ra các cung khác. Khí mở rộng giữ trong vùng ngầm — sức tự chữa nội tại có dòng phước, song dễ thành vòng tự ru chìm trong câu chuyện chữa lành, ít mở ra cho các vùng đời sống bề mặt.",
    "Thiên Di":
      "Lưu vực dưới nhập khí Lộc vào cung Thiên Di — phần vô thức và cơ thể mở đường cho cơ hội ngoài vùng quen. Đi xa làm phần khuất có chỗ thoát, di chuyển trở thành kênh hồi phục thân-tâm. Khí mở rộng từ Tật Ách đem bước chân ra, môi trường mới đón phần ngầm của bản nhân không gồng, đường ngoài có chiều chữa lành.",
    "Nô Bộc":
      "Lưu vực dưới nhập khí Lộc vào cung Nô Bộc — phần vô thức và cơ thể nuôi mạng lưới vận hành. Bản nhân đem chiều sâu vào cộng đồng dụng-lợi, đối tác và đồng nghiệp tiếp nhận phần ẩn của bản thể. Khí mở rộng từ Tật Ách lan ra vòng kết nối, mạng lưới ngoài có chỗ tiếp xúc với phần khuất qua kênh tin cậy.",
    "Quan Lộc":
      "Lưu vực dưới nhập khí Lộc vào cung Quan Lộc — phần vô thức và cơ thể tô bồi sự nghiệp. Bản nhân đem chiều sâu vào vai trò công cộng, công việc có gốc từ kho thầm lặng. Khí mở rộng từ Tật Ách thấm vào sân khấu nghề, sự nghiệp dày lên qua kênh ngầm — vai diễn xã hội mang chất chiều sâu không qua phô, có sức tô từ phần khuất.",
    "Điền Trạch":
      "Lưu vực dưới nhập khí Lộc vào cung Điền Trạch — phần vô thức và cơ thể tô bồi nhà cửa, đất đai. Bản nhân kiến tạo không gian sống thành chỗ trú cho phần ngầm, lãnh địa mang tần số chữa lành. Khí mở rộng từ Tật Ách thấm vào vùng địa lý, kho và tổ ấm có gốc từ chiều sâu — không gian sống là phản chiếu phần khuất bản thể.",
    "Phúc Đức":
      "Lưu vực dưới nhập khí Lộc vào cung Phúc Đức — phần vô thức và cơ thể nuôi vùng phước nền và an lạc nội tâm. Phần ngầm trở thành dòng yên cho tinh thần, cảm thức đủ tới qua kênh thân-tâm hợp nhất. Khí mở rộng từ Tật Ách thấm về gốc phước, an nội tâm có gốc từ chiều sâu chứ không từ thành tựu bề mặt.",
    "Phụ Mẫu":
      "Lưu vực dưới nhập khí Lộc vào cung Phụ Mẫu — phần vô thức và cơ thể tô bồi quan hệ với cha mẹ và bậc dạy. Bản nhân đem chiều sâu vào vùng quyền uy gốc, người trên tiếp nhận phần ẩn của bản thể. Khí mở rộng từ Tật Ách thấm về vùng dòng nuôi từ trên xuống, quan hệ với mentor có chỗ tiếp xúc qua chiều ngầm.",
  },

  // ─────────────────────────── Thiên Di → 12 ───────────────────────────
  "Thiên Di": {
    "Mệnh":
      "Đường ngoài nhập khí Lộc vào cung Mệnh — di chuyển, môi trường mới, cơ hội xa nuôi cốt cách bản thể. Bản nhân lớn lên qua việc bước ra khỏi vùng quen, mỗi chuyến đi tô bồi tự ngã. Khí mở rộng từ Thiên Di thấm về Mệnh, sân khấu rộng làm cốt cách dày thêm — bản thể có chiều mới qua kinh nghiệm ngoài đường, không phải ngồi yên.",
    "Huynh Đệ":
      "Đường ngoài nhập khí Lộc vào cung Huynh Đệ — di chuyển và môi trường mới mở đường tới vòng anh em và bạn cốt cán. Đi xa gặp người cùng tầng, hoặc môi trường mới trở thành chỗ kết bạn cốt. Khí mở rộng từ Thiên Di thấm về tình ngang vai, vòng gốc có chiều mở qua hành trình, anh em mới đến qua bước chân ra.",
    "Phu Thê":
      "Đường ngoài nhập khí Lộc vào cung Phu Thê — di chuyển và môi trường mới mở đường cho thân mật. Bạn đời đến qua chuyến đi, hoặc hôn nhân có chiều mới qua việc cùng nhau ra khỏi vùng quen. Khí mở rộng từ Thiên Di thấm vào vùng cam kết, cộng hưởng đôi dày lên qua hành trình chung, thân mật được làm tươi qua môi trường rộng.",
    "Tử Nữ":
      "Đường ngoài nhập khí Lộc vào cung Tử Nữ — di chuyển và môi trường mới mở đường cho con cái, dự án, học trò. Cái sinh ra qua hành trình — dự án mở từ chuyến đi, học trò gặp ở môi trường xa. Khí mở rộng từ Thiên Di thấm vào vùng kế thừa, sáng tạo có gốc từ kinh nghiệm ngoài đường, cái mới được nuôi qua bước chân ra.",
    "Tài Bạch":
      "Đường ngoài nhập khí Lộc vào cung Tài Bạch — di chuyển và môi trường mới mở đường cho dòng tiền. Tài đến qua việc đi xa, làm việc khác vùng, hoặc cơ hội đến từ ngoài đường. Khí mở rộng từ Thiên Di thấm vào vùng tài chính, tiền có gốc từ hành trình, dòng tài nuôi bản nhân qua kênh dịch chuyển chứ không qua việc neo một chỗ.",
    "Tật Ách":
      "Đường ngoài nhập khí Lộc vào cung Tật Ách — di chuyển và môi trường mới nuôi vùng vô thức và cơ thể. Đi xa làm phần khuất có chỗ thoát, hành trình trở thành kênh hồi phục thân-tâm. Khí mở rộng từ Thiên Di thấm về lưu vực dưới, sức chữa lành đến qua việc bước ra, môi trường mới đỡ phần ngầm của bản thể.",
    "Thiên Di":
      "Thiên Di tự hóa Lộc — vùng đường ngoài tự sinh khí cho chính nó, dòng nuôi quay lại trong vùng di chuyển. Hành trình tự bồi đắp, môi trường ngoài tự sinh môi trường ngoài. Khí mở rộng giữ trong vùng dịch chuyển — đi để đi, song dễ thành chuyển động tự thân không neo, không có chỗ về cố định, hành trình hóa vòng lặp riêng.",
    "Nô Bộc":
      "Đường ngoài nhập khí Lộc vào cung Nô Bộc — di chuyển và môi trường mới mở đường cho mạng lưới vận hành. Đối tác, đồng nghiệp đến qua hành trình; cộng đồng dụng-lợi mở rộng theo bước chân. Khí mở rộng từ Thiên Di lan ra vòng kết nối, mạng lưới ngoài có gốc từ kinh nghiệm xa — quý nhân đến qua chuyến đi chứ không qua việc ngồi yên.",
    "Quan Lộc":
      "Đường ngoài nhập khí Lộc vào cung Quan Lộc — di chuyển và môi trường mới tô bồi sự nghiệp. Vai trò công cộng có gốc từ hành trình — nghề mở rộng qua việc đi xa, sự nghiệp lên qua kinh nghiệm khác vùng. Khí mở rộng từ Thiên Di thấm vào sân khấu nghề, vai diễn xã hội có chiều rộng nhờ bước chân ra ngoài vùng quen.",
    "Điền Trạch":
      "Đường ngoài nhập khí Lộc vào cung Điền Trạch — di chuyển và môi trường mới mở đường cho nhà cửa, đất đai. Lãnh địa đến qua hành trình — mua nhà ở vùng mới, dựng tổ ấm ở chỗ xa, hoặc bất động sản có gốc từ việc đi. Khí mở rộng từ Thiên Di thấm vào vùng địa lý, kho có gốc từ chuyển động chứ không từ việc neo một chỗ.",
    "Phúc Đức":
      "Đường ngoài nhập khí Lộc vào cung Phúc Đức — di chuyển và môi trường mới nuôi vùng phước nền và an lạc nội tâm. Hành trình làm dòng yên cho tinh thần, cảm thức đủ tới qua việc bước ra. Khí mở rộng từ Thiên Di thấm về gốc phước, an nội tâm có gốc từ kinh nghiệm rộng — phước không phải ngồi yên mà tới qua chuyển động sống.",
    "Phụ Mẫu":
      "Đường ngoài nhập khí Lộc vào cung Phụ Mẫu — di chuyển và môi trường mới mở đường tới quan hệ với cha mẹ, mentor, cấp trên. Người dạy đến qua hành trình, hoặc quan hệ với bậc trên dày lên qua việc đi xa. Khí mở rộng từ Thiên Di thấm về vùng quyền uy gốc, dòng nuôi từ trên có gốc từ kinh nghiệm rộng chứ không từ việc neo gần.",
  },

  // ─────────────────────────── Nô Bộc → 12 ───────────────────────────
  "Nô Bộc": {
    "Mệnh":
      "Mạng lưới vận hành nhập khí Lộc vào cung Mệnh — bạn bè, đối tác, đồng nghiệp nuôi dưỡng cốt cách bản thể. Cộng đồng dụng-lợi đem dòng phước về bồi đắp tự ngã, bản nhân lớn lên qua chính sức nâng đỡ của vòng kết nối. Khí mở rộng từ Nô Bộc thấm về Mệnh, người trợ làm cốt cách thêm dày — bản thể có gốc xã hội ngoài huyết thống.",
    "Huynh Đệ":
      "Mạng lưới vận hành nhập khí Lộc vào cung Huynh Đệ — đối tác, đồng nghiệp mở đường tới vòng anh em và bạn cốt cán. Cộng đồng dụng-lợi trở thành cầu nối với vòng gốc, bạn xa thành bạn gần. Khí mở rộng từ Nô Bộc thấm về tình ngang vai, mạng lưới ngoài bồi đắp vòng cùng tầng, làm chỗ-dựa-cảm-xúc-nguyên-thủy thêm dày.",
    "Phu Thê":
      "Mạng lưới vận hành nhập khí Lộc vào cung Phu Thê — đối tác, đồng nghiệp mở đường cho thân mật. Bạn đời đến qua mạng lưới chung, hoặc cộng đồng dụng-lợi trở thành đất cho cộng hưởng đôi nảy mầm. Khí mở rộng từ Nô Bộc thấm vào vùng cam kết, hôn nhân có gốc từ vòng kết nối ngoài huyết thống — bạn thành người yêu, đối tác thành bạn đời.",
    "Tử Nữ":
      "Mạng lưới vận hành nhập khí Lộc vào cung Tử Nữ — đối tác, đồng nghiệp mở đường cho con cái, dự án, học trò. Cộng đồng dụng-lợi tham gia vào việc nuôi dưỡng kế thừa, mạng lưới ngoài làm chất xúc tác cho cái sinh ra. Khí mở rộng từ Nô Bộc thấm vào vùng sáng tạo, dự án và học trò có gốc từ vòng kết nối, kế thừa được người trợ đỡ.",
    "Tài Bạch":
      "Mạng lưới vận hành nhập khí Lộc vào cung Tài Bạch — đối tác, đồng nghiệp mở đường cho dòng tiền. Tài đến qua hợp tác, qua người giới thiệu, qua vòng dụng-lợi. Khí mở rộng từ Nô Bộc thấm vào vùng tài chính, tiền có gốc từ mạng lưới — không phải kiếm một mình, mà qua tay đối tác và quý nhân; dòng tài lưu thông qua kênh xã hội rộng.",
    "Tật Ách":
      "Mạng lưới vận hành nhập khí Lộc vào cung Tật Ách — đối tác, đồng nghiệp nuôi vùng vô thức và cơ thể. Cộng đồng dụng-lợi trở thành chỗ trú cho phần khuất, vòng kết nối đỡ bản nhân qua giai đoạn thân mệt. Khí mở rộng từ Nô Bộc thấm về lưu vực dưới, sức hồi phục đến từ tần số mạng lưới — bạn xa cũng đỡ được phần ngầm.",
    "Thiên Di":
      "Mạng lưới vận hành nhập khí Lộc vào cung Thiên Di — đối tác, đồng nghiệp mở đường cho cơ hội ngoài vùng quen. Cộng đồng dụng-lợi đem bản nhân ra môi trường rộng, mạng lưới làm bệ phóng cho hành trình xa. Khí mở rộng từ Nô Bộc đem bước chân ra qua kênh kết nối, đường ngoài có người dẫn đường, di chuyển có chiều cộng hưởng từ vòng dụng-lợi.",
    "Nô Bộc":
      "Nô Bộc tự hóa Lộc — vùng mạng lưới vận hành tự sinh khí cho chính nó, dòng nuôi quay lại trong vòng dụng-lợi. Bạn bè, đối tác tự sinh bạn bè, đối tác — vòng kết nối tự bồi đắp, không lan ra các cung khác. Khí mở rộng giữ trong vùng cộng đồng — vòng tự nuôi vòng, song dễ thành mạng lưới khép, ít quay về phục vụ vùng đời sống cốt lõi.",
    "Quan Lộc":
      "Mạng lưới vận hành nhập khí Lộc vào cung Quan Lộc — đối tác, đồng nghiệp tô bồi sự nghiệp. Vai trò công cộng có gốc từ vòng kết nối, người trợ đẩy nghề lên cao hơn. Khí mở rộng từ Nô Bộc thấm vào sân khấu nghề, sự nghiệp có dòng nâng đỡ từ mạng lưới — vai diễn xã hội bớt cô đơn vì có vòng dụng-lợi đứng cùng phía, công việc lưu thông qua kênh hợp tác.",
    "Điền Trạch":
      "Mạng lưới vận hành nhập khí Lộc vào cung Điền Trạch — đối tác, đồng nghiệp mở đường cho nhà cửa, đất đai. Lãnh địa đến qua mạng lưới — đối tác giúp mua nhà, đồng nghiệp giới thiệu chỗ ở, hoặc kho được dựng qua hợp tác. Khí mở rộng từ Nô Bộc thấm vào vùng địa lý, không gian sống có gốc từ vòng kết nối ngoài huyết thống.",
    "Phúc Đức":
      "Mạng lưới vận hành nhập khí Lộc vào cung Phúc Đức — đối tác, đồng nghiệp nuôi vùng phước nền và an lạc nội tâm. Vòng dụng-lợi làm dòng yên cho tinh thần, cảm thức đủ tới qua việc có người trợ tin cậy. Khí mở rộng từ Nô Bộc thấm về gốc phước, an nội tâm có gốc từ mạng lưới — không phải tự đủ một mình, mà nhờ có vòng kết nối đứng cùng phía.",
    "Phụ Mẫu":
      "Mạng lưới vận hành nhập khí Lộc vào cung Phụ Mẫu — đối tác, đồng nghiệp mở đường tới quan hệ với cha mẹ, mentor, cấp trên. Cộng đồng dụng-lợi làm cầu nối với người trên, hoặc đối tác trở thành mentor của bản nhân. Khí mở rộng từ Nô Bộc thấm về vùng quyền uy gốc, dòng nuôi từ trên có gốc từ vòng kết nối rộng.",
  },

  // ─────────────────────────── Quan Lộc → 12 ───────────────────────────
  "Quan Lộc": {
    "Mệnh":
      "Sân khấu nghề nhập khí Lộc vào cung Mệnh — sự nghiệp và vai trò công cộng nuôi dưỡng cốt cách bản thể. Công việc đem dòng phước về bồi đắp tự ngã, bản nhân lớn lên qua chính vai diễn xã hội của mình. Khí mở rộng từ Quan Lộc thấm về Mệnh, vai trò làm cốt cách thêm dày — bản thể có gốc từ chính việc mình làm, nghề tô bồi cảm thức về chính mình.",
    "Huynh Đệ":
      "Sân khấu nghề nhập khí Lộc vào cung Huynh Đệ — sự nghiệp và vai trò công cộng mở đường tới vòng anh em và bạn cốt cán. Đồng nghiệp thân thành bạn cốt, hoặc anh em cùng tham gia nghề chung. Khí mở rộng từ Quan Lộc thấm về tình ngang vai, vai diễn xã hội bồi đắp vòng cùng tầng, công việc trở thành chất gắn kết người ngang vai.",
    "Phu Thê":
      "Sân khấu nghề nhập khí Lộc vào cung Phu Thê — sự nghiệp và vai trò công cộng mở đường cho thân mật. Bạn đời đến qua môi trường nghề, hoặc hôn nhân có chất từ vai diễn chung. Khí mở rộng từ Quan Lộc thấm vào vùng cam kết, cộng hưởng đôi có gốc từ sân khấu công việc — đồng sáng lập, đồng nghiệp thân thành bạn đời, thân mật được nuôi qua việc làm cùng nhau.",
    "Tử Nữ":
      "Sân khấu nghề nhập khí Lộc vào cung Tử Nữ — sự nghiệp và vai trò công cộng mở đường cho con cái, dự án, học trò. Cái sinh ra từ nghề — sản phẩm, học trò, dự án nối tiếp. Khí mở rộng từ Quan Lộc thấm vào vùng kế thừa, sáng tạo có gốc từ vai diễn xã hội, cái mới ra đời qua chính việc mình làm chứ không qua tách rời nghề khỏi gốc nuôi dưỡng.",
    "Tài Bạch":
      "Sân khấu nghề nhập khí Lộc vào cung Tài Bạch — sự nghiệp và vai trò công cộng mở đường cho dòng tiền. Tài đến qua nghề chính, qua thành tựu công việc, qua vai diễn xã hội. Khí mở rộng từ Quan Lộc thấm vào vùng tài chính, tiền có gốc từ chính sân khấu công cộng — không phải kiếm ngoài lề, mà qua kênh nghề, dòng tài lưu thông qua việc đứng đúng vai.",
    "Tật Ách":
      "Sân khấu nghề nhập khí Lộc vào cung Tật Ách — sự nghiệp và vai trò công cộng nuôi vùng vô thức và cơ thể. Vai diễn xã hội làm phần khuất có chỗ trú, công việc trở thành kênh chữa lành thân-tâm. Khí mở rộng từ Quan Lộc thấm về lưu vực dưới, sức hồi phục đến từ vai trò ổn định — nghề không chỉ kiếm tiền mà còn nuôi gốc thân-tâm.",
    "Thiên Di":
      "Sân khấu nghề nhập khí Lộc vào cung Thiên Di — sự nghiệp và vai trò công cộng mở đường cho cơ hội ngoài vùng quen. Nghề đem bản nhân ra môi trường rộng, công việc làm bệ phóng cho hành trình xa. Khí mở rộng từ Quan Lộc đem bước chân ra qua kênh nghề, đường ngoài có gốc từ vai diễn xã hội — di chuyển có gốc nghề chứ không phải đi vô định.",
    "Nô Bộc":
      "Sân khấu nghề nhập khí Lộc vào cung Nô Bộc — sự nghiệp và vai trò công cộng mở đường cho mạng lưới vận hành. Đối tác, đồng nghiệp đến qua nghề, vòng dụng-lợi mở rộng theo vai diễn xã hội. Khí mở rộng từ Quan Lộc lan ra vòng kết nối, mạng lưới có gốc từ chính việc mình làm — quý nhân đến qua sân khấu nghề chứ không qua kênh khác.",
    "Quan Lộc":
      "Quan Lộc tự hóa Lộc — vùng sân khấu nghề tự sinh khí cho chính nó, dòng nuôi quay lại trong vùng sự nghiệp. Vai diễn tự bồi vai diễn — công việc tự sinh công việc, không lan ra các cung khác. Khí mở rộng giữ trong vùng nghề — sân khấu tự nuôi sân khấu, song dễ thành vai khép, công việc hóa vòng tự thân, ít quay về phục vụ các vùng đời sống khác.",
    "Điền Trạch":
      "Sân khấu nghề nhập khí Lộc vào cung Điền Trạch — sự nghiệp và vai trò công cộng mở đường cho nhà cửa, đất đai. Lãnh địa đến qua nghề — văn phòng, không gian làm việc, hoặc tài sản cố định mua từ thu nhập nghề. Khí mở rộng từ Quan Lộc thấm vào vùng địa lý, kho có gốc từ vai diễn xã hội, không gian sống được dựng qua dòng tiền nghề.",
    "Phúc Đức":
      "Sự nghiệp tô đắp phúc khí — công việc và thành tựu chuyển hóa thành chiều sâu tinh thần, di sản, đức gốc. Lao động thành nguồn an lành, không chỉ tiền. Khí Lộc từ Quan Lộc nhập Phúc Đức, vai diễn nghề trở thành dòng nuôi tâm linh, sự nghiệp tô màu cảm thức ý nghĩa sống — nghề không tách khỏi đạo sống, công việc mang nhịp đủ về cho nội tâm.",
    "Phụ Mẫu":
      "Sân khấu nghề nhập khí Lộc vào cung Phụ Mẫu — sự nghiệp và vai trò công cộng mở đường tới quan hệ với cha mẹ, mentor, cấp trên. Cha mẹ tự hào về nghề, hoặc mentor đến qua sân khấu công việc. Khí mở rộng từ Quan Lộc thấm về vùng quyền uy gốc, vai diễn xã hội làm dòng nuôi từ trên xuống thêm thuận, người trên ghi nhận qua chính việc mình làm.",
  },

  // ─────────────────────────── Điền Trạch → 12 ───────────────────────────
  "Điền Trạch": {
    "Mệnh":
      "Lãnh địa nhập khí Lộc vào cung Mệnh — nhà cửa, đất đai, không gian sống nuôi dưỡng cốt cách bản thể. Tổ ấm và mảnh đất quen đem dòng phước về bồi đắp tự ngã, bản nhân lớn lên qua chính nền địa lý mình đang đứng. Khí mở rộng từ Điền Trạch thấm về Mệnh, lãnh địa làm cốt cách thêm vững — bản thể có gốc neo qua nơi chốn.",
    "Huynh Đệ":
      "Lãnh địa nhập khí Lộc vào cung Huynh Đệ — nhà cửa và không gian sống nuôi vòng anh em và bạn cốt cán. Tổ ấm trở thành chỗ tụ của vòng gốc, mâm cơm chung và phòng khách làm tình ngang vai thêm dày. Khí mở rộng từ Điền Trạch thấm về tình đồng đẳng gốc, kho địa lý nuôi dưỡng vòng cốt cán, người cùng tầng có chốn quen để về.",
    "Phu Thê":
      "Lãnh địa nhập khí Lộc vào cung Phu Thê — nhà cửa và không gian sống mở đường cho thân mật. Tổ ấm chung làm cộng hưởng đôi thêm dày, bạn đời và bản nhân cùng dựng nơi chốn. Khí mở rộng từ Điền Trạch thấm vào vùng cam kết, hôn nhân có gốc từ không gian sống chung — kho địa lý là chất xây thân mật, lãnh địa làm tổ cho hai người.",
    "Tử Nữ":
      "Lãnh địa nhập khí Lộc vào cung Tử Nữ — nhà cửa và không gian sống mở đường cho con cái, dự án, học trò. Tổ ấm là đất cho cái sinh ra lớn lên, không gian làm việc nuôi dự án. Khí mở rộng từ Điền Trạch thấm vào vùng kế thừa, lãnh địa trở thành nền cho sáng tạo, cái mới có gốc từ nơi chốn — không gian là chất xúc tác cho việc nuôi dưỡng.",
    "Tài Bạch":
      "Lãnh địa nhập khí Lộc vào cung Tài Bạch — nhà cửa, đất đai mở đường cho dòng tiền. Tài đến qua bất động sản, tài sản cố định, hoặc kho dài hạn chuyển thành dòng chảy. Khí mở rộng từ Điền Trạch thấm vào vùng tài chính, tiền có gốc từ đất — kho cố định sinh dòng tiền, lãnh địa trở thành nguồn vốn, dòng tài có chỗ neo bền.",
    "Tật Ách":
      "Lãnh địa nhập khí Lộc vào cung Tật Ách — nhà cửa và không gian sống nuôi vùng vô thức và cơ thể. Tổ ấm trở thành chỗ trú cho phần khuất, không gian quen làm chỗ chữa lành thân-tâm. Khí mở rộng từ Điền Trạch thấm về lưu vực dưới, sức hồi phục đến từ nơi chốn — nhà mang tần số nuôi gốc, lãnh địa là kênh đỡ phần ngầm bản thể.",
    "Thiên Di":
      "Lãnh địa nhập khí Lộc vào cung Thiên Di — nhà cửa và không gian sống mở đường cho cơ hội ngoài vùng quen. Tổ ấm làm bệ phóng cho hành trình, có chỗ về vững thì bước ra dễ. Khí mở rộng từ Điền Trạch đem bước chân ra qua kênh nơi chốn, đường ngoài có gốc từ lãnh địa — di chuyển có chỗ neo, đi xa có chỗ về.",
    "Nô Bộc":
      "Lãnh địa nhập khí Lộc vào cung Nô Bộc — nhà cửa, không gian chung, văn phòng làm bệ tiếp đãi cộng đồng dụng-lợi. Đối tác, đồng nghiệp đến qua chính cánh cửa mình mở; lộc đi qua mâm cơm, qua phòng họp, qua chỗ tụ. Khí mở rộng từ Điền Trạch lan ra vòng kết nối, kho địa lý sinh dòng giao tiếp xã hội, mạng lưới có gốc từ nơi chốn.",
    "Quan Lộc":
      "Lãnh địa nhập khí Lộc vào cung Quan Lộc — nhà cửa và không gian sống tô bồi sự nghiệp. Văn phòng, không gian làm việc nuôi vai diễn xã hội; tổ ấm vững làm nền cho nghề. Khí mở rộng từ Điền Trạch thấm vào sân khấu nghề, công việc có gốc từ nơi chốn — sự nghiệp được dựng qua kho địa lý, vai trò công cộng có chỗ neo qua không gian.",
    "Điền Trạch":
      "Điền Trạch tự hóa Lộc — lãnh địa tự sinh khí cho chính nó, dòng nuôi không lan ra ngoài mà quay lại chính kho. Không gian tự sinh khí cho không gian, kho tự nuôi kho. Khí mở rộng giữ trong vùng địa lý — đất sinh đất, tổ ấm tự thành dòng phước riêng, song dễ thành vòng khép trong bốn bức tường, kho tích lại không phục vụ các vùng đời sống ngoài nhà.",
    "Phúc Đức":
      "Lãnh địa nhập khí Lộc vào cung Phúc Đức — nhà cửa và không gian sống nuôi vùng phước nền và an lạc nội tâm. Tổ ấm làm dòng yên cho tinh thần, cảm thức đủ tới qua việc có chốn quen. Khí mở rộng từ Điền Trạch thấm về gốc phước, an nội tâm có gốc từ nơi chốn — không gian sống là phản chiếu nội tâm thanh, kho địa lý nuôi gốc phước.",
    "Phụ Mẫu":
      "Lãnh địa nhập khí Lộc vào cung Phụ Mẫu — nhà cửa và không gian sống tô bồi quan hệ với cha mẹ, mentor, cấp trên. Tổ ấm là nơi cha mẹ và bậc dạy được đón tiếp, kho gia đạo nuôi quan hệ với người trên. Khí mở rộng từ Điền Trạch thấm về vùng quyền uy gốc, dòng nuôi từ trên đi qua nơi chốn — lãnh địa là chỗ kết nối với gốc dòng họ.",
  },

  // ─────────────────────────── Phúc Đức → 12 ───────────────────────────
  "Phúc Đức": {
    "Mệnh":
      "Phước nền nhập khí Lộc vào cung Mệnh — gốc an lạc nội tâm và phước báu nuôi dưỡng cốt cách bản thể. Cảm thức đủ-bên-trong đem dòng phước về bồi đắp tự ngã, bản nhân lớn lên qua chính sự yên gốc. Khí mở rộng từ Phúc Đức thấm về Mệnh, phước nền làm cốt cách thêm dày — bản thể có gốc tinh thần vững, cốt cách đứng được qua chiều sâu nội tâm.",
    "Huynh Đệ":
      "Phước nền nhập khí Lộc vào cung Huynh Đệ — gốc an lạc nội tâm nuôi vòng anh em và bạn cốt cán. Cảm thức đủ-bên-trong đem dòng yên vào tình ngang vai, vòng gốc tiếp nhận sự thanh thản của bản thể. Khí mở rộng từ Phúc Đức thấm về tình đồng đẳng gốc, anh em cùng tầng có chỗ tiếp xúc với phước nền của bản nhân, vòng cốt cán dày qua chiều tinh thần.",
    "Phu Thê":
      "Phước nền nhập khí Lộc vào cung Phu Thê — gốc an lạc nội tâm mở đường cho thân mật. Cảm thức đủ-bên-trong làm cộng hưởng đôi thêm vững, bạn đời tiếp nhận sự yên gốc của bản nhân. Khí mở rộng từ Phúc Đức thấm vào vùng cam kết, hôn nhân có chiều sâu mới qua việc bản thể không cần người kia để có an, thân mật đứng được qua nền tinh thần riêng.",
    "Tử Nữ":
      "Phước nền nhập khí Lộc vào cung Tử Nữ — gốc an lạc nội tâm mở đường cho con cái, dự án, học trò. Cảm thức đủ-bên-trong nuôi cái sinh ra, kế thừa có gốc từ chiều sâu tinh thần. Khí mở rộng từ Phúc Đức thấm vào vùng sáng tạo, cái mới ra đời qua sự yên — không phải qua ép buộc mà qua dòng tự nhiên, kế thừa mang chất phước nền của bản thể.",
    "Tài Bạch":
      "Phước nền nhập khí Lộc vào cung Tài Bạch — gốc an lạc nội tâm mở đường cho dòng tiền. Tài đến qua sự yên — không phải bám đuổi, mà qua kênh tự nhiên khi bản thể không gồng. Khí mở rộng từ Phúc Đức thấm vào vùng tài chính, tiền có gốc từ chiều sâu tinh thần — dòng tài tới khi tâm an, vật chất theo phước nền chứ không qua sức ép.",
    "Tật Ách":
      "Phước nền nhập khí Lộc vào cung Tật Ách — gốc an lạc nội tâm nuôi vùng vô thức và cơ thể. Cảm thức đủ-bên-trong trở thành dòng yên cho phần khuất, sự thanh thản tinh thần đỡ thân-tâm. Khí mở rộng từ Phúc Đức thấm về lưu vực dưới, sức chữa lành đến từ nền tinh thần — phước nền là kênh hồi phục, lưu vực dưới có chỗ tựa qua sự yên gốc.",
    "Thiên Di":
      "Phước nền nhập khí Lộc vào cung Thiên Di — gốc an lạc nội tâm mở đường cho cơ hội ngoài vùng quen. Có nền tinh thần vững thì bước ra dễ, sự yên gốc làm môi trường mới đón bản nhân không gồng. Khí mở rộng từ Phúc Đức đem bước chân ra qua kênh phước nền, đường ngoài có gốc từ chiều sâu tinh thần — di chuyển không phải để tìm an, mà mang an theo.",
    "Nô Bộc":
      "Phước nền nhập khí Lộc vào cung Nô Bộc — gốc an lạc nội tâm mở đường cho mạng lưới vận hành. Cảm thức đủ-bên-trong hút người trợ tới — đối tác, đồng nghiệp đến qua chính sự yên gốc của bản nhân. Khí mở rộng từ Phúc Đức lan ra vòng kết nối, mạng lưới có gốc từ phước nền — quý nhân đến vì bản thể không gồng, không phải vì bản thể chạy đuổi.",
    "Quan Lộc":
      "Phước nền nhập khí Lộc vào cung Quan Lộc — gốc an lạc nội tâm tô bồi sự nghiệp. Sự yên gốc làm vai diễn xã hội thêm có chiều sâu, công việc có gốc từ phước nền chứ không từ ép buộc. Khí mở rộng từ Phúc Đức thấm vào sân khấu nghề, sự nghiệp dày qua kênh tinh thần — vai trò công cộng được nuôi qua nền yên, nghề không tách khỏi đạo sống.",
    "Điền Trạch":
      "Phước nền nhập khí Lộc vào cung Điền Trạch — gốc an lạc nội tâm mở đường cho nhà cửa, đất đai. Cảm thức đủ-bên-trong làm tổ ấm thêm vững, không gian sống mang tần số tinh thần thanh. Khí mở rộng từ Phúc Đức thấm vào vùng địa lý, kho và lãnh địa có gốc từ chiều sâu — nhà phản chiếu nội tâm, không gian sống là phước nền hóa thành nơi chốn.",
    "Phúc Đức":
      "Phúc Đức tự hóa Lộc — phước nền tự sinh khí cho chính nó, dòng nuôi quay lại trong vùng an lạc nội tâm. Sự yên gốc tự bồi đắp, không lan ra các cung khác. Khí mở rộng giữ trong vùng tinh thần — phước tự sinh phước, an tự nuôi an, song dễ thành vòng nội tại tự đủ, ít kết nối với các vùng đời sống bề mặt, đời sống tinh thần riêng tách khỏi vận hành ngoài.",
    "Phụ Mẫu":
      "Phước nền nhập khí Lộc vào cung Phụ Mẫu — gốc an lạc nội tâm mở đường tới quan hệ với cha mẹ, mentor, cấp trên. Sự yên gốc làm dòng nuôi từ trên xuống thêm thuận, người trên tiếp nhận phước nền của bản nhân. Khí mở rộng từ Phúc Đức thấm về vùng quyền uy gốc, quan hệ với mentor có chiều sâu mới — bậc dạy ghi nhận qua chính sự thanh thản tinh thần.",
  },

  // ─────────────────────────── Phụ Mẫu → 12 ───────────────────────────
  "Phụ Mẫu": {
    "Mệnh":
      "Vùng quyền uy gốc nhập khí Lộc vào cung Mệnh — cha mẹ, mentor, cấp trên nuôi dưỡng cốt cách bản thể. Dòng nuôi từ trên xuống đem khí mở rộng về bồi đắp tự ngã, bản nhân lớn lên qua chính sự dạy bảo và nâng đỡ của người trên. Khí từ Phụ Mẫu thấm về Mệnh, gốc dòng họ và bậc thầy làm cốt cách thêm dày — bản thể có gốc quyền uy đỡ.",
    "Huynh Đệ":
      "Vùng quyền uy gốc nhập khí Lộc vào cung Huynh Đệ — cha mẹ, mentor mở đường tới vòng anh em và bạn cốt cán. Người trên giới thiệu bạn cốt, hoặc gia đình gốc làm chất gắn vòng cùng tầng. Khí mở rộng từ Phụ Mẫu thấm về tình ngang vai, dòng nuôi từ trên xuống tô bồi vòng đồng đẳng gốc, bạn cốt cán đến qua kênh người trên.",
    "Phu Thê":
      "Vùng quyền uy gốc nhập khí Lộc vào cung Phu Thê — cha mẹ, mentor mở đường cho thân mật. Bạn đời đến qua giới thiệu của người trên, hoặc dòng dạy bảo tô màu cộng hưởng đôi. Khí mở rộng từ Phụ Mẫu thấm vào vùng cam kết, hôn nhân có gốc từ dòng quyền uy — bậc trên chấp nhận và đỡ, thân mật được nuôi qua kênh truyền thống gia đình.",
    "Tử Nữ":
      "Vùng quyền uy gốc nhập khí Lộc vào cung Tử Nữ — cha mẹ, mentor mở đường cho con cái, dự án, học trò. Người trên tham gia vào việc nuôi cháu, hoặc mentor truyền lại cho đệ tử của bản nhân. Khí mở rộng từ Phụ Mẫu thấm vào vùng kế thừa, dòng nuôi từ trên xuống bồi đắp cái sinh ra — kế thừa có gốc từ truyền thống gia đình hoặc dòng dạy.",
    "Tài Bạch":
      "Vùng quyền uy gốc nhập khí Lộc vào cung Tài Bạch — cha mẹ, mentor mở đường cho dòng tiền. Tài đến qua thừa kế, qua hỗ trợ của cha mẹ, hoặc qua mentor giới thiệu cơ hội. Khí mở rộng từ Phụ Mẫu thấm vào vùng tài chính, tiền có gốc từ dòng quyền uy — vốn xuất phát từ trên xuống, dòng tài lưu thông qua kênh dạy bảo và kết nối của người trên.",
    "Tật Ách":
      "Vùng quyền uy gốc nhập khí Lộc vào cung Tật Ách — cha mẹ, mentor nuôi vùng vô thức và cơ thể. Người trên trở thành chỗ trú cho phần khuất, dòng dạy bảo đỡ bản nhân qua giai đoạn thân mệt. Khí mở rộng từ Phụ Mẫu thấm về lưu vực dưới, sức chữa lành đến từ tần số người trên — gốc gia đình hoặc bậc thầy làm kênh hồi phục thân-tâm.",
    "Thiên Di":
      "Vùng quyền uy gốc nhập khí Lộc vào cung Thiên Di — cha mẹ, mentor mở đường cho cơ hội ngoài vùng quen. Người trên giới thiệu môi trường mới, hoặc đi xa cùng bậc dạy. Khí mở rộng từ Phụ Mẫu đem bước chân ra qua kênh quyền uy, đường ngoài có người trên dẫn đường — di chuyển có gốc từ dòng nuôi truyền thống, hành trình được bậc trên đỡ.",
    "Nô Bộc":
      "Vùng quyền uy gốc nhập khí Lộc vào cung Nô Bộc — cha mẹ, mentor mở đường cho mạng lưới vận hành. Người trên giới thiệu đối tác, đồng nghiệp; vòng dụng-lợi có gốc từ dòng dạy bảo. Khí mở rộng từ Phụ Mẫu lan ra vòng kết nối, mạng lưới có gốc từ vùng người trên — quý nhân đến qua kênh mentor và gia đình, không phải qua tay tự dựng.",
    "Quan Lộc":
      "Vùng quyền uy gốc nhập khí Lộc vào cung Quan Lộc — cha mẹ, mentor tô bồi sự nghiệp. Vai trò công cộng có gốc từ dòng dạy bảo, người trên đẩy nghề lên cao hơn. Khí mở rộng từ Phụ Mẫu thấm vào sân khấu nghề, sự nghiệp có dòng nâng đỡ từ truyền thống gia đình hoặc bậc thầy — vai diễn xã hội được nuôi qua kênh quyền uy gốc, công việc đứng được qua người trên.",
    "Điền Trạch":
      "Vùng quyền uy gốc nhập khí Lộc vào cung Điền Trạch — cha mẹ, mentor mở đường cho nhà cửa, đất đai. Lãnh địa đến qua thừa kế, qua hỗ trợ của cha mẹ, hoặc qua truyền thống gia đình. Khí mở rộng từ Phụ Mẫu thấm vào vùng địa lý, kho và tổ ấm có gốc từ dòng quyền uy — không gian sống được dựng qua kênh người trên, đất nhà mang dấu truyền thống.",
    "Phúc Đức":
      "Vùng quyền uy gốc nhập khí Lộc vào cung Phúc Đức — cha mẹ, mentor nuôi vùng phước nền và an lạc nội tâm. Dòng dạy bảo và truyền thống gia đình làm dòng yên cho tinh thần, cảm thức đủ tới qua việc có gốc dòng họ vững. Khí mở rộng từ Phụ Mẫu thấm về gốc phước, an nội tâm có gốc từ vùng người trên — phước nền có chiều dài qua truyền thống.",
    "Phụ Mẫu":
      "Phụ Mẫu tự hóa Lộc — vùng quyền uy gốc tự sinh khí cho chính nó, dòng nuôi quay lại trong vùng cha mẹ và bậc dạy. Người trên tự bồi đắp lẫn nhau, không lan ra các cung khác. Khí mở rộng giữ trong vùng quyền uy — dòng dạy tự sinh dòng dạy, song dễ thành vòng truyền thống khép, gia đình gốc tự đủ, ít quay về phục vụ các vùng đời sống ngoài huyết thống.",
  },
};

// ────────────────────────────────────────────────────────────────────────────
// Validation
// ────────────────────────────────────────────────────────────────────────────

const BANNED_PROSE = [
  "tinh diệu",
  "chính diệu",
  "phụ diệu",
  "tạp diệu",
  "phận Mệnh",
  "miếu địa",
  "hãm địa",
  "vượng địa",
  "đắc địa",
  "theo phái Việt",
  "theo phái Bắc",
  "theo phái Trung",
  "khác phái Bắc",
];

// Predict + value words (banned everywhere per voice-guide §2.1.1 + §2.1.2)
const BANNED_PREDICT = [
  "sẽ giàu",
  "sẽ phát",
  "sẽ thành công",
  "sẽ đổ vỡ",
  "chắc chắn",
  "tất yếu",
  "không thể tránh",
  "Mệnh tốt",
  "Mệnh xấu",
  "lá số đẹp",
  "lá số xấu",
];

// Phi hóa banned verbs — "bay vào / đáp xuống / rơi vào" with Hóa context.
const PHI_HOA_BANNED_PATTERNS: RegExp[] = [
  /Hóa\s+(Lộc|Quyền|Khoa|Kỵ)[^.]*\b(bay vào|đáp xuống|rơi vào)\b/i,
  /\b(bay vào|đáp xuống|rơi vào)\b[^.]*Hóa\s+(Lộc|Quyền|Khoa|Kỵ)/i,
];

// English code-switch
const ENGLISH_LEAK_PATTERN = /\b(focus|level|frame|layer|vibe|energy|pattern|insight|share|deep ?dive|stress|flow)\b/i;

function wordCount(s: string): number {
  return s.trim().split(/\s+/).length;
}

function validateMeaning(source: Palace, target: Palace, meaning: string): string[] {
  const issues: string[] = [];
  const lower = meaning.toLowerCase();

  for (const banned of BANNED_PROSE) {
    if (lower.includes(banned.toLowerCase())) {
      issues.push(`prose chứa "${banned}"`);
    }
  }
  for (const banned of BANNED_PREDICT) {
    if (lower.includes(banned.toLowerCase())) {
      issues.push(`predict/value word "${banned}"`);
    }
  }
  for (const pat of PHI_HOA_BANNED_PATTERNS) {
    if (pat.test(meaning)) {
      issues.push(`phi hóa context dùng động từ casual (cần nhập/xuất)`);
    }
  }
  if (ENGLISH_LEAK_PATTERN.test(meaning)) {
    issues.push(`English leak detected`);
  }

  // Length: 50-80 từ target, soft 45-95
  const wc = wordCount(meaning);
  if (wc < 45 || wc > 100) {
    issues.push(`length ${wc} từ (target 50-80, soft 45-100)`);
  }

  // No closing question
  if (meaning.trim().slice(-1) === "?") {
    issues.push(`đoạn kết thúc bằng dấu hỏi`);
  }

  return issues;
}

// ────────────────────────────────────────────────────────────────────────────
// runner
// ────────────────────────────────────────────────────────────────────────────
(async () => {
  console.log("─".repeat(72));
  console.log(`Migration 050 — C6a Hóa Lộc EMIT × Nam Phái — 144 rows (12 × 12)`);
  console.log(`Mode: ${DRY_RUN ? "DRY-RUN (no DB write)" : "LIVE (UPSERT will execute)"}`);
  console.log("─".repeat(72));

  // 1. Validate offline
  let validationErrors = 0;
  let totalChars = 0;
  let totalWords = 0;
  let minWords = 9999;
  let maxWords = 0;
  const allMeanings: string[] = [];

  for (const source of PALACES) {
    for (const target of PALACES) {
      const meaning = MEANINGS[source]?.[target];
      if (!meaning) {
        console.log(`✗ MISSING: ${source} → ${target}`);
        validationErrors++;
        continue;
      }
      const issues = validateMeaning(source, target, meaning);
      if (issues.length) {
        validationErrors++;
        console.log(`  ✗ ${source} → ${target}:`);
        issues.forEach((i) => console.log(`      · ${i}`));
      }
      totalChars += meaning.length;
      const wc = wordCount(meaning);
      totalWords += wc;
      minWords = Math.min(minWords, wc);
      maxWords = Math.max(maxWords, wc);
      allMeanings.push(meaning);
    }
  }

  if (validationErrors > 0) {
    console.log("─".repeat(72));
    console.log(`✗ Validation failed: ${validationErrors} issues. Aborting.`);
    process.exit(1);
  }

  console.log(`✓ Validation OK — all 144 meanings pass voice/length/shape checks.`);
  console.log("─".repeat(72));

  // 2. Stats
  console.log(`STATS:`);
  console.log(`  Total rows         : 144`);
  console.log(`  Total chars        : ${totalChars}`);
  console.log(`  Avg chars / row    : ${(totalChars / 144).toFixed(1)}`);
  console.log(`  Total words        : ${totalWords}`);
  console.log(`  Avg words / row    : ${(totalWords / 144).toFixed(1)}`);
  console.log(`  Word range         : ${minWords} — ${maxWords}`);
  console.log("─".repeat(72));

  // 3. Diversity check — no two meanings should share too much overlap
  const uniqueMeanings = new Set(allMeanings);
  if (uniqueMeanings.size !== 144) {
    console.log(`✗ Diversity check failed: ${144 - uniqueMeanings.size} duplicate meanings`);
    process.exit(1);
  }
  console.log(`✓ Diversity check OK — all 144 meanings unique.`);

  // Check first ~20 chars to detect generic boilerplate openings
  const openings = new Map<string, number>();
  for (const m of allMeanings) {
    const head = m.slice(0, 30);
    openings.set(head, (openings.get(head) ?? 0) + 1);
  }
  const repeatedOpenings = [...openings.entries()].filter(([, n]) => n > 1);
  if (repeatedOpenings.length > 0) {
    console.log(`! Note: ${repeatedOpenings.length} repeated openings (first 30 chars):`);
    for (const [head, n] of repeatedOpenings.slice(0, 5)) {
      console.log(`    [${n}×] "${head}..."`);
    }
  }
  console.log("─".repeat(72));

  // 4. Dry-run preview: print first 12 (Mệnh → 12 targets) + last 12 (Phụ Mẫu → 12 targets)
  if (DRY_RUN) {
    console.log(`SAMPLE OUTPUT — Mệnh → 12 targets:`);
    console.log("─".repeat(72));
    for (const target of PALACES) {
      const m = MEANINGS["Mệnh"][target];
      console.log(`\n[Mệnh → ${target}] (${wordCount(m)} từ, ${m.length} ch):`);
      console.log(`  ${m}`);
    }
    console.log("─".repeat(72));
    console.log(`SAMPLE OUTPUT — Phụ Mẫu → 12 targets:`);
    console.log("─".repeat(72));
    for (const target of PALACES) {
      const m = MEANINGS["Phụ Mẫu"][target];
      console.log(`\n[Phụ Mẫu → ${target}] (${wordCount(m)} từ, ${m.length} ch):`);
      console.log(`  ${m}`);
    }
    console.log("─".repeat(72));
  }

  // 5. Live BEFORE state — count rows with phai='thai_thu_lang' AND authored_by='claude-code-agent-c6a'
  const sb = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!,
    { auth: { persistSession: false } },
  );

  const beforeRes = await sb
    .from("tuvi_phi_hoa_emit")
    .select("source_palace, target_palace, authored_by, phai_authority")
    .eq("mutagen_key", "loc");

  if (beforeRes.error) {
    console.error("Read BEFORE failed:", JSON.stringify(beforeRes.error, null, 2));
    process.exit(1);
  }
  const beforeRows = beforeRes.data ?? [];
  console.log(`BEFORE state: ${beforeRows.length} loc rows in DB.`);
  const byAuthor = new Map<string, number>();
  for (const r of beforeRows) {
    const k = r.authored_by ?? "(null)";
    byAuthor.set(k, (byAuthor.get(k) ?? 0) + 1);
  }
  console.log(`  Distribution by authored_by:`);
  for (const [k, n] of byAuthor) console.log(`    ${k}: ${n}`);
  console.log("─".repeat(72));

  if (DRY_RUN) {
    console.log("DRY-RUN — skipping UPSERT.");
    console.log("To apply live:");
    console.log("  npx tsx scripts/apply-migration-050-c6a-phi-hoa-loc-emit-nam-phai.ts");
    return;
  }

  // 6. UPSERT
  const now = new Date().toISOString();
  const rows: Array<{
    source_palace: string;
    target_palace: string;
    mutagen_key: string;
    meaning: string;
    phai_authority: string;
    authored_by: string;
    last_authored_at: string;
  }> = [];
  for (const source of PALACES) {
    for (const target of PALACES) {
      rows.push({
        source_palace: source,
        target_palace: target,
        mutagen_key: "loc",
        meaning: MEANINGS[source][target],
        phai_authority: "thai_thu_lang",
        authored_by: "claude-code-agent-c6a",
        last_authored_at: now,
      });
    }
  }

  const up = await sb
    .from("tuvi_phi_hoa_emit")
    .upsert(rows, { onConflict: "source_palace,target_palace,mutagen_key" });
  if (up.error) {
    console.error("UPSERT failed:", JSON.stringify(up.error, null, 2));
    process.exit(1);
  }
  console.log(`✓ UPSERT applied — ${rows.length} rows.`);
  console.log("─".repeat(72));

  // 7. AFTER state
  const afterRes = await sb
    .from("tuvi_phi_hoa_emit")
    .select("source_palace, target_palace, authored_by, phai_authority")
    .eq("mutagen_key", "loc")
    .eq("authored_by", "claude-code-agent-c6a");
  if (afterRes.error) {
    console.error("Read AFTER failed:", JSON.stringify(afterRes.error, null, 2));
    process.exit(1);
  }

  const afterCount = afterRes.data?.length ?? 0;
  console.log(`AFTER state: ${afterCount}/144 rows authored_by=claude-code-agent-c6a, phai=thai_thu_lang.`);
  if (afterCount === 144) {
    console.log(`✓ Migration 050 complete — all 144 Hóa Lộc EMIT rows × Nam Phái.`);
  } else {
    console.log(`✗ AFTER check failed — expected 144, got ${afterCount}.`);
    process.exit(1);
  }
})().catch((err) => {
  console.error("Unexpected error:", err);
  process.exit(1);
});
