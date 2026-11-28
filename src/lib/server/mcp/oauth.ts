/**
 * OAuth 2.1 tối giản cho connector MCP (tự viết, bảng D1 riêng: oauth_clients / oauth_codes / oauth_tokens).
 * Public client + PKCE S256 bắt buộc; token lưu hash; refresh xoay vòng. Mỗi grant gắn MỘT lá số của chủ.
 * (Không dùng @better-auth/oauth-provider: kéo thêm plugin + schema vào bundle Worker; flow này chỉ cần ~150 dòng.)
 */

import { getDB, nowIso } from "@/lib/db/d1";
import { randomToken, sha256Hex, TOKEN_PREFIX, verifyPkceS256 } from "./crypto";

export const SCOPE = "mcp:read";
export const CODE_TTL_MS = 10 * 60_000;
export const ACCESS_TTL_S = 60 * 60;
export const REFRESH_TTL_S = 30 * 24 * 60 * 60;

export interface OAuthClient {
  client_id: string;
  client_name: string;
  redirect_uris: string[];
}

const iso = (ms: number) => new Date(ms).toISOString();

/** https, http loopback, hoặc scheme riêng của app (cursor://…). Cấm javascript:/data:/file:… */
export function isValidRedirectUri(uri: string): boolean {
  if (typeof uri !== "string" || uri.length > 500) return false;
  let u: URL;
  try {
    u = new URL(uri);
  } catch {
    return false;
  }
  if (u.hash) return false;
  if (u.protocol === "https:") return true;
  if (u.protocol === "http:") return ["localhost", "127.0.0.1", "[::1]"].includes(u.hostname);
  return !["javascript:", "data:", "file:", "vbscript:", "blob:", "about:", "ftp:", "ws:", "wss:"].includes(u.protocol);
}

export async function registerClient(body: unknown): Promise<{ client: OAuthClient } | { error: string; description: string }> {
  const b = (typeof body === "object" && body !== null ? body : {}) as Record<string, unknown>;
  const uris = b.redirect_uris;
  if (!Array.isArray(uris) || uris.length === 0 || uris.length > 10 || !uris.every((u) => typeof u === "string" && isValidRedirectUri(u))) {
    return { error: "invalid_redirect_uri", description: "redirect_uris không hợp lệ" };
  }
  if (b.token_endpoint_auth_method !== undefined && b.token_endpoint_auth_method !== "none") {
    return { error: "invalid_client_metadata", description: "Chỉ hỗ trợ token_endpoint_auth_method=none (PKCE)" };
  }
  const name = typeof b.client_name === "string" && b.client_name.trim() ? b.client_name.trim().slice(0, 100) : "MCP client";
  const client: OAuthClient = { client_id: crypto.randomUUID(), client_name: name, redirect_uris: uris as string[] };
  const db = getDB();
  // Dọn client đăng ký bừa (chưa từng được cấp token) quá 1 ngày.
  await db
    .prepare("delete from oauth_clients where created_at < ?1 and client_id not in (select client_id from oauth_tokens)")
    .bind(iso(Date.now() - 24 * 3600_000))
    .run();
  await db
    .prepare("insert into oauth_clients (client_id, client_name, redirect_uris, created_at) values (?1, ?2, ?3, ?4)")
    .bind(client.client_id, client.client_name, JSON.stringify(client.redirect_uris), nowIso())
    .run();
  return { client };
}

export async function getClient(clientId: string): Promise<OAuthClient | null> {
  if (!clientId || clientId.length > 100) return null;
  const row = await getDB()
    .prepare("select client_id, client_name, redirect_uris from oauth_clients where client_id = ?1")
    .bind(clientId)
    .first<{ client_id: string; client_name: string; redirect_uris: string }>();
  if (!row) return null;
  try {
    return { client_id: row.client_id, client_name: row.client_name, redirect_uris: JSON.parse(row.redirect_uris) as string[] };
  } catch {
    return null;
  }
}

export async function issueCode(p: {
  clientId: string; userId: string; chartId: string; redirectUri: string; codeChallenge: string; resource: string | null;
}): Promise<string> {
  const code = randomToken(TOKEN_PREFIX.code);
  await getDB()
    .prepare(
      `insert into oauth_codes (code_hash, client_id, user_id, chart_id, redirect_uri, code_challenge, resource, expires_at)
       values (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)`,
    )
    .bind(await sha256Hex(code), p.clientId, p.userId, p.chartId, p.redirectUri, p.codeChallenge, p.resource, iso(Date.now() + CODE_TTL_MS))
    .run();
  return code;
}

export interface TokenResponse {
  access_token: string;
  token_type: "Bearer";
  expires_in: number;
  refresh_token: string;
  scope: string;
}

export type OAuthError = { error: "invalid_grant" | "invalid_request" | "unsupported_grant_type" | "invalid_client"; description: string };

async function mintTokens(clientId: string, userId: string, chartId: string): Promise<TokenResponse> {
  const access = randomToken(TOKEN_PREFIX.access);
  const refresh = randomToken(TOKEN_PREFIX.refresh);
  const now = Date.now();
  await getDB()
    .prepare(
      `insert into oauth_tokens (id, access_hash, refresh_hash, client_id, user_id, chart_id, access_expires_at, refresh_expires_at, created_at)
       values (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)`,
    )
    .bind(crypto.randomUUID(), await sha256Hex(access), await sha256Hex(refresh), clientId, userId, chartId,
      iso(now + ACCESS_TTL_S * 1000), iso(now + REFRESH_TTL_S * 1000), iso(now))
    .run();
  return { access_token: access, token_type: "Bearer", expires_in: ACCESS_TTL_S, refresh_token: refresh, scope: SCOPE };
}

export async function exchangeCode(p: {
  code: string; clientId: string; redirectUri: string; codeVerifier: string;
}): Promise<TokenResponse | OAuthError> {
  const bad = (description: string): OAuthError => ({ error: "invalid_grant", description });
  if (!p.code || !p.codeVerifier) return { error: "invalid_request", description: "Thiếu code hoặc code_verifier" };
  const db = getDB();
  const hash = await sha256Hex(p.code);
  const row = await db
    .prepare("select client_id, user_id, chart_id, redirect_uri, code_challenge, expires_at, used_at from oauth_codes where code_hash = ?1")
    .bind(hash)
    .first<{ client_id: string; user_id: string; chart_id: string; redirect_uri: string; code_challenge: string; expires_at: string; used_at: string | null }>();
  if (!row) return bad("Code không hợp lệ");
  // Dùng một lần: đánh dấu TRƯỚC khi kiểm tiếp; code dùng lại → từ chối.
  const claimed = await db
    .prepare("update oauth_codes set used_at = ?1 where code_hash = ?2 and used_at is null")
    .bind(nowIso(), hash)
    .run();
  if (!claimed.meta?.changes) return bad("Code đã được dùng");
  if (row.expires_at <= nowIso()) return bad("Code đã hết hạn");
  if (row.client_id !== p.clientId) return bad("client_id không khớp");
  if (row.redirect_uri !== p.redirectUri) return bad("redirect_uri không khớp");
  if (!(await verifyPkceS256(p.codeVerifier, row.code_challenge))) return bad("code_verifier sai");
  return mintTokens(row.client_id, row.user_id, row.chart_id);
}

export async function refreshTokens(p: { refreshToken: string; clientId: string }): Promise<TokenResponse | OAuthError> {
  if (!p.refreshToken.startsWith(TOKEN_PREFIX.refresh) || p.refreshToken.length > 200) return { error: "invalid_grant", description: "Refresh token không hợp lệ" };
  const db = getDB();
  const hash = await sha256Hex(p.refreshToken);
  const row = await db
    .prepare("select id, client_id, user_id, chart_id, refresh_expires_at, revoked_at from oauth_tokens where refresh_hash = ?1")
    .bind(hash)
    .first<{ id: string; client_id: string; user_id: string; chart_id: string; refresh_expires_at: string; revoked_at: string | null }>();
  if (!row || row.client_id !== p.clientId) return { error: "invalid_grant", description: "Refresh token không hợp lệ" };
  if (row.revoked_at) {
    // Dùng lại refresh token đã xoay vòng → nghi bị lộ, thu hồi cả chuỗi của client này cho lá số.
    await db
      .prepare("update oauth_tokens set revoked_at = ?1 where client_id = ?2 and chart_id = ?3 and user_id = ?4 and revoked_at is null")
      .bind(nowIso(), row.client_id, row.chart_id, row.user_id)
      .run();
    return { error: "invalid_grant", description: "Refresh token đã bị thu hồi" };
  }
  if (row.refresh_expires_at <= nowIso()) return { error: "invalid_grant", description: "Refresh token đã hết hạn" };
  const rotated = await db
    .prepare("update oauth_tokens set revoked_at = ?1 where id = ?2 and revoked_at is null")
    .bind(nowIso(), row.id)
    .run();
  if (!rotated.meta?.changes) return { error: "invalid_grant", description: "Refresh token đã được dùng" };
  return mintTokens(row.client_id, row.user_id, row.chart_id);
}

export function oauthMetadata(origin: string) {
  return {
    issuer: origin,
    authorization_endpoint: `${origin}/oauth/authorize`,
    token_endpoint: `${origin}/oauth/token`,
    registration_endpoint: `${origin}/oauth/register`,
    response_types_supported: ["code"],
    grant_types_supported: ["authorization_code", "refresh_token"],
    code_challenge_methods_supported: ["S256"],
    token_endpoint_auth_methods_supported: ["none"],
    scopes_supported: [SCOPE],
  };
}

const MCP_RESOURCE_RE = /^\/mcp\/chart\/([0-9a-f-]{36})$/i;

/** Lấy chartId từ tham số `resource` (RFC 8707) nếu nó trỏ vào endpoint của chính site. */
export function chartIdFromResource(resource: string | null | undefined, origin: string): string | null {
  if (!resource) return null;
  try {
    const u = new URL(resource);
    if (u.origin !== origin) return null;
    return MCP_RESOURCE_RE.exec(u.pathname)?.[1]?.toLowerCase() ?? null;
  } catch {
    return null;
  }
}
