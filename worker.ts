/**
 * Entry Worker tuỳ chỉnh (wrangler.jsonc "main"): bọc Worker do OpenNext sinh ra (.open-next/worker.js) để export thêm
 * Durable Object của app. Phải chạy `opennextjs-cloudflare build` trước (npm run deploy / preview đã làm).
 */
// @ts-ignore — tệp sinh ra lúc build
import { default as handler } from "./.open-next/worker.js";

import { routeBase } from "./src/lib/legacy-base";

/** Metadata .well-known kiểu chèn path (RFC 8414 / 9728) và địa chỉ cũ /iztro: xem src/lib/legacy-base.ts. */
export default {
  fetch(request, env, ctx) {
    const next = routeBase(request, "/story");
    return next instanceof Response ? next : handler.fetch(next, env, ctx);
  },
} satisfies ExportedHandler<CloudflareEnv>;

// Durable Object có sẵn của OpenNext (không dùng nhưng giữ export như tệp gốc).
// @ts-ignore — tệp sinh ra lúc build
export { DOQueueHandler, DOShardedTagCache, BucketCachePurge } from "./.open-next/worker.js";

// Job luận giải chạy nền (tải lại trang không mất bài đang viết).
export { LlmJob } from "./src/lib/server/llm-job/durable-object";
