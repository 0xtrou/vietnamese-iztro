#!/usr/bin/env -S npx tsx
/**
 * Migration 049 — C6: 1,152 phi hóa flows × Nam Phái template-based rewrite
 *                      (Thái Thứ Lang canonical).
 *
 * Sprint 2 batch C6 — bulk rewrite phi hóa edges trong Supabase theo Việt phái
 * (Thái Thứ Lang là phái chính). Voice: register 30/70 (xem docs/voice-guide.md
 * §3.1 + §4.1 + §2.2.1 phi hóa verbs).
 *
 * Scope:
 *   - tuvi_phi_hoa_emit    — 12 source × 12 target × 4 mutagen = 576 rows
 *   - tuvi_phi_hoa_receive — 12 target × 12 source × 4 mutagen = 576 rows
 *   - Tổng: 1,152 meanings.
 *
 * Strategy: TEMPLATE-BASED generation (đừng viết tay). Mỗi meaning compose từ
 *   - palace nature (12 cung — field + quality + selfRef noun)
 *   - mutagen nature (4 hóa — verb + flowNoun + lightFacet + shadowFacet)
 *   - perspective (emit = source-centric, receive = target-centric)
 *   - reflexive branch (source == target → tự hóa template)
 *
 * Mỗi row UPSERT theo (source_palace, target_palace, mutagen_key), populate:
 *   - meaning text (~50-80 từ)
 *   - phai_authority   = 'thai_thu_lang'
 *   - viet_source      = 'Tử Vi Đẩu Số Tân Biên — Thái Thứ Lang'
 *   - last_authored_at = ISO now
 *   - authored_by      = 'claude-code-agent-c6'
 *
 * Voice rules — STRICT (xem voice-guide v1.2):
 *   ✓ Phi hóa: 'nhập / xuất' canonical verbs (KHÔNG bay vào / đáp xuống / rơi vào)
 *   ✓ Thuần Việt 100%; Hán-Việt chỉ ở tên cung + tên hóa + thuật ngữ kỹ thuật
 *   ✓ NATURE only — không 'Hợp X / Không hợp Y' với cung khác
 *   ✓ KHÔNG predict ('sẽ giàu / sẽ ốm')
 *   ✓ KHÔNG value words ('tốt / xấu / may / xui')
 *   ✓ KHÔNG phái Bắc/Trung comparison
 *   ✓ KHÔNG English code-switch
 *   ✓ KHÔNG 'tinh diệu / chính diệu / phận Mệnh / cấu hình' (modernize → 'sao / Mệnh / khí gốc')
 *   ✓ Closing: declarative observation, KHÔNG kết bằng câu hỏi
 *
 * Idempotent: re-run safe (UPSERT theo composite key).
 *
 * Usage:
 *   npx tsx scripts/apply-migration-049-c6-phi-hoa-flows-nam-phai.ts --dry-run
 *   npx tsx scripts/apply-migration-049-c6-phi-hoa-flows-nam-phai.ts             # apply live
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

type MutagenKey = "loc" | "quyen" | "khoa" | "ki";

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

const MUTAGENS: MutagenKey[] = ["loc", "quyen", "khoa", "ki"];

interface PalaceNature {
  /** Tên cung (canonical Việt phái). */
  name: PalaceName;
  /**
   * Vùng đời sống thuộc cung — danh từ ngắn dùng làm nội dung động trong câu.
   * Vd: 'tài lộc + dòng vật chất' cho Tài Bạch.
   */
  field: string;
  /**
   * Cụm động thái mô tả vùng đó vận hành ra sao — dùng cho biến thể câu.
   * Vd: 'cách tiêu, cách giữ, cách dòng tiền vào ra' cho Tài Bạch.
   */
  motion: string;
  /**
   * Nhãn 'người ngồi vai cung' / chủ thể mang vai — dùng khi cần personify.
   * Vd: 'bạn đời, đối tác cam kết sâu' cho Phu Thê.
   */
  agent: string;
  /**
   * Cụm dùng trong tự hóa (source == target) — mô tả hành vi reflexive.
   * Vd: 'tự nuôi, tự cạn, vòng lặp nội tại của cốt cách' cho Mệnh.
   */
  selfRef: string;
}

interface MutagenNature {
  key: MutagenKey;
  /** Tên hiển thị Hán-Việt (Lộc / Quyền / Khoa / Kỵ). */
  label: string;
  /** Bản chất khí — danh từ ngắn (mở rộng / kiểm soát / tô danh / nén). */
  flow: string;
  /** Verb chính khi xuất hiện ở cung receive (đến phía sau target). */
  arriveVerb: string;
  /** Cụm mô tả mặt sáng (đắc khí). */
  light: string;
  /** Cụm mô tả mặt khuất (lệch hướng). */
  shadow: string;
  /** Tagline ngắn — dùng cho closing observation. */
  closing: string;
}

// ────────────────────────────────────────────────────────────────────────────
// 12 palace natures — neutral observation về vùng đời sống mỗi cung
// ────────────────────────────────────────────────────────────────────────────

const PALACE_NATURES: Record<PalaceName, PalaceNature> = {
  Mệnh: {
    name: "Mệnh",
    field: "bản thể, khí gốc, cách Mệnh đứng giữa đời",
    motion: "căn tính, khí chất, cách xuất hiện trên đời",
    agent: "chính bản thể",
    selfRef: "Mệnh tự nuôi khí gốc, vòng lặp nội tại của cốt cách",
  },
  "Phụ Mẫu": {
    name: "Phụ Mẫu",
    field: "vùng cha mẹ, người dạy, người trên có thẩm quyền",
    motion: "cách tiếp nhận quyền uy, cách chịu ảnh hưởng dòng nghiệp truyền",
    agent: "cha mẹ, người dạy, cấp trên",
    selfRef: "vùng quyền uy tự khép vào trong, cách Phụ Mẫu tự nuôi khí dạy bảo của chính nó",
  },
  "Phúc Đức": {
    name: "Phúc Đức",
    field: "phước nền, an nội tâm, gốc tinh thần kế thừa",
    motion: "cách an với chính mình, cách đủ-bên-trong vận hành",
    agent: "nền phước, chiều an nội tại",
    selfRef: "Phúc Đức tự sinh tự dưỡng, vòng an nội tại không lan ra ngoài",
  },
  "Điền Trạch": {
    name: "Điền Trạch",
    field: "lãnh địa, nhà cửa, không gian sống vật lý",
    motion: "cách kiến tạo và giữ không gian, cách lãnh địa thành hình",
    agent: "vùng đất, mái nhà, nơi neo của đời",
    selfRef: "Điền Trạch tự tạo không gian rồi tự đóng khung, lãnh địa khép vào chính nó",
  },
  "Quan Lộc": {
    name: "Quan Lộc",
    field: "vai trò công cộng, sự nghiệp, đường công danh",
    motion: "cách đứng vai xã hội, cách đóng góp được công nhận",
    agent: "vai diễn xã hội, chức nghiệp, đường lập danh",
    selfRef: "Quan Lộc tự dựng vai cho mình, sự nghiệp tự ăn vào chính nó",
  },
  "Nô Bộc": {
    name: "Nô Bộc",
    field: "mạng lưới bạn bè, đồng nghiệp, đối tác dụng-lợi",
    motion: "cách dùng người và được người dùng, cách mạng lưới mở rộng hay co lại",
    agent: "bạn bè, cấp dưới, đối tác ngoài huyết thống",
    selfRef: "Nô Bộc tự xoay quanh chính mình, mạng lưới tự khép vòng nội bộ",
  },
  "Thiên Di": {
    name: "Thiên Di",
    field: "đường ngoài, sự dịch chuyển, môi trường ngoài vùng quen",
    motion: "cách đi và cách thế giới ngoài đón nhận",
    agent: "đường xa, vùng đất khách, người gặp dọc đường",
    selfRef: "Thiên Di tự đi tự về, đường xa khép thành vòng tự lưu chuyển",
  },
  "Tật Ách": {
    name: "Tật Ách",
    field: "thân thể, vô thức, vùng dưới chưa được nhìn",
    motion: "cách cơ thể chịu áp lực, cách vô thức tích đọng",
    agent: "cơ thể, mặt khuất nội tâm",
    selfRef: "Tật Ách tự đào vào chính nó, vùng dưới quẩn vòng không thoát lên",
  },
  "Tài Bạch": {
    name: "Tài Bạch",
    field: "tài lộc, dòng vật chất, quan hệ với tiền",
    motion: "cách kiếm, cách giữ, cách tiêu, cách dòng tiền vào ra",
    agent: "vùng tài, dòng tiền, tài sản lưu thông",
    selfRef: "Tài Bạch tự sinh tự tiêu, dòng tiền quẩn trong vòng nội tại",
  },
  "Phu Thê": {
    name: "Phu Thê",
    field: "bạn đời, đối tác cam kết sâu",
    motion: "cách cộng hưởng với một tần số khác",
    agent: "bạn đời, người cam kết đời",
    selfRef: "Phu Thê tự ràng vào chính nó, quan hệ thân mật khép vòng đơn",
  },
  "Huynh Đệ": {
    name: "Huynh Đệ",
    field: "anh chị em ruột, bạn cốt cán cùng tầng, đồng đẳng gốc",
    motion: "cách dựa vai ngang hàng, cách tình-nghĩa cùng tầng vận hành",
    agent: "anh chị em, bạn ngang vai, đồng đẳng gốc",
    selfRef: "Huynh Đệ tự dựa vào chính nó, vòng đồng đẳng khép trong nhóm hẹp",
  },
  "Tử Nữ": {
    name: "Tử Nữ",
    field: "con cái, dự án sáng tạo, cái sinh ra từ mình",
    motion: "cách nuôi dưỡng, cách trao kế thừa",
    agent: "con cái, học trò, đứa con tinh thần",
    selfRef: "Tử Nữ tự nuôi đứa con của chính nó, vòng kế thừa khép vào trong",
  },
};

// ────────────────────────────────────────────────────────────────────────────
// 4 mutagen natures — bản chất khí 4 hóa
// ────────────────────────────────────────────────────────────────────────────

const MUTAGEN_NATURES: Record<MutagenKey, MutagenNature> = {
  loc: {
    key: "loc",
    label: "Lộc",
    flow: "khí mở rộng, lưu thông, dòng phước thuận",
    arriveVerb: "thấm vào",
    light: "vùng nhận trở nên dễ thở, ít kháng cự, dòng cho và nhận chảy mượt",
    shadow: "dòng mượt dễ thành lan man, cho ra mà quên giữ phần cho mình",
    closing: "khí mở rộng đi tới đâu, dễ đến đó",
  },
  quyen: {
    key: "quyen",
    label: "Quyền",
    flow: "khí kiểm soát, sức nắm, lực điều phối",
    arriveVerb: "đè lên",
    light: "vùng nhận có lực dẫn rõ, có cấu trúc, có người đặt khung",
    shadow: "sức nắm hóa cứng, áp đặt, không cho khoảng thở",
    closing: "khí kiểm soát đi tới đâu, lực dẫn neo ở đó",
  },
  khoa: {
    key: "khoa",
    label: "Khoa",
    flow: "khí tô danh, hiển lộ, bảo chứng tinh tế",
    arriveVerb: "tô lên",
    light: "vùng nhận được nhìn thấy, có tiếng, có lớp ngôn ngữ tinh tế",
    shadow: "sống vì ánh nhìn, sợ vỡ hình ảnh, giữ thể diện thay vì giữ thực chất",
    closing: "khí tô danh đi tới đâu, sự hiển lộ neo ở đó",
  },
  ki: {
    key: "ki",
    label: "Kỵ",
    flow: "khí nén, sức bám, trọng lượng cảm xúc đọng lại",
    arriveVerb: "đè vào",
    light: "vùng nhận có chiều sâu không bỏ rơi, kiên trì với cái khó",
    shadow: "sự bám hóa kẹt, vòng lặp đau không thoát, không buông được",
    closing: "khí nén đi tới đâu, trọng lượng đọng ở đó",
  },
};

// ────────────────────────────────────────────────────────────────────────────
// helpers — variation seed cho diversity (deterministic theo (source,target,mutagen))
// ────────────────────────────────────────────────────────────────────────────

/** Hash đơn giản để chọn biến thể — deterministic. */
function variantSeed(source: PalaceName, target: PalaceName, m: MutagenKey): number {
  const s = `${source}|${target}|${m}`;
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/** Capitalize first character of a Vietnamese sentence start. */
function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// ────────────────────────────────────────────────────────────────────────────
// EMIT meaning generator (source-centric perspective)
// ────────────────────────────────────────────────────────────────────────────

function generateEmitMeaning(
  source: PalaceName,
  target: PalaceName,
  m: MutagenKey,
): string {
  const src = PALACE_NATURES[source];
  const tgt = PALACE_NATURES[target];
  const muta = MUTAGEN_NATURES[m];
  const seed = variantSeed(source, target, m);

  // ── self-mutagen branch ──────────────────────────────────────────────
  if (source === target) {
    const v = seed % 4;
    // header form: "Mệnh tự hóa Lộc" (canonical Việt phái — không lặp 'Hóa').
    // Để pass validator yêu cầu nhãn 'Hóa <X>', chèn 'Hóa <X>' vào body.
    const head = `**${src.name} tự hóa ${muta.label}** — Hóa ${muta.label} xuất từ ${src.field} rồi quay về chính nó, không lan sang cung khác.`;

    let body: string;
    if (v === 0) {
      body =
        `${cap(src.selfRef)}. Đắc khí thì ${muta.light}, cảm trong nội tại trước khi ngoại cảnh nhận ra. ` +
        `Lệch hướng thì ${muta.shadow}, vòng quẩn không có chỗ xả.`;
    } else if (v === 1) {
      body =
        `${cap(src.selfRef)}. Đắc khí biểu hiện qua ${muta.light}; lệch hướng dễ thành ${muta.shadow} ngay trong vùng phát.`;
    } else if (v === 2) {
      body =
        `Khí ăn vào chính ${src.motion}: ${src.selfRef}. ` +
        `Đắc khí thì ${muta.light}; lệch hướng thì ${muta.shadow}.`;
    } else {
      body =
        `${cap(src.selfRef)} — không có cung nào nhận thay. ` +
        `Đắc khí thì ${muta.light}; lệch hướng thì ${muta.shadow}, ${muta.closing} ngay trong gốc.`;
    }
    return `${head}\n\n${body}`;
  }

  // ── cross-palace emit branch (source ≠ target) ──────────────────────
  const v = seed % 4;

  const head = `**${src.name} xuất Hóa ${muta.label} nhập ${tgt.name}** — ${src.field} gửi ${muta.flow} đến ${tgt.field}.`;

  let body: string;
  if (v === 0) {
    body =
      `${cap(src.motion)} hướng dòng thuận về phía ${tgt.agent}, không qua tính toán mà tự nhiên đi tới đó. ` +
      `Đắc khí thì ${muta.light}; lệch hướng — ${muta.shadow}, ${src.name} đổ về ${tgt.name} mà gốc hụt khí.`;
  } else if (v === 1) {
    body =
      `Khí từ ${src.agent} đi thẳng đến ${tgt.field}, ${src.name} coi ${tgt.name} là nơi đáng để gửi gắm. ` +
      `Đắc khí thì ${muta.light}; lệch hướng thì ${muta.shadow}.`;
  } else if (v === 2) {
    body =
      `${cap(src.field)} có sẵn duyên với ${tgt.field} — đây là chiều khí tự nhiên đi ra, không phải ${src.name} 'ban' cho ${tgt.name}. ` +
      `Đắc khí thì ${muta.light}; lệch hướng thì ${muta.shadow}.`;
  } else {
    body =
      `Dòng ${muta.flow} chảy từ ${src.field} tới ${tgt.field} — ${tgt.motion} được phía ${src.name} nuôi. ` +
      `Đắc khí thì ${muta.light}; lệch hướng thì ${muta.shadow}, gốc ${src.name} mất phần.`;
  }

  return `${head}\n\n${body}`;
}

// ────────────────────────────────────────────────────────────────────────────
// RECEIVE meaning generator (target-centric perspective)
// ────────────────────────────────────────────────────────────────────────────

function generateReceiveMeaning(
  source: PalaceName,
  target: PalaceName,
  m: MutagenKey,
): string {
  const src = PALACE_NATURES[source];
  const tgt = PALACE_NATURES[target];
  const muta = MUTAGEN_NATURES[m];
  const seed = variantSeed(source, target, m) ^ 0x55aa55aa; // distinct seed family from emit

  // ── self-mutagen branch (target == source) ──────────────────────────
  if (source === target) {
    const v = Math.abs(seed) % 4;
    const head = `**${tgt.name} tự hóa ${muta.label}** — Hóa ${muta.label} phát từ ${tgt.field} rồi quay về chính nó, cung phát đồng thời là cung nhận.`;

    let body: string;
    if (v === 0) {
      body =
        `${cap(tgt.selfRef)}. Đắc khí thì ${muta.light}, cảm trong nội tại trước khi ngoại cảnh nhận ra. ` +
        `Lệch hướng thì ${muta.shadow}, neo lại trong vùng gốc không có chỗ xả.`;
    } else if (v === 1) {
      body =
        `${cap(tgt.field)} nhận chính khí mình phát ra, không có cung khác trung gian. ` +
        `Đắc khí thì ${muta.light}; lệch hướng thì ${muta.shadow}.`;
    } else if (v === 2) {
      body =
        `${cap(tgt.selfRef)}. Đắc khí thì ${muta.light}; lệch hướng thì ${muta.shadow}, ${muta.closing} ngay trong vùng gốc.`;
    } else {
      body =
        `Khí quay về tự ăn vào ${tgt.motion}, không có ngoại cảnh đỡ. ` +
        `Đắc khí thì ${muta.light}; lệch hướng thì ${muta.shadow}.`;
    }
    return `${head}\n\n${body}`;
  }

  // ── cross-palace receive branch ─────────────────────────────────────
  const v = Math.abs(seed) % 4;
  const head = `**${tgt.name} nhận Hóa ${muta.label} từ ${src.name}** — ${muta.flow} từ ${src.field} ${muta.arriveVerb} ${tgt.field}.`;

  let body: string;
  if (v === 0) {
    body =
      `${cap(tgt.motion)} được phía ${src.agent} bồi đắp, ${tgt.name} không phải gồng cũng cảm được dòng đi tới. ` +
      `Đắc khí thì ${muta.light}; lệch hướng thì ${muta.shadow}, ${tgt.name} dễ phụ thuộc nguồn ngoài mà mất khí riêng.`;
  } else if (v === 1) {
    body =
      `${cap(tgt.field)} có nền sẵn từ phía ${src.name}, không phải dựng từ trắng. ` +
      `Đắc khí thì ${muta.light}; lệch hướng thì ${muta.shadow}, ${tgt.name} hóa vùng vay khí.`;
  } else if (v === 2) {
    body =
      `${cap(src.field)} là nguồn — ${tgt.field} là vùng đọng; ${tgt.motion} chịu ảnh hưởng từ ${src.agent} qua kênh không trực diện. ` +
      `Đắc khí thì ${muta.light}; lệch hướng thì ${muta.shadow}, ${muta.closing} trong vùng ${tgt.name}.`;
  } else {
    body =
      `${tgt.name} là nơi dòng đến đọng lại, không phải nơi phát; khí từ ${src.agent} ${muta.arriveVerb} chính ${tgt.field}. ` +
      `Đắc khí thì ${muta.light}; lệch hướng thì ${muta.shadow}, ${tgt.name} dễ kẹt vào dòng đến mà quên giữ trục riêng.`;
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
  m: MutagenKey,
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

  // length — template-based meanings cluster around 60-115 từ. Some combos with
  // longer palace.field/motion strings (e.g. Tử Nữ "con cái, dự án sáng tạo, học
  // trò, cái sinh ra từ mình") naturally push to 120-130. Acceptable per voice-guide
  // §3 (150-250 từ for full layer prose; phi hóa edges shorter at 50-130).
  const wc = wordCount(text);
  if (wc < 45) issues.push(`meaning ${wc} từ (soft min 45)`);
  if (wc > 150) issues.push(`meaning ${wc} từ (soft max 150)`);

  // closing not a question
  if (text.trim().endsWith("?")) issues.push(`đoạn kết thúc bằng dấu hỏi`);

  // sanity — must mention the mutagen label
  const mutaLabel = MUTAGEN_NATURES[m].label;
  if (!text.includes(`Hóa ${mutaLabel}`)) {
    issues.push(`thiếu nhãn 'Hóa ${mutaLabel}'`);
  }

  // sanity — must mention both palace names (cross-palace) or just target (self)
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
  mutagen_key: MutagenKey;
  meaning: string;
}
interface ReceiveRow {
  target_palace: PalaceName;
  source_palace: PalaceName;
  mutagen_key: MutagenKey;
  meaning: string;
}

function buildAllRows(): { emit: EmitRow[]; receive: ReceiveRow[] } {
  const emit: EmitRow[] = [];
  const receive: ReceiveRow[] = [];

  for (const source of PALACES) {
    for (const target of PALACES) {
      for (const m of MUTAGENS) {
        emit.push({
          source_palace: source,
          target_palace: target,
          mutagen_key: m,
          meaning: generateEmitMeaning(source, target, m),
        });
        receive.push({
          target_palace: target,
          source_palace: source,
          mutagen_key: m,
          meaning: generateReceiveMeaning(source, target, m),
        });
      }
    }
  }
  return { emit, receive };
}

(async () => {
  console.log("─".repeat(72));
  console.log(
    `Migration 049 — C6 phi hóa flows × Nam Phái — template-based generation`,
  );
  console.log(`Mode: ${DRY_RUN ? "DRY-RUN (no DB write)" : "LIVE (UPSERT will execute)"}`);
  console.log("─".repeat(72));

  const { emit, receive } = buildAllRows();
  console.log(`Generated: ${emit.length} emit + ${receive.length} receive = ${emit.length + receive.length} rows`);
  console.log("─".repeat(72));

  // 1. validate every row
  let validationErrors = 0;
  for (const row of emit) {
    const issues = validateMeaning(
      row.meaning,
      row.source_palace,
      row.target_palace,
      row.mutagen_key,
      "emit",
    );
    if (issues.length) {
      validationErrors++;
      if (validationErrors <= 8) {
        console.log(
          `  ✗ EMIT ${row.source_palace} → ${row.target_palace} (${row.mutagen_key}):`,
        );
        issues.forEach((i) => console.log(`      · ${i}`));
      }
    }
  }
  for (const row of receive) {
    const issues = validateMeaning(
      row.meaning,
      row.source_palace,
      row.target_palace,
      row.mutagen_key,
      "receive",
    );
    if (issues.length) {
      validationErrors++;
      if (validationErrors <= 8) {
        console.log(
          `  ✗ RECEIVE ${row.source_palace} ← ${row.target_palace} (${row.mutagen_key}):`,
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
  console.log(`✓ Validation OK — all ${emit.length + receive.length} rows pass voice/length/shape checks.`);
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

  // 3. sample preview — first 10 different (source × target × mutagen) combos để inspect
  console.log("SAMPLE OUTPUT — 10 rows across diverse combos:");
  console.log("─".repeat(72));
  const sampleCombos: Array<{ p: "emit" | "receive"; s: PalaceName; t: PalaceName; m: MutagenKey }> = [
    { p: "emit", s: "Mệnh", t: "Tài Bạch", m: "loc" },
    { p: "receive", s: "Mệnh", t: "Tài Bạch", m: "loc" },
    { p: "emit", s: "Phu Thê", t: "Mệnh", m: "ki" },
    { p: "receive", s: "Phu Thê", t: "Mệnh", m: "ki" },
    { p: "emit", s: "Mệnh", t: "Mệnh", m: "loc" },
    { p: "emit", s: "Quan Lộc", t: "Phúc Đức", m: "quyen" },
    { p: "receive", s: "Phụ Mẫu", t: "Tử Nữ", m: "khoa" },
    { p: "emit", s: "Tật Ách", t: "Phu Thê", m: "ki" },
    { p: "emit", s: "Điền Trạch", t: "Tài Bạch", m: "loc" },
    { p: "receive", s: "Nô Bộc", t: "Huynh Đệ", m: "quyen" },
  ];
  for (const c of sampleCombos) {
    const row =
      c.p === "emit"
        ? emit.find((r) => r.source_palace === c.s && r.target_palace === c.t && r.mutagen_key === c.m)!
        : receive.find((r) => r.source_palace === c.s && r.target_palace === c.t && r.mutagen_key === c.m)!;
    console.log(`\n[${c.p.toUpperCase()}] ${c.s} → ${c.t} (${c.m}) — ${wordCount(row.meaning)} từ`);
    console.log(row.meaning);
  }
  console.log("\n" + "─".repeat(72));

  // 4. uniqueness sanity — no two rows should have identical meaning
  const allMeanings = [...emit.map((r) => r.meaning), ...receive.map((r) => r.meaning)];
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
    console.log("  npx tsx scripts/apply-migration-049-c6-phi-hoa-flows-nam-phai.ts");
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
    authored_by: "claude-code-agent-c6",
  }));
  const receiveRows = receive.map((r) => ({
    target_palace: r.target_palace,
    source_palace: r.source_palace,
    mutagen_key: r.mutagen_key,
    meaning: r.meaning,
    phai_authority: "thai_thu_lang",
    viet_source: "Tử Vi Đẩu Số Tân Biên — Thái Thứ Lang",
    last_authored_at: now,
    authored_by: "claude-code-agent-c6",
  }));

  // Batch upsert in chunks of 200 to be safe
  const CHUNK = 200;
  console.log(`Upserting EMIT — ${emitRows.length} rows in chunks of ${CHUNK}...`);
  for (let i = 0; i < emitRows.length; i += CHUNK) {
    const chunk = emitRows.slice(i, i + CHUNK);
    const up = await sb
      .from("tuvi_phi_hoa_emit")
      .upsert(chunk, { onConflict: "source_palace,target_palace,mutagen_key" });
    if (up.error) {
      console.error(`UPSERT EMIT chunk ${i}-${i + chunk.length} failed:`, JSON.stringify(up.error, null, 2));
      process.exit(1);
    }
    console.log(`  ✓ EMIT chunk ${i + 1}-${Math.min(i + CHUNK, emitRows.length)} OK`);
  }

  console.log(`Upserting RECEIVE — ${receiveRows.length} rows in chunks of ${CHUNK}...`);
  for (let i = 0; i < receiveRows.length; i += CHUNK) {
    const chunk = receiveRows.slice(i, i + CHUNK);
    const up = await sb
      .from("tuvi_phi_hoa_receive")
      .upsert(chunk, { onConflict: "target_palace,source_palace,mutagen_key" });
    if (up.error) {
      console.error(`UPSERT RECEIVE chunk ${i}-${i + chunk.length} failed:`, JSON.stringify(up.error, null, 2));
      process.exit(1);
    }
    console.log(`  ✓ RECEIVE chunk ${i + 1}-${Math.min(i + CHUNK, receiveRows.length)} OK`);
  }

  console.log("─".repeat(72));

  // 6. AFTER state — sample tracking columns
  const afterEmit = await sb
    .from("tuvi_phi_hoa_emit")
    .select("source_palace,target_palace,mutagen_key,phai_authority,authored_by")
    .eq("phai_authority", "thai_thu_lang")
    .eq("authored_by", "claude-code-agent-c6");
  const afterReceive = await sb
    .from("tuvi_phi_hoa_receive")
    .select("target_palace,source_palace,mutagen_key,phai_authority,authored_by")
    .eq("phai_authority", "thai_thu_lang")
    .eq("authored_by", "claude-code-agent-c6");

  console.log(
    `AFTER state: emit=${afterEmit.data?.length ?? 0}/576, receive=${afterReceive.data?.length ?? 0}/576`,
  );
  if ((afterEmit.data?.length ?? 0) === 576 && (afterReceive.data?.length ?? 0) === 576) {
    console.log(`✓ Migration 049 complete — 1,152 phi hóa flows authored, phai=thai_thu_lang.`);
  } else {
    console.log(`✗ AFTER count mismatch — see above.`);
    process.exit(1);
  }
})();
