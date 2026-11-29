import { json, preflight } from "@/lib/server/mcp/http";
import { registerClient } from "@/lib/server/mcp/oauth";

export const dynamic = "force-dynamic";

/** RFC 7591 — đăng ký client động. Public (none + PKCE) hoặc confidential (client_secret_post/basic + PKCE). */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return json({ error: "invalid_client_metadata", error_description: "Body không phải JSON" }, 400);
  }
  const r = await registerClient(body);
  if ("error" in r) return json({ error: r.error, error_description: r.description }, 400);
  const c = r.client;
  return json(
    {
      client_id: c.client_id,
      client_id_issued_at: Math.floor(Date.now() / 1000),
      ...(r.clientSecret ? { client_secret: r.clientSecret, client_secret_expires_at: 0 } : {}),
      client_name: c.client_name,
      redirect_uris: c.redirect_uris,
      grant_types: ["authorization_code", "refresh_token"],
      response_types: ["code"],
      token_endpoint_auth_method: c.token_endpoint_auth_method,
      ...(c.logo_uri ? { logo_uri: c.logo_uri } : {}),
      ...(c.client_uri ? { client_uri: c.client_uri } : {}),
    },
    201,
  );
}
export const OPTIONS = preflight;
