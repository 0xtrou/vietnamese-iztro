/**
 * OAuth 2.1 cho connector MCP (tự viết, bảng D1: oauth_clients / oauth_codes / oauth_tokens).
 *
 * - Grant gắn TÀI KHOẢN (mọi lá số mà chủ cho agent thấy), scope `charts:read` [+ `charts:write`].
 * - PKCE S256 bắt buộc với mọi client; token lưu hash; refresh xoay vòng, dùng lại refresh cũ → thu hồi cả chuỗi.
 * - Client: đăng ký động RFC 7591 (public `none` hoặc confidential `client_secret_post` / `client_secret_basic`)
 *   hoặc Client ID Metadata Document (client_id là URL https — cách Claude / ChatGPT / VS Code đang chuyển sang).
 * - RFC 8707 resource: nếu client gửi thì phải trỏ đúng endpoint /mcp của site; lưu vào token.
 * (Không dùng @better-auth/oauth-provider: kéo thêm plugin + schema vào bundle Worker.)
 */

import { getDB, nowIso } from "@/lib/db/d1";
import { LEGACY_BASE } from "@/lib/legacy-base";
import { randomToken, sha256Hex, timingSafeEqual, TOKEN_PREFIX, verifyPkceS256 } from "./crypto";

export const SCOPE_READ = "charts:read";
export const SCOPE_WRITE = "charts:write";
export const ALL_SCOPES = [SCOPE_READ, SCOPE_WRITE] as const;
export const CODE_TTL_MS = 10 * 60_000;
export const ACCESS_TTL_S = 60 * 60;
export const REFRESH_TTL_S = 60 * 24 * 60 * 60;
const METADATA_DOC_TTL_MS = 24 * 3600_000;

export type AuthMethod = "none" | "client_secret_post" | "client_secret_basic";

export interface OAuthClient {
  client_id: string;
  client_name: string;
  redirect_uris: string[];
  token_endpoint_auth_method: AuthMethod;
  logo_uri: string | null;
  client_uri: string | null;
  is_metadata_document: boolean;
}

const iso = (ms: number) => new Date(ms).toISOString();

// ---------------------------------------------------------------- scope

/**
 * Chuẩn hoá chuỗi scope: chỉ giữ scope đã biết; có ghi thì luôn kèm đọc.
 * `mcp:read` (bản cũ) = charts:read. Chuỗi rỗng/thiếu → null (để nơi gọi chọn mặc định).
 */
export function parseScope(raw: string | null | undefined): string[] | null {
  if (!raw || !raw.trim()) return null;
  const set = new Set<string>();
  for (const s of raw.trim().split(/\s+/)) {
    if (s === SCOPE_READ || s === "mcp:read") set.add(SCOPE_READ);
    else if (s === SCOPE_WRITE) set.add(SCOPE_WRITE);
  }
  if (set.has(SCOPE_WRITE)) set.add(SCOPE_READ);
  return ALL_SCOPES.filter((s) => set.has(s));
}

export const scopeString = (scopes: readonly string[]) => ALL_SCOPES.filter((s) => scopes.includes(s)).join(" ");
export const hasWrite = (scope: string) => scope.split(" ").includes(SCOPE_WRITE);

// ---------------------------------------------------------------- redirect / resource

const LOOPBACK = ["localhost", "127.0.0.1", "[::1]"];

/** https, http loopback, hoặc scheme riêng của app (cursor://…). Cấm javascript:/data:/file:… */
export function isValidRedirectUri(uri: string): boolean {
  if (typeof uri !== "string" || uri.length > 500) return false;
  let u: URL;
  try {
    u = new URL(uri);
  } catch {
    return false;
  }
  if (u.hash || u.username || u.password) return false;
  if (u.protocol === "https:") return true;
  if (u.protocol === "http:") return LOOPBACK.includes(u.hostname);
  return !["javascript:", "data:", "file:", "vbscript:", "blob:", "about:", "ftp:", "ws:", "wss:", "http:", "https:"].includes(u.protocol);
}

/** Khớp chính xác; riêng http loopback bỏ qua cổng (RFC 8252 §7.3 — app desktop chọn cổng lúc chạy). */
export function redirectMatches(registered: string[], uri: string): boolean {
  if (registered.includes(uri)) return true;
  let u: URL;
  try {
    u = new URL(uri);
  } catch {
    return false;
  }
  if (u.protocol !== "http:" || !LOOPBACK.includes(u.hostname)) return false;
  return registered.some((r) => {
    try {
      const x = new URL(r);
      return x.protocol === "http:" && x.hostname === u.hostname && x.pathname === u.pathname && x.search === u.search;
    } catch {
      return false;
    }
  });
}

export const mcpResource = (origin: string) => `${origin}/mcp`;

/** Gốc cũ (/iztro) nếu resource trỏ tới đó, ngược lại null. Màn đồng ý luôn chạy ở /story nên phải nhận ra client cũ. */
export function legacyOrigin(resource: string | null | undefined, origin: string): string | null {
  const old = `${new URL(origin).origin}${LEGACY_BASE}`;
  return resource && [mcpResource(old), `${old}/mcp/`, old, `${old}/`].includes(resource) ? old : null;
}

/** RFC 8707: resource (nếu có) phải là endpoint MCP của chính site. Chấp nhận cả origin trần (một số client gửi vậy). */
export function isValidResource(resource: string | null | undefined, origin: string): boolean {
  if (!resource) return true;
  if (legacyOrigin(resource, origin)) return true;
  return [mcpResource(origin), `${origin}/mcp/`, origin, `${origin}/`].includes(resource);
}

// ---------------------------------------------------------------- clients

function cleanHttpsUrl(v: unknown): string | null {
  if (typeof v !== "string" || v.length > 500) return null;
  try {
    const u = new URL(v);
    return u.protocol === "https:" ? u.toString() : null;
  } catch {
    return null;
  }
}

const AUTH_METHODS: AuthMethod[] = ["none", "client_secret_post", "client_secret_basic"];

export async function registerClient(
  body: unknown,
): Promise<{ client: OAuthClient; clientSecret: string | null } | { error: string; description: string }> {
  const b = (typeof body === "object" && body !== null ? body : {}) as Record<string, unknown>;
  const uris = b.redirect_uris;
  if (!Array.isArray(uris) || uris.length === 0 || uris.length > 10 || !uris.every((u) => typeof u === "string" && isValidRedirectUri(u))) {
    return { error: "invalid_redirect_uri", description: "redirect_uris không hợp lệ" };
  }
  const method = (b.token_endpoint_auth_method ?? "none") as AuthMethod;
  if (!AUTH_METHODS.includes(method)) {
    return { error: "invalid_client_metadata", description: "token_endpoint_auth_method chỉ nhận none, client_secret_post, client_secret_basic" };
  }
  if (Array.isArray(b.grant_types) && !b.grant_types.includes("authorization_code")) {
    return { error: "invalid_client_metadata", description: "Chỉ hỗ trợ grant authorization_code (+ refresh_token)" };
  }
  const name = typeof b.client_name === "string" && b.client_name.trim() ? b.client_name.trim().slice(0, 100) : "Ứng dụng MCP";
  const clientSecret = method === "none" ? null : randomToken(TOKEN_PREFIX.clientSecret);
  const client: OAuthClient = {
    client_id: crypto.randomUUID(),
    client_name: name,
    redirect_uris: uris as string[],
    token_endpoint_auth_method: method,
    logo_uri: cleanHttpsUrl(b.logo_uri),
    client_uri: cleanHttpsUrl(b.client_uri),
    is_metadata_document: false,
  };
  const db = getDB();
  // Dọn client đăng ký bừa (chưa từng được cấp token) quá 1 ngày.
  await db
    .prepare("delete from oauth_clients where created_at < ?1 and is_metadata_document = 0 and client_id not in (select client_id from oauth_tokens)")
    .bind(iso(Date.now() - 24 * 3600_000))
    .run();
  await db
    .prepare(
      `insert into oauth_clients (client_id, client_name, redirect_uris, token_endpoint_auth_method, client_secret_hash, logo_uri, client_uri, created_at)
       values (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)`,
    )
    .bind(client.client_id, client.client_name, JSON.stringify(client.redirect_uris), method,
      clientSecret ? await sha256Hex(clientSecret) : null, client.logo_uri, client.client_uri, nowIso())
    .run();
  return { client, clientSecret };
}

interface ClientRow {
  client_id: string; client_name: string; redirect_uris: string; token_endpoint_auth_method: AuthMethod;
  logo_uri: string | null; client_uri: string | null; is_metadata_document: number; fetched_at: string | null;
}

function rowToClient(row: ClientRow): OAuthClient | null {
  try {
    return {
      client_id: row.client_id, client_name: row.client_name, redirect_uris: JSON.parse(row.redirect_uris) as string[],
      token_endpoint_auth_method: row.token_endpoint_auth_method, logo_uri: row.logo_uri, client_uri: row.client_uri,
      is_metadata_document: !!row.is_metadata_document,
    };
  } catch {
    return null;
  }
}

/** client_id dạng URL (Client ID Metadata Document): https, có path, không IP / localhost / fragment. */
export function isMetadataDocumentClientId(id: string): boolean {
  if (id.length > 500 || !id.startsWith("https://")) return false;
  try {
    const u = new URL(id);
    if (u.hash || u.username || u.password || u.pathname === "/" || u.port) return false;
    const h = u.hostname;
    if (h === "localhost" || h.endsWith(".localhost") || /^[\d.]+$/.test(h) || h.includes(":") || !h.includes(".")) return false;
    return true;
  } catch {
    return false;
  }
}

type Fetcher = (url: string) => Promise<unknown>;

/**
 * Tải Client ID Metadata Document. Không đi theo chuyển hướng: Workers KHÔNG hỗ trợ `redirect: "error"`
 * (ném TypeError) → dùng "manual" và coi mọi 3xx là thất bại. Lỗi ném ra để loadMetadataDocument ghi log lý do.
 */
async function defaultFetcher(url: string): Promise<unknown> {
  const res = await fetch(url, {
    redirect: "manual",
    headers: { Accept: "application/json", "User-Agent": "story-oauth/1.0 (+https://opensource.solo.engineer/story)" },
    signal: AbortSignal.timeout(5000),
  });
  if (res.status !== 200) throw new Error(`HTTP ${res.status}`);
  const text = await res.text();
  if (text.length > 32_768) throw new Error("document quá lớn");
  return JSON.parse(text);
}

let fetcher: Fetcher = defaultFetcher;
/** Cho test thay fetch. */
export function setMetadataFetcher(f: Fetcher | null) {
  fetcher = f ?? defaultFetcher;
}

async function loadMetadataDocument(clientId: string): Promise<OAuthClient | null> {
  const reject = (why: string) => {
    console.warn("[oauth/cimd] từ chối", clientId, why);
    return null;
  };
  let doc: unknown;
  try {
    doc = await fetcher(clientId);
  } catch (e) {
    return reject(`không tải được: ${e instanceof Error ? e.message : String(e)}`);
  }
  if (typeof doc !== "object" || doc === null) return reject("không phải JSON object");
  const d = doc as Record<string, unknown>;
  if (d.client_id !== clientId) return reject("client_id trong document không khớp URL");
  const uris = d.redirect_uris;
  if (!Array.isArray(uris) || uris.length === 0 || uris.length > 10 || !uris.every((u) => typeof u === "string" && isValidRedirectUri(u))) return reject("redirect_uris không hợp lệ");
  // Client metadata document là public client: chỉ none (private_key_jwt chưa hỗ trợ).
  if (d.token_endpoint_auth_method !== undefined && d.token_endpoint_auth_method !== "none") return reject(`token_endpoint_auth_method=${String(d.token_endpoint_auth_method)}`);
  const host = new URL(clientId).hostname;
  return {
    client_id: clientId,
    client_name: typeof d.client_name === "string" && d.client_name.trim() ? d.client_name.trim().slice(0, 100) : host,
    redirect_uris: uris as string[],
    token_endpoint_auth_method: "none",
    logo_uri: cleanHttpsUrl(d.logo_uri),
    client_uri: cleanHttpsUrl(d.client_uri),
    is_metadata_document: true,
  };
}

export async function getClient(clientId: string): Promise<OAuthClient | null> {
  if (!clientId || clientId.length > 500) return null;
  const db = getDB();
  const row = await db
    .prepare(
      `select client_id, client_name, redirect_uris, token_endpoint_auth_method, logo_uri, client_uri, is_metadata_document, fetched_at
         from oauth_clients where client_id = ?1`,
    )
    .bind(clientId)
    .first<ClientRow>();
  if (!isMetadataDocumentClientId(clientId)) return row ? rowToClient(row) : null;

  const fresh = row?.fetched_at && Date.now() - Date.parse(row.fetched_at) < METADATA_DOC_TTL_MS;
  if (row && fresh) return rowToClient(row);
  const loaded = await loadMetadataDocument(clientId);
  if (!loaded) return null;
  await db
    .prepare(
      `insert into oauth_clients (client_id, client_name, redirect_uris, token_endpoint_auth_method, logo_uri, client_uri, is_metadata_document, created_at, fetched_at)
       values (?1, ?2, ?3, 'none', ?4, ?5, 1, ?6, ?6)
       on conflict (client_id) do update set client_name = excluded.client_name, redirect_uris = excluded.redirect_uris,
         logo_uri = excluded.logo_uri, client_uri = excluded.client_uri, fetched_at = excluded.fetched_at`,
    )
    .bind(clientId, loaded.client_name, JSON.stringify(loaded.redirect_uris), loaded.logo_uri, loaded.client_uri, nowIso())
    .run();
  return loaded;
}

/**
 * Xác thực client ở token / revoke endpoint.
 * `basic` = cặp id/secret lấy từ header Authorization: Basic (nếu có).
 */
export async function authenticateClient(p: {
  clientId?: string; clientSecret?: string; basic?: { id: string; secret: string } | null;
}): Promise<OAuthClient | null> {
  const id = p.basic?.id ?? p.clientId ?? "";
  const client = await getClient(id);
  if (!client) return null;
  if (client.token_endpoint_auth_method === "none") return client;
  const secret = client.token_endpoint_auth_method === "client_secret_basic" ? p.basic?.secret ?? p.clientSecret : p.clientSecret ?? p.basic?.secret;
  if (!secret || secret.length > 200) return null;
  const row = await getDB()
    .prepare("select client_secret_hash from oauth_clients where client_id = ?1")
    .bind(client.client_id)
    .first<{ client_secret_hash: string | null }>();
  if (!row?.client_secret_hash || !timingSafeEqual(row.client_secret_hash, await sha256Hex(secret))) return null;
  return client;
}

export function parseBasicAuth(header: string | null): { id: string; secret: string } | null {
  const m = header ? /^Basic\s+([A-Za-z0-9+/=]+)$/i.exec(header.trim()) : null;
  if (!m) return null;
  try {
    const raw = atob(m[1]);
    const i = raw.indexOf(":");
    if (i < 0) return null;
    return { id: decodeURIComponent(raw.slice(0, i)), secret: decodeURIComponent(raw.slice(i + 1)) };
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------- code / token

export async function issueCode(p: {
  clientId: string; userId: string; scope: string; redirectUri: string; codeChallenge: string; resource: string | null;
}): Promise<string> {
  const code = randomToken(TOKEN_PREFIX.code);
  await getDB()
    .prepare(
      `insert into oauth_codes (code_hash, client_id, user_id, scope, redirect_uri, code_challenge, resource, expires_at)
       values (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)`,
    )
    .bind(await sha256Hex(code), p.clientId, p.userId, p.scope, p.redirectUri, p.codeChallenge, p.resource, iso(Date.now() + CODE_TTL_MS))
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

export type OAuthError = {
  error: "invalid_grant" | "invalid_request" | "unsupported_grant_type" | "invalid_client" | "invalid_target" | "invalid_scope";
  description: string;
};

async function mintTokens(clientId: string, userId: string, scope: string, resource: string | null): Promise<TokenResponse> {
  const access = randomToken(TOKEN_PREFIX.access);
  const refresh = randomToken(TOKEN_PREFIX.refresh);
  const now = Date.now();
  await getDB()
    .prepare(
      `insert into oauth_tokens (id, access_hash, refresh_hash, client_id, user_id, scope, resource, access_expires_at, refresh_expires_at, created_at)
       values (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)`,
    )
    .bind(crypto.randomUUID(), await sha256Hex(access), await sha256Hex(refresh), clientId, userId, scope, resource,
      iso(now + ACCESS_TTL_S * 1000), iso(now + REFRESH_TTL_S * 1000), iso(now))
    .run();
  return { access_token: access, token_type: "Bearer", expires_in: ACCESS_TTL_S, refresh_token: refresh, scope };
}

export async function exchangeCode(p: {
  code: string; clientId: string; redirectUri: string; codeVerifier: string; resource?: string | null;
}): Promise<TokenResponse | OAuthError> {
  const bad = (description: string): OAuthError => ({ error: "invalid_grant", description });
  if (!p.code || !p.codeVerifier) return { error: "invalid_request", description: "Thiếu code hoặc code_verifier" };
  const db = getDB();
  const hash = await sha256Hex(p.code);
  const row = await db
    .prepare("select client_id, user_id, scope, redirect_uri, code_challenge, resource, expires_at, used_at from oauth_codes where code_hash = ?1")
    .bind(hash)
    .first<{ client_id: string; user_id: string; scope: string; redirect_uri: string; code_challenge: string; resource: string | null; expires_at: string; used_at: string | null }>();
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
  if (p.resource && row.resource && p.resource !== row.resource) return { error: "invalid_target", description: "resource không khớp" };
  if (!(await verifyPkceS256(p.codeVerifier, row.code_challenge))) return bad("code_verifier sai");
  return mintTokens(row.client_id, row.user_id, row.scope, row.resource ?? p.resource ?? null);
}

export async function refreshTokens(p: { refreshToken: string; clientId: string; scope?: string | null }): Promise<TokenResponse | OAuthError> {
  if (!p.refreshToken.startsWith(TOKEN_PREFIX.refresh) || p.refreshToken.length > 200) return { error: "invalid_grant", description: "Refresh token không hợp lệ" };
  const db = getDB();
  const hash = await sha256Hex(p.refreshToken);
  const row = await db
    .prepare("select id, client_id, user_id, scope, resource, refresh_expires_at, revoked_at from oauth_tokens where refresh_hash = ?1")
    .bind(hash)
    .first<{ id: string; client_id: string; user_id: string; scope: string; resource: string | null; refresh_expires_at: string; revoked_at: string | null }>();
  if (!row || row.client_id !== p.clientId) return { error: "invalid_grant", description: "Refresh token không hợp lệ" };
  if (row.revoked_at) {
    // Dùng lại refresh token đã xoay vòng → nghi bị lộ, thu hồi mọi token của client này cho tài khoản.
    await db
      .prepare("update oauth_tokens set revoked_at = ?1 where client_id = ?2 and user_id = ?3 and revoked_at is null")
      .bind(nowIso(), row.client_id, row.user_id)
      .run();
    return { error: "invalid_grant", description: "Refresh token đã bị thu hồi" };
  }
  if (row.refresh_expires_at <= nowIso()) return { error: "invalid_grant", description: "Refresh token đã hết hạn" };
  // Thu hẹp scope khi refresh được, mở rộng thì không.
  let scope = row.scope;
  if (p.scope) {
    const asked = parseScope(p.scope);
    const granted = row.scope.split(" ");
    if (!asked || !asked.length || asked.some((s) => !granted.includes(s))) return { error: "invalid_scope", description: "Không mở rộng scope khi refresh" };
    scope = scopeString(asked);
  }
  const rotated = await db
    .prepare("update oauth_tokens set revoked_at = ?1 where id = ?2 and revoked_at is null")
    .bind(nowIso(), row.id)
    .run();
  if (!rotated.meta?.changes) return { error: "invalid_grant", description: "Refresh token đã được dùng" };
  return mintTokens(row.client_id, row.user_id, scope, row.resource);
}

/** RFC 7009 — thu hồi access hoặc refresh token của chính client. Luôn "thành công" với token lạ. */
export async function revokeToken(token: string, clientId: string): Promise<void> {
  if (!token || token.length > 200) return;
  const hash = await sha256Hex(token);
  const col = token.startsWith(TOKEN_PREFIX.refresh) ? "refresh_hash" : token.startsWith(TOKEN_PREFIX.access) ? "access_hash" : null;
  if (!col) return;
  await getDB()
    .prepare(`update oauth_tokens set revoked_at = ?1 where ${col} = ?2 and client_id = ?3 and revoked_at is null`)
    .bind(nowIso(), hash, clientId)
    .run();
}

// ---------------------------------------------------------------- metadata

export function oauthMetadata(origin: string) {
  return {
    issuer: origin,
    authorization_endpoint: `${origin}/oauth/authorize`,
    token_endpoint: `${origin}/oauth/token`,
    registration_endpoint: `${origin}/oauth/register`,
    revocation_endpoint: `${origin}/oauth/revoke`,
    response_types_supported: ["code"],
    response_modes_supported: ["query"],
    grant_types_supported: ["authorization_code", "refresh_token"],
    code_challenge_methods_supported: ["S256"],
    token_endpoint_auth_methods_supported: AUTH_METHODS,
    revocation_endpoint_auth_methods_supported: AUTH_METHODS,
    scopes_supported: [...ALL_SCOPES],
    client_id_metadata_document_supported: true,
    authorization_response_iss_parameter_supported: true,
    service_documentation: `${origin}/llms.txt`,
  };
}

export function protectedResourceMetadata(origin: string) {
  return {
    resource: mcpResource(origin),
    authorization_servers: [origin],
    scopes_supported: [...ALL_SCOPES],
    bearer_methods_supported: ["header"],
    resource_name: "Story",
    resource_documentation: `${origin}/llms.txt`,
  };
}
