"use server";

import { headers } from "next/headers";
import { getDB, nowIso } from "@/lib/db/d1";
import { getSessionUser } from "@/lib/auth/server";
import { randomToken, sha256Hex, TOKEN_PREFIX } from "@/lib/server/mcp/crypto";
import { UUID_RE } from "@/lib/server/mcp/access";

/**
 * HỢP ĐỒNG server actions cho tab "Kết nối" (MCP). Agent Backend thay phần thân,
 * KHÔNG đổi chữ ký. Tất cả owner-only.
 */

export interface McpTokenInfo {
  id: string;
  name: string;
  createdAt: string;
  lastUsedAt: string | null;
}

export interface McpClientInfo {
  id: string;
  name: string;
  createdAt: string;
  lastUsedAt: string | null;
}

export interface McpSettings {
  enabled: boolean;
  /** URL đầy đủ, vd https://iztro.solo.engineer/mcp/chart/<id> */
  endpoint: string;
  /** Lá số public: agent đọc không cần token. */
  isPublic: boolean;
  tokens: McpTokenInfo[];
  clients: McpClientInfo[];
}

const MAX_ACTIVE_TOKENS = 20;

/** Chủ lá số hiện tại, hoặc thông báo lỗi. Mọi action trong file này đều owner-only. */
async function requireOwner(chartId: string): Promise<{ userId: string; isPublic: boolean } | { error: string }> {
  const user = await getSessionUser();
  if (!user) return { error: "Bạn cần đăng nhập" };
  if (!UUID_RE.test(chartId)) return { error: "Lá số không tồn tại" };
  const row = await getDB()
    .prepare("select is_public from charts where id = ?1 and user_id = ?2")
    .bind(chartId, user.id)
    .first<{ is_public: number }>();
  if (!row) return { error: "Bạn không có quyền với lá số này" };
  return { userId: user.id, isPublic: !!row.is_public };
}

function siteOrigin(): string {
  try {
    const h = headers();
    const host = h.get("x-forwarded-host") ?? h.get("host");
    if (host) {
      const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
      return `${proto}://${host}`;
    }
  } catch { /* ngoài request */ }
  return process.env.BETTER_AUTH_URL ?? "https://iztro.solo.engineer";
}

export async function getMcpSettings(chartId: string): Promise<McpSettings | { error: string }> {
  const owner = await requireOwner(chartId);
  if ("error" in owner) return owner;
  try {
    const db = getDB();
    const [s, t, c] = await db.batch<Record<string, unknown>>([
      db.prepare("select enabled from mcp_settings where chart_id = ?1").bind(chartId),
      db.prepare("select id, name, created_at, last_used_at from mcp_tokens where chart_id = ?1 and revoked_at is null order by created_at desc").bind(chartId),
      db
        .prepare(
          `select t.client_id as id, c.client_name as name, min(t.created_at) as created_at, max(t.last_used_at) as last_used_at
             from oauth_tokens t join oauth_clients c on c.client_id = t.client_id
            where t.chart_id = ?1 and t.user_id = ?2 and t.revoked_at is null and t.refresh_expires_at > ?3
            group by t.client_id order by min(t.created_at) desc`,
        )
        .bind(chartId, owner.userId, nowIso()),
    ]);
    const enabled = s.results[0] ? !!(s.results[0] as { enabled: number }).enabled : true;
    const map = (r: Record<string, unknown>) => ({
      id: String(r.id), name: String(r.name), createdAt: String(r.created_at),
      lastUsedAt: r.last_used_at ? String(r.last_used_at) : null,
    });
    return {
      enabled,
      endpoint: `${siteOrigin()}/mcp/chart/${chartId}`,
      isPublic: owner.isPublic,
      tokens: t.results.map(map),
      clients: c.results.map(map),
    };
  } catch (e) {
    console.warn("[mcp/settings] failed", e);
    return { error: "Chưa tải được cài đặt kết nối" };
  }
}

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

/** Trả token thô MỘT lần; server chỉ lưu hash. */
export async function createMcpToken(chartId: string, name: string): Promise<{ id: string; token: string } | { error: string }> {
  const owner = await requireOwner(chartId);
  if ("error" in owner) return owner;
  const label = (name ?? "").trim().slice(0, 60) || "Token";
  try {
    const db = getDB();
    const n = await db
      .prepare("select count(*) as n from mcp_tokens where chart_id = ?1 and revoked_at is null")
      .bind(chartId)
      .first<{ n: number }>();
    if ((n?.n ?? 0) >= MAX_ACTIVE_TOKENS) return { error: "Đã có quá nhiều token. Hãy thu hồi bớt." };
    const token = randomToken(TOKEN_PREFIX.manual);
    const id = crypto.randomUUID();
    await db
      .prepare("insert into mcp_tokens (id, chart_id, user_id, name, token_hash, created_at) values (?1, ?2, ?3, ?4, ?5, ?6)")
      .bind(id, chartId, owner.userId, label, await sha256Hex(token), nowIso())
      .run();
    return { id, token };
  } catch (e) {
    console.warn("[mcp/token] create failed", e);
    return { error: "Chưa tạo được token. Thử lại sau." };
  }
}

export async function revokeMcpToken(chartId: string, tokenId: string): Promise<{ ok: true } | { error: string }> {
  const owner = await requireOwner(chartId);
  if ("error" in owner) return owner;
  try {
    await getDB()
      .prepare("update mcp_tokens set revoked_at = ?1 where id = ?2 and chart_id = ?3 and user_id = ?4 and revoked_at is null")
      .bind(nowIso(), tokenId, chartId, owner.userId)
      .run();
    return { ok: true };
  } catch (e) {
    console.warn("[mcp/token] revoke failed", e);
    return { error: "Chưa thu hồi được. Thử lại sau." };
  }
}

/** Thu hồi mọi token OAuth của client đó cho lá số này. */
export async function revokeMcpClient(chartId: string, clientId: string): Promise<{ ok: true } | { error: string }> {
  const owner = await requireOwner(chartId);
  if ("error" in owner) return owner;
  try {
    await getDB()
      .prepare("update oauth_tokens set revoked_at = ?1 where client_id = ?2 and chart_id = ?3 and user_id = ?4 and revoked_at is null")
      .bind(nowIso(), clientId, chartId, owner.userId)
      .run();
    return { ok: true };
  } catch (e) {
    console.warn("[mcp/client] revoke failed", e);
    return { error: "Chưa thu hồi được. Thử lại sau." };
  }
}
