import { json, preflight } from "@/lib/server/mcp/http";
import { exchangeCode, refreshTokens } from "@/lib/server/mcp/oauth";

export const dynamic = "force-dynamic";

async function readParams(req: Request): Promise<Record<string, string>> {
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

export async function POST(req: Request) {
  const p = await readParams(req);
  const fail = (error: string, description: string) =>
    json({ error, error_description: description }, 400, { Pragma: "no-cache" });

  if (!p.client_id) return fail("invalid_request", "Thiếu client_id");
  if (p.grant_type === "authorization_code") {
    const r = await exchangeCode({ code: p.code ?? "", clientId: p.client_id, redirectUri: p.redirect_uri ?? "", codeVerifier: p.code_verifier ?? "" });
    return "error" in r ? fail(r.error, r.description) : json(r, 200, { Pragma: "no-cache" });
  }
  if (p.grant_type === "refresh_token") {
    const r = await refreshTokens({ refreshToken: p.refresh_token ?? "", clientId: p.client_id });
    return "error" in r ? fail(r.error, r.description) : json(r, 200, { Pragma: "no-cache" });
  }
  return fail("unsupported_grant_type", "Chỉ hỗ trợ authorization_code và refresh_token");
}
export const OPTIONS = preflight;
