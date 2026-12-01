/**
 * Job luận giải chạy nền trong Durable Object `LlmJob` (src/lib/server/llm-job/durable-object.ts).
 *
 * Mỗi bài luận (một cacheKey) là một Durable Object, đặt tên theo cacheKey: tải lại trang, đổi tab hay đổi máy
 * đều nối lại đúng job đang chạy (không gọi LLM lần hai, không tốn thêm lượt). Route /api/interpret dựng prompt,
 * giữ quota rồi giao job; job tự gọi LLM trong alarm (tới 15 phút, không phụ thuộc trình duyệt), giữ chữ trong bộ nhớ
 * + kho riêng của object, phát cho mọi trình duyệt đang nối, xong thì ghi cache / audit / nhả quota vào D1.
 * Thiết kế cho gói Cloudflare free: không ghi D1 mỗi giây, trình duyệt nối bằng MỘT luồng (không thăm dò liên tục).
 */

export const UPSTREAM_IDLE_TIMEOUT_MS = 300_000; // 5 phút không có dữ liệu → huỷ
export const UPSTREAM_TOTAL_TIMEOUT_MS = 840_000; // 14 phút — dưới trần 15 phút của alarm Durable Object

/** Giữ lại kết quả trong object bao lâu sau khi xong (để tab mở lại kịp nhận nốt), rồi dọn kho. */
export const JOB_KEEP_AFTER_DONE_MS = 10 * 60_000;

export interface LlmJobStart {
  systemPrompt: string;
  userPrompt: string;
  /** Ghi cache khi xong. */
  cache: {
    enabled: boolean;
    cacheKey: string;
    chartId: string;
    scope: string;
    layer?: string;
    frame?: string;
    branch?: string;
    domain?: string;
    periodKey: string;
    promptVersion: string;
  };
  /** Ghi audit khi xong. */
  audit: {
    enabled: boolean;
    userId: string;
    scope: string;
    layer?: string;
    frame?: string;
    startedAt: number;
  };
  /** Số lượt in_flight route đã giữ — job nhả khi xong / lỗi. */
  quotaSlots: number;
  userId: string;
}

export type LlmJobStatus = "idle" | "running" | "done" | "error";

/** Tên Durable Object cho một bài luận (deterministic theo cacheKey — cacheKey đã gồm chartId). */
export function llmJobName(cacheKey: string): string {
  return `llm:${cacheKey}`;
}
