import { NextRequest } from "next/server";
import { loadKnowledgeDump, KNOWLEDGE_VERSION } from "@/lib/server/knowledge-db";
import { KNOWLEDGE_USER_ERROR } from "@/lib/user-facing-errors";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/knowledge
 *
 * Trả full knowledge dump (7 tables). Source of truth: Supabase.
 * Module-scope cache 5 phút server-side để giảm round trip lên DB —
 * client cũng nên cache theo session bằng Context provider.
 *
 * Response shape: KnowledgeDump (xem `src/lib/interpretation/knowledge-types.ts`).
 *
 * Client gửi `If-None-Match: <version>` header để skip body khi version trùng.
 */
let bodyCache: { version: string; body: string } | null = null;
const EDGE_CACHE_URL = `https://knowledge.cache/${KNOWLEDGE_VERSION}`;

function edgeCache(): Cache | null {
  try {
    return (globalThis as unknown as { caches?: { default?: Cache } }).caches?.default ?? null;
  } catch {
    return null;
  }
}

/**
 * Trả BODY dạng stream từ Cache API khi có (không decode / encode lại 1.2MB chuỗi trong isolate — tốn CPU);
 * chỉ lần đầu (cache trống) mới đọc D1 + JSON.stringify rồi ghi cache. Không có Cache API (dev) → giữ chuỗi trong isolate.
 */
async function knowledgeBody(): Promise<BodyInit> {
  if (bodyCache?.version === KNOWLEDGE_VERSION) return bodyCache.body;
  const cache = edgeCache();
  const hit = cache ? await cache.match(EDGE_CACHE_URL).catch(() => undefined) : undefined;
  if (hit?.body) return hit.body;
  const body = JSON.stringify(await loadKnowledgeDump());
  if (cache) {
    await cache
      .put(EDGE_CACHE_URL, new Response(body, { headers: { "Cache-Control": "public, max-age=86400" } }))
      .catch(() => {});
  } else {
    bodyCache = { version: KNOWLEDGE_VERSION, body };
  }
  return body;
}

export async function GET(req: NextRequest) {
  const ifNoneMatch = req.headers.get("if-none-match");
  if (ifNoneMatch === KNOWLEDGE_VERSION) {
    return new Response(null, {
      status: 304,
      headers: { ETag: KNOWLEDGE_VERSION },
    });
  }

  try {
    // Knowledge chỉ đổi khi deploy / seed lại → giữ sẵn chuỗi JSON (~2MB) trong isolate,
    // và trong Cache API của Cloudflare (dùng chung giữa các isolate cùng colo).
    // JSON.stringify + parse lại bộ dump mỗi request tốn ~170ms CPU.
    const body = await knowledgeBody();
    return new Response(body, {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ETag: KNOWLEDGE_VERSION,
        // no-cache: browser PHẢI hỏi server kiểm tra ETag mỗi lần.
        // Server sẽ trả 304 (no body) nếu ETag match → vẫn nhanh, nhưng tránh
        // browser serve stale dump khi shape thay đổi.
        "Cache-Control": "private, no-cache, must-revalidate",
      },
    });
  } catch (err) {
    console.error("[api/knowledge] load failed", err);
    return new Response(JSON.stringify({ error: KNOWLEDGE_USER_ERROR }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
