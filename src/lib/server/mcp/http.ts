import { BASE_PATH } from "@/lib/base-path";
import { LEGACY_BASE, LEGACY_HEADER } from "@/lib/legacy-base";

export const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Authorization, Content-Type, Accept, Mcp-Protocol-Version, Mcp-Session-Id",
  "Access-Control-Expose-Headers": "WWW-Authenticate",
  "Access-Control-Max-Age": "86400",
};

export function json(body: unknown, status = 200, extra: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...CORS_HEADERS, ...extra },
  });
}

/**
 * Gốc public của app (origin + basePath, vd https://opensource.solo.engineer/story): issuer OAuth, resource MCP
 * (<gốc>/mcp), endpoint /oauth/* và metadata .well-known đều dựng từ đây.
 * Agent nối từ trước khi đổi địa chỉ (worker.ts đánh dấu bằng LEGACY_HEADER) nhận lại đúng gốc cũ.
 */
export function originOf(req: Request): string {
  return `${new URL(req.url).origin}${req.headers.get(LEGACY_HEADER) ? LEGACY_BASE : BASE_PATH}`;
}

export function preflight(): Response {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

/** Tham số form (x-www-form-urlencoded) hoặc JSON của token / revoke endpoint. */
export async function readParams(req: Request): Promise<Record<string, string>> {
  const ct = req.headers.get("content-type") ?? "";
  const out: Record<string, string> = {};
  if (ct.includes("application/json")) {
    const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    for (const [k, v] of Object.entries(b)) if (typeof v === "string") out[k] = v;
  } else {
    new URLSearchParams(await req.text()).forEach((v, k) => { out[k] = v; });
  }
  return out;
}
