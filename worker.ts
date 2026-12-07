/**
 * Entry Worker tuỳ chỉnh (wrangler.jsonc "main"): bọc Worker do OpenNext sinh ra (.open-next/worker.js) để export thêm
 * Durable Object của app. Phải chạy `opennextjs-cloudflare build` trước (npm run deploy / preview đã làm).
 */
// @ts-ignore — tệp sinh ra lúc build
import { default as handler } from "./.open-next/worker.js";

/**
 * App sống dưới /iztro nhưng client OAuth/MCP tìm metadata theo kiểu CHÈN path (RFC 8414 / 9728):
 *   /.well-known/oauth-authorization-server/iztro      → issuer https://opensource.solo.engineer/iztro
 *   /.well-known/openid-configuration/iztro            → (MCP spec cho thử cả dạng OIDC)
 *   /.well-known/oauth-protected-resource/iztro/mcp    → resource https://opensource.solo.engineer/iztro/mcp
 * và kiểu NỐI path: /iztro/.well-known/openid-configuration. Các đường này được gắn route riêng tới Worker
 * (wrangler.jsonc) rồi viết lại về route .well-known thật của app dưới basePath.
 */
const BASE = "/iztro";
function rewriteWellKnown(pathname: string): string | null {
  const m = /^\/\.well-known\/(oauth-authorization-server|openid-configuration|oauth-protected-resource)\/iztro(\/.*)?$/.exec(pathname);
  if (m) {
    const kind = m[1] === "oauth-protected-resource" ? m[1] : "oauth-authorization-server";
    return `${BASE}/.well-known/${kind}${m[1] === "oauth-protected-resource" ? (m[2] ?? "") : ""}`;
  }
  if (pathname === `${BASE}/.well-known/openid-configuration`) return `${BASE}/.well-known/oauth-authorization-server`;
  return null;
}

export default {
  fetch(request, env, ctx) {
    const url = new URL(request.url);
    const target = rewriteWellKnown(url.pathname);
    if (target) {
      url.pathname = target;
      request = new Request(url, request);
    }
    return handler.fetch(request, env, ctx);
  },
} satisfies ExportedHandler<CloudflareEnv>;

// Durable Object có sẵn của OpenNext (không dùng nhưng giữ export như tệp gốc).
// @ts-ignore — tệp sinh ra lúc build
export { DOQueueHandler, DOShardedTagCache, BucketCachePurge } from "./.open-next/worker.js";

// Job luận giải chạy nền (tải lại trang không mất bài đang viết).
export { LlmJob } from "./src/lib/server/llm-job/durable-object";
