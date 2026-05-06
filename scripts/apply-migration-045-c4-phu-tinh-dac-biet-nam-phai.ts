#!/usr/bin/env -S npx tsx
/**
 * Migration 045 — C4 batch: phụ tinh đặc biệt × Nam Phái rewrite (Thái Thứ Lang canonical).
 *
 * Sprint 2 — bulk rewrite knowledge content theo Việt phái. Voice: register 30/70
 * (xem docs/voice-guide.md §3.1 + §4.1 — canonical sample).
 *
 * Scope C4: 10 phụ tinh đặc biệt CÓ SẴN trong DB (UPSERT update — KHÔNG insert mới):
 *   1. Lộc Tồn      — minor      (sao tài lộc gốc, Âm Thổ)
 *   2. Thiên Mã     — minor      (sao di chuyển, Dương Hỏa)
 *   3. Hồng Loan    — adjective  (đào hoa hôn nhân)
 *   4. Thiên Hỷ     — adjective  (niềm vui, hỉ sự)
 *   5. Hàm Trì      — adjective  (đào hoa nữ tinh — slot "Đào Hoa")
 *   6. Thiên Hình   — adjective  (hình tinh — kỷ luật cứng, khí cắt gọt)
 *   7. Thiên Riêu   — adjective  (riêu tinh — đào hoa lụy, mê đắm)
 *   8. Thiên Diêu   — adjective  (alias variant của Thiên Riêu — DB có row riêng)
 *   9. Cô Thần      — adjective  (cô đơn nam)
 *  10. Quả Tú       — adjective  (cô đơn nữ)
 *
 * SKIPPED (không có row trong tuvi_stars):
 *   - Đào Hoa       — slot này được phủ bởi Hàm Trì (cùng sao)
 *   - Hóa Lộc / Hóa Quyền / Hóa Khoa / Hóa Kỵ — Tứ Hóa không lưu thành star entries
 *     riêng trong DB; chúng là biến hóa gắn vào chính tinh theo thiên can, được render
 *     ở runtime qua mutagen channel của iztro (xem lib/iztro-service.ts).
 *
 * Mỗi star UPSERT theo column `name`, populate:
 *   - ngu_hanh        — bản chất ngũ hành
 *   - archetype       — tagline ngắn
 *   - description     — 110-150 từ neutral observation
 *   - light_side      — 50-80 từ mặt sáng
 *   - shadow_side     — 50-80 từ mặt khuất
 *   - brightness_notes (jsonb) — phụ tinh đa số default Bình ở các chi không có
 *                                position-specific note; cát/sát phụ tinh chính như
 *                                Lộc Tồn / Thiên Mã có brightness rõ hơn.
 *   - citation        (jsonb) — null
 *   - phai_authority  = 'thai_thu_lang'
 *   - viet_source     = 'Tử Vi Đẩu Số Tân Biên — Thái Thứ Lang'
 *   - last_authored_at = ISO now
 *   - authored_by     = 'claude-code-agent-c4'
 *
 * Idempotent: re-run safe (UPSERT theo name).
 *
 * Usage:
 *   npx tsx scripts/apply-migration-045-c4-phu-tinh-dac-biet-nam-phai.ts --dry-run
 *   npx tsx scripts/apply-migration-045-c4-phu-tinh-dac-biet-nam-phai.ts             # apply live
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
  description: string;
  light_side: string;
  shadow_side: string;
  brightness_notes: Record<Branch, BrightnessLabel>;
  citation: unknown | null;
}

// helper — phụ tinh thường default Bình ở các chi không có position-specific note
const allBinh: Record<Branch, BrightnessLabel> = BRANCHES.reduce(
  (acc, b) => {
    acc[b] = "Bình";
    return acc;
  },
  {} as Record<Branch, BrightnessLabel>,
);

// ────────────────────────────────────────────────────────────────────────────
// 10 phụ tinh đặc biệt × Nam Phái content
// ────────────────────────────────────────────────────────────────────────────

const STARS: StarRecord[] = [
  // ─────────────────────────── 1. Lộc Tồn ───────────────────────────
  {
    name: "Lộc Tồn",
    category: "minor",
    ngu_hanh: "Âm Thổ",
    archetype: "Lộc tinh — tài lộc gốc, tự lực, tích lũy.",
    description:
      "Lộc Tồn thuộc Âm Thổ, là sao tài lộc gốc trong Tử Vi Đẩu Số, đi theo thiên can năm sinh. Khí của Lộc Tồn là khí của kho tự lực: tích lũy chậm mà chắc, không trông chờ ngoại cảnh, lo xa cho mình và người thân. Bản thể nghiêng về cẩn trọng tài chính, biết giữ của, biết tiết kiệm, hợp các vai liên quan đến quản lý dòng tiền cá nhân, kế toán, đầu tư dài hạn. Lộc Tồn cũng là sao 'cô lộc' — luôn đi cùng Kình Dương và Đà La hai bên, nghĩa là tài đến cùng áp lực, có lộc nhưng cũng có hao. Khi đứng vị sáng và cách cục thuận, khí lộc lưu thông đều, tài đến từ công sức. Khi đứng cách cục bị nén, lộc khí bị bó — giữ được nhưng khó mở rộng, sinh khí bo bo.",
    light_side:
      "Khi đắc thời, Lộc Tồn biểu hiện thành người biết lo cho mình và gia đình về tài chính. Tích lũy đều, không vung tay, biết khi nào nên chi và khi nào nên giữ. Có khí 'tự thân lập' — không nương tựa người khác về vật chất. Trong đời sống, là chỗ dựa kinh tế cho người thân, không khoe nhưng đủ đầy.",
    shadow_side:
      "Khi cách cục bó hoặc đứng đơn độc thiếu khí lưu thông, Lộc Tồn dễ chuyển sang bo bo, ki bo, giữ của đến mức không dám hưởng. Khí cô lộc kéo theo cảm giác đơn độc trong việc kiếm tiền — cảm thấy phải tự gánh, không ai chia sẻ. Trong quan hệ, dễ tính toán quá kỹ, làm người gần khó tỏ thân.",
    brightness_notes: {
      Tý: "Bình", Sửu: "Bình", Dần: "Vượng", Mão: "Vượng", Thìn: "Bình", Tỵ: "Vượng",
      Ngọ: "Vượng", Mùi: "Bình", Thân: "Vượng", Dậu: "Vượng", Tuất: "Bình", Hợi: "Vượng",
    },
    citation: null,
  },

  // ─────────────────────────── 2. Thiên Mã ───────────────────────────
  {
    name: "Thiên Mã",
    category: "minor",
    ngu_hanh: "Dương Hỏa",
    archetype: "Mã tinh — di chuyển, dịch chuyển, đổi nhịp.",
    description:
      "Thiên Mã thuộc Dương Hỏa, là sao di chuyển trong Tử Vi Đẩu Số, chỉ đứng tại bốn cung Dần Thân Tỵ Hợi (gọi là tứ mã địa). Khí của Thiên Mã là khí của con ngựa: đi xa, đổi nhịp, không đứng yên một chỗ. Bản thể nghiêng về di động — thay đổi môi trường, đi công tác, du học, làm việc liên quan đến vận chuyển, du lịch, ngoại giao, các nghề có yếu tố lưu thông. Thiên Mã không tự đủ — cần đi cùng sao chính làm 'người cưỡi ngựa' mới có hướng. Khi đi cùng Lộc Tồn (cách Lộc Mã giao trì) hoặc Hóa Lộc (cách Lộc Mã), khí mã chuyển thành tài đến từ dịch chuyển. Khi đứng đơn độc hoặc đi cùng sao bại, khí mã chuyển thành phiêu bạt — đi nhiều mà không đến đâu.",
    light_side:
      "Khi đắc thời, Thiên Mã biểu hiện thành người dám đổi môi trường để tiến lên. Đi xa, học rộng, không bám một chỗ khi nhịp đã hết. Trong sự nghiệp, hợp các vai có yếu tố di chuyển — tài đến từ đường đi, không phải từ chỗ ngồi. Đây là kiểu người mà mỗi lần đổi nơi, đổi việc đều lên một tầng mới.",
    shadow_side:
      "Khi đứng đơn độc hoặc đi cùng sao bại, Thiên Mã chuyển sang phiêu bạt — đi nhiều mà không đến đâu, đổi việc liên tục mà không sâu vào nghề nào. Có thể chuyển sang khí ngứa chân — không yên được, ngồi một chỗ là khó chịu, dễ phá vỡ ổn định đang có vì cảm giác tù túng bên trong.",
    brightness_notes: {
      Tý: "Bình", Sửu: "Bình", Dần: "Vượng", Mão: "Bình", Thìn: "Bình", Tỵ: "Vượng",
      Ngọ: "Bình", Mùi: "Bình", Thân: "Vượng", Dậu: "Bình", Tuất: "Bình", Hợi: "Vượng",
    },
    citation: null,
  },

  // ─────────────────────────── 3. Hồng Loan ───────────────────────────
  {
    name: "Hồng Loan",
    category: "adjective",
    ngu_hanh: "Âm Thủy",
    archetype: "Hỷ tinh — kết duyên, hôn nhân, sắc trẻ.",
    description:
      "Hồng Loan thuộc Âm Thủy, là sao đào hoa nhẹ trong Tử Vi Đẩu Số, đi cặp với Thiên Hỷ qua trục đối. Khí của Hồng Loan là khí kết duyên lứa đôi: lãng mạn, mềm, có sức hút tự nhiên, hợp các giai đoạn gặp gỡ và cam kết hôn nhân. Bản thể nhẹ và sáng — không có khí mê đắm sâu như Thiên Riêu, không có khí nghệ thuật như Hàm Trì. Khi đứng tại Mệnh hoặc Phu Thê và đi cùng cát tinh, khí Hồng Loan tô lên cấu hình một sắc trẻ trung và duyên ngoại hình. Khi đứng đơn độc hoặc đi cùng sao gây xung động, khí mềm này dễ chuyển sang đa cảm — yêu nhanh, gắn bó nhanh, song cũng khó giữ chiều sâu khi cảm xúc lắng xuống.",
    light_side:
      "Khi đắc thời, Hồng Loan biểu hiện thành sức hút mềm, dễ gần, có duyên trong giao tiếp lứa đôi. Tô thêm sắc trẻ cho ngoại hình. Trong giai đoạn đại hạn hoặc lưu niên gặp Hồng Loan, dễ có cơ hội kết duyên hoặc cam kết hôn nhân khi cấu hình thuận. Đây là kiểu khí làm không khí thân mật trở nên ấm và nhẹ.",
    shadow_side:
      "Khi đi cùng sao gây xung động hoặc đứng cách cục thiếu trục, Hồng Loan dễ chuyển sang yêu nhanh quên cũng nhanh. Cảm xúc lứa đôi đến dễ song khó giữ chiều sâu khi nhịp ban đầu lắng xuống. Có thể chuyển sang khí đa cảm — gắn bó với nhiều người mức nông, không ai vào được tầng sâu.",
    brightness_notes: {
      Tý: "Bình", Sửu: "Bình", Dần: "Bình", Mão: "Bình", Thìn: "Bình", Tỵ: "Bình",
      Ngọ: "Bình", Mùi: "Bình", Thân: "Bình", Dậu: "Bình", Tuất: "Bình", Hợi: "Bình",
    },
    citation: null,
  },

  // ─────────────────────────── 4. Thiên Hỷ ───────────────────────────
  {
    name: "Thiên Hỷ",
    category: "adjective",
    ngu_hanh: "Dương Thủy",
    archetype: "Hỷ tinh — niềm vui, hỉ sự, không khí nhẹ.",
    description:
      "Thiên Hỷ thuộc Dương Thủy, là sao niềm vui trong Tử Vi Đẩu Số, đi cặp với Hồng Loan qua trục đối. Khí của Thiên Hỷ là khí của hỉ sự: vui mừng, không khí nhẹ, sự kiện đáng chúc — sinh con, kết hôn, thăng chức, gặp lại người xưa. Bản thể nghiêng về tính tình hoà nhã, dễ tạo không khí ấm cho nhóm, có duyên với trẻ con và người thân. Đây không phải sao quyết định cấu hình — Thiên Hỷ tô lên một sắc thái hân hoan cho cung mà nó tá thủ. Khi đứng tại Mệnh, sắc trẻ và lạc quan toát ra tự nhiên. Khi đứng tại Tử Nữ hoặc Phu Thê, làm dịu các trục liên quan đến gia đình. Khi đi cùng sao gây xung động, khí hỷ vẫn còn nhưng có thể chuyển sang vui bề mặt mà nội tâm không lắng được sâu.",
    light_side:
      "Khi đắc thời, Thiên Hỷ biểu hiện thành tính tình lạc quan, không khí nhẹ quanh người. Có duyên với trẻ con, người yếu thế, người cần được chia vui. Trong giai đoạn đại hạn hoặc lưu niên gặp Thiên Hỷ, dễ có hỉ sự — sinh con, kết hôn, thăng chức, đoàn tụ. Đây là kiểu khí làm cuộc sống có nhiều khoảnh khắc nhỏ đáng vui.",
    shadow_side:
      "Khi đi cùng sao gây xung động hoặc đứng cách cục bị nén, Thiên Hỷ dễ chuyển sang vui bề mặt — cười với người ngoài, không lắng được nội tâm. Có thể chuyển sang né tránh các vấn đề nặng bằng cách tỏ ra ổn, ngại ngồi với cảm xúc khó. Trong quan hệ thân mật, dễ giữ không khí nhẹ đến mức không vào được vùng sâu.",
    brightness_notes: {
      Tý: "Bình", Sửu: "Bình", Dần: "Bình", Mão: "Bình", Thìn: "Bình", Tỵ: "Bình",
      Ngọ: "Bình", Mùi: "Bình", Thân: "Bình", Dậu: "Bình", Tuất: "Bình", Hợi: "Bình",
    },
    citation: null,
  },

  // ─────────────────────────── 5. Hàm Trì (Đào Hoa) ───────────────────────────
  {
    name: "Hàm Trì",
    category: "adjective",
    ngu_hanh: "Âm Thủy",
    archetype: "Đào hoa nữ tinh — sức hút, nghệ thuật, lãng mạn.",
    description:
      "Hàm Trì thuộc Âm Thủy, còn gọi là Đào Hoa, là sao đào hoa chính trong nhóm phụ tinh của Tử Vi Đẩu Số. Khí của Hàm Trì là khí nước đào hoa: sức hút giới tính tự nhiên, cảm thụ nghệ thuật, gu thẩm mỹ tinh, dễ tạo cảm xúc lãng mạn cho người đối diện. Bản thể nghiêng về khả năng kết nối qua cảm xúc và hình ảnh, hợp các nghề liên quan đến nghệ thuật, thời trang, thiết kế, biểu diễn, dịch vụ chăm sóc bản thân. Hàm Trì khác Hồng Loan ở chiều sâu — Hồng Loan là kết duyên hôn nhân, Hàm Trì là sức hút và cảm thụ nghệ thuật. Khi đi cùng cát tinh và cách cục thuận, khí đào hoa chuyển thành tài năng nghệ thuật và duyên xã giao. Khi đứng cách cục thiếu chế ngự hoặc đi cùng sao bại, khí này dễ chuyển sang lụy tình.",
    light_side:
      "Khi đắc thời, Hàm Trì biểu hiện thành sức hút tự nhiên, gu thẩm mỹ tinh, cảm thụ nghệ thuật sâu. Trong giao tiếp xã hội, có khả năng làm người đối diện cảm thấy được chú ý. Trong nghệ thuật, có duyên với cái đẹp — biết phối, biết chọn, biết tạo không khí. Đây là kiểu khí làm bản thân và môi trường quanh mình có chiều thẩm mỹ.",
    shadow_side:
      "Khi cách cục thiếu chế ngự hoặc đi cùng sao bại, Hàm Trì dễ chuyển sang lụy tình — sức hút mạnh kéo theo các quan hệ phức tạp khó dứt. Có thể chuyển sang khí dễ bị lôi cuốn theo cảm xúc, mất nguyên tắc trong tình cảm. Trong giai đoạn cấu hình bị nén, gu thẩm mỹ chuyển sang khí đam mê hình thức quá mức, đầu tư bề ngoài thay vì chiều sâu.",
    brightness_notes: {
      Tý: "Vượng", Sửu: "Bình", Dần: "Bình", Mão: "Vượng", Thìn: "Bình", Tỵ: "Bình",
      Ngọ: "Vượng", Mùi: "Bình", Thân: "Bình", Dậu: "Vượng", Tuất: "Bình", Hợi: "Bình",
    },
    citation: null,
  },

  // ─────────────────────────── 6. Thiên Hình ───────────────────────────
  {
    name: "Thiên Hình",
    category: "adjective",
    ngu_hanh: "Dương Hỏa kèm Kim",
    archetype: "Hình tinh — kỷ luật cứng, khí cắt gọt, nghiêm khắc.",
    description:
      "Thiên Hình thuộc Dương Hỏa kèm Kim, là sao hình pháp trong Tử Vi Đẩu Số. Khí của Thiên Hình là khí cắt gọt — nguyên tắc cứng, kỷ luật bản thân cao, không thỏa hiệp với cái sai. Bản thể nghiêng về tự kỷ luật và yêu cầu chuẩn mực, hợp các nghề liên quan đến luật, y học (đặc biệt là phẫu thuật), quân sự, an ninh, kiểm toán, các vai trò đòi hỏi sự nghiêm chỉnh trong quy tắc. Thiên Hình có hai mặt rõ rệt: một mặt là kỷ luật nội tại giúp tu tập và làm nghề chính xác, một mặt là khí sát có thể chuyển thành tự dằn vặt hoặc va chạm pháp lý khi cách cục bất lợi. Khi đi cùng cát tinh tại các cung như Mệnh hoặc Quan Lộc, khí hình chuyển thành nguyên tắc và trách nhiệm. Khi đứng cách cục thiếu chế ngự, khí này dễ chuyển sang khắc khe quá độ.",
    light_side:
      "Khi đắc thời, Thiên Hình biểu hiện thành người có nguyên tắc rõ, tự kỷ luật, làm việc chính xác. Trong nghề luật, y khoa hoặc các vai đòi hỏi chuẩn mực, có lợi thế tự nhiên — không bị cảm xúc lung lay. Trong tu tập, khí hình giúp duy trì giới luật, không sa đà. Đây là kiểu khí làm người ta đáng tin trong những việc đòi hỏi sự nghiêm chỉnh.",
    shadow_side:
      "Khi cách cục thiếu chế ngự, Thiên Hình dễ chuyển sang khắc khe quá độ — với mình và với người. Có thể trở thành tự dằn vặt, không cho mình sai một lần nào. Trong quan hệ thân mật, khí cắt gọt làm đối phương cảm thấy bị xét nét. Khi đứng vị tối đi cùng sát tinh, có thể vướng các vấn đề pháp lý hoặc tổn thương cơ thể qua phẫu thuật, tai nạn.",
    brightness_notes: {
      Tý: "Bình", Sửu: "Bình", Dần: "Vượng", Mão: "Bình", Thìn: "Bình", Tỵ: "Bình",
      Ngọ: "Vượng", Mùi: "Bình", Thân: "Vượng", Dậu: "Bình", Tuất: "Bình", Hợi: "Bình",
    },
    citation: null,
  },

  // ─────────────────────────── 7. Thiên Riêu ───────────────────────────
  {
    name: "Thiên Riêu",
    category: "adjective",
    ngu_hanh: "Âm Thủy",
    archetype: "Riêu tinh — đào hoa lụy, mê đắm, sức hút ngầm.",
    description:
      "Thiên Riêu thuộc Âm Thủy, là sao đào hoa có chiều sâu trong Tử Vi Đẩu Số, khác với Hồng Loan (kết duyên nhẹ) và Hàm Trì (sức hút nghệ thuật). Khí của Thiên Riêu là khí mê đắm: sức hút ngầm, đam mê sâu, dễ chìm vào điều mình ham. Bản thể nghiêng về cảm thụ tinh tế, có sức hút khó giải thích bằng ngoại hình, hợp các nghề liên quan đến tâm lý, nghệ thuật chiều sâu, công tác xã hội với nhóm dễ tổn thương. Thiên Riêu là sao 'tối từ bên trong' — khí ngầm, không phô ra. Khi đi cùng cát tinh và cách cục thuận, khí mê đắm chuyển thành chiều sâu cảm xúc và khả năng đọc tâm lý. Khi đứng đơn độc hoặc đi cùng sao gây xung động, khí này dễ chuyển sang lụy — vướng các quan hệ khó dứt, mất tự chủ trong đam mê.",
    light_side:
      "Khi đắc thời, Thiên Riêu biểu hiện thành chiều sâu cảm xúc và khả năng đọc tâm lý người khác. Có sức hút ngầm — không nói nhiều mà làm người đối diện chú ý. Trong nghệ thuật và công tác tâm lý, có lợi thế tự nhiên vì hiểu được tầng cảm xúc khó nói. Trong quan hệ thân mật, biết khi nào im lặng để đối phương được chạm vào nội tâm.",
    shadow_side:
      "Khi cách cục thiếu chế ngự, Thiên Riêu dễ chuyển sang lụy — vướng vào quan hệ phức tạp, mê đắm sâu mà mất tự chủ. Có thể chuyển sang khí ám — bị cuốn theo điều mình ham mà không thoát ra được, kể cả khi biết là không nên. Trong giai đoạn cấu hình bị nén, dễ rơi vào trạng thái mê hoặc bởi người không phù hợp.",
    brightness_notes: {
      Tý: "Vượng", Sửu: "Bình", Dần: "Bình", Mão: "Bình", Thìn: "Bình", Tỵ: "Bình",
      Ngọ: "Bình", Mùi: "Bình", Thân: "Bình", Dậu: "Bình", Tuất: "Bình", Hợi: "Vượng",
    },
    citation: null,
  },

  // ─────────────────────────── 8. Thiên Diêu (alias) ───────────────────────────
  {
    name: "Thiên Diêu",
    category: "adjective",
    ngu_hanh: "Âm Thủy",
    archetype: "Riêu tinh (biến thể) — đào hoa lụy, mê đắm.",
    description:
      "Thiên Diêu là biến thể tên gọi của Thiên Riêu trong một số tài liệu Tử Vi Đẩu Số. Bản chất giống Thiên Riêu — thuộc Âm Thủy, sao đào hoa có chiều sâu, khí mê đắm và sức hút ngầm. Bản thể nghiêng về cảm thụ tinh tế, có sức hút khó giải thích bằng ngoại hình. Khi cách cục thuận và đi cùng cát tinh, khí mê đắm chuyển thành chiều sâu cảm xúc và khả năng đọc tâm lý người khác. Khi đứng đơn độc hoặc đi cùng sao gây xung động, khí này dễ chuyển sang lụy tình — vướng các quan hệ khó dứt, mất tự chủ trong đam mê. Trong các luận giải hiện đại, Thiên Diêu và Thiên Riêu thường được đọc đồng nhất; tên gọi tùy theo trường phái và nguồn tài liệu sử dụng.",
    light_side:
      "Khi đắc thời, Thiên Diêu biểu hiện thành chiều sâu cảm xúc và khả năng đọc tâm lý người khác. Có sức hút ngầm — không phô ra mà vẫn làm người đối diện chú ý. Trong nghệ thuật và công tác tâm lý, có lợi thế tự nhiên vì hiểu được tầng cảm xúc khó nói. Trong quan hệ thân mật, biết khi nào im lặng để đối phương được chạm.",
    shadow_side:
      "Khi cách cục thiếu chế ngự, Thiên Diêu dễ chuyển sang lụy — vướng vào quan hệ phức tạp, mê đắm sâu mà mất tự chủ. Có thể chuyển sang khí ám — bị cuốn theo điều mình ham, kể cả khi biết là không nên. Trong giai đoạn cấu hình bị nén, dễ rơi vào trạng thái mê hoặc bởi người không phù hợp.",
    brightness_notes: {
      Tý: "Vượng", Sửu: "Bình", Dần: "Bình", Mão: "Bình", Thìn: "Bình", Tỵ: "Bình",
      Ngọ: "Bình", Mùi: "Bình", Thân: "Bình", Dậu: "Bình", Tuất: "Bình", Hợi: "Vượng",
    },
    citation: null,
  },

  // ─────────────────────────── 9. Cô Thần ───────────────────────────
  {
    name: "Cô Thần",
    category: "adjective",
    ngu_hanh: "Dương Hỏa",
    archetype: "Cô tinh nam — đơn độc, tự lập, không hợp đám đông.",
    description:
      "Cô Thần thuộc Dương Hỏa, là sao chỉ khí cô độc trong Tử Vi Đẩu Số, đi cặp với Quả Tú qua trục đối. Khí của Cô Thần là khí đơn độc nam: thích một mình, không thoải mái với đám đông, có khoảng cách tự nhiên với người xung quanh. Bản thể nghiêng về tự lập, hợp các nghề có yếu tố làm việc một mình hoặc với nhóm nhỏ — nghiên cứu, viết lách, công nghệ, tu hành. Cô Thần không phải sao 'xấu cô đơn cả đời' — đây là khí của người chọn chiều sâu thay vì chiều rộng trong quan hệ. Khi đi cùng cát tinh tại Mệnh hoặc Phúc Đức, khí cô chuyển thành độc lập và tu tập sâu. Khi đứng cách cục bị nén hoặc tại các cung quan hệ như Phu Thê, Huynh Đệ, Nô Bộc, khí này có thể tô đậm khoảng cách trong các trục thân mật.",
    light_side:
      "Khi đắc thời, Cô Thần biểu hiện thành người tự lập, không phụ thuộc đám đông, có không gian nội tâm rõ. Hợp với công việc cần tập trung sâu một mình — nghiên cứu, viết, công nghệ, tu hành. Trong quan hệ chọn lọc — ít bạn nhưng sâu, không phí năng lượng vào quan hệ nông. Đây là kiểu khí cho phép người ta sống chậm và sâu.",
    shadow_side:
      "Khi đứng cách cục bị nén hoặc tại các cung quan hệ thân mật, Cô Thần có thể tô đậm khoảng cách — khó hòa nhập, khó cam kết sâu, dễ rút lui khi quan hệ đi vào vùng cần mở lòng. Có thể chuyển sang khí cô lập tự chọn — biết là cần kết nối nhưng vẫn rút về một mình theo phản xạ. Trong gia đình, dễ có khoảng cách với người thân.",
    brightness_notes: {
      Tý: "Bình", Sửu: "Bình", Dần: "Bình", Mão: "Bình", Thìn: "Bình", Tỵ: "Bình",
      Ngọ: "Bình", Mùi: "Bình", Thân: "Bình", Dậu: "Bình", Tuất: "Bình", Hợi: "Bình",
    },
    citation: null,
  },

  // ─────────────────────────── 10. Quả Tú ───────────────────────────
  {
    name: "Quả Tú",
    category: "adjective",
    ngu_hanh: "Âm Hỏa",
    archetype: "Cô tinh nữ — đơn độc, lùi sâu, sống nội tâm.",
    description:
      "Quả Tú thuộc Âm Hỏa, là sao chỉ khí cô độc trong Tử Vi Đẩu Số, đi cặp với Cô Thần qua trục đối. Khí của Quả Tú là khí đơn độc nữ: lùi sâu vào nội tâm, sống chậm, không hợp không khí ồn ào, có khoảng cách tự nhiên với người xung quanh. Bản thể nghiêng về cảm thụ tĩnh, hợp các nghề có yếu tố một mình hoặc với nhóm nhỏ — viết lách, nghệ thuật chiều sâu, nghiên cứu, công tác tâm linh, tu hành. Quả Tú không phải sao 'xấu cô đơn cả đời' — đây là khí của người chọn chiều sâu trong quan hệ thay vì lan rộng. Khi đi cùng cát tinh tại Mệnh hoặc Phúc Đức, khí cô chuyển thành nội tâm phong phú và khả năng sống một mình mà không sợ. Khi đứng tại các cung Phu Thê, Tử Nữ, khí này có thể tô đậm các nốt trễ trong duyên gia đình.",
    light_side:
      "Khi đắc thời, Quả Tú biểu hiện thành người có nội tâm phong phú, sống chậm, không cần đám đông để cảm thấy đủ. Hợp với công việc nghệ thuật chiều sâu, viết lách, tu tập tâm linh. Trong quan hệ — chọn lọc, ít người nhưng sâu, không bị áp lực phải hòa nhập. Đây là kiểu khí cho phép người ta lắng được và nghe được nội tâm rõ.",
    shadow_side:
      "Khi đứng cách cục bị nén hoặc tại các cung quan hệ thân mật, Quả Tú có thể tô đậm khoảng cách — duyên gia đình đến chậm hoặc đi qua những giai đoạn lui về một mình. Có thể chuyển sang khí lùi sâu quá mức, ngại bộc lộ, không cho người ngoài chạm vào nội tâm thật. Trong giai đoạn cấu hình bị nén, dễ rơi vào trạng thái cô lập im lặng kéo dài.",
    brightness_notes: {
      Tý: "Bình", Sửu: "Bình", Dần: "Bình", Mão: "Bình", Thìn: "Bình", Tỵ: "Bình",
      Ngọ: "Bình", Mùi: "Bình", Thân: "Bình", Dậu: "Bình", Tuất: "Bình", Hợi: "Bình",
    },
    citation: null,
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
  // "Hợp X / Không hợp Y" partner-specific bans (HARD RULE v1.2 NATURE-only):
  "Hợp đồng cung",
  "Không hợp gặp",
  "Khi gặp Hóa",
  "Khi có Tả Hữu",
  "Khi có Khôi Việt",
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
  // English check (rough — single-token ASCII letters)
  const englishLeak = /\b(focus|level|frame|layer|vibe|energy|pattern|insight|share|deep ?dive)\b/i;
  if (englishLeak.test(all)) issues.push(`English leak detected`);

  // length checks — phụ tinh: desc 110-150 từ (soft 100-180), light/shadow 50-80 từ (soft 45-100)
  const dw = wordCount(desc);
  if (dw < 100 || dw > 180) issues.push(`description ${dw} từ (target 110-150, soft 100-180)`);
  const lw = wordCount(lite);
  if (lw < 45 || lw > 100) issues.push(`light_side ${lw} từ (target 50-80, soft 45-100)`);
  const sw = wordCount(shdw);
  if (sw < 45 || sw > 100) issues.push(`shadow_side ${sw} từ (target 50-80, soft 45-100)`);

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
  console.log(`Migration 045 — C4 phụ tinh đặc biệt × Nam Phái — ${STARS.length} stars`);
  console.log(`Mode: ${DRY_RUN ? "DRY-RUN (no DB write)" : "LIVE (UPSERT will execute)"}`);
  console.log(`Skipped (not in DB): Đào Hoa (covered by Hàm Trì), Hóa Lộc/Quyền/Khoa/Kỵ (Tứ Hóa not stored as stars).`);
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
    console.log(`  · ${s.name.padEnd(14)} desc=${dw} light=${lw} shadow=${sw}`);
  }
  console.log("─".repeat(72));

  // 3. dry-run preview: print 2 samples (Hồng Loan + Hàm Trì as proxy for Tứ Hóa-equivalent voice exemplar)
  if (DRY_RUN) {
    const sampleNames = ["Hồng Loan", "Hàm Trì"];
    for (const sn of sampleNames) {
      const sample = STARS.find((s) => s.name === sn);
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
      console.log(`  ✗ ${n.padEnd(14)} — NOT FOUND in tuvi_stars (will SKIP — refusing to INSERT new rows)`);
    } else {
      const dlen = r.description?.length ?? 0;
      console.log(
        `  · ${n.padEnd(14)} phai=${r.phai_authority ?? "null"} authored_by=${r.authored_by ?? "null"} desc=${dlen}ch`,
      );
    }
  }
  console.log("─".repeat(72));

  // Filter out stars not present in DB — instructions explicit: SKIP, no INSERT new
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
    console.log("  npx tsx scripts/apply-migration-045-c4-phu-tinh-dac-biet-nam-phai.ts");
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
    brightness_notes: s.brightness_notes,
    citation: s.citation,
    phai_authority: "thai_thu_lang",
    viet_source: "Tử Vi Đẩu Số Tân Biên — Thái Thứ Lang",
    last_authored_at: now,
    authored_by: "claude-code-agent-c4",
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
      r.phai_authority === "thai_thu_lang" && r.authored_by === "claude-code-agent-c4";
    if (!ok) allOk = false;
    console.log(
      `  ${ok ? "✓" : "✗"} ${r.name.padEnd(14)} phai=${r.phai_authority} authored_by=${r.authored_by} desc=${r.description?.length ?? 0}ch`,
    );
  }
  console.log("─".repeat(72));
  if (allOk && (afterRes.data?.length ?? 0) === rows.length) {
    console.log(`✓ Migration 045 complete — all ${rows.length} phụ tinh authored by claude-code-agent-c4, phai=thai_thu_lang.`);
  } else {
    console.log(`✗ AFTER check failed — see above.`);
    process.exit(1);
  }
})();
