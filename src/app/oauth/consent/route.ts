import { getSessionUser } from "@/lib/auth/server";
import { getDB } from "@/lib/db/d1";
import { redirectWith } from "@/lib/server/mcp/authorize";
import { getClient, issueCode } from "@/lib/server/mcp/oauth";
import { UUID_RE } from "@/lib/server/mcp/access";

export const dynamic = "force-dynamic";

function see(url: string) {
  return new Response(null, { status: 303, headers: { Location: url, "Cache-Control": "no-store" } });
}
function plain(status: number, msg: string) {
  return new Response(msg, { status, headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

/** Người dùng bấm Cho phép / Từ chối trên màn hình đồng ý. */
export async function POST(req: Request) {
  // Chặn CSRF: form phải gửi từ chính site này (cookie session thêm SameSite=Lax).
  const origin = new URL(req.url).origin;
  const o = req.headers.get("origin");
  if ((o && o !== origin) || req.headers.get("sec-fetch-site") === "cross-site") return plain(403, "Forbidden");

  const form = await req.formData();
  const redirectUri = String(form.get("redirect_uri") ?? "");
  const state = (form.get("state") as string) || null;

  const clientId = String(form.get("client_id") ?? "");
  const client = await getClient(clientId);
  if (!client || !client.redirect_uris.includes(redirectUri)) return plain(400, "redirect_uri không hợp lệ");

  if (form.get("decision") !== "allow") {
    return see(redirectWith(redirectUri, { error: "access_denied", state }));
  }

  const user = await getSessionUser(req.headers);
  if (!user) return plain(401, "Cần đăng nhập");
  const chartId = String(form.get("chart_id") ?? "");
  if (!UUID_RE.test(chartId)) return plain(400, "Thiếu lá số");
  const owned = await getDB().prepare("select id from charts where id = ?1 and user_id = ?2").bind(chartId, user.id).first();
  if (!owned) return plain(403, "Lá số không thuộc tài khoản của bạn");

  const challenge = String(form.get("code_challenge") ?? "");
  if (!/^[A-Za-z0-9\-_]{43}$/.test(challenge)) return plain(400, "code_challenge không hợp lệ");

  const code = await issueCode({
    clientId, userId: user.id, chartId, redirectUri, codeChallenge: challenge,
    resource: (form.get("resource") as string) || null,
  });
  return see(redirectWith(redirectUri, { code, state }));
}
