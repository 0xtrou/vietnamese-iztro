import { getSessionUser } from "@/lib/auth/session";
import { originOf } from "@/lib/server/mcp/http";
import { CHALLENGE_RE, redirectWith } from "@/lib/server/mcp/authorize";
import { getClient, isValidResource, issueCode, legacyOrigin, parseScope, redirectMatches, scopeString, SCOPE_READ, SCOPE_WRITE } from "@/lib/server/mcp/oauth";

export const dynamic = "force-dynamic";

function see(url: string) {
  return new Response(null, { status: 303, headers: { Location: url, "Cache-Control": "no-store" } });
}
function plain(status: number, msg: string) {
  return new Response(msg, { status, headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

/** Người dùng bấm Cho phép / Từ chối trên màn hình đồng ý (/oauth/authorize). */
export async function POST(req: Request) {
  // Chặn CSRF: form phải gửi từ chính site này (cookie session thêm SameSite=Lax).
  const o = req.headers.get("origin");
  if ((o && o !== new URL(req.url).origin) || req.headers.get("sec-fetch-site") === "cross-site") return plain(403, "Forbidden");

  const origin = originOf(req); // gốc app (gồm basePath): issuer + resource
  const form = await req.formData();
  const redirectUri = String(form.get("redirect_uri") ?? "");
  const state = (form.get("state") as string) || null;

  const clientId = String(form.get("client_id") ?? "");
  const client = await getClient(clientId);
  if (!client || !redirectMatches(client.redirect_uris, redirectUri)) return plain(400, "redirect_uri không hợp lệ");

  if (form.get("decision") !== "allow") {
    return see(redirectWith(redirectUri, { error: "access_denied", error_description: "Người dùng từ chối", state }));
  }

  const user = await getSessionUser(req.headers);
  if (!user) return plain(401, "Cần đăng nhập");

  const challenge = String(form.get("code_challenge") ?? "");
  if (!CHALLENGE_RE.test(challenge)) return plain(400, "code_challenge không hợp lệ");
  const resource = (form.get("resource") as string) || null;
  if (!isValidResource(resource, origin)) return plain(400, "resource không hợp lệ");

  // Chỉ cấp trong phạm vi client đã xin; quyền ghi cần người dùng giữ ô "tạo và sửa".
  const requested = parseScope(String(form.get("scope") ?? "")) ?? [SCOPE_READ];
  const granted = [SCOPE_READ];
  if (requested.includes(SCOPE_WRITE) && form.get("allow_write") === "1") granted.push(SCOPE_WRITE);

  const code = await issueCode({
    clientId: client.client_id, userId: user.id, scope: scopeString(granted), redirectUri, codeChallenge: challenge, resource,
  });
  return see(redirectWith(redirectUri, { code, state, iss: legacyOrigin(resource, origin) ?? origin }));
}
