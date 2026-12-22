import type { CanXuongResult } from "./can-xuong";

export type CanXuongBand = "very_low" | "low" | "average" | "high" | "very_high";

export interface CanXuongPublicInterpretation {
  total_chi: number;
  weight_label_vi: string;
  weight_label_zh: string | null;
  liang_decimal: number;
  band: CanXuongBand;
  band_label_vi: string;
  themes: string[];
  observation_text: string;
  light_side: string;
  shadow_side: string;
  observation_hint: string;
  safety_note: string;
  table_version: string;
  content_version: string;
}

/** Bài ca cổ bốn câu của một mức cân lượng; mỗi mức có bài nam và bài nữ. */
export interface CanXuongPoem {
  total_chi: number;
  gender: "male" | "female";
  lines_han_viet: string[];
  lines_vi: string[];
  summary_vi: string;
  /** Dị bản đáng kể (bản chép khác câu / đổi chỗ), null khi các nguồn khớp. */
  variant_note: string | null;
}

/** Mọi thứ cần để đọc Cân xương của một người (trang, MCP, prompt). */
export interface CanXuongReading {
  result: CanXuongResult;
  poem: CanXuongPoem | null;
  interpretation: CanXuongPublicInterpretation | null;
}

export interface CanXuongSeedInterpretation extends CanXuongPublicInterpretation {
  source_summary: string;
  traditional_note: string;
  traditional_motif: string;
  traditional_keywords: string[];
  citations: Array<{ source: string; url?: string; note?: string }>;
  source_confidence: "low" | "medium" | "high";
  authored_by: string;
  approved_by?: string | null;
  approved_at?: string | null;
}
