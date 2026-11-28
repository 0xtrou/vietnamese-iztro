import { json, originOf, preflight } from "@/lib/server/mcp/http";
import { SCOPE } from "@/lib/server/mcp/oauth";

export const dynamic = "force-dynamic";

/** RFC 9728 — /.well-known/oauth-protected-resource[/mcp/chart/<id>] */
export async function GET(req: Request, { params }: { params: { path?: string[] } }) {
  const origin = originOf(req);
  const suffix = (params.path ?? []).join("/");
  if (suffix && !/^mcp\/chart\/[0-9a-f-]{36}$/i.test(suffix)) return json({ error: "not_found" }, 404);
  return json({
    resource: suffix ? `${origin}/${suffix}` : origin,
    authorization_servers: [origin],
    scopes_supported: [SCOPE],
    bearer_methods_supported: ["header"],
    resource_name: "Tử Vi Đẩu Số — lá số (chỉ đọc)",
  });
}
export const OPTIONS = preflight;
