import { json, preflight, readParams } from "@/lib/server/mcp/http";
import { authenticateClient, parseBasicAuth, revokeToken } from "@/lib/server/mcp/oauth";

export const dynamic = "force-dynamic";

/** RFC 7009 — client tự thu hồi token của mình (vd khi người dùng ngắt connector). */
export async function POST(req: Request) {
  const p = await readParams(req);
  const client = await authenticateClient({ clientId: p.client_id, clientSecret: p.client_secret, basic: parseBasicAuth(req.headers.get("authorization")) });
  if (!client) return json({ error: "invalid_client" }, 401);
  await revokeToken(p.token ?? "", client.client_id);
  return new Response(null, { status: 200, headers: { "Cache-Control": "no-store" } });
}
export const OPTIONS = preflight;
