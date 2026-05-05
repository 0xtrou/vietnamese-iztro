import { NextRequest } from "next/server";
import { loadKnowledgeDump, KNOWLEDGE_VERSION } from "@/lib/server/knowledge-db";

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
        "Cache-Control": "private, max-age=300", // 5 min browser cache
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
