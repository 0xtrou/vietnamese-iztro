import { json, originOf, preflight, readParams } from "@/lib/server/mcp/http";
import { authenticateClient, exchangeCode, isValidResource, parseBasicAuth, refreshTokens } from "@/lib/server/mcp/oauth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const p = await readParams(req);
  const noStore = { Pragma: "no-cache" };
  const fail = (error: string, description: string, status = 400) =>
    json({ error, error_description: description }, status, noStore);

  const basic = parseBasicAuth(req.headers.get("authorization"));
  if (!basic && !p.client_id) return fail("invalid_request", "Thiếu client_id");
  const client = await authenticateClient({ clientId: p.client_id, clientSecret: p.client_secret, basic });
  if (!client) return fail("invalid_client", "Client không hợp lệ hoặc sai secret", 401);
  if (p.resource && !isValidResource(p.resource, originOf(req))) return fail("invalid_target", "resource không phải máy chủ MCP này");

  if (p.grant_type === "authorization_code") {
    const r = await exchangeCode({
      code: p.code ?? "", clientId: client.client_id, redirectUri: p.redirect_uri ?? "", codeVerifier: p.code_verifier ?? "", resource: p.resource || null,
    });
    return "error" in r ? fail(r.error, r.description) : json(r, 200, noStore);
  }
  if (p.grant_type === "refresh_token") {
    const r = await refreshTokens({ refreshToken: p.refresh_token ?? "", clientId: client.client_id, scope: p.scope || null });
    return "error" in r ? fail(r.error, r.description) : json(r, 200, noStore);
  }
  return fail("unsupported_grant_type", "Chỉ hỗ trợ authorization_code và refresh_token");
}
export const OPTIONS = preflight;
