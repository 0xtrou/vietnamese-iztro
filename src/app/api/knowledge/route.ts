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
export async function GET(req: NextRequest) {
  const ifNoneMatch = req.headers.get("if-none-match");
  if (ifNoneMatch === KNOWLEDGE_VERSION) {
    return new Response(null, {
      status: 304,
      headers: { ETag: KNOWLEDGE_VERSION },
    });
  }

  try {
    const dump = await loadKnowledgeDump();
    return new Response(JSON.stringify(dump), {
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
