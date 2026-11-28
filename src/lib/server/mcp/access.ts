/**
 * Quyền truy cập MCP theo từng lá số.
 *
 *  - Lá số không tồn tại / MCP bị tắt (mcp_settings.enabled = 0) → 404 (không lộ lá số có tồn tại hay không).
 *  - Có header Authorization: Bearer → phải hợp lệ (token thủ công `tv_ro_…` hoặc access token OAuth), đúng lá số
 *    và đúng chủ lá số; sai → 401 (không âm thầm hạ xuống quyền public).
 *  - Không có Bearer: lá số public đọc tự do (không có saved readings); riêng tư → 401 kèm WWW-Authenticate.
 */

import { getDB, nowIso } from "@/lib/db/d1";
import type { ChartRow } from "@/lib/actions/chart";
import type { BirthInput } from "@/lib/iztro-service";
import { sha256Hex, TOKEN_PREFIX } from "./crypto";

export type Principal =
  | { kind: "public"; isOwner: false }
  | { kind: "token" | "oauth"; isOwner: true; userId: string };

export type AccessResult =
  | { ok: true; chart: ChartRow; principal: Principal }
  | { ok: false; status: 401 | 404; wwwAuthenticate?: string };

export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface ChartRawRow {
  id: string;
  user_id: string;
  name: string;
  input: string;
  is_public: number;
  created_at: string;
  updated_at: string;
  mcp_enabled: number;
}

/** Đọc lá số thẳng từ D1 (không dùng session) + cờ MCP. */
export async function loadChartRaw(id: string): Promise<{ chart: ChartRow; mcpEnabled: boolean } | null> {
  if (!UUID_RE.test(id)) return null;
  const row = await getDB()
    .prepare(
      `select c.id, c.user_id, c.name, c.input, c.is_public, c.created_at, c.updated_at,
              coalesce(s.enabled, 1) as mcp_enabled
         from charts c left join mcp_settings s on s.chart_id = c.id
        where c.id = ?1`,
    )
    .bind(id)
    .first<ChartRawRow>();
  if (!row) return null;
  let input: BirthInput;
  try {
    input = JSON.parse(row.input) as BirthInput;
  } catch {
    return null;
  }
  return {
    chart: {
      id: row.id, user_id: row.user_id, name: row.name, input,
      is_public: !!row.is_public, created_at: row.created_at, updated_at: row.updated_at,
    },
    mcpEnabled: !!row.mcp_enabled,
  };
}

export function resourceMetadataUrl(origin: string, chartId: string): string {
  return `${origin}/.well-known/oauth-protected-resource/mcp/chart/${chartId}`;
}

export function wwwAuthenticate(origin: string, chartId: string, error?: "invalid_token"): string {
  return `Bearer${error ? ` error="${error}",` : ""} resource_metadata="${resourceMetadataUrl(origin, chartId)}"`;
}

/** Chỉ cập nhật last_used_at nếu đã quá 1 phút — tránh ghi D1 ở mỗi request. */
const TOUCH_AFTER_MS = 60_000;
function stale(lastUsedAt: string | null): boolean {
  return !lastUsedAt || Date.now() - Date.parse(lastUsedAt) > TOUCH_AFTER_MS;
}

/** Trả userId chủ token nếu token hợp lệ cho đúng lá số này, ngược lại null. */
export async function verifyBearer(
  token: string,
  chartId: string,
): Promise<{ kind: "token" | "oauth"; userId: string } | null> {
  if (token.length > 200) return null;
  const hash = await sha256Hex(token);
  const db = getDB();
  const now = nowIso();

  if (token.startsWith(TOKEN_PREFIX.manual)) {
    const row = await db
      .prepare("select id, user_id, last_used_at from mcp_tokens where token_hash = ?1 and chart_id = ?2 and revoked_at is null")
      .bind(hash, chartId)
      .first<{ id: string; user_id: string; last_used_at: string | null }>();
    if (!row) return null;
    if (stale(row.last_used_at)) {
      await db.prepare("update mcp_tokens set last_used_at = ?1 where id = ?2").bind(now, row.id).run();
    }
    return { kind: "token", userId: row.user_id };
  }

  if (token.startsWith(TOKEN_PREFIX.access)) {
    const row = await db
      .prepare(
        `select id, user_id, last_used_at from oauth_tokens
          where access_hash = ?1 and chart_id = ?2 and revoked_at is null and access_expires_at > ?3`,
      )
      .bind(hash, chartId, now)
      .first<{ id: string; user_id: string; last_used_at: string | null }>();
    if (!row) return null;
    if (stale(row.last_used_at)) {
      await db.prepare("update oauth_tokens set last_used_at = ?1 where id = ?2").bind(now, row.id).run();
    }
    return { kind: "oauth", userId: row.user_id };
  }
  return null;
}

export function parseBearer(authorization: string | null): string | null {
  if (!authorization) return null;
  const m = /^Bearer\s+(\S+)$/i.exec(authorization.trim());
  return m ? m[1] : null;
}

export async function resolveAccess(authorization: string | null, chartId: string, origin: string): Promise<AccessResult> {
  const loaded = await loadChartRaw(chartId);
  if (!loaded || !loaded.mcpEnabled) return { ok: false, status: 404 };
  const { chart } = loaded;

  if (authorization !== null) {
    const token = parseBearer(authorization);
    const who = token ? await verifyBearer(token, chartId) : null;
    if (!who || who.userId !== chart.user_id) {
      return { ok: false, status: 401, wwwAuthenticate: wwwAuthenticate(origin, chartId, "invalid_token") };
    }
    return { ok: true, chart, principal: { kind: who.kind, isOwner: true, userId: who.userId } };
  }

  if (chart.is_public) return { ok: true, chart, principal: { kind: "public", isOwner: false } };
  return { ok: false, status: 401, wwwAuthenticate: wwwAuthenticate(origin, chartId) };
}
