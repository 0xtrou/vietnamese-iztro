"use server";

/**
 * HỢP ĐỒNG: liệt kê các bản luận giải LLM đã lưu (llm_cache) của một lá số. CHỈ chủ lá số.
 * Người khác / chưa đăng nhập → null. Agent "Readings" thay thân, KHÔNG đổi chữ ký.
 */

export interface SavedReadingRef {
  /** scope của llm_cache: palace-synthesis | overview-synthesis | chart-frame-synthesis | period-synthesis | star | palace | overview */
  scope: string;
  layer: string | null;
  frame: string | null;
  branch: string | null;
  /** overview domain, hoặc tên sao với scope "star" */
  domain: string | null;
  /** `${periodKind}:${period.label}` */
  periodKey: string | null;
  createdAt: string;
}

export async function listSavedReadings(chartId: string): Promise<SavedReadingRef[] | null> {
  void chartId;
  return null;
}
