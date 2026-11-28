import { getClient, chartIdFromResource, type OAuthClient } from "./oauth";

export interface AuthorizeParams {
  clientId: string;
  redirectUri: string;
  state: string | null;
  codeChallenge: string;
  resource: string | null;
}

const CHALLENGE_RE = /^[A-Za-z0-9\-_]{43}$/; // base64url của SHA-256

/**
 * Kiểm tham số /oauth/authorize. Lỗi client_id/redirect_uri → KHÔNG redirect (hiện trang lỗi);
 * lỗi còn lại trả `redirectError` để gửi về redirect_uri theo RFC 6749.
 */
export async function validateAuthorize(
  get: (k: string) => string | null | undefined,
): Promise<
  | { ok: true; params: AuthorizeParams; client: OAuthClient }
  | { ok: false; fatal: string }
  | { ok: false; redirectError: { redirectUri: string; state: string | null; error: string; description: string } }
> {
  const clientId = get("client_id") ?? "";
  const redirectUri = get("redirect_uri") ?? "";
  const client = await getClient(clientId);
  if (!client) return { ok: false, fatal: "Ứng dụng chưa đăng ký (client_id không hợp lệ)." };
  if (!client.redirect_uris.includes(redirectUri)) return { ok: false, fatal: "redirect_uri không khớp với ứng dụng đã đăng ký." };
  const state = get("state") ?? null;
  const re = (error: string, description: string) => ({ ok: false as const, redirectError: { redirectUri, state, error, description } });
  if (get("response_type") !== "code") return re("unsupported_response_type", "Chỉ hỗ trợ response_type=code");
  const challenge = get("code_challenge") ?? "";
  if (get("code_challenge_method") !== "S256" || !CHALLENGE_RE.test(challenge)) return re("invalid_request", "Bắt buộc PKCE code_challenge_method=S256");
  return { ok: true, client, params: { clientId, redirectUri, state, codeChallenge: challenge, resource: get("resource") ?? null } };
}

export { chartIdFromResource };

export function redirectWith(redirectUri: string, params: Record<string, string | null>): string {
  const u = new URL(redirectUri);
  for (const [k, v] of Object.entries(params)) if (v !== null) u.searchParams.set(k, v);
  return u.toString();
}
