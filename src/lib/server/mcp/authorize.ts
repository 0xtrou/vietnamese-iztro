import { ALL_SCOPES, getClient, isValidResource, parseScope, redirectMatches, type OAuthClient } from "./oauth";

export interface AuthorizeParams {
  clientId: string;
  redirectUri: string;
  state: string | null;
  codeChallenge: string;
  resource: string | null;
  /** Scope client xin (đã chuẩn hoá). Không gửi scope → xin đủ đọc + ghi, người dùng tự bỏ ghi trên màn đồng ý. */
  scopes: string[];
}

export const CHALLENGE_RE = /^[A-Za-z0-9\-_]{43}$/; // base64url của SHA-256

type RedirectError = { redirectUri: string; state: string | null; error: string; description: string };

/**
 * Kiểm tham số /oauth/authorize. Lỗi client_id/redirect_uri → KHÔNG redirect (hiện trang lỗi, chống open redirect);
 * lỗi còn lại trả `redirectError` để gửi về redirect_uri theo RFC 6749 §4.1.2.1.
 */
export async function validateAuthorize(
  get: (k: string) => string | null | undefined,
  origin: string,
): Promise<
  | { ok: true; params: AuthorizeParams; client: OAuthClient }
  | { ok: false; fatal: string }
  | { ok: false; redirectError: RedirectError }
> {
  const clientId = get("client_id") ?? "";
  const redirectUri = get("redirect_uri") ?? "";
  if (!clientId) return { ok: false, fatal: "Thiếu client_id." };
  const client = await getClient(clientId);
  if (!client) return { ok: false, fatal: "Ứng dụng chưa đăng ký hoặc không tải được thông tin ứng dụng (client_id không hợp lệ)." };
  if (!redirectUri || !redirectMatches(client.redirect_uris, redirectUri)) {
    return { ok: false, fatal: "Địa chỉ quay về (redirect_uri) không khớp với ứng dụng đã đăng ký." };
  }
  const state = get("state") ?? null;
  const re = (error: string, description: string) => ({ ok: false as const, redirectError: { redirectUri, state, error, description } });
  if (get("response_type") !== "code") return re("unsupported_response_type", "Chỉ hỗ trợ response_type=code");
  const challenge = get("code_challenge") ?? "";
  if (get("code_challenge_method") !== "S256" || !CHALLENGE_RE.test(challenge)) return re("invalid_request", "Bắt buộc PKCE code_challenge_method=S256");
  const resource = get("resource") || null;
  if (!isValidResource(resource, origin)) return re("invalid_target", "resource không phải máy chủ MCP này");
  const rawScope = get("scope");
  const parsed = parseScope(rawScope);
  if (rawScope && rawScope.trim() && (!parsed || parsed.length === 0)) return re("invalid_scope", `Scope hỗ trợ: ${ALL_SCOPES.join(" ")}`);
  return {
    ok: true,
    client,
    params: { clientId, redirectUri, state, codeChallenge: challenge, resource, scopes: parsed ?? [...ALL_SCOPES] },
  };
}

export function redirectWith(redirectUri: string, params: Record<string, string | null>): string {
  const u = new URL(redirectUri);
  for (const [k, v] of Object.entries(params)) if (v !== null) u.searchParams.set(k, v);
  return u.toString();
}

/** Ứng dụng đã biết — nhận theo host của redirect_uri (không theo tên tự khai, vì tên ai cũng đặt được). */
const KNOWN_HOSTS: { host: string; label: string }[] = [
  { host: "claude.ai", label: "Claude" },
  { host: "claude.com", label: "Claude" },
  { host: "chatgpt.com", label: "ChatGPT" },
  { host: "chat.openai.com", label: "ChatGPT" },
  { host: "platform.openai.com", label: "OpenAI" },
  { host: "vscode.dev", label: "VS Code" },
  { host: "insiders.vscode.dev", label: "VS Code Insiders" },
  { host: "cursor.com", label: "Cursor" },
  { host: "gemini.google.com", label: "Gemini" },
];

export function describeRedirect(redirectUri: string): { display: string; known: string | null; local: boolean } {
  try {
    const u = new URL(redirectUri);
    if (u.protocol === "http:") return { display: `${u.hostname} (ứng dụng trên máy này)`, known: null, local: true };
    if (u.protocol !== "https:") return { display: `${u.protocol}// (ứng dụng trên máy này)`, known: null, local: true };
    const host = u.hostname;
    const hit = KNOWN_HOSTS.find((k) => host === k.host || host.endsWith(`.${k.host}`));
    return { display: host, known: hit?.label ?? null, local: false };
  } catch {
    return { display: redirectUri, known: null, local: false };
  }
}
