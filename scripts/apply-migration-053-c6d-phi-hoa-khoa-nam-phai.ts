#!/usr/bin/env -S npx tsx
/**
 * Migration 053 — C6d: Hóa Khoa emit + receive × Nam Phái rewrite
 *                       (Thái Thứ Lang canonical).
 *
 * Sprint 2 batch C6d — rewrite phi hóa Khoa edges trong Supabase theo Việt phái.
 * Voice: register 30/70 (xem docs/voice-guide.md §3.1 + §4.1 + §2.2.1 phi hóa
 * verbs).
 *
 * Scope:
 *   - tuvi_phi_hoa_emit    where mutagen_key='khoa' — 12 source × 12 target = 144 rows
 *   - tuvi_phi_hoa_receive where mutagen_key='khoa' — 12 target × 12 source = 144 rows
 *   - Tổng: 288 meanings.
 *
 * Hóa Khoa nature (Việt phái — Thái Thứ Lang):
 *   Khí TÔ DANH / CÔNG NHẬN / VĂN VẬN / DẤU ẤN — vùng được người khác
 *   thấy, được nhớ, có tên có tuổi, có tiếng. Khoa khác Lộc (mở rộng vật
 *   chất) ở chỗ: Khoa làm CÔNG NHẬN, ĐƯỢC THẤY — không nhất thiết tăng
 *   tài. Là khí của tên gọi, danh tiếng, văn vận, dấu công khai.
 *
 *   Tone: tinh tế, lịch thiệp, có thẩm mỹ. Mặt tối: sống vì ánh nhìn,
 *   sợ vỡ hình ảnh, giữ thể diện thay vì thực chất.
 *
 * Strategy: TEMPLATE-BASED generation (đừng viết tay). Mỗi meaning compose từ
 *   - palace nature (12 cung — field + motion + agent + selfRef)
 *   - perspective (emit = source-centric, receive = target-centric)
 *   - reflexive branch (source == target → tự hóa template)
 *   - 4 variants per combo cho diversity.
 *
 * Mỗi row UPSERT theo (source_palace, target_palace, mutagen_key='khoa'):
 *   - meaning text (~60-90 từ)
 *   - phai_authority   = 'thai_thu_lang'
 *   - viet_source      = 'Tử Vi Đẩu Số Tân Biên — Thái Thứ Lang'
 *   - last_authored_at = ISO now
 *   - authored_by      = 'claude-code-agent-c6d'
 *
 * Voice rules — STRICT (xem voice-guide v1.2):
 *   ✓ Phi hóa: 'nhập / xuất' canonical verbs (KHÔNG bay vào / đáp xuống / rơi vào)
 *   ✓ Khoa specifically: TÔ DANH / CÔNG NHẬN / DẤU ẤN — không 'vinh quang', không 'may mắn'
 *   ✓ Thuần Việt 100%; Hán-Việt chỉ ở tên cung + tên hóa + thuật ngữ kỹ thuật
 *   ✓ NATURE only — không 'Hợp X / Không hợp Y' với cung khác
 *   ✓ KHÔNG predict ('sẽ giàu / sẽ ốm')
 *   ✓ KHÔNG value words ('tốt / xấu / may / xui / danh giá tốt')
 *   ✓ KHÔNG phái Bắc/Trung comparison
 *   ✓ KHÔNG English code-switch
 *   ✓ KHÔNG 'tinh diệu / chính diệu / phận Mệnh / cấu hình' (modernize)
 *   ✓ Closing: declarative observation, KHÔNG kết bằng câu hỏi
 *
 * Idempotent: re-run safe (UPSERT theo composite key).
 *
 * Usage:
 *   npx tsx scripts/apply-migration-053-c6d-phi-hoa-khoa-nam-phai.ts --dry-run
 *   npx tsx scripts/apply-migration-053-c6d-phi-hoa-khoa-nam-phai.ts             # apply live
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

const MUTAGEN_KEY = "khoa" as const;
const MUTAGEN_LABEL = "Khoa";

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
  /** Tên cung (canonical Việt phái). */
  name: PalaceName;
  /**
   * Vùng đời sống thuộc cung — danh từ ngắn dùng làm nội dung động trong câu.
   * Vd: 'tài lộc + dòng vật chất' cho Tài Bạch.
   */
  field: string;
  /**
   * Cụm động thái mô tả vùng đó vận hành ra sao.
   * Vd: 'cách tiêu, cách giữ, cách dòng tiền vào ra' cho Tài Bạch.
   */
  motion: string;
  /**
   * Nhãn 'người ngồi vai cung' / chủ thể mang vai — dùng khi cần personify.
   * Vd: 'bạn đời, đối tác cam kết sâu' cho Phu Thê.
   */
  agent: string;
  /**
   * Cụm dùng trong tự hóa Khoa — mô tả vùng tự được công nhận / tự tỏa danh.
   */
  selfRef: string;
  /**
   * Cụm Khoa-specific: vùng đó được công nhận như thế nào (qua dấu nào).
   * Vd: 'qua kỹ năng tay nghề, qua tác phẩm để lại' cho Quan Lộc.
   */
  recognitionMark: string;
}

// ────────────────────────────────────────────────────────────────────────────
// 12 palace natures — neutral observation, có recognitionMark riêng cho Khoa
// ────────────────────────────────────────────────────────────────────────────

const PALACE_NATURES: Record<PalaceName, PalaceNature> = {
  Mệnh: {
    name: "Mệnh",
    field: "bản thể, khí gốc",
    motion: "căn tính, khí chất",
    agent: "chính bản thể",
    selfRef: "Mệnh tự khắc dấu, vòng tự công nhận nội tại",
    recognitionMark: "qua cá tính, qua cách hiện diện không phô",
  },
  "Phụ Mẫu": {
    name: "Phụ Mẫu",
    field: "vùng cha mẹ, người trên có thẩm quyền",
    motion: "cách tiếp nhận quyền uy, dòng nghiệp truyền",
    agent: "cha mẹ, người dạy",
    selfRef: "Phụ Mẫu tự kết tên, vai dạy bảo tự công nhận",
    recognitionMark: "qua di sản gia đình, qua mạng lưới quý nhân",
  },
  "Phúc Đức": {
    name: "Phúc Đức",
    field: "phước nền, an nội tâm",
    motion: "cách an với chính mình, đủ-bên-trong",
    agent: "nền phước, chiều an nội tại",
    selfRef: "Phúc Đức tự đặt dấu lành, vòng phước nền tự nhận",
    recognitionMark: "qua phước khí gốc, qua đức gia đình tích lũy",
  },
  "Điền Trạch": {
    name: "Điền Trạch",
    field: "lãnh địa, nhà cửa",
    motion: "cách kiến tạo và giữ không gian",
    agent: "vùng đất, mái nhà",
    selfRef: "Điền Trạch tự gắn danh, lãnh địa tự thấy đẹp",
    recognitionMark: "qua chốn ở, qua thẩm mỹ không gian",
  },
  "Quan Lộc": {
    name: "Quan Lộc",
    field: "vai trò công cộng, sự nghiệp",
    motion: "cách đứng vai xã hội, cách đóng góp",
    agent: "vai diễn xã hội, chức nghiệp",
    selfRef: "Quan Lộc tự khắc tên, sự nghiệp tự bảo chứng",
    recognitionMark: "qua tay nghề, qua tác phẩm để lại",
  },
  "Nô Bộc": {
    name: "Nô Bộc",
    field: "mạng lưới bạn bè, đồng nghiệp",
    motion: "cách dùng người và được người dùng",
    agent: "bạn bè, cấp dưới, đối tác",
    selfRef: "Nô Bộc tự nuôi tiếng, vòng quan hệ tự công nhận",
    recognitionMark: "qua tiếng người ngoài huyết thống, qua mạng lưới bảo chứng",
  },
  "Thiên Di": {
    name: "Thiên Di",
    field: "đường ngoài, sự dịch chuyển",
    motion: "cách đi và cách thế giới ngoài đón nhận",
    agent: "đường xa, vùng đất khách",
    selfRef: "Thiên Di tự khắc dấu trên đường, ngoại cảnh tự ghi tên",
    recognitionMark: "qua đường xa, qua tiếng tăm ngoài vùng quen",
  },
  "Tật Ách": {
    name: "Tật Ách",
    field: "thân thể, kho ngầm, vùng dưới",
    motion: "cách cơ thể chịu áp lực, vô thức tích đọng",
    agent: "cơ thể, mặt khuất nội tâm",
    selfRef: "Tật Ách tự nhận dấu, kho ngầm tự công nhận chiều sâu",
    recognitionMark: "qua chiều sâu thầm lặng, qua công phu lâu năm",
  },
  "Tài Bạch": {
    name: "Tài Bạch",
    field: "tài lộc, dòng vật chất",
    motion: "cách kiếm, cách giữ, cách tiêu",
    agent: "dòng tiền, tài sản",
    selfRef: "Tài Bạch tự ghi tên, dòng tiền tự bảo chứng",
    recognitionMark: "qua cách kiếm có gu, qua tài sản có lai lịch",
  },
  "Phu Thê": {
    name: "Phu Thê",
    field: "bạn đời, đối tác cam kết sâu",
    motion: "cách cộng hưởng tần số khác, cách giữ ràng buộc dài",
    agent: "bạn đời, đối tác đời",
    selfRef: "Phu Thê tự khắc tên cho mối đôi, thân mật tự công nhận",
    recognitionMark: "qua bạn đời tài đức, qua mối đôi có tên",
  },
  "Huynh Đệ": {
    name: "Huynh Đệ",
    field: "anh chị em, bạn cốt cán cùng tầng",
    motion: "cách dựa vai ngang hàng, tình-nghĩa cùng tầng",
    agent: "anh chị em, đồng đẳng gốc",
    selfRef: "Huynh Đệ tự ghi danh, đồng đẳng gốc tự nhận tiếng",
    recognitionMark: "qua anh em có tên, qua dòng họ có dấu",
  },
  "Tử Nữ": {
    name: "Tử Nữ",
    field: "con cái, dự án sáng tạo, học trò",
    motion: "cách nuôi dưỡng, cách trao kế thừa",
    agent: "con cái, dự án, học trò",
    selfRef: "Tử Nữ tự khắc dấu lên kế thừa, đứa con tinh thần tự công nhận",
    recognitionMark: "qua con cái tài đức, qua dự án để lại tên",
  },
};

// ────────────────────────────────────────────────────────────────────────────
// Khoa nature — single-mutagen variant of MUTAGEN_NATURES
// ────────────────────────────────────────────────────────────────────────────

const KHOA = {
  label: MUTAGEN_LABEL,
  /** Bản chất khí — danh từ ngắn. */
  flow: "khí tô danh, khí công nhận",
  /** Verb chính khi xuất hiện ở cung receive. */
  arriveVerb: "tô lên",
  /** Cụm verb biến thể. */
  arriveVerbAlt: "khắc lên",
  /** Cụm mô tả mặt sáng (đắc khí). */
  light: "vùng nhận có tên có tuổi, có dấu công khai",
  /** Variant. */
  lightAlt: "vùng nhận được công nhận xứng đáng, có ánh nhẹ mà bền",
  /** Cụm mô tả mặt khuất (lệch hướng). */
  shadow: "sống vì ánh nhìn, giữ thể diện thay vì giữ thực chất",
  /** Variant. */
  shadowAlt: "đo mình qua tiếng tăm thay vì cốt cách",
  /** Tagline ngắn cho closing. */
  closing: "khí tô danh đi tới đâu, dấu công nhận neo ở đó",
  closingAlt: "khí công nhận đi tới đâu, vùng đó dễ được nhớ tên",
};

// ────────────────────────────────────────────────────────────────────────────
// helpers
// ────────────────────────────────────────────────────────────────────────────

/** Hash đơn giản để chọn biến thể — deterministic theo (source, target). */
function variantSeed(source: PalaceName, target: PalaceName): number {
  const s = `${source}|${target}|khoa`;
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/** Capitalize first character. */
function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// ────────────────────────────────────────────────────────────────────────────
// EMIT meaning generator (source-centric perspective)
// ────────────────────────────────────────────────────────────────────────────

function generateEmitMeaning(source: PalaceName, target: PalaceName): string {
  const src = PALACE_NATURES[source];
  const tgt = PALACE_NATURES[target];
  const seed = variantSeed(source, target);

  // ── self-mutagen branch ──────────────────────────────────────────────
  if (source === target) {
    const v = seed % 4;
    const head = `**${src.name} tự hóa Hóa ${KHOA.label}** — thiên can ${src.name} hóa Hóa ${KHOA.label}, ${KHOA.flow} xuất rồi quay về ${src.field}.`;

    let body: string;
    if (v === 0) {
      body =
        `Dấu công nhận neo lại ở vùng phát: ${src.selfRef}. ` +
        `Đắc khí thì ${KHOA.light} — ${src.name} tự cảm tên mình trước khi ngoại cảnh ghi nhận. ` +
        `Lệch hướng thì ${KHOA.shadow}, vòng tự ngắm không ai đối thoại.`;
    } else if (v === 1) {
      body =
        `Khí tô danh phát rồi tự về: ${src.selfRef}. ` +
        `Đắc khí biểu hiện thành ${KHOA.lightAlt}, danh đến ${src.recognitionMark}. ` +
        `Lệch hướng dễ thành ${KHOA.shadowAlt}.`;
    } else if (v === 2) {
      body =
        `${cap(KHOA.flow)} tự khắc lên ${src.field}. ` +
        `${cap(src.selfRef)}. ` +
        `Đắc khí thì ${KHOA.light}; lệch hướng thì ${KHOA.shadow}.`;
    } else {
      body =
        `Khí phát từ ${src.field} rồi quay lại tô lên ${src.motion}, không có cung nào nhận thay. ` +
        `Đắc khí thì ${KHOA.lightAlt}, danh đến ${src.recognitionMark}; lệch hướng thì ${KHOA.shadowAlt}.`;
    }

    return `${head}\n\n${body}`;
  }

  // ── cross-palace emit branch (source ≠ target) ──────────────────────
  const v = seed % 4;
  const head = `**${src.name} xuất Hóa ${KHOA.label} nhập ${tgt.name}** — ${src.field} gửi ${KHOA.flow} đến ${tgt.field}.`;

  let body: string;
  if (v === 0) {
    body =
      `${cap(src.motion)} hướng dấu công nhận về phía ${tgt.agent}. ` +
      `Đắc khí thì ${KHOA.light}, ${tgt.name} cảm rõ tên mình nhờ ${src.name}. ` +
      `Lệch hướng thì ${KHOA.shadow}, ${KHOA.closing}.`;
  } else if (v === 1) {
    body =
      `Khí tô danh từ ${src.agent} đi đến vùng ${tgt.field}. ` +
      `Đắc khí biểu hiện thành ${KHOA.lightAlt}, danh đến ${tgt.recognitionMark}. ` +
      `Lệch hướng thành ${KHOA.shadowAlt}, gốc ${src.name} hụt khí.`;
  } else if (v === 2) {
    body =
      `${cap(src.field)} ngầm hướng về ${tgt.agent} — chiều khí tự nhiên, không phải ${src.name} 'ban' tên. ` +
      `Đắc khí thì ${KHOA.light}; lệch hướng thì ${KHOA.shadow}, dồn về ${tgt.name} thành áp lực một chiều.`;
  } else {
    body =
      `Dòng ${KHOA.flow} chảy từ ${src.field} tới ${tgt.field}. ` +
      `Đắc khí thì ${KHOA.lightAlt}, ${tgt.name} có dấu ${tgt.recognitionMark}. ` +
      `Lệch hướng thì ${KHOA.shadowAlt}, gốc ${src.name} mất phần vì đẩy hết khí sang ${tgt.name}.`;
  }

  return `${head}\n\n${body}`;
}

// ────────────────────────────────────────────────────────────────────────────
// RECEIVE meaning generator (target-centric perspective)
// ────────────────────────────────────────────────────────────────────────────

function generateReceiveMeaning(source: PalaceName, target: PalaceName): string {
  const src = PALACE_NATURES[source];
  const tgt = PALACE_NATURES[target];
  const seed = variantSeed(source, target) ^ 0x33cc33cc; // distinct seed family from emit

  // ── self-mutagen branch ──────────────────────────────────────────────
  if (source === target) {
    const v = Math.abs(seed) % 4;
    const head = `**${tgt.name} tự hóa Hóa ${KHOA.label}** — ${KHOA.flow} phát từ ${tgt.field} rồi quay về ${KHOA.arriveVerb} chính ${tgt.motion}.`;

    let body: string;
    if (v === 0) {
      body =
        `Cung phát đồng thời là cung nhận: ${tgt.selfRef}. ` +
        `Đắc khí thì ${KHOA.light.replace("vùng nhận", `chính ${tgt.name}`)}, danh đến ${tgt.recognitionMark}. ` +
        `Lệch hướng thì ${KHOA.shadow}, vòng nội tại không có chỗ nói ra.`;
    } else if (v === 1) {
      body =
        `${cap(tgt.field)} nhận chính dấu mình phát ra, không có cung khác trung gian. ` +
        `Đắc khí thì ${KHOA.lightAlt}, ${tgt.motion} tự bồi đắp tên. ` +
        `Lệch hướng thì ${KHOA.shadowAlt}.`;
    } else if (v === 2) {
      body =
        `Dòng khí tô danh trở về chính nơi nó phát: ${tgt.selfRef}. ` +
        `Đắc khí thì ${KHOA.light}; lệch hướng thì ${KHOA.shadow}, ${KHOA.closing} ngay trong vùng gốc.`;
    } else {
      body =
        `${cap(KHOA.flow)} quay về tự ${KHOA.arriveVerbAlt} ${tgt.field}, không ngoại cảnh đỡ. ` +
        `Đắc khí thì ${KHOA.lightAlt}, danh đến ${tgt.recognitionMark}; lệch hướng thì ${KHOA.shadowAlt}.`;
    }

    return `${head}\n\n${body}`;
  }

  // ── cross-palace receive branch ─────────────────────────────────────
  const v = Math.abs(seed) % 4;
  const head = `**${tgt.name} nhận Hóa ${KHOA.label} từ ${src.name}** — ${KHOA.flow} từ ${src.field} ${KHOA.arriveVerb} ${tgt.field}.`;

  let body: string;
  if (v === 0) {
    body =
      `${cap(tgt.motion)} được phía ${src.agent} bảo chứng tên. ` +
      `Đắc khí thì ${KHOA.light}, danh đến ${tgt.recognitionMark}. ` +
      `Lệch hướng thì ${KHOA.shadow}, ${tgt.name} phụ thuộc vào tên do ${src.name} cho mà mất khí riêng.`;
  } else if (v === 1) {
    body =
      `Vùng ${tgt.field} nhận khí tô danh từ ${src.field} — ${tgt.agent} có nền sẵn từ phía ${src.name}. ` +
      `Đắc khí biểu hiện thành ${KHOA.lightAlt}; lệch hướng thì ${KHOA.shadowAlt}, ${tgt.name} hóa vùng vay tiếng.`;
  } else if (v === 2) {
    body =
      `${cap(src.field)} là nguồn — ${tgt.field} là vùng đọng dấu. ` +
      `Đắc khí thì ${KHOA.light}; lệch hướng thì ${KHOA.shadow}, ${KHOA.closingAlt} trong vùng ${tgt.name}.`;
  } else {
    body =
      `Khí tô danh từ ${src.agent} ${KHOA.arriveVerbAlt} ${tgt.field}. ` +
      `Đắc khí thì ${KHOA.lightAlt}, danh đến ${tgt.recognitionMark}. ` +
      `Lệch hướng thì ${KHOA.shadowAlt}, ${tgt.name} kẹt vào tên người khác đặt mà quên trục riêng.`;
  }

  return `${head}\n\n${body}`;
}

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
  "cấu hình",
  "miếu địa",
  "hãm địa",
  "vượng địa",
  "đắc địa",
  "phú quý",
  "bần tiện",
  "tốt xấu",
  // Khoa-specific banned words
  "vinh quang",
  "may mắn",
  "danh giá tốt",
  "danh giá xấu",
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
  perspective: "emit" | "receive",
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

  // length
  const wc = wordCount(text);
  if (wc < 50) issues.push(`meaning ${wc} từ (target 60-100, soft min 50)`);
  if (wc > 130) issues.push(`meaning ${wc} từ (target 60-100, soft max 130)`);

  // closing not a question
  if (text.trim().endsWith("?")) issues.push(`đoạn kết thúc bằng dấu hỏi`);

  // sanity — must mention 'Hóa Khoa'
  if (!text.includes(`Hóa ${KHOA.label}`)) {
    issues.push(`thiếu nhãn 'Hóa ${KHOA.label}'`);
  }

  // sanity — palace mentions
  if (source === target) {
    if (!text.includes(target)) issues.push(`thiếu tên cung ${target}`);
  } else {
    if (!text.includes(source)) issues.push(`thiếu source palace ${source}`);
    if (!text.includes(target)) issues.push(`thiếu target palace ${target}`);
  }

  return issues;
}

// ────────────────────────────────────────────────────────────────────────────
// runner
// ────────────────────────────────────────────────────────────────────────────

interface EmitRow {
  source_palace: PalaceName;
  target_palace: PalaceName;
  mutagen_key: typeof MUTAGEN_KEY;
  meaning: string;
}
interface ReceiveRow {
  target_palace: PalaceName;
  source_palace: PalaceName;
  mutagen_key: typeof MUTAGEN_KEY;
  meaning: string;
}

function buildAllRows(): { emit: EmitRow[]; receive: ReceiveRow[] } {
  const emit: EmitRow[] = [];
  const receive: ReceiveRow[] = [];

  for (const source of PALACES) {
    for (const target of PALACES) {
      emit.push({
        source_palace: source,
        target_palace: target,
        mutagen_key: MUTAGEN_KEY,
        meaning: generateEmitMeaning(source, target),
      });
      receive.push({
        target_palace: target,
        source_palace: source,
        mutagen_key: MUTAGEN_KEY,
        meaning: generateReceiveMeaning(source, target),
      });
    }
  }
  return { emit, receive };
}

(async () => {
  console.log("─".repeat(72));
  console.log(
    `Migration 053 — C6d Hóa Khoa emit + receive × Nam Phái — template-based`,
  );
  console.log(`Mode: ${DRY_RUN ? "DRY-RUN (no DB write)" : "LIVE (UPSERT will execute)"}`);
  console.log("─".repeat(72));

  const { emit, receive } = buildAllRows();
  console.log(
    `Generated: ${emit.length} emit + ${receive.length} receive = ${emit.length + receive.length} rows`,
  );
  console.log("─".repeat(72));

  // 1. validate every row
  let validationErrors = 0;
  const errSamples: string[] = [];
  for (const row of emit) {
    const issues = validateMeaning(
      row.meaning,
      row.source_palace,
      row.target_palace,
      "emit",
    );
    if (issues.length) {
      validationErrors++;
      if (errSamples.length < 8) {
        errSamples.push(
          `EMIT ${row.source_palace} → ${row.target_palace}: ${issues.join("; ")}`,
        );
      }
    }
  }
  for (const row of receive) {
    const issues = validateMeaning(
      row.meaning,
      row.source_palace,
      row.target_palace,
      "receive",
    );
    if (issues.length) {
      validationErrors++;
      if (errSamples.length < 8) {
        errSamples.push(
          `RECEIVE ${row.target_palace} ← ${row.source_palace}: ${issues.join("; ")}`,
        );
      }
    }
  }
  if (validationErrors > 0) {
    console.log("─".repeat(72));
    errSamples.forEach((e) => console.log(`  ✗ ${e}`));
    console.log(
      `✗ Validation failed: ${validationErrors} rows có issue. Aborting.`,
    );
    process.exit(1);
  }
  console.log(
    `✓ Validation OK — all ${emit.length + receive.length} rows pass voice/length/shape checks.`,
  );
  console.log("─".repeat(72));

  // 2. char + length stats
  const emitChars = emit.reduce((a, r) => a + r.meaning.length, 0);
  const receiveChars = receive.reduce((a, r) => a + r.meaning.length, 0);
  const emitWords = emit.reduce((a, r) => a + wordCount(r.meaning), 0);
  const receiveWords = receive.reduce((a, r) => a + wordCount(r.meaning), 0);
  console.log(
    `EMIT total chars=${emitChars} avg=${Math.round(emitChars / emit.length)} ` +
      `words=${emitWords} avg=${Math.round(emitWords / emit.length)}`,
  );
  console.log(
    `RECEIVE total chars=${receiveChars} avg=${Math.round(receiveChars / receive.length)} ` +
      `words=${receiveWords} avg=${Math.round(receiveWords / receive.length)}`,
  );
  console.log(`Combined chars: ${emitChars + receiveChars}`);
  console.log("─".repeat(72));

  // 3. sample preview — 6 representative combos (3 emit + 3 receive)
  console.log("SAMPLE OUTPUT — 6 rows (3 emit + 3 receive):");
  console.log("─".repeat(72));
  const sampleCombos: Array<{ p: "emit" | "receive"; s: PalaceName; t: PalaceName }> = [
    { p: "emit", s: "Mệnh", t: "Quan Lộc" },
    { p: "emit", s: "Phụ Mẫu", t: "Mệnh" },
    { p: "emit", s: "Tật Ách", t: "Mệnh" },
    { p: "receive", s: "Mệnh", t: "Quan Lộc" },
    { p: "receive", s: "Phúc Đức", t: "Mệnh" },
    { p: "receive", s: "Mệnh", t: "Mệnh" },
  ];
  for (const c of sampleCombos) {
    const row =
      c.p === "emit"
        ? emit.find(
            (r) => r.source_palace === c.s && r.target_palace === c.t,
          )!
        : receive.find(
            (r) => r.source_palace === c.s && r.target_palace === c.t,
          )!;
    const label =
      c.p === "emit"
        ? `${c.s} → ${c.t}`
        : `${c.t} ⟵ ${c.s}`; // receive labelled as target ⟵ source
    console.log(
      `\n[${c.p.toUpperCase()}] ${label} — ${wordCount(row.meaning)} từ`,
    );
    console.log(row.meaning);
  }
  console.log("\n" + "─".repeat(72));

  // 4. uniqueness sanity — no two rows should have identical meaning
  const allMeanings = [
    ...emit.map((r) => r.meaning),
    ...receive.map((r) => r.meaning),
  ];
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
    console.log(
      "  npx tsx scripts/apply-migration-053-c6d-phi-hoa-khoa-nam-phai.ts",
    );
    return;
  }

  // 5. live UPSERT
  const sb = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!,
    { auth: { persistSession: false } },
  );

  const now = new Date().toISOString();
  const emitRows = emit.map((r) => ({
    source_palace: r.source_palace,
    target_palace: r.target_palace,
    mutagen_key: r.mutagen_key,
    meaning: r.meaning,
    phai_authority: "thai_thu_lang",
    viet_source: "Tử Vi Đẩu Số Tân Biên — Thái Thứ Lang",
    last_authored_at: now,
    authored_by: "claude-code-agent-c6d",
  }));
  const receiveRows = receive.map((r) => ({
    target_palace: r.target_palace,
    source_palace: r.source_palace,
    mutagen_key: r.mutagen_key,
    meaning: r.meaning,
    phai_authority: "thai_thu_lang",
    viet_source: "Tử Vi Đẩu Số Tân Biên — Thái Thứ Lang",
    last_authored_at: now,
    authored_by: "claude-code-agent-c6d",
  }));

  // Batch upsert in chunks of 100 to be safe
  const CHUNK = 100;
  console.log(`Upserting EMIT — ${emitRows.length} rows in chunks of ${CHUNK}...`);
  for (let i = 0; i < emitRows.length; i += CHUNK) {
    const chunk = emitRows.slice(i, i + CHUNK);
    const up = await sb
      .from("tuvi_phi_hoa_emit")
      .upsert(chunk, {
        onConflict: "source_palace,target_palace,mutagen_key",
      });
    if (up.error) {
      console.error(
        `UPSERT EMIT chunk ${i}-${i + chunk.length} failed:`,
        JSON.stringify(up.error, null, 2),
      );
      process.exit(1);
    }
    console.log(
      `  ✓ EMIT chunk ${i + 1}-${Math.min(i + CHUNK, emitRows.length)} OK`,
    );
  }

  console.log(`Upserting RECEIVE — ${receiveRows.length} rows in chunks of ${CHUNK}...`);
  for (let i = 0; i < receiveRows.length; i += CHUNK) {
    const chunk = receiveRows.slice(i, i + CHUNK);
    const up = await sb
      .from("tuvi_phi_hoa_receive")
      .upsert(chunk, {
        onConflict: "target_palace,source_palace,mutagen_key",
      });
    if (up.error) {
      console.error(
        `UPSERT RECEIVE chunk ${i}-${i + chunk.length} failed:`,
        JSON.stringify(up.error, null, 2),
      );
      process.exit(1);
    }
    console.log(
      `  ✓ RECEIVE chunk ${i + 1}-${Math.min(i + CHUNK, receiveRows.length)} OK`,
    );
  }

  console.log("─".repeat(72));

  // 6. AFTER state — sample tracking columns
  const afterEmit = await sb
    .from("tuvi_phi_hoa_emit")
    .select(
      "source_palace,target_palace,mutagen_key,phai_authority,authored_by",
      { count: "exact" },
    )
    .eq("mutagen_key", "khoa")
    .eq("phai_authority", "thai_thu_lang")
    .eq("authored_by", "claude-code-agent-c6d");
  const afterReceive = await sb
    .from("tuvi_phi_hoa_receive")
    .select(
      "target_palace,source_palace,mutagen_key,phai_authority,authored_by",
      { count: "exact" },
    )
    .eq("mutagen_key", "khoa")
    .eq("phai_authority", "thai_thu_lang")
    .eq("authored_by", "claude-code-agent-c6d");

  console.log(
    `AFTER state: emit=${afterEmit.data?.length ?? 0}/144, receive=${afterReceive.data?.length ?? 0}/144`,
  );
  if (
    (afterEmit.data?.length ?? 0) === 144 &&
    (afterReceive.data?.length ?? 0) === 144
  ) {
    console.log(
      `✓ Migration 053 complete — 288 Hóa Khoa flows authored, phai=thai_thu_lang.`,
    );
  } else {
    console.log(`✗ AFTER count mismatch — see above.`);
    process.exit(1);
  }
})();
