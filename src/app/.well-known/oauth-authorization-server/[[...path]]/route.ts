import { json, originOf, preflight } from "@/lib/server/mcp/http";
import { oauthMetadata } from "@/lib/server/mcp/oauth";

export const dynamic = "force-dynamic";

/** RFC 8414. Nhận cả dạng có hậu tố đường dẫn (một số client chèn path của resource). */
export async function GET(req: Request) {
  return json(oauthMetadata(originOf(req)));
}
export const OPTIONS = preflight;
