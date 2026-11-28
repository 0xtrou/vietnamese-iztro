import { json, preflight } from "@/lib/server/mcp/http";
import { registerClient } from "@/lib/server/mcp/oauth";

export const dynamic = "force-dynamic";

/** RFC 7591 — đăng ký client động (public client + PKCE). */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return json({ error: "invalid_client_metadata", error_description: "Body không phải JSON" }, 400);
  }
  const r = await registerClient(body);
  if ("error" in r) return json({ error: r.error, error_description: r.description }, 400);
  return json(
    {
      client_id: r.client.client_id,
      client_id_issued_at: Math.floor(Date.now() / 1000),
      client_name: r.client.client_name,
      redirect_uris: r.client.redirect_uris,
      grant_types: ["authorization_code", "refresh_token"],
      response_types: ["code"],
      token_endpoint_auth_method: "none",
    },
    201,
  );
}
export const OPTIONS = preflight;
