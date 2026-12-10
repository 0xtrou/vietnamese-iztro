"use server";

import { BASE_PATH, SITE_URL } from "@/lib/base-path";
import { headers } from "next/headers";
import { getDB, nowIso } from "@/lib/db/d1";
import { getSessionUser } from "@/lib/auth/session";
import { randomToken, sha256Hex, TOKEN_PREFIX } from "@/lib/server/mcp/crypto";
import { UUID_RE } from "@/lib/server/mcp/access";
import { SCOPE_READ, SCOPE_WRITE } from "@/lib/server/mcp/oauth";

/**
 * Server actions cho kết nối agent (MCP). Endpoint, token và ứng dụng OAuth thuộc TÀI KHOẢN (tab Tài khoản →
 * Kết nối agent); công tắc "agent thấy lá số này" theo từng lá số (cả ở tab đó lẫn trang Kết nối của lá số).
 */

export interface McpGrantInfo {
  id: string;
  name: string;
  /** true = đọc + tạo/sửa; false = chỉ đọc. */
  canWrite: boolean;
  createdAt: string;
  lastUsedAt: string | null;
}

export interface AgentChartInfo {
  id: string;
  name: string;
  /** Agent thấy lá số này (mcp_settings.enabled, mặc định bật). */
  enabled: boolean;
}

/** Kết nối agent cấp TÀI KHOẢN (tab Tài khoản → Kết nối agent). */
export interface AccountMcp {
  /** URL đầy đủ, vd https://opensource.solo.engineer/iztro/mcp — chung cho cả tài khoản. */
  endpoint: string;
  tokens: McpGrantInfo[];
  clients: McpGrantInfo[];
  charts: AgentChartInfo[];
}

const MAX_ACTIVE_TOKENS = 20;

async function requireUser(): Promise<{ userId: string } | { error: string }> {
  const user = await getSessionUser();
  return user ? { userId: user.id } : { error: "Bạn cần đăng nhập" };
}

async function requireOwner(chartId: string): Promise<{ userId: string } | { error: string }> {
  const u = await requireUser();
  if ("error" in u) return u;
  if (!UUID_RE.test(chartId)) return { error: "Lá số không tồn tại" };
  const row = await getDB().prepare("select 1 as x from charts where id = ?1 and user_id = ?2").bind(chartId, u.userId).first();
  return row ? u : { error: "Bạn không có quyền với lá số này" };
}

function siteOrigin(): string {
  try {
    const h = headers();
    const host = h.get("x-forwarded-host") ?? h.get("host");
    if (host) {
      const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
      return `${proto}://${host}${BASE_PATH}`;
    }
  } catch { /* ngoài request */ }
  return process.env.BETTER_AUTH_URL ?? SITE_URL;
}

const canWrite = (scope: unknown) => String(scope ?? "").split(" ").includes(SCOPE_WRITE);

export async function getAccountMcp(): Promise<AccountMcp | { error: string }> {
  const u = await requireUser();
  if ("error" in u) return u;
  try {
    const db = getDB();
    const [t, c, ch] = await db.batch<Record<string, unknown>>([
      db
        .prepare("select id, name, scope, created_at, last_used_at from mcp_tokens where user_id = ?1 and revoked_at is null order by created_at desc")
        .bind(u.userId),
      // Một dòng / ứng dụng: scope rộng nhất còn hiệu lực, lần dùng gần nhất.
      db
        .prepare(
          `select t.client_id as id, c.client_name as name, max(case when instr(t.scope, '${SCOPE_WRITE}') > 0 then 1 else 0 end) as w,
                  min(t.created_at) as created_at, max(t.last_used_at) as last_used_at
             from oauth_tokens t join oauth_clients c on c.client_id = t.client_id
            where t.user_id = ?1 and t.revoked_at is null and t.refresh_expires_at > ?2
            group by t.client_id order by max(coalesce(t.last_used_at, t.created_at)) desc`,
        )
        .bind(u.userId, nowIso()),
      db
        .prepare(
          `select c.id, c.name, coalesce(s.enabled, 1) as enabled
             from charts c left join mcp_settings s on s.chart_id = c.id
            where c.user_id = ?1 and c.hidden_at is null order by c.created_at desc limit 200`,
        )
        .bind(u.userId),
    ]);
    const base = (r: Record<string, unknown>) => ({
      id: String(r.id), name: String(r.name), createdAt: String(r.created_at),
      lastUsedAt: r.last_used_at ? String(r.last_used_at) : null,
    });
    return {
      endpoint: `${siteOrigin()}/mcp`,
      tokens: t.results.map((r) => ({ ...base(r), canWrite: canWrite(r.scope) })),
      clients: c.results.map((r) => ({ ...base(r), canWrite: Number(r.w) === 1 })),
      charts: ch.results.map((r) => ({ id: String(r.id), name: String(r.name), enabled: Number(r.enabled) === 1 })),
    };
  } catch (e) {
    console.warn("[mcp/account] failed", e);
    return { error: "Chưa tải được cài đặt kết nối" };
  }
}

/** Agent có thấy một lá số không (trang Kết nối của lá số). Owner-only. */
export async function getChartAgentVisibility(chartId: string): Promise<{ enabled: boolean } | { error: string }> {
  const owner = await requireOwner(chartId);
  if ("error" in owner) return owner;
  try {
    const row = await getDB().prepare("select enabled from mcp_settings where chart_id = ?1").bind(chartId).first<{ enabled: number }>();
    return { enabled: row ? !!row.enabled : true };
  } catch (e) {
    console.warn("[mcp/visibility] failed", e);
    return { error: "Chưa tải được cài đặt" };
  }
}

/** Ẩn / hiện một lá số với agent (mọi token và ứng dụng của tài khoản). */
export async function setMcpEnabled(chartId: string, enabled: boolean): Promise<{ ok: true } | { error: string }> {
  const owner = await requireOwner(chartId);
  if ("error" in owner) return owner;
  try {
    await getDB()
      .prepare(
        `insert into mcp_settings (chart_id, enabled, updated_at) values (?1, ?2, ?3)
         on conflict (chart_id) do update set enabled = excluded.enabled, updated_at = excluded.updated_at`,
      )
      .bind(chartId, enabled ? 1 : 0, nowIso())
      .run();
    return { ok: true };
  } catch (e) {
    console.warn("[mcp/enable] failed", e);
    return { error: "Chưa lưu được. Thử lại sau." };
  }
}

/**
 * Tạo token thủ công cho cả tài khoản. `consent` phải là true (người dùng đã xác nhận ở bước đồng ý).
 * Trả token thô MỘT lần; server chỉ lưu hash.
 */
export async function createMcpToken(
  name: string,
  write: boolean,
  consent: boolean,
): Promise<{ id: string; token: string } | { error: string }> {
  const u = await requireUser();
  if ("error" in u) return u;
  if (consent !== true) return { error: "Cần xác nhận quyền trước khi tạo token" };
  const label = (name ?? "").trim().slice(0, 60) || "Token";
  try {
    const db = getDB();
    const n = await db
      .prepare("select count(*) as n from mcp_tokens where user_id = ?1 and revoked_at is null")
      .bind(u.userId)
      .first<{ n: number }>();
    if ((n?.n ?? 0) >= MAX_ACTIVE_TOKENS) return { error: "Đã có quá nhiều token. Hãy thu hồi bớt." };
    const token = randomToken(write ? TOKEN_PREFIX.manualWrite : TOKEN_PREFIX.manual);
    const id = crypto.randomUUID();
    await db
      .prepare("insert into mcp_tokens (id, user_id, name, scope, token_hash, created_at) values (?1, ?2, ?3, ?4, ?5, ?6)")
      .bind(id, u.userId, label, write ? `${SCOPE_READ} ${SCOPE_WRITE}` : SCOPE_READ, await sha256Hex(token), nowIso())
      .run();
    return { id, token };
  } catch (e) {
    console.warn("[mcp/token] create failed", e);
    return { error: "Chưa tạo được token. Thử lại sau." };
  }
}

export async function revokeMcpToken(tokenId: string): Promise<{ ok: true } | { error: string }> {
  const u = await requireUser();
  if ("error" in u) return u;
  try {
    await getDB()
      .prepare("update mcp_tokens set revoked_at = ?1 where id = ?2 and user_id = ?3 and revoked_at is null")
      .bind(nowIso(), tokenId, u.userId)
      .run();
    return { ok: true };
  } catch (e) {
    console.warn("[mcp/token] revoke failed", e);
    return { error: "Chưa thu hồi được. Thử lại sau." };
  }
}

/** Ngắt một ứng dụng OAuth: thu hồi mọi token của nó cho tài khoản. */
export async function revokeMcpClient(clientId: string): Promise<{ ok: true } | { error: string }> {
  const u = await requireUser();
  if ("error" in u) return u;
  try {
    await getDB()
      .prepare("update oauth_tokens set revoked_at = ?1 where client_id = ?2 and user_id = ?3 and revoked_at is null")
      .bind(nowIso(), clientId, u.userId)
      .run();
    return { ok: true };
  } catch (e) {
    console.warn("[mcp/client] revoke failed", e);
    return { error: "Chưa thu hồi được. Thử lại sau." };
  }
}
