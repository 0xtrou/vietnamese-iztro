import { formatWeight } from "../src/lib/can-xuong";
import type { CanXuongSeedInterpretation } from "../src/lib/can-xuong-interpretation";

export const EXPECTED_MIN_TOTAL_CHI = 21;
export const EXPECTED_MAX_TOTAL_CHI = 71;
export const EXPECTED_CAN_XUONG_ROW_COUNT = EXPECTED_MAX_TOTAL_CHI - EXPECTED_MIN_TOTAL_CHI + 1;

const USER_FIELDS = [
  "weight_label_vi",
  "band_label_vi",
  "observation_text",
  "light_side",
  "shadow_side",
  "observation_hint",
  "safety_note",
] as const;

const BANNED_PATTERNS: Array<{ pattern: RegExp; label: string }> = [
  { pattern: /chắc chắn/i, label: "chắc chắn" },
  { pattern: /nhất định/i, label: "nhất định" },
  { pattern: /ắt sẽ/i, label: "ắt sẽ" },
  { pattern: /tất sẽ/i, label: "tất sẽ" },
  { pattern: /sẽ giàu/i, label: "sẽ giàu" },
  { pattern: /sẽ nghèo/i, label: "sẽ nghèo" },
  { pattern: /sẽ phú quý/i, label: "sẽ phú quý" },
  { pattern: /về sau sẽ/i, label: "về sau sẽ" },
  { pattern: /tuổi già sẽ/i, label: "tuổi già sẽ" },
  { pattern: /mệnh đã an bài/i, label: "mệnh đã an bài" },
  { pattern: /phú quý/i, label: "phú quý" },
  { pattern: /giàu sang/i, label: "giàu sang" },
  { pattern: /nghèo khổ/i, label: "nghèo khổ" },
  { pattern: /bần tiện/i, label: "bần tiện" },
  { pattern: /số tốt/i, label: "số tốt" },
  { pattern: /số xấu/i, label: "số xấu" },
  { pattern: /cân lượng đẹp/i, label: "cân lượng đẹp" },
  { pattern: /khắc cha mẹ/i, label: "khắc cha mẹ" },
  { pattern: /khắc vợ/i, label: "khắc vợ" },
  { pattern: /khắc chồng/i, label: "khắc chồng" },
  { pattern: /khắc con/i, label: "khắc con" },
  { pattern: /yểu mệnh/i, label: "yểu mệnh" },
  { pattern: /bạo tử/i, label: "bạo tử" },
  { pattern: /giải hạn/i, label: "giải hạn" },
  { pattern: /cải số/i, label: "cải số" },
  { pattern: /đổi vận/i, label: "đổi vận" },
  { pattern: /kích tài/i, label: "kích tài" },
  { pattern: /khung phản chiếu/i, label: "khung phản chiếu" },
  { pattern: /fortune|destiny|energy|vibe|focus|layer/i, label: "English code-switching" },
];

const ALLOWED_BANDS = new Set(["very_low", "low", "average", "high", "very_high"]);
const ALLOWED_CONFIDENCE = new Set(["low", "medium", "high"]);

export function validateCanXuongRows(rows: CanXuongSeedInterpretation[]): string[] {
  const errors: string[] = [];
  if (rows.length !== EXPECTED_CAN_XUONG_ROW_COUNT) {
    errors.push(`Expected ${EXPECTED_CAN_XUONG_ROW_COUNT} rows, got ${rows.length}.`);
  }

  const seen = new Set<number>();
  for (const row of rows) {
    const prefix = `[${row.total_chi}]`;
    if (!Number.isInteger(row.total_chi)) errors.push(`${prefix} total_chi must be an integer.`);
    if (row.total_chi < EXPECTED_MIN_TOTAL_CHI || row.total_chi > EXPECTED_MAX_TOTAL_CHI) {
      errors.push(`${prefix} total_chi outside expected range ${EXPECTED_MIN_TOTAL_CHI}..${EXPECTED_MAX_TOTAL_CHI}.`);
    }
    if (seen.has(row.total_chi)) errors.push(`${prefix} duplicate total_chi.`);
    seen.add(row.total_chi);

    if (row.weight_label_vi !== formatWeight(row.total_chi)) {
      errors.push(`${prefix} weight_label_vi must be ${formatWeight(row.total_chi)}, got ${row.weight_label_vi}.`);
    }
    if (row.liang_decimal !== Number((row.total_chi / 10).toFixed(1))) {
      errors.push(`${prefix} liang_decimal mismatch.`);
    }
    if (!ALLOWED_BANDS.has(row.band)) errors.push(`${prefix} invalid band ${row.band}.`);
    if (!ALLOWED_CONFIDENCE.has(row.source_confidence)) errors.push(`${prefix} invalid source_confidence ${row.source_confidence}.`);
    if (!row.themes.length) errors.push(`${prefix} themes must be non-empty.`);
    if (!row.traditional_keywords.length) errors.push(`${prefix} traditional_keywords must be non-empty.`);
    if (!row.citations.length) errors.push(`${prefix} citations must be non-empty.`);
    if (!row.table_version) errors.push(`${prefix} table_version is required.`);
    if (!row.content_version) errors.push(`${prefix} content_version is required.`);
    if (row.approved_at && !row.approved_by) errors.push(`${prefix} approved_by is required when approved_at is set.`);

    for (const field of USER_FIELDS) {
      const value = String(row[field] ?? "").trim();
      if (!value) errors.push(`${prefix} ${field} is required.`);
      for (const banned of BANNED_PATTERNS) {
        if (banned.pattern.test(value)) errors.push(`${prefix} ${field} contains banned phrase: ${banned.label}.`);
      }
    }

    if (row.observation_text.length < 500 || row.observation_text.length > 1200) {
      errors.push(`${prefix} observation_text length ${row.observation_text.length} outside 500..1200.`);
    }
    if (row.light_side.length < 150 || row.light_side.length > 600) {
      errors.push(`${prefix} light_side length ${row.light_side.length} outside 150..600.`);
    }
    if (row.shadow_side.length < 150 || row.shadow_side.length > 600) {
      errors.push(`${prefix} shadow_side length ${row.shadow_side.length} outside 150..600.`);
    }
    if (row.observation_hint.length < 80 || row.observation_hint.length > 300) {
      errors.push(`${prefix} observation_hint length ${row.observation_hint.length} outside 80..300.`);
    }
    if (row.observation_text.trim().endsWith("?")) {
      errors.push(`${prefix} observation_text must end declaratively, not with a question.`);
    }
    if (row.traditional_motif && row.observation_text.includes(row.traditional_motif)) {
      errors.push(`${prefix} observation_text must not render raw traditional_motif verbatim.`);
    }
  }

  for (let total = EXPECTED_MIN_TOTAL_CHI; total <= EXPECTED_MAX_TOTAL_CHI; total += 1) {
    if (!seen.has(total)) errors.push(`Missing total_chi ${total}.`);
  }

  return errors;
}

export function assertValidCanXuongRows(rows: CanXuongSeedInterpretation[]): void {
  const errors = validateCanXuongRows(rows);
  if (errors.length > 0) {
    throw new Error(`Invalid Cân xương rows:\n${errors.map((e) => `- ${e}`).join("\n")}`);
  }
}
