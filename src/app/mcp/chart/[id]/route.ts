import { resolveAccess } from "@/lib/server/mcp/access";
import { handleMessage } from "@/lib/server/mcp/jsonrpc";
import { CORS_HEADERS, json, originOf, preflight } from "@/lib/server/mcp/http";

export const dynamic = "force-dynamic";

const MAX_BODY = 64 * 1024;

/**
 * MCP Streamable HTTP, chỉ đọc, từng lá số: POST /mcp/chart/<id>.
 * Stateless — không cấp Mcp-Session-Id; GET (SSE) / DELETE trả 405 theo spec.
 */
export async function POST(req: Request, { params }: { params: { id: string } }) {
  const access = await resolveAccess(req.headers.get("authorization"), params.id, originOf(req));
  if (!access.ok) {
    if (access.status === 404) return json({ error: "Không tìm thấy" }, 404);
    return json({ error: "Cần đăng nhập (Bearer token)" }, 401, { "WWW-Authenticate": access.wwwAuthenticate ?? "Bearer" });
  }

  const raw = await req.text();
  if (raw.length > MAX_BODY) return json({ jsonrpc: "2.0", id: null, error: { code: -32600, message: "Body quá lớn" } }, 413);
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, 400);
  }

  const ctx = { chart: access.chart, principal: access.principal };
  const messages = Array.isArray(body) ? body : [body];
  if (messages.length === 0 || messages.length > 20) return json({ jsonrpc: "2.0", id: null, error: { code: -32600, message: "Invalid Request" } }, 400);

  const responses = [];
  for (const m of messages) {
    const r = await handleMessage(m, ctx);
    if (r) responses.push(r);
  }
  if (responses.length === 0) return new Response(null, { status: 202, headers: CORS_HEADERS });
  return json(Array.isArray(body) ? responses : responses[0]);
}

function notAllowed() {
  return new Response("Method Not Allowed", { status: 405, headers: { Allow: "POST, OPTIONS", ...CORS_HEADERS } });
}
export const GET = notAllowed;
export const DELETE = notAllowed;
export const OPTIONS = preflight;
