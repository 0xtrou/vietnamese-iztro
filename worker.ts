/**
 * Entry Worker tuỳ chỉnh (wrangler.jsonc "main"): bọc Worker do OpenNext sinh ra (.open-next/worker.js) để export thêm
 * Durable Object của app. Phải chạy `opennextjs-cloudflare build` trước (npm run deploy / preview đã làm).
 */
// @ts-ignore — tệp sinh ra lúc build
import { default as handler } from "./.open-next/worker.js";

export default {
  fetch: handler.fetch,
} satisfies ExportedHandler<CloudflareEnv>;

// Durable Object có sẵn của OpenNext (không dùng nhưng giữ export như tệp gốc).
// @ts-ignore — tệp sinh ra lúc build
export { DOQueueHandler, DOShardedTagCache, BucketCachePurge } from "./.open-next/worker.js";

// Job luận giải chạy nền (tải lại trang không mất bài đang viết).
export { LlmJob } from "./src/lib/server/llm-job/durable-object";
