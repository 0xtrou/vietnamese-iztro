/**
 * Quyền truy cập MCP cấp TÀI KHOẢN: một endpoint /mcp, Bearer token (thủ công hoặc OAuth) xác định user + scope.
 *
 *  - Thiếu / sai / hết hạn / đã thu hồi Bearer → 401 kèm WWW-Authenticate trỏ resource metadata (để client chạy OAuth).
 *  - Agent chỉ thấy lá số của chính user, chủ không tắt với agent (mcp_settings.enabled = 0) VÀ chưa ẩn (charts.hidden_at).
 *    Lá số tắt / ẩn / của người khác đều trả "không tìm thấy" (không lộ lá số có tồn tại hay không).
 *    Lá số ẩn chỉ hiện qua tool list_hidden_charts / unhide_chart.
 */

import { getDB, nowIso } from "@/lib/db/d1";
import type { ChartRow } from "@/lib/actions/chart";
import type { BirthInput } from "@/lib/iztro-service";
import { sha256Hex, TOKEN_PREFIX } from "./crypto";
import { ALL_SCOPES, mcpResource } from "./oauth";

export interface Principal {
  kind: "token" | "oauth";
  userId: string;
  scopes: string[];
  /** Tên hiển thị trong lịch sử thay đổi: tên token hoặc tên ứng dụng OAuth. */
  actorName: string;
}

export type AccessResult =
  | { ok: true; principal: Principal }
  | { ok: false; status: 401; wwwAuthenticate: string };

export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function resourceMetadataUrl(origin: string): string {
  return `${origin}/.well-known/oauth-protected-resource/mcp`;
}

export function wwwAuthenticate(origin: string, error?: "invalid_token"): string {
  return `Bearer${error ? ` error="${error}",` : ""} resource_metadata="${resourceMetadataUrl(origin)}", scope="${ALL_SCOPES.join(" ")}"`;
}

/** Chỉ cập nhật last_used_at nếu đã quá 1 phút — tránh ghi D1 ở mỗi request. */
const TOUCH_AFTER_MS = 60_000;
function stale(lastUsedAt: string | null): boolean {
  return !lastUsedAt || Date.now() - Date.parse(lastUsedAt) > TOUCH_AFTER_MS;
}

export async function verifyBearer(token: string, origin?: string): Promise<Principal | null> {
  if (token.length > 200) return null;
  const hash = await sha256Hex(token);
  const db = getDB();
  const now = nowIso();

  if (token.startsWith(TOKEN_PREFIX.manual) || token.startsWith(TOKEN_PREFIX.manualWrite)) {
    const row = await db
      .prepare("select id, user_id, name, scope, last_used_at from mcp_tokens where token_hash = ?1 and revoked_at is null")
      .bind(hash)
      .first<{ id: string; user_id: string; name: string; scope: string; last_used_at: string | null }>();
    if (!row) return null;
    if (stale(row.last_used_at)) {
      await db.prepare("update mcp_tokens set last_used_at = ?1 where id = ?2").bind(now, row.id).run();
    }
    return { kind: "token", userId: row.user_id, scopes: row.scope.split(" "), actorName: row.name };
  }

  if (token.startsWith(TOKEN_PREFIX.access)) {
    const row = await db
      .prepare(
        `select t.id, t.user_id, t.scope, t.resource, t.last_used_at, c.client_name
           from oauth_tokens t join oauth_clients c on c.client_id = t.client_id
          where t.access_hash = ?1 and t.revoked_at is null and t.access_expires_at > ?2`,
      )
      .bind(hash, now)
      .first<{ id: string; user_id: string; scope: string; resource: string | null; last_used_at: string | null; client_name: string }>();
    if (!row) return null;
    // Token cấp cho resource khác (audience) → không nhận.
    if (origin && row.resource && !row.resource.startsWith(origin)) return null;
    if (stale(row.last_used_at)) {
      await db.prepare("update oauth_tokens set last_used_at = ?1 where id = ?2").bind(now, row.id).run();
    }
    return { kind: "oauth", userId: row.user_id, scopes: row.scope.split(" "), actorName: row.client_name };
  }
  return null;
}

export function parseBearer(authorization: string | null): string | null {
  if (!authorization) return null;
  const m = /^Bearer\s+(\S+)$/i.exec(authorization.trim());
  return m ? m[1] : null;
}

export async function resolveAccess(authorization: string | null, origin: string): Promise<AccessResult> {
  const token = parseBearer(authorization);
  if (!token) return { ok: false, status: 401, wwwAuthenticate: wwwAuthenticate(origin) };
  const who = await verifyBearer(token, origin);
  if (!who) return { ok: false, status: 401, wwwAuthenticate: wwwAuthenticate(origin, "invalid_token") };
  return { ok: true, principal: who };
}

export { mcpResource };

// ---------------------------------------------------------------- lá số mà agent thấy

interface ChartRawRow {
  id: string; user_id: string; name: string; input: string; is_public: number; created_at: string; updated_at: string;
  version: number | null;
}

export interface AgentChart {
  chart: ChartRow;
  version: number | null;
}

function toAgentChart(row: ChartRawRow): AgentChart | null {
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
    version: row.version,
  };
}

const VISIBLE_SQL = `select c.id, c.user_id, c.name, c.input, c.is_public, c.created_at, c.updated_at,
        (select max(v.version) from chart_versions v where v.chart_id = c.id) as version
   from charts c left join mcp_settings s on s.chart_id = c.id
  where c.user_id = ?1 and coalesce(s.enabled, 1) = 1 and c.hidden_at is null`;

/** Một lá số của user mà agent được thấy, hoặc null. */
export async function loadAgentChart(userId: string, chartId: string): Promise<AgentChart | null> {
  if (typeof chartId !== "string" || !UUID_RE.test(chartId)) return null;
  const row = await getDB().prepare(`${VISIBLE_SQL} and c.id = ?2`).bind(userId, chartId.toLowerCase()).first<ChartRawRow>();
  return row ? toAgentChart(row) : null;
}

/** Hồ sơ có `input` hỏng bị loại ngay trong SQL để số dòng trả về đúng với phân trang. */
export async function listAgentCharts(userId: string, { limit, offset }: { limit: number; offset: number }): Promise<AgentChart[]> {
  const { results } = await getDB().prepare(`${VISIBLE_SQL} and json_valid(c.input) order by c.updated_at desc, c.id limit ?2 offset ?3`).bind(userId, limit, offset).all<ChartRawRow>();
  return results.map(toAgentChart).filter((c): c is AgentChart => c !== null);
}

/** Lá số công khai theo id (cho /dashboard/chart/<id>/llm.md) — không cần đăng nhập, riêng tư hoặc đã ẩn trả null. */
export async function loadPublicChart(chartId: string): Promise<ChartRow | null> {
  if (typeof chartId !== "string" || !UUID_RE.test(chartId)) return null;
  const row = await getDB()
    .prepare("select c.id, c.user_id, c.name, c.input, c.is_public, c.created_at, c.updated_at, null as version from charts c where c.id = ?1 and c.is_public = 1 and c.hidden_at is null")
    .bind(chartId.toLowerCase())
    .first<ChartRawRow>();
  return row ? toAgentChart(row)?.chart ?? null : null;
}
