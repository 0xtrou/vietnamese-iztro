#!/usr/bin/env -S npx tsx
/**
 * Migration 055 — C6f: 144 Hóa Kỵ RECEIVE rows × Nam Phái rewrite
 *                       (Thái Thứ Lang canonical).
 *
 * Sprint 2 batch C6f — focused rewrite of `tuvi_phi_hoa_receive` rows where
 * mutagen_key='ki' (12 source × 12 target = 144 rows). Perspective is
 * RECEIVE — target-centric — anchored on target palace BỊ NÉN / VƯỚNG MẮC
 * / SỨC ÉP / ÁM bởi nguồn khí Kỵ từ source palace.
 *
 * Key voice insight (vs C6e EMIT):
 *   EMIT  = "[source] xuất khí Kỵ đến [target]" — source phát.
 *   RECEIVE = "[target] nhận khí Kỵ từ [source]" — target BỊ NÉN / VƯỚNG.
 *
 * Voice nuance — Kỵ KHÔNG phải "tổn hại" theo nghĩa value-judgment.
 * Việt phái đọc Kỵ như khí NÉN có chiều sâu — đôi khi tạo intensity
 * tích cực (đam mê sâu, kiên trì lâu năm, không bỏ rơi vùng khó).
 * Mỗi meaning phải biểu đạt cả hai mặt: chiều sâu + bóng tối.
 *
 * Strategy: TEMPLATE-BASED với hai-mặt Kỵ:
 *   - source perspective: source là nguồn phát khí Kỵ
 *   - target perspective: target là vùng BỊ NÉN, là nơi khí Kỵ đọng lại
 *   - depth side: đam mê sâu, kiên trì với cái khó, không bỏ rơi
 *   - shadow side: vướng mắc kéo dài, ám, vòng lặp không thoát, kẹt
 *   - reflexive (source == target) → tự nhận tự nén template
 *
 * Mỗi row UPSERT theo (target_palace, source_palace, mutagen_key='ki'),
 * populate:
 *   - meaning text (~80-110 từ — receive needs more breath than emit)
 *   - phai_authority   = 'thai_thu_lang'
 *   - viet_source      = 'Tử Vi Đẩu Số Tân Biên — Thái Thứ Lang'
 *   - last_authored_at = ISO now
 *   - authored_by      = 'claude-code-agent-c6f'
 *
 * Voice rules — STRICT (xem voice-guide v1.2):
 *   ✓ Phi hóa: 'nhập / xuất' canonical verbs
 *     ✗ KHÔNG bay vào / đáp xuống / rơi vào / đáp vào
 *   ✓ Thuần Việt 100%
 *   ✓ NATURE only — không 'Hợp X / Không hợp Y'
 *   ✓ KHÔNG predict
 *   ✓ KHÔNG value-judge Kỵ ('tai họa / đau khổ / rủi ro / sao xấu')
 *   ✓ KHÔNG phái Bắc/Trung comparison
 *   ✓ KHÔNG English code-switch
 *   ✓ KHÔNG 'tinh diệu / chính diệu / phận Mệnh / cấu hình'
 *   ✓ Closing: declarative observation, KHÔNG kết bằng câu hỏi
 *   ✓ Lexicon Kỵ: NÉN / VƯỚNG MẮC / SỨC ÉP / ÁM / ĐÈ / ĐỌNG
 *     — vừa có chiều sâu, vừa có bóng
 *
 * Idempotent: re-run safe (UPSERT theo composite key).
 *
 * Usage:
 *   npx tsx scripts/apply-migration-055-c6f-phi-hoa-ky-receive-nam-phai.ts --dry-run
 *   npx tsx scripts/apply-migration-055-c6f-phi-hoa-ky-receive-nam-phai.ts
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

/**
 * Bản chất cung — receive perspective focus.
 *
 * Receive = target nhận khí Kỵ. Mỗi cung khi BỊ NÉN sẽ có:
 *   - vùng đời ảnh hưởng (region)
 *   - cách nén biểu hiện (pressedAs)
 *   - chiều sâu khi đắc khí (depth)
 *   - bóng khi lệch hướng (shadow)
 *   - mạch tự nhận (selfReceive — khi source == target)
 */
interface PalaceReceiveNature {
  name: PalaceName;
  /** Vùng đời sống. Vd: 'tài lộc + dòng vật chất' cho Tài Bạch. */
  region: string;
  /**
   * Khi cung nhận khí Kỵ, biểu hiện thành dạng nén nào — danh từ ngắn.
   * Vd: 'tiền là chủ đề chưa giải quyết được' cho Tài Bạch.
   */
  pressedAs: string;
  /**
   * Chiều sâu / mặt sáng khi đắc khí Kỵ — câu mô tả intensity tích cực.
   * Vd: 'đam mê + tâm huyết về tiền sâu hơn người trung bình' cho Tài Bạch.
   */
  depth: string;
  /**
   * Bóng / mặt khuất khi lệch hướng — câu mô tả vướng mắc dài hạn.
   * Vd: 'lo thiếu thành phòng vệ thường trực, đo giá trị bằng tài khoản' cho Tài Bạch.
   */
  shadow: string;
  /**
   * Mạch tự nhận tự nén (source == target) — câu mô tả vòng nội tại.
   * Vd: 'dòng tiền tự đè lên chính nó, kho tự dằn vặt với kho' cho Tài Bạch.
   */
  selfReceive: string;
  /**
   * Cụm chuyển tiếp ngắn — dùng để mở câu giữa: "[target] nhận khí từ X".
   * Vd: 'tài cung' cho Tài Bạch.
   */
  shortRef: string;
}

/**
 * Source perspective — receive cần biết source là nguồn phát khí Kỵ nào.
 * Mỗi source có một identity ngắn để làm "nguồn nén" hợp ngữ cảnh.
 */
interface PalaceSourceNature {
  name: PalaceName;
  /** Cụm danh từ chỉ nguồn phát. Vd: 'từ chính bản thể' cho Mệnh. */
  fromPhrase: string;
  /** Trục cảm xúc / đời sống mà source mang đến — danh từ. Vd: 'câu chuyện căn tính' cho Mệnh. */
  carries: string;
  /** Tên ngắn dùng giữa câu (đã có trong tên cung — nhưng đôi khi cần biến thể). Vd: 'bản thể' cho Mệnh. */
  asNoun: string;
}

// ────────────────────────────────────────────────────────────────────────────
// 12 palace receive natures — bị nén thành dạng gì
// ────────────────────────────────────────────────────────────────────────────

const RECEIVE: Record<PalaceName, PalaceReceiveNature> = {
  Mệnh: {
    name: "Mệnh",
    region: "bản thể, cốt cách, cách Mệnh đứng giữa đời",
    pressedAs: "căn tính là vùng vướng mắc lớn của đời, ảnh hưởng cách tự định hình",
    depth: "có chiều sâu nội tâm hơn người, không lướt qua câu hỏi tôi là ai",
    shadow: "tự ngã bị ép từ bên ngoài, dễ đồng nhất bản thể với một nỗi đau dài",
    selfReceive: "Mệnh tự đè lên chính Mệnh, vòng tự đào không thoát ra ngoài",
    shortRef: "bản thể",
  },
  "Phụ Mẫu": {
    name: "Phụ Mẫu",
    region: "vùng cha mẹ, người dạy, người trên có thẩm quyền",
    pressedAs: "trách nhiệm với cha mẹ là vùng nén, dòng nghiệp truyền đè lên",
    depth: "gắn bó dài hạn với cha mẹ, không bỏ rơi gốc gác qua khúc khó",
    shadow: "khuôn quyền uy đè kín, khó thoát kỳ vọng người trên, mặc cảm nợ-báo-hiếu",
    selfReceive: "Phụ Mẫu tự ép chính nó, khuôn dạy bảo tự đè lên người dạy",
    shortRef: "vùng cha mẹ",
  },
  "Phúc Đức": {
    name: "Phúc Đức",
    region: "phước nền, an nội tâm, gốc tinh thần kế thừa",
    pressedAs: "an tâm là chủ đề nén, không yên trong chính mình",
    depth: "đào sâu chiều tâm linh, kiên trì với câu hỏi đủ-bên-trong",
    shadow: "khó tìm thấy yên, vòng lặp tìm-không yên-tìm tiếp, ám về phước thiếu",
    selfReceive: "Phúc tự đè lên Phúc, gốc an tự ám gốc an",
    shortRef: "nền phước",
  },
  "Điền Trạch": {
    name: "Điền Trạch",
    region: "lãnh địa, nhà cửa, không gian sống vật lý",
    pressedAs: "kho và chốn ở là vùng nén, không gian thấm trọng lượng cảm xúc",
    depth: "bám rễ với chốn qua nhiều biến cố, nhà thấm ký ức qua năm tháng",
    shadow: "không buông được nhà cũ, neo cái tôi vào địa thế, kho thành nhà tù ký ức",
    selfReceive: "Điền tự đè lên Điền, lãnh địa khép vòng tự ám",
    shortRef: "kho",
  },
  "Quan Lộc": {
    name: "Quan Lộc",
    region: "vai trò công cộng, sự nghiệp, đường công danh",
    pressedAs: "vai diễn xã hội là vùng vướng, sự nghiệp đè lên cốt cách",
    depth: "kiên trì với một con đường nghề lâu dài, không nhảy theo xu hướng",
    shadow: "đồng nhất tự ngã với chức vị, mất vai là mất mình, lo trách nhiệm thường trực",
    selfReceive: "Quan tự đè lên Quan, vai diễn tự ăn vào chính nó",
    shortRef: "vai nghề",
  },
  "Nô Bộc": {
    name: "Nô Bộc",
    region: "mạng lưới bạn bè, đồng nghiệp, đối tác dụng-lợi",
    pressedAs: "vòng quan hệ ngoài huyết thống là vùng nén, mạng lưới đè lên",
    depth: "có vài đối tác sâu lâu năm, không thay người dễ, gắn bó qua khúc khó",
    shadow: "kẹt trong vòng người cũ, sợ rời nhóm là mất chỗ, dễ thành phụ thuộc lẫn nhau",
    selfReceive: "Nô Bộc tự đè lên Nô Bộc, mạng lưới khép vòng nội bộ",
    shortRef: "vòng ngoài",
  },
  "Thiên Di": {
    name: "Thiên Di",
    region: "đường ngoài, sự dịch chuyển, môi trường ngoài vùng quen",
    pressedAs: "đường ngoài là vùng nén, môi trường ngoài thường đè lên",
    depth: "chịu đựng được sự dịch chuyển dài, không sợ vùng đất khách",
    shadow: "đi đâu cũng mang vướng mắc, môi trường ngoài luôn có sức ép, khó tìm chốn nhẹ",
    selfReceive: "Thiên Di tự đè lên Thiên Di, đường xa khép vòng tự lưu",
    shortRef: "đường ngoài",
  },
  "Tật Ách": {
    name: "Tật Ách",
    region: "thân thể, vô thức, kho ngầm chưa được nhìn",
    pressedAs: "thân và vô thức là vùng đọng nặng nhất, kho ngầm tích trọng lượng",
    depth: "có khả năng ngồi lâu với cái khó, không lảng tránh vùng dưới",
    shadow: "thân thường tích áp lực, vô thức quẩn vòng cũ không thoát lên ý thức",
    selfReceive: "Tật Ách tự đè lên chính nó, vùng dưới quẩn vòng không có chỗ xả",
    shortRef: "vùng dưới",
  },
  "Tài Bạch": {
    name: "Tài Bạch",
    region: "tài lộc, dòng vật chất, quan hệ với tiền",
    pressedAs: "tiền là chủ đề chưa giải quyết được, dòng tài đeo trọng lượng",
    depth: "đam mê và tâm huyết về tiền sâu hơn trung bình, kiên trì với một con đường kiếm tiền",
    shadow: "lo thiếu thành phòng vệ thường trực, đo giá trị bằng số dư, mất tiền là mất một phần mình",
    selfReceive: "Tài tự đè lên Tài, dòng tiền tự ám dòng tiền",
    shortRef: "dòng tài",
  },
  "Phu Thê": {
    name: "Phu Thê",
    region: "bạn đời, đối tác cam kết sâu, quan hệ thân mật trục đôi",
    pressedAs: "hôn nhân là vùng nén lớn của đời, gắn bó vướng mắc kéo dài",
    depth: "có sự gắn bó sâu, không bỏ rơi bạn đời qua khúc khó, đôi khi thành đam mê dài của đời",
    shadow: "ràng buộc thành xích, không thoát được khuôn quan hệ cũ, ám về một bóng người cụ thể",
    selfReceive: "Phu Thê tự đè lên Phu Thê, quan hệ khép vòng đơn",
    shortRef: "trục đôi",
  },
  "Huynh Đệ": {
    name: "Huynh Đệ",
    region: "anh chị em ruột, bạn cốt cán cùng tầng, đồng đẳng gốc",
    pressedAs: "vòng đồng đẳng là vùng nén, tình ngang vai đeo trọng lượng",
    depth: "không bỏ anh chị em qua khúc khó, dựa vai dài lâu với người ngang tầng",
    shadow: "kẹt vào tính-công-bằng với anh chị em, vòng so đo không yên, ám về xứng đáng trong vòng trong",
    selfReceive: "Huynh Đệ tự đè lên Huynh Đệ, vòng đồng đẳng khép trong nhóm hẹp",
    shortRef: "vòng ngang vai",
  },
  "Tử Nữ": {
    name: "Tử Nữ",
    region: "con cái, dự án sáng tạo, học trò, cái sinh ra từ mình",
    pressedAs: "con cái và đứa con tinh thần là vùng nén, kế thừa đeo trọng lượng",
    depth: "kiên trì với một dự án dài, không bỏ rơi đứa con tinh thần giữa chừng",
    shadow: "đồng nhất giá trị với thành tích con, dự án thành ám ảnh, khó buông cái đã sinh ra",
    selfReceive: "Tử tự đè lên Tử, vòng kế thừa khép vào trong",
    shortRef: "vùng kế thừa",
  },
};

// ────────────────────────────────────────────────────────────────────────────
// 12 palace source natures — nguồn phát khí Kỵ
// ────────────────────────────────────────────────────────────────────────────

const SOURCE: Record<PalaceName, PalaceSourceNature> = {
  Mệnh: {
    name: "Mệnh",
    fromPhrase: "từ chính bản thể",
    carries: "câu chuyện căn tính, sức nén của cốt cách gốc",
    asNoun: "bản thể",
  },
  "Phụ Mẫu": {
    name: "Phụ Mẫu",
    fromPhrase: "từ vùng cha mẹ và người trên",
    carries: "khuôn quyền uy, dòng nghiệp truyền, kỳ vọng từ người dạy",
    asNoun: "vùng cha mẹ",
  },
  "Phúc Đức": {
    name: "Phúc Đức",
    fromPhrase: "từ nền phước và gốc tinh thần",
    carries: "câu hỏi an, sức nặng phước nền chưa đủ",
    asNoun: "nền phước",
  },
  "Điền Trạch": {
    name: "Điền Trạch",
    fromPhrase: "từ kho và chốn ở",
    carries: "ký ức nơi chốn, sức nặng của địa thế đã giữ",
    asNoun: "kho",
  },
  "Quan Lộc": {
    name: "Quan Lộc",
    fromPhrase: "từ vai diễn xã hội",
    carries: "trách nhiệm sự nghiệp, sức nặng của vai đã đứng",
    asNoun: "vai nghề",
  },
  "Nô Bộc": {
    name: "Nô Bộc",
    fromPhrase: "từ vòng bạn bè và đối tác",
    carries: "ràng buộc mạng lưới, kỳ vọng của vòng ngoài huyết thống",
    asNoun: "vòng ngoài",
  },
  "Thiên Di": {
    name: "Thiên Di",
    fromPhrase: "từ đường ngoài và môi trường xa",
    carries: "sức ép của dịch chuyển, vướng mắc với vùng đất khách",
    asNoun: "đường ngoài",
  },
  "Tật Ách": {
    name: "Tật Ách",
    fromPhrase: "từ thân và vùng vô thức",
    carries: "trọng lượng tích đọng trong cơ thể, ám của kho ngầm",
    asNoun: "vùng dưới",
  },
  "Tài Bạch": {
    name: "Tài Bạch",
    fromPhrase: "từ dòng tài và quan hệ với tiền",
    carries: "câu chuyện vật chất, sức nặng của tiền chưa giải quyết",
    asNoun: "dòng tài",
  },
  "Phu Thê": {
    name: "Phu Thê",
    fromPhrase: "từ trục bạn đời",
    carries: "ràng buộc hôn nhân, sức nặng của một mối cam kết sâu",
    asNoun: "trục đôi",
  },
  "Huynh Đệ": {
    name: "Huynh Đệ",
    fromPhrase: "từ vòng anh chị em",
    carries: "tình ngang vai, sức nặng của đồng đẳng gốc",
    asNoun: "vòng ngang vai",
  },
  "Tử Nữ": {
    name: "Tử Nữ",
    fromPhrase: "từ vùng con cái và dự án",
    carries: "kỳ vọng kế thừa, sức nặng của cái mình đã sinh ra",
    asNoun: "vùng kế thừa",
  },
};

// ────────────────────────────────────────────────────────────────────────────
// helpers
// ────────────────────────────────────────────────────────────────────────────

/** Hash đơn giản — deterministic biến thể theo (source,target). */
function variantSeed(source: PalaceName, target: PalaceName): number {
  const s = `${source}|${target}|ki|c6f`;
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// ────────────────────────────────────────────────────────────────────────────
// RECEIVE meaning generator — Kỵ-specific, target-centric, two-faced
// ────────────────────────────────────────────────────────────────────────────

function generateKiReceive(source: PalaceName, target: PalaceName): string {
  const tgt = RECEIVE[target];
  const src = SOURCE[source];
  const seed = variantSeed(source, target);

  // ── self-mutagen branch (source == target) ──────────────────────────
  if (source === target) {
    const v = seed % 4;
    const head = `**${tgt.name} nhận Hóa Kỵ từ chính ${tgt.name}** — khí Kỵ phát ra từ ${tgt.region} rồi quay về đè vào chính ${tgt.shortRef}.`;

    let body: string;
    if (v === 0) {
      body =
        `Cung phát đồng thời là cung nhận: ${tgt.selfReceive}. ` +
        `Đắc khí thì ${tgt.depth} — chiều sâu đến từ bên trong, không nhờ ngoại cảnh đỡ. ` +
        `Lệch hướng thì ${tgt.shadow} — vòng tự nén tự đào không có chỗ xả.`;
    } else if (v === 1) {
      body =
        `${cap(tgt.shortRef)} nhận chính khí mình phát ra. ` +
        `Đắc khí biểu hiện thành ${tgt.depth} — sức nặng giữ trong nội tâm thành chiều sâu kiên trì. ` +
        `Lệch hướng thì ${tgt.shadow}. ` +
        `Đây là bài học buông sâu trong cấu trúc của chính ${tgt.shortRef}.`;
    } else if (v === 2) {
      body =
        `Dòng khí Kỵ trở về chính nơi nó phát: ${tgt.selfReceive}. ` +
        `Đắc khí thì ${tgt.depth}; lệch hướng thì ${tgt.shadow}. ` +
        `Trọng lượng cảm xúc không trút ra ngoài được, đọng trong vùng phát.`;
    } else {
      body =
        `Khí Kỵ tự ${tgt.shortRef} đè lên chính ${tgt.shortRef}, không có ngoại cảnh đỡ. ` +
        `Đắc khí thì ${tgt.depth}; lệch hướng thì ${tgt.shadow}, vòng tự ám tự xoay trong vùng gốc.`;
    }
    return `${head}\n\n${body}`;
  }

  // ── cross-palace receive branch ─────────────────────────────────────
  const v = seed % 4;
  const head = `**${tgt.name} nhận Hóa Kỵ từ ${src.name}** — khí Kỵ ${src.fromPhrase} đè vào ${tgt.region}.`;

  let body: string;
  if (v === 0) {
    body =
      `${cap(tgt.shortRef)} chịu sức ép — ${tgt.pressedAs}. ` +
      `Khí Kỵ mang theo ${src.carries}, đọng lại thành trọng lượng dài hạn. ` +
      `Đắc khí thì ${tgt.depth} — sức nặng thành chiều sâu, không phải gánh đơn thuần. ` +
      `Lệch hướng thì ${tgt.shadow}.`;
  } else if (v === 1) {
    body =
      `Vùng ${tgt.shortRef} nhận khí Kỵ: ${tgt.pressedAs}. ` +
      `${cap(src.asNoun)} là nguồn phát, ${tgt.shortRef} là vùng đọng — ${src.carries} thấm qua thời gian. ` +
      `Đắc khí biểu hiện thành ${tgt.depth}; ` +
      `lệch hướng thành ${tgt.shadow}.`;
  } else if (v === 2) {
    body =
      `${cap(tgt.shortRef)} là nơi khí Kỵ đến đọng: ${tgt.pressedAs}. ` +
      `Sức nặng đến từ ${src.asNoun} — ${src.carries}. ` +
      `Đắc khí thì ${tgt.depth} — chiều sâu đến từ chính sức ép này. ` +
      `Lệch hướng thì ${tgt.shadow}.`;
  } else {
    body =
      `${cap(tgt.shortRef)} mang theo ${src.carries} từ phía ${src.name}, không phải tự sinh ra: ${tgt.pressedAs}. ` +
      `Đắc khí thì ${tgt.depth} — đôi khi thành đam mê sâu của đời, kiên trì vượt trung bình. ` +
      `Lệch hướng thì ${tgt.shadow}.`;
  }

  return `${head}\n\n${body}`;
}

// ────────────────────────────────────────────────────────────────────────────
// validation — voice/length sanity checks (Kỵ-specific)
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
];

// Phi hóa banned movement verbs — must use 'nhập / xuất' only.
const PHI_HOA_BANNED_PATTERNS: RegExp[] = [
  /\b(bay vào|bay tới|đáp xuống|đáp vào|rơi vào|rơi xuống)\b/i,
];

const ENGLISH_LEAK = /\b(focus|level|frame|layer|vibe|energy|pattern|insight|share|deep ?dive|api|llm|cache|prompt|model)\b/i;

const VALUE_WORDS: RegExp[] = [
  /\bsẽ\s+(giàu|phát|ốm|xui|chết|cưới|đổ vỡ)\b/i,
  /\b(may mắn|xui xẻo|hung dữ|tất sẽ)\b/i,
];

// Kỵ-specific moralizing — Kỵ KHÔNG phải sao xấu / tai họa
const MORALIZE_KI: RegExp[] = [
  /\btai (họa|hoạ|ương)\b/i,
  /\b(đau khổ|khổ ải|khổ đau)\b/i,
  /\brủi ro\b/i,
  /\bsao xấu\b/i,
  /\b(hung dữ|hung tinh)\b/i,
  /\btổn hại\b/i,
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
  for (const pat of MORALIZE_KI) {
    if (pat.test(text)) issues.push(`Kỵ moralizing word`);
  }
  for (const pat of PHAI_COMPARE) {
    if (pat.test(text)) issues.push(`phái comparison surface`);
  }

  // length — receive cần breath nhiều hơn emit
  const wc = wordCount(text);
  if (wc < 70) issues.push(`meaning ${wc} từ (target 70-130)`);
  if (wc > 140) issues.push(`meaning ${wc} từ (target 70-130, soft max 140)`);

  // closing — không kết bằng câu hỏi
  if (text.trim().endsWith("?")) issues.push(`đoạn kết bằng dấu hỏi`);

  // sanity — must mention the mutagen label "Kỵ"
  if (!text.includes("Hóa Kỵ")) issues.push(`thiếu nhãn 'Hóa Kỵ'`);

  // sanity — must mention both palace names
  if (source === target) {
    if (!text.includes(target)) issues.push(`thiếu tên cung ${target}`);
  } else {
    if (!text.includes(source)) issues.push(`thiếu source palace ${source}`);
    if (!text.includes(target)) issues.push(`thiếu target palace ${target}`);
  }

  // Kỵ lexicon — phải có ít nhất 1 trong [nén, vướng, sức ép, ám, đè, đọng]
  const KI_LEXICON = /(nén|vướng|sức ép|ám|đè|đọng|chiều sâu|kiên trì|đam mê)/i;
  if (!KI_LEXICON.test(text)) {
    issues.push(`thiếu Kỵ lexicon (nén/vướng/sức ép/ám/đè/đọng/chiều sâu)`);
  }

  return issues;
}

// ────────────────────────────────────────────────────────────────────────────
// runner
// ────────────────────────────────────────────────────────────────────────────

interface ReceiveRow {
  target_palace: PalaceName;
  source_palace: PalaceName;
  mutagen_key: "ki";
  meaning: string;
}

function buildAllRows(): ReceiveRow[] {
  const rows: ReceiveRow[] = [];
  for (const target of PALACES) {
    for (const source of PALACES) {
      rows.push({
        target_palace: target,
        source_palace: source,
        mutagen_key: "ki",
        meaning: generateKiReceive(source, target),
      });
    }
  }
  return rows;
}

(async () => {
  console.log("─".repeat(72));
  console.log(
    `Migration 055 — C6f: Hóa Kỵ RECEIVE × Nam Phái — 144 rows template-based`,
  );
  console.log(`Mode: ${DRY_RUN ? "DRY-RUN (no DB write)" : "LIVE (UPSERT will execute)"}`);
  console.log("─".repeat(72));

  const rows = buildAllRows();
  console.log(`Generated: ${rows.length} Hóa Kỵ receive rows`);
  console.log("─".repeat(72));

  // 1. validate every row
  let validationErrors = 0;
  const allLengths: number[] = [];
  for (const row of rows) {
    allLengths.push(wordCount(row.meaning));
    const issues = validateMeaning(row.meaning, row.source_palace, row.target_palace);
    if (issues.length) {
      validationErrors++;
      if (validationErrors <= 10) {
        console.log(
          `  ✗ RECEIVE ${row.target_palace} ← ${row.source_palace} (ki):`,
        );
        issues.forEach((i) => console.log(`      · ${i}`));
      }
    }
  }
  if (validationErrors > 0) {
    // Show length distribution to help debug.
    allLengths.sort((a, b) => a - b);
    const minL = allLengths[0];
    const maxL = allLengths[allLengths.length - 1];
    const medL = allLengths[Math.floor(allLengths.length / 2)];
    const p90 = allLengths[Math.floor(allLengths.length * 0.9)];
    console.log("─".repeat(72));
    console.log(`Length distribution: min=${minL} med=${medL} p90=${p90} max=${maxL}`);
    console.log(`✗ Validation failed: ${validationErrors} rows có issue. Aborting.`);
    process.exit(1);
  }
  console.log(`✓ Validation OK — all ${rows.length} rows pass voice/length/shape checks.`);
  console.log("─".repeat(72));

  // 2. char + length stats
  const chars = rows.reduce((a, r) => a + r.meaning.length, 0);
  const words = rows.reduce((a, r) => a + wordCount(r.meaning), 0);
  console.log(
    `Total chars=${chars} avg=${Math.round(chars / rows.length)} ` +
      `words=${words} avg=${Math.round(words / rows.length)}`,
  );
  console.log("─".repeat(72));

  // 3. sample preview — 5 different combos
  console.log("SAMPLE OUTPUT — 5 representative combos:");
  console.log("─".repeat(72));
  const sampleCombos: Array<{ s: PalaceName; t: PalaceName }> = [
    { s: "Mệnh", t: "Tài Bạch" }, // Tài nhận Kỵ từ Mệnh
    { s: "Phu Thê", t: "Mệnh" }, // Mệnh nhận Kỵ từ Phu Thê
    { s: "Phụ Mẫu", t: "Tài Bạch" }, // Tài nhận Kỵ từ Phụ Mẫu
    { s: "Tật Ách", t: "Phu Thê" }, // Phu Thê nhận Kỵ từ Tật
    { s: "Mệnh", t: "Mệnh" }, // self-mutagen Mệnh
  ];
  for (const c of sampleCombos) {
    const row = rows.find((r) => r.source_palace === c.s && r.target_palace === c.t)!;
    console.log(`\n[RECEIVE] ${c.t} ← ${c.s} (ki) — ${wordCount(row.meaning)} từ`);
    console.log(row.meaning);
  }
  console.log("\n" + "─".repeat(72));

  // 4. uniqueness sanity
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

  if (DRY_RUN) {
    console.log("DRY-RUN — skipping UPSERT.");
    console.log("To apply live:");
    console.log("  npx tsx scripts/apply-migration-055-c6f-phi-hoa-ky-receive-nam-phai.ts");
    return;
  }

  // 5. live UPSERT
  const sb = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!,
    { auth: { persistSession: false } },
  );

  const now = new Date().toISOString();
  const dbRows = rows.map((r) => ({
    target_palace: r.target_palace,
    source_palace: r.source_palace,
    mutagen_key: r.mutagen_key,
    meaning: r.meaning,
    phai_authority: "thai_thu_lang",
    viet_source: "Tử Vi Đẩu Số Tân Biên — Thái Thứ Lang",
    last_authored_at: now,
    authored_by: "claude-code-agent-c6f",
  }));

  const CHUNK = 50;
  console.log(`Upserting RECEIVE Kỵ — ${dbRows.length} rows in chunks of ${CHUNK}...`);
  for (let i = 0; i < dbRows.length; i += CHUNK) {
    const chunk = dbRows.slice(i, i + CHUNK);
    const up = await sb
      .from("tuvi_phi_hoa_receive")
      .upsert(chunk, { onConflict: "target_palace,source_palace,mutagen_key" });
    if (up.error) {
      console.error(
        `UPSERT chunk ${i}-${i + chunk.length} failed:`,
        JSON.stringify(up.error, null, 2),
      );
      process.exit(1);
    }
    console.log(`  ✓ chunk ${i + 1}-${Math.min(i + CHUNK, dbRows.length)} OK`);
  }

  console.log("─".repeat(72));

  // 6. AFTER state
  const after = await sb
    .from("tuvi_phi_hoa_receive")
    .select("target_palace,source_palace,phai_authority,authored_by")
    .eq("mutagen_key", "ki")
    .eq("authored_by", "claude-code-agent-c6f");

  console.log(`AFTER state: ki receive (c6f) = ${after.data?.length ?? 0}/144`);
  if ((after.data?.length ?? 0) === 144) {
    console.log(
      `✓ Migration 055 complete — 144 Hóa Kỵ receive flows authored × Nam Phái.`,
    );
  } else {
    console.log(`✗ AFTER count mismatch — see above.`);
    process.exit(1);
  }
})();
