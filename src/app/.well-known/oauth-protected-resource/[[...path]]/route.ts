import { json, originOf, preflight } from "@/lib/server/mcp/http";
import { protectedResourceMetadata } from "@/lib/server/mcp/oauth";

export const dynamic = "force-dynamic";

/** RFC 9728 — /.well-known/oauth-protected-resource[/mcp]. Một resource duy nhất: /mcp. */
export async function GET(req: Request, { params }: { params: { path?: string[] } }) {
  const suffix = (params.path ?? []).join("/");
  if (suffix && suffix !== "mcp") return json({ error: "not_found" }, 404);
  return json(protectedResourceMetadata(originOf(req)));
}
export const OPTIONS = preflight;
