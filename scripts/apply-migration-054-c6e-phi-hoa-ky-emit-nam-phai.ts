#!/usr/bin/env -S npx tsx
/**
 * Migration 054 — C6e: Hóa Kỵ EMIT 144 rows × Nam Phái rewrite
 *                       (Thái Thứ Lang canonical).
 *
 * Sprint 2 batch C6e — bulk rewrite các dòng `tuvi_phi_hoa_emit` mutagen='ki'
 * theo Việt phái. Voice: register 30/70 + Kỵ-specific palette (xem
 * docs/voice-guide.md §3.1 + §2.2.1 phi hóa verbs).
 *
 * Scope:
 *   - tuvi_phi_hoa_emit, mutagen_key='ki'
 *   - 12 source × 12 target = 144 rows
 *
 * Strategy: TEMPLATE-BASED generation cho Kỵ (đừng viết tay 144 dòng).
 *   - palace nature (12 cung — field + motion + agent + selfRef)
 *   - Kỵ palette riêng (NÉN / VƯỚNG MẮC / SỨC ÉP / ÁM / SÂU / KIÊN TRÌ)
 *   - reflexive branch (source == target → tự hóa Kỵ template)
 *   - dual-edge: KHÔNG moralize Kỵ là 'tai họa / rủi ro'; KIÊN TRÌ + SÂU là chiều
 *     tích cực, KẸT + VÒNG LẶP ÁM là chiều cần buông
 *
 * Mỗi row UPSERT theo (source_palace, target_palace, mutagen_key='ki'), populate:
 *   - meaning text (~70-110 từ)
 *   - phai_authority   = 'thai_thu_lang'
 *   - viet_source      = 'Tử Vi Đẩu Số Tân Biên — Thái Thứ Lang'
 *   - last_authored_at = ISO now
 *   - authored_by      = 'claude-code-agent-c6e'
 *
 * Voice rules — STRICT (xem voice-guide v1.2):
 *   ✓ Phi hóa: 'nhập / xuất' canonical verbs (KHÔNG bay vào / đáp xuống / rơi vào)
 *   ✓ Kỵ-specific: NÉN / VƯỚNG MẮC / SỨC ÉP / ÁM — KHÔNG 'tổn hại / phá hoại'
 *   ✓ Dual-edge: cả công phu lâu năm + kiên trì sâu LẪN kẹt vòng lặp
 *   ✓ Thuần Việt 100%; Hán-Việt chỉ ở tên cung + tên hóa + thuật ngữ kỹ thuật
 *   ✓ NATURE only — không 'Hợp X / Không hợp Y' với cung khác
 *   ✓ KHÔNG predict ('năm Kỵ sẽ ốm', 'sẽ đổ vỡ')
 *   ✓ KHÔNG value words ('xui xẻo', 'tai họa', 'phá hoại')
 *   ✓ KHÔNG moralize ('Kỵ là sao xấu')
 *   ✓ KHÔNG phái Bắc/Trung comparison
 *   ✓ KHÔNG English code-switch
 *   ✓ KHÔNG 'tinh diệu / chính diệu / phận Mệnh / cấu hình' (modernize)
 *   ✓ Closing: declarative observation, KHÔNG kết bằng câu hỏi
 *
 * Idempotent: re-run safe (UPSERT theo composite key).
 *
 * Usage:
 *   npx tsx scripts/apply-migration-054-c6e-phi-hoa-ky-emit-nam-phai.ts --dry-run
 *   npx tsx scripts/apply-migration-054-c6e-phi-hoa-ky-emit-nam-phai.ts             # apply live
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

type PalaceName =
  | "Mệnh"
  | "Phụ Mẫu"
  | "Phúc Đức"
  | "Điền Trạch"
  | "Quan Lộc"
  | "Nô Bộc"
  | "Thiên Di"
  | "Tật Ách"
  | "Tài Bạch"
  | "Phu Thê"
  | "Huynh Đệ"
  | "Tử Nữ";

const PALACES: PalaceName[] = [
  "Mệnh",
  "Phụ Mẫu",
  "Phúc Đức",
  "Điền Trạch",
  "Quan Lộc",
  "Nô Bộc",
  "Thiên Di",
  "Tật Ách",
  "Tài Bạch",
  "Phu Thê",
  "Huynh Đệ",
  "Tử Nữ",
];

interface PalaceNature {
  name: PalaceName;
  /** Vùng đời sống thuộc cung — bản đầy đủ. Vd: 'tài lộc, dòng vật chất, quan hệ với tiền' cho Tài Bạch. */
  field: string;
  /** Bản ngắn gọn của field, dùng khi cần repeat trong cùng đoạn. Vd: 'tài lộc' cho Tài Bạch. */
  shortField: string;
  /** Cụm động thái mô tả vùng đó vận hành ra sao. */
  motion: string;
  /** Bản ngắn gọn của motion, dùng repeat. Vd: 'cách kiếm và cách giữ tiền'. */
  shortMotion: string;
  /** Chủ thể mang vai cung — dùng khi cần personify. */
  agent: string;
  /** Cụm dùng cho tự hóa (source == target). */
  selfRef: string;
  /**
   * Cụm Kỵ-specific khi cung này nhận sức ép — vùng nén tự nhiên (target side).
   * Vd: 'tiền là chủ đề chưa giải quyết được, đo giá trị qua con số' cho Tài Bạch.
   */
  kiPressure: string;
  /**
   * Cụm Kỵ-specific khi cung này phát sức ép — bản thể vùng này không buông được
   * (source side). Vd: 'lấy bản thể đè vào, không tách được mình ra' cho Mệnh.
   */
  kiSource: string;
}

// ────────────────────────────────────────────────────────────────────────────
// 12 palace natures — Kỵ-aware, dual-edge
// ────────────────────────────────────────────────────────────────────────────

const PALACE_NATURES: Record<PalaceName, PalaceNature> = {
  Mệnh: {
    name: "Mệnh",
    field: "bản thể và khí gốc",
    shortField: "bản thể",
    motion: "cách Mệnh tự định hình và xuất hiện trên đời",
    shortMotion: "cốt cách",
    agent: "chính bản thể",
    selfRef: "Mệnh tự nén vào trong, vòng lặp ám của cốt cách không phát ra ngoài",
    kiPressure: "bản thể là vùng nén, mọi chuyện đều quay về cách Mệnh tự định hình",
    kiSource: "lấy chính bản thể đè vào, không tách mình ra khỏi vùng nhận",
  },
  "Phụ Mẫu": {
    name: "Phụ Mẫu",
    field: "vùng cha mẹ và người trên có thẩm quyền",
    shortField: "vùng cha mẹ",
    motion: "cách tiếp nhận quyền uy và dòng nghiệp truyền",
    shortMotion: "dòng nghiệp truyền",
    agent: "cha mẹ, người dạy, cấp trên",
    selfRef: "Phụ Mẫu tự nén vào trong, vòng quyền uy ám trong nội bộ vùng cha mẹ",
    kiPressure: "chuyện cha mẹ là gánh nặng cảm xúc kéo dài, dây ràng huyết thống không gỡ được",
    kiSource: "cha mẹ và dòng nghiệp truyền đè trọng lượng, vai bề trên không buông",
  },
  "Phúc Đức": {
    name: "Phúc Đức",
    field: "phước nền và gốc tinh thần kế thừa",
    shortField: "nền phước",
    motion: "cách an với chính mình, cách đủ-bên-trong vận hành",
    shortMotion: "chiều an nội tại",
    agent: "nền phước, chiều an nội tại",
    selfRef: "Phúc Đức tự nén tự ám, vòng nội tâm xoay quanh một chủ đề chưa buông",
    kiPressure: "bài học sâu của bản mệnh, vùng phước có sức nặng tinh thần mang theo nhiều kiếp",
    kiSource: "nền phước và chiều tinh thần đè vào, mang theo trọng lượng từ tổ tiên",
  },
  "Điền Trạch": {
    name: "Điền Trạch",
    field: "nhà cửa và lãnh địa vật lý",
    shortField: "lãnh địa",
    motion: "cách kiến tạo và giữ không gian sống",
    shortMotion: "cách giữ không gian",
    agent: "vùng đất, mái nhà, nơi neo của đời",
    selfRef: "Điền Trạch tự nén trong bốn bức tường, không gian khép vào chính mình",
    kiPressure: "nhà cửa và lãnh địa là vùng nặng, vướng mắc về chỗ ở kéo dài",
    kiSource: "nhà cửa và lãnh địa đè vào, không gian sống thành sức ép thường trực",
  },
  "Quan Lộc": {
    name: "Quan Lộc",
    field: "vai trò công cộng và đường công danh",
    shortField: "sự nghiệp",
    motion: "cách đứng vai xã hội, cách đóng góp được công nhận",
    shortMotion: "vai xã hội",
    agent: "vai diễn xã hội, chức nghiệp, đường lập danh",
    selfRef: "Quan Lộc tự ăn vào chính nó, sự nghiệp ám trong vòng lặp nội tại",
    kiPressure: "công việc và vai xã hội là chủ đề nặng, cảm giác chưa làm xong điều gì",
    kiSource: "sự nghiệp và ưu tiên nghề đè vào, vai công khai thành sức ép kéo theo",
  },
  "Nô Bộc": {
    name: "Nô Bộc",
    field: "mạng lưới bạn bè và đối tác dụng-lợi",
    shortField: "mạng lưới ngoài huyết thống",
    motion: "cách dùng người và được người dùng",
    shortMotion: "cách mạng lưới vận hành",
    agent: "bạn bè, cấp dưới, đối tác ngoài huyết thống",
    selfRef: "Nô Bộc tự khép vòng nội bộ, mạng lưới ám trong nhóm hẹp không thoát ra",
    kiPressure: "bạn bè và đối tác là vùng nặng, dây ràng với người ngoài huyết thống không gỡ",
    kiSource: "bạn bè và đối tác đè vào, mạng lưới ngoài thành sức ép quay về",
  },
  "Thiên Di": {
    name: "Thiên Di",
    field: "đường ngoài và môi trường ngoài vùng quen",
    shortField: "đường ngoài",
    motion: "cách đi và cách thế giới ngoài đón nhận",
    shortMotion: "đường dịch chuyển",
    agent: "đường xa, vùng đất khách, người gặp dọc đường",
    selfRef: "Thiên Di tự khép vòng đường đi, dịch chuyển ám trong đoạn quen không mở ra mới",
    kiPressure: "đường ngoài là vùng vướng, đi đâu cũng mang theo cùng một chủ đề chưa giải quyết",
    kiSource: "đường ngoài và môi trường lạ đè vào, dịch chuyển thành sức ép kéo theo",
  },
  "Tật Ách": {
    name: "Tật Ách",
    field: "thân thể và vùng vô thức chưa được nhìn",
    shortField: "vùng dưới",
    motion: "cách cơ thể chịu áp lực, cách vô thức tích đọng",
    shortMotion: "vô thức tích đọng",
    agent: "cơ thể, lưu vực dưới, mặt khuất nội tâm",
    selfRef: "Tật Ách tự đào vào chính nó, vùng dưới quẩn vòng không thoát lên",
    kiPressure: "cơ thể và vô thức là kho lưu, mọi nén đọng lại ở đây trước khi được nhìn",
    kiSource: "cơ thể và mặt khuất đè vào, vùng dưới đọng thành sức ép cụ thể",
  },
  "Tài Bạch": {
    name: "Tài Bạch",
    field: "tài lộc và dòng vật chất",
    shortField: "vùng tiền",
    motion: "cách kiếm, cách giữ, cách dòng tiền vào ra",
    shortMotion: "dòng tiền",
    agent: "vùng tài, dòng tiền, tài sản lưu thông",
    selfRef: "Tài Bạch tự nén trong vòng tiền, dòng vật chất quẩn ám không thoát",
    kiPressure: "tiền là chủ đề chưa giải quyết, đo giá trị bản thân qua con số",
    kiSource: "vùng tiền và dòng vật chất đè vào, chủ đề tài chính thành sức ép thường trực",
  },
  "Phu Thê": {
    name: "Phu Thê",
    field: "bạn đời và quan hệ cam kết sâu",
    shortField: "trục đôi",
    motion: "cách cộng hưởng với một tần số khác và giữ ràng buộc dài",
    shortMotion: "trục cộng hưởng đôi",
    agent: "bạn đời, người cam kết sâu, đối tác đời",
    selfRef: "Phu Thê tự ràng vào chính nó, quan hệ thân mật khép vòng đơn ám trong",
    kiPressure: "hôn nhân là vùng nén lớn của đời, vướng mắc kéo dài với một người",
    kiSource: "bạn đời và quan hệ cam kết đè vào, trục đôi thành sức ép thường trực",
  },
  "Huynh Đệ": {
    name: "Huynh Đệ",
    field: "anh chị em và bạn ngang hàng đồng đẳng",
    shortField: "vòng đồng đẳng",
    motion: "cách dựa vai ngang hàng, cách tình-nghĩa cùng tầng vận hành",
    shortMotion: "vòng tình-nghĩa ngang hàng",
    agent: "anh chị em, bạn ngang vai, đồng đẳng gốc",
    selfRef: "Huynh Đệ tự khép trong vòng đồng đẳng, tình-nghĩa ám trong nhóm hẹp",
    kiPressure: "anh em và đồng đẳng là vùng nặng, dây ràng huyết thống ngang hàng không gỡ",
    kiSource: "anh em và bạn ngang vai đè vào, vòng đồng đẳng thành sức ép kéo theo",
  },
  "Tử Nữ": {
    name: "Tử Nữ",
    field: "con cái và đứa-con-sinh-ra-từ-mình",
    shortField: "vùng kế thừa",
    motion: "cách nuôi dưỡng và trao kế thừa",
    shortMotion: "vòng nuôi dưỡng",
    agent: "con cái, dự án, học trò, đứa con tinh thần",
    selfRef: "Tử Nữ tự nuôi đứa con của chính nó, vòng kế thừa khép trong vùng phát",
    kiPressure: "con cái và đứa-con-sinh-ra là vùng nặng, không buông được điều mình tạo",
    kiSource: "con cái và dự án đè vào, đứa-con-sinh-ra thành sức ép kéo dài",
  },
};

// ────────────────────────────────────────────────────────────────────────────
// Kỵ-specific palette — dual-edge, không moralize
// ────────────────────────────────────────────────────────────────────────────

interface KiPalette {
  /** Bản chất khí Kỵ — danh từ ngắn. */
  flow: string;
  /** Verb chính khi xuất hiện ở target (đè vào). */
  arriveVerb: string;
  /** Cụm mô tả mặt sâu-tích-cực (đắc khí — kiên trì, công phu lâu năm, đam mê sâu). */
  light: string;
  /** Cụm mô tả mặt kẹt (lệch hướng — vòng lặp ám, không buông). */
  shadow: string;
  /** Tagline ngắn — dùng cho closing observation. */
  closing: string;
}

const KI: KiPalette = {
  flow: "khí nén, sức bám, trọng lượng cảm xúc đọng lại",
  arriveVerb: "đè vào",
  light: "có chiều sâu kiên trì, công phu lâu năm, ở lại lâu với cái khó mà ít người chịu được",
  shadow: "sự bám hóa kẹt, vòng lặp ám không thoát, đo giá trị bản thân qua chủ đề bị nén",
  closing: "khí nén đi tới đâu, trọng lượng đọng ở đó",
};

// ────────────────────────────────────────────────────────────────────────────
// helpers — variation seed cho diversity (deterministic theo (source, target))
// ────────────────────────────────────────────────────────────────────────────

function variantSeed(source: PalaceName, target: PalaceName): number {
  const s = `${source}|${target}|ki`;
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// ────────────────────────────────────────────────────────────────────────────
// EMIT meaning generator — Hóa Kỵ (source-centric)
// ────────────────────────────────────────────────────────────────────────────

function generateKiEmit(source: PalaceName, target: PalaceName): string {
  const src = PALACE_NATURES[source];
  const tgt = PALACE_NATURES[target];
  const seed = variantSeed(source, target);

  // ── self-mutagen branch (Kỵ tự hóa) ─────────────────────────────────
  if (source === target) {
    const v = seed % 4;
    const head =
      `**${src.name} tự hóa Kỵ** — ${src.name} thiên can hóa Hóa Kỵ, ` +
      `khí nén xuất ra rồi quay về chính ${src.field}.`;

    let body: string;
    if (v === 0) {
      body =
        `Sức ép không lan sang cung khác mà ám lại ngay vùng phát: ${src.selfRef}. ` +
        `Đắc khí thì có chiều sâu kiên trì với ${src.shortField}, công phu lâu năm trong vòng gốc — ` +
        `${src.name} tự cảm được điều này trước khi ngoại cảnh thấy. ` +
        `Lệch hướng thì sự bám hóa kẹt nội tại, vòng tự nén tự đào không có lối thoát ra.`;
    } else if (v === 1) {
      body =
        `Dòng nén phát rồi tự về, không gửi ra ngoài: ${src.selfRef}. ` +
        `Đắc khí biểu hiện thành chiều kiên trì sâu với chính ${src.shortMotion}, ` +
        `công phu tích lâu trong vùng gốc. ` +
        `Lệch hướng thì vòng lặp ám không thoát, đo giá trị bản thân qua chủ đề bị nén.`;
    } else if (v === 2) {
      body =
        `Khí nén không xuất sang vùng khác, mà tự ăn vào ${src.shortField}. ` +
        `${cap(src.selfRef)}. ` +
        `Đắc khí thì ${KI.light}, đo bằng cảm thức nội tại. ` +
        `Lệch hướng thì ${KI.shadow}, neo ngay trong vùng phát mà không lan đi đâu.`;
    } else {
      body =
        `Khí phát từ ${src.shortField} rồi quay về chính ${src.shortMotion}, ` +
        `không có cung nào nhận thay sức ép. ` +
        `${cap(src.selfRef)}. ` +
        `Đắc khí thì ${KI.light}; lệch hướng thì ${KI.shadow}.`;
    }

    return `${head}\n\n${body}`;
  }

  // ── cross-palace emit branch (source ≠ target) ─────────────────────
  const v = seed % 4;
  const head =
    `**${src.name} xuất Hóa Kỵ nhập ${tgt.name}** — ${src.field} gửi khí nén ` +
    `${KI.arriveVerb} ${tgt.field}.`;

  let body: string;
  if (v === 0) {
    body =
      `${cap(src.motion)} hướng sức ép về phía ${tgt.agent} — ` +
      `${src.kiSource}, vùng ${tgt.name} thành nơi đọng trọng lượng. ` +
      `Đắc khí thì ${src.name} có chiều kiên trì sâu với chủ đề ${tgt.shortField}, ` +
      `ở lại lâu với cái khó mà ít người chịu được. ` +
      `Lệch hướng thì sự bám hóa kẹt, ${tgt.kiPressure} mà ${src.name} không buông được.`;
  } else if (v === 1) {
    body =
      `Khí nén phát từ ${src.agent} đi thẳng vào vùng ${tgt.shortField} — ` +
      `${src.name} coi ${tgt.name} là nơi không thể không quay lại. ` +
      `Đắc khí biểu hiện thành công phu lâu năm với ${tgt.shortMotion}, ` +
      `${src.name} kiên trì với ${tgt.name} hơn người trung bình. ` +
      `Lệch hướng thì sự bám hóa kẹt, ${tgt.kiPressure}, ` +
      `${src.name} đổ trọng lượng cảm xúc sang ${tgt.name} mà quên giữ phần cho gốc.`;
  } else if (v === 2) {
    body =
      `${cap(src.shortField)} ngầm hướng về ${tgt.agent} — đây là chiều khí tự nhiên, ` +
      `không phải ${src.name} chọn ép ${tgt.name} mà là ${src.shortMotion} có dây neo sâu với ${tgt.shortField}. ` +
      `Đắc khí thì có chiều sâu không bỏ rơi, ${tgt.name} được phía ${src.name} đào kỹ chứ không lướt qua. ` +
      `Lệch hướng thì sự bám hóa kẹt, vòng lặp ám không thoát, ` +
      `${KI.closing} trong vùng ${tgt.name}.`;
  } else {
    body =
      `Dòng khí nén chảy từ ${src.shortField} tới ${tgt.shortField} — ` +
      `${src.name} đặt trọng tâm cảm xúc ở ${tgt.agent}, ${tgt.kiPressure}. ` +
      `Đắc khí thì ${src.name} có chiều kiên trì sâu với ${tgt.name}, ` +
      `ở lại lâu với khúc khó của ${tgt.shortMotion}. ` +
      `Lệch hướng thì ${src.name} không buông được ${tgt.name}, ` +
      `vòng lặp ám đo giá trị bản thân qua ${tgt.shortField}.`;
  }

  return `${head}\n\n${body}`;
}

// ────────────────────────────────────────────────────────────────────────────
// validation — voice/length/Kỵ-specific sanity checks
// ────────────────────────────────────────────────────────────────────────────

const BANNED_PROSE = [
  "tinh diệu",
  "chính diệu",
  "phụ diệu",
  "tạp diệu",
  "phận Mệnh",
  "đăng đàn",
  "cấu hình",
  "miếu địa",
  "hãm địa",
  "vượng địa",
  "đắc địa",
  "phú quý",
  "bần tiện",
  "tốt xấu",
  // Kỵ-specific moralizing forbidden:
  "tai họa",
  "xui xẻo",
  "may mắn",
  "phá hoại",
  "tổn hại",
  "đau khổ",
  "sao xấu",
  "rủi ro",
];

// Phi hóa banned movement verbs in the context of Hóa <X>.
const PHI_HOA_BANNED_PATTERNS: RegExp[] = [
  /Hóa\s+(Lộc|Quyền|Khoa|Kỵ)[^.]*\b(bay vào|đáp xuống|rơi vào|đáp xuống bản)\b/i,
  /\b(bay vào|đáp xuống|rơi vào)\b[^.]*Hóa\s+(Lộc|Quyền|Khoa|Kỵ)/i,
];

const ENGLISH_LEAK = /\b(focus|level|frame|layer|vibe|energy|pattern|insight|share|deep ?dive|api|llm|cache|prompt|model)\b/i;

const VALUE_WORDS: RegExp[] = [
  /\bsẽ\s+(giàu|phát|ốm|xui|chết|cưới|đổ vỡ)\b/i,
  /\b(may mắn|xui xẻo|hung dữ|tất sẽ)\b/i,
  // Kỵ-specific predictive bans
  /\bnăm\s+Kỵ\s+sẽ\b/i,
];

const PHAI_COMPARE: RegExp[] = [
  /(theo phái Bắc|phái Trung|phái Việt là).{0,40}(theo phái|đối chiếu|khác phái)/i,
  /\b(Bắc phái|Trung Châu phái|Trung phái)\b.{0,60}\b(đọc là|luận là|cho là)\b/i,
];

function wordCount(s: string): number {
  return s.trim().split(/\s+/).length;
}

function validateMeaning(
  text: string,
  source: PalaceName,
  target: PalaceName,
): string[] {
  const issues: string[] = [];
  const all = text.toLowerCase();

  for (const banned of BANNED_PROSE) {
    if (all.includes(banned.toLowerCase())) {
      issues.push(`prose chứa "${banned}"`);
    }
  }
  for (const pat of PHI_HOA_BANNED_PATTERNS) {
    if (pat.test(text)) {
      issues.push(`phi hóa context dùng động từ casual (cần nhập/xuất)`);
    }
  }
  if (ENGLISH_LEAK.test(all)) issues.push(`English leak`);
  for (const pat of VALUE_WORDS) {
    if (pat.test(text)) issues.push(`value/predict word`);
  }
  for (const pat of PHAI_COMPARE) {
    if (pat.test(text)) issues.push(`phái comparison surface`);
  }

  // length — Kỵ rows naturally a bit longer than other hóa vì cần dual-edge
  // (Đắc khí + Lệch hướng explicit) + Kỵ-specific nuance (sâu/kiên trì vs kẹt/ám).
  const wc = wordCount(text);
  if (wc < 50) issues.push(`meaning ${wc} từ (target 70-180, soft min 50)`);
  if (wc > 200) issues.push(`meaning ${wc} từ (target 70-180, soft max 200)`);

  // closing not a question
  if (text.trim().endsWith("?")) issues.push(`đoạn kết thúc bằng dấu hỏi`);

  // sanity — must mention 'Hóa Kỵ' label
  if (!text.includes(`Hóa Kỵ`)) {
    issues.push(`thiếu nhãn 'Hóa Kỵ'`);
  }

  // sanity — must mention both palace names (cross) or just target (self)
  if (source === target) {
    if (!text.includes(target)) issues.push(`thiếu tên cung ${target}`);
  } else {
    if (!text.includes(source)) issues.push(`thiếu source palace ${source}`);
    if (!text.includes(target)) issues.push(`thiếu target palace ${target}`);
  }

  // dual-edge check: must contain both 'đắc khí' and 'lệch hướng' anchors
  // (mặt sáng + mặt khuất — Kỵ đặc biệt cần dual-edge để không moralize)
  if (!text.includes("Đắc khí") && !text.includes("đắc khí")) {
    issues.push(`thiếu mặt sáng (đắc khí)`);
  }
  if (!text.includes("Lệch hướng") && !text.includes("lệch hướng")) {
    issues.push(`thiếu mặt khuất (lệch hướng)`);
  }

  return issues;
}

// ────────────────────────────────────────────────────────────────────────────
// runner
// ────────────────────────────────────────────────────────────────────────────

interface EmitRow {
  source_palace: PalaceName;
  target_palace: PalaceName;
  mutagen_key: "ki";
  meaning: string;
}

function buildAllRows(): EmitRow[] {
  const rows: EmitRow[] = [];
  for (const source of PALACES) {
    for (const target of PALACES) {
      rows.push({
        source_palace: source,
        target_palace: target,
        mutagen_key: "ki",
        meaning: generateKiEmit(source, target),
      });
    }
  }
  return rows;
}

(async () => {
  console.log("─".repeat(72));
  console.log(
    `Migration 054 — C6e Hóa Kỵ EMIT × Nam Phái — template-based generation`,
  );
  console.log(`Mode: ${DRY_RUN ? "DRY-RUN (no DB write)" : "LIVE (UPSERT will execute)"}`);
  console.log("─".repeat(72));

  const rows = buildAllRows();
  console.log(`Generated: ${rows.length} EMIT rows (mutagen='ki')`);
  console.log(`Expected:  144 (12 source × 12 target)`);
  if (rows.length !== 144) {
    console.error(`✗ Row count mismatch: ${rows.length} != 144`);
    process.exit(1);
  }
  console.log("─".repeat(72));

  // 1. validate every row
  let validationErrors = 0;
  for (const row of rows) {
    const issues = validateMeaning(row.meaning, row.source_palace, row.target_palace);
    if (issues.length) {
      validationErrors++;
      if (validationErrors <= 8) {
        console.log(
          `  ✗ EMIT ${row.source_palace} → ${row.target_palace} (ki):`,
        );
        issues.forEach((i) => console.log(`      · ${i}`));
      }
    }
  }
  if (validationErrors > 0) {
    console.log("─".repeat(72));
    console.log(`✗ Validation failed: ${validationErrors} rows có issue. Aborting.`);
    process.exit(1);
  }
  console.log(`✓ Validation OK — all ${rows.length} rows pass voice/length/dual-edge checks.`);
  console.log("─".repeat(72));

  // 2. char + length stats
  const totalChars = rows.reduce((a, r) => a + r.meaning.length, 0);
  const totalWords = rows.reduce((a, r) => a + wordCount(r.meaning), 0);
  console.log(
    `Total chars=${totalChars} avg=${Math.round(totalChars / rows.length)} ` +
      `words=${totalWords} avg=${Math.round(totalWords / rows.length)}`,
  );
  console.log("─".repeat(72));

  // 3. uniqueness sanity — no two rows should have identical meaning
  const allMeanings = rows.map((r) => r.meaning);
  const uniqueMeanings = new Set(allMeanings);
  console.log(
    `Uniqueness: ${uniqueMeanings.size}/${allMeanings.length} distinct meanings ` +
      `(${allMeanings.length - uniqueMeanings.size} duplicates)`,
  );
  if (uniqueMeanings.size < allMeanings.length) {
    console.log(`  ✗ duplicates detected — template logic too generic.`);
    process.exit(1);
  }
  console.log("─".repeat(72));

  // 4. sample preview — 5 representative combos
  console.log("SAMPLE OUTPUT — 5 representative combos:");
  console.log("─".repeat(72));
  const sampleCombos: Array<{ s: PalaceName; t: PalaceName }> = [
    { s: "Mệnh", t: "Tài Bạch" },
    { s: "Phu Thê", t: "Mệnh" },
    { s: "Phụ Mẫu", t: "Tài Bạch" },
    { s: "Quan Lộc", t: "Phu Thê" },
    { s: "Mệnh", t: "Mệnh" }, // self-hóa Kỵ
  ];
  for (const c of sampleCombos) {
    const row = rows.find((r) => r.source_palace === c.s && r.target_palace === c.t)!;
    console.log(`\n[EMIT] ${c.s} → ${c.t} (ki) — ${wordCount(row.meaning)} từ`);
    console.log(row.meaning);
  }
  console.log("\n" + "─".repeat(72));

  // 5. moralization scan — sample text against the Kỵ moralizing fingerprint
  console.log("MORALIZATION SCAN — verify dual-edge, no 'sao xấu' framing:");
  let moralFound = 0;
  for (const row of rows) {
    // any of these tokens in prose = moralizing
    const moralTokens = [
      "tai họa",
      "xui",
      "phá hoại",
      "tổn hại",
      "đau khổ",
      "sao xấu",
      "rủi ro",
      "nguy hiểm",
    ];
    for (const tk of moralTokens) {
      if (row.meaning.toLowerCase().includes(tk.toLowerCase())) {
        moralFound++;
        console.log(`  ✗ ${row.source_palace} → ${row.target_palace}: chứa "${tk}"`);
      }
    }
  }
  if (moralFound === 0) {
    console.log(`  ✓ Không phát hiện token moralize — Kỵ được đọc dual-edge, không 'sao xấu'.`);
  } else {
    console.log(`  ✗ ${moralFound} moralize hits. Aborting.`);
    process.exit(1);
  }
  console.log("─".repeat(72));

  if (DRY_RUN) {
    console.log("DRY-RUN — skipping UPSERT.");
    console.log("To apply live:");
    console.log("  npx tsx scripts/apply-migration-054-c6e-phi-hoa-ky-emit-nam-phai.ts");
    return;
  }

  // 6. live UPSERT
  const sb = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!,
    { auth: { persistSession: false } },
  );

  const now = new Date().toISOString();
  const dbRows = rows.map((r) => ({
    source_palace: r.source_palace,
    target_palace: r.target_palace,
    mutagen_key: r.mutagen_key,
    meaning: r.meaning,
    phai_authority: "thai_thu_lang",
    viet_source: "Tử Vi Đẩu Số Tân Biên — Thái Thứ Lang",
    last_authored_at: now,
    authored_by: "claude-code-agent-c6e",
  }));

  const CHUNK = 144; // small set, single chunk OK
  console.log(`Upserting EMIT (mutagen='ki') — ${dbRows.length} rows in chunks of ${CHUNK}...`);
  for (let i = 0; i < dbRows.length; i += CHUNK) {
    const chunk = dbRows.slice(i, i + CHUNK);
    const up = await sb
      .from("tuvi_phi_hoa_emit")
      .upsert(chunk, { onConflict: "source_palace,target_palace,mutagen_key" });
    if (up.error) {
      console.error(`UPSERT chunk ${i}-${i + chunk.length} failed:`, JSON.stringify(up.error, null, 2));
      process.exit(1);
    }
    console.log(`  ✓ chunk ${i + 1}-${Math.min(i + CHUNK, dbRows.length)} OK`);
  }

  console.log("─".repeat(72));

  // 7. AFTER state — count tracking columns
  const after = await sb
    .from("tuvi_phi_hoa_emit")
    .select("source_palace,target_palace,mutagen_key,phai_authority,authored_by")
    .eq("phai_authority", "thai_thu_lang")
    .eq("authored_by", "claude-code-agent-c6e")
    .eq("mutagen_key", "ki");

  console.log(`AFTER state: ki emit authored=${after.data?.length ?? 0}/144`);
  if ((after.data?.length ?? 0) === 144) {
    console.log(`✓ Migration 054 complete — 144 Hóa Kỵ EMIT rows authored, phai=thai_thu_lang.`);
  } else {
    console.log(`✗ AFTER count mismatch — see above.`);
    process.exit(1);
  }
})();
