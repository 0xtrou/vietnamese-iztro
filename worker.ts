/**
 * Worker tuỳ chỉnh bọc OpenNext: cache HTML công khai ở edge bằng Cache API (`caches.default`) để phần lớn request
 * KHÔNG chạy SSR (gói Free: CPU 10ms/request). Logic quyết định nằm ở src/lib/edge-cache/policy.ts (có unit test).
 *
 * - Trúng cache: không nạp bundle Next (import động bên dưới chỉ chạy khi MISS / BYPASS).
 * - Lá số: mỗi request đọc 1 dòng D1 (`is_public` + `updated_at`), updated_at nằm trong khoá cache → sửa lá số hay
 *   đổi riêng tư / công khai có hiệu lực ngay, không cần purge. Không phải lá số public → không cache.
 * - Khoá gồm id phiên bản worker (binding CF_VERSION_METADATA) → mỗi lần deploy là cache mới.
 * - Header phản hồi `x-edge-cache`: HIT | MISS | BYPASS (kèm `x-edge-cache-reason` khi BYPASS).
 * Cache API chỉ có tác dụng trên domain tuỳ chỉnh (không phải *.workers.dev).
 */
import { decideRequest, edgeCacheKey, isCacheableResponse } from "./src/lib/edge-cache/policy";

interface D1Like {
  prepare(sql: string): { bind(...v: unknown[]): { first<T>(): Promise<T | null> } };
}
interface Env {
  DB?: D1Like;
  CF_VERSION_METADATA?: { id?: string };
  EDGE_CACHE?: string; // "off" để tắt (khẩn cấp)
  [k: string]: unknown;
}
interface Ctx {
  waitUntil(p: Promise<unknown>): void;
  passThroughOnException?(): void;
}

async function origin(request: Request, env: Env, ctx: Ctx): Promise<Response> {
  // @ts-ignore — sinh bởi `opennextjs-cloudflare build`
  const mod = await import("./.open-next/worker.js");
  return mod.default.fetch(request, env, ctx);
}

function tag(res: Response, state: string, reason?: string): Response {
  const out = new Response(res.body, res);
  out.headers.set("x-edge-cache", state);
  if (reason) out.headers.set("x-edge-cache-reason", reason);
  return out;
}

function cacheStore(): Cache | null {
  try {
    return (globalThis as unknown as { caches?: { default?: Cache } }).caches?.default ?? null;
  } catch {
    return null;
  }
}

export default {
  async fetch(request: Request, env: Env, ctx: Ctx): Promise<Response> {
    const d = env.EDGE_CACHE === "off" ? ({ cacheable: false, reason: "off" } as const) : decideRequest(request);
    const cache = d.cacheable ? cacheStore() : null;
    if (!d.cacheable || !cache) {
      const res = await origin(request, env, ctx);
      return d.cacheable ? res : tag(res, "BYPASS", d.reason);
    }

    // Lá số: phải public; updated_at vào khoá.
    let chartVersion: string | null = null;
    if (d.route.kind === "chart") {
      try {
        const row = await env.DB?.prepare("select updated_at from charts where id = ?1 and is_public = 1").bind(d.route.chartId).first<{ updated_at: string }>();
        if (!row) return tag(await origin(request, env, ctx), "BYPASS", "chart-not-public");
        chartVersion = String(row.updated_at);
      } catch {
        return tag(await origin(request, env, ctx), "BYPASS", "chart-lookup-failed");
      }
    }

    const key = new Request(edgeCacheKey(env.CF_VERSION_METADATA?.id ?? "dev", d.route, d.pathname, chartVersion));
    try {
      const hit = await cache.match(key);
      if (hit) {
        const out = new Response(hit.body, hit);
        out.headers.set("Cache-Control", "public, max-age=0, must-revalidate");
        out.headers.set("x-edge-cache", "HIT");
        return out;
      }
    } catch {
      // cache lỗi → coi như MISS
    }

    const res = await origin(request, env, ctx);
    if (!isCacheableResponse(res)) return tag(res, "BYPASS", "response");

    const stored = new Response(res.clone().body, res);
    stored.headers.set("Cache-Control", `public, s-maxage=${d.route.ttl}`);
    stored.headers.delete("vary");
    stored.headers.delete("x-edge-cache");
    ctx.waitUntil(cache.put(key, stored).catch(() => {}));

    const out = tag(res, "MISS");
    out.headers.set("Cache-Control", "public, max-age=0, must-revalidate");
    return out;
  },
};
