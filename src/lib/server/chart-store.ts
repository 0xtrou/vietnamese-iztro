/**
 * Ghi lá số + lịch sử phiên bản. SERVER ONLY, không "use server" — dùng chung cho server actions (web)
 * và tool MCP (token / OAuth). Mọi hàm nhận userId đã xác thực; tự kiểm quyền sở hữu bằng điều kiện SQL.
 *
 * Mỗi thay đổi ghi một dòng chart_versions (chụp trạng thái SAU thay đổi) trong CÙNG batch (D1 batch = transaction).
 * Không có hàm xoá ở đây: agent không được xoá. Xoá lá số chỉ ở server action deleteChart (web).
 * Ẩn lá số (setChartHiddenFor) không xoá gì: lá số ẩn coi như không có ở web và ở tool đọc / ghi của agent,
 * chỉ API /api/chart/hidden và tool MCP list_hidden_charts / unhide_chart thấy được.
 */

import { getDB, nowIso } from "@/lib/db/d1";
import type { BirthInput, ChartOptions } from "@/lib/iztro-service";
import { parseBirthMoment } from "@/lib/birth-moment";
import { validateBirthInput } from "@/lib/birth-validate";

export type Actor = { kind: "web" } | { kind: "token" | "oauth"; name: string };
export type VersionAction = "create" | "update" | "visibility" | "restore" | "import" | "hide" | "unhide";

export interface ChartVersion {
  version: number;
  action: VersionAction;
  name: string;
  input: BirthInput;
  isPublic: boolean;
  actorKind: Actor["kind"];
  actorName: string | null;
  restoredFrom: number | null;
  createdAt: string;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Agent tạo tối đa bấy nhiêu lá số / 24h / tài khoản — chặn vòng lặp tạo hàng loạt. */
export const AGENT_CREATE_LIMIT_PER_DAY = 30;

/**
 * Câu lệnh ghi một phiên bản mới, chụp lại dòng charts hiện tại (chạy SAU câu update trong cùng batch).
 * Không khớp chủ → không chèn gì.
 */
export function versionInsert(
  db: D1Database,
  p: { chartId: string; userId: string; action: VersionAction; actor: Actor; restoredFrom?: number | null; at?: string },
): D1PreparedStatement {
  return db
    .prepare(
      `insert into chart_versions (id, chart_id, user_id, version, action, name, input, is_public, actor_kind, actor_name, restored_from, created_at)
       select ?1, c.id, c.user_id,
              coalesce((select max(v.version) from chart_versions v where v.chart_id = c.id), 0) + 1,
              ?4, c.name, c.input, c.is_public, ?5, ?6, ?7, ?8
         from charts c where c.id = ?2 and c.user_id = ?3`,
    )
    .bind(
      crypto.randomUUID(), p.chartId, p.userId, p.action, p.actor.kind,
      p.actor.kind === "web" ? null : p.actor.name.slice(0, 100), p.restoredFrom ?? null, p.at ?? nowIso(),
    );
}

const OPTION_VALUES: { [K in keyof ChartOptions]: readonly ChartOptions[K][] } = {
  yearDivide: ["exact", "normal"],
  horoscopeDivide: ["exact", "normal"],
  ageDivide: ["normal", "birthday"],
  dayDivide: ["forward", "current"],
  fixLeap: [true, false],
};

/**
 * Chuẩn hoá BirthInput từ nguồn không tin cậy (tham số tool MCP): chỉ giữ field đã biết, đúng kiểu.
 * Trả lỗi tiếng Việt đầu tiên nếu sai.
 */
export function sanitizeBirthInput(raw: unknown): { ok: true; input: BirthInput } | { ok: false; error: string } {
  if (typeof raw !== "object" || raw === null) return { ok: false, error: "Thiếu thông tin sinh" };
  const r = raw as Record<string, unknown>;
  const name = typeof r.name === "string" ? r.name.trim().slice(0, 100) : "";
  if (r.gender !== "male" && r.gender !== "female") return { ok: false, error: "gender phải là male hoặc female" };
  if (r.calendar !== "solar" && r.calendar !== "lunar") return { ok: false, error: "calendar phải là solar hoặc lunar" };
  if (typeof r.date !== "string" || r.date.length > 12) return { ok: false, error: "date phải dạng YYYY-M-D" };
  if (typeof r.timeIndex !== "number" || !Number.isInteger(r.timeIndex)) return { ok: false, error: "timeIndex phải là số nguyên 0–12" };
  const input: BirthInput = { name, gender: r.gender, calendar: r.calendar, date: r.date.trim(), timeIndex: r.timeIndex };
  if (r.isLeapMonth !== undefined) {
    if (typeof r.isLeapMonth !== "boolean") return { ok: false, error: "isLeapMonth phải là boolean" };
    if (r.isLeapMonth) input.isLeapMonth = true;
  }
  if (r.birthPlace !== undefined && r.birthPlace !== null) {
    if (typeof r.birthPlace !== "string") return { ok: false, error: "birthPlace phải là chuỗi" };
    const place = r.birthPlace.trim().slice(0, 120);
    if (place) input.birthPlace = place;
  }
  if (r.options !== undefined && r.options !== null) {
    if (typeof r.options !== "object") return { ok: false, error: "options phải là object" };
    const o = r.options as Record<string, unknown>;
    const options: Partial<ChartOptions> = {};
    for (const key of Object.keys(OPTION_VALUES) as (keyof ChartOptions)[]) {
      if (o[key] === undefined) continue;
      if (!(OPTION_VALUES[key] as readonly unknown[]).includes(o[key])) return { ok: false, error: `options.${key} không hợp lệ` };
      (options as Record<string, unknown>)[key] = o[key];
    }
    if (Object.keys(options).length) input.options = options;
  }
  if (r.moment !== undefined && r.moment !== null) {
    const moment = parseBirthMoment(r.moment);
    if (typeof moment === "string") return { ok: false, error: moment };
    input.moment = moment;
  }
  const v = validateBirthInput(input);
  if (!v.ok) return { ok: false, error: Object.values(v.errors)[0] ?? "Thông tin chưa hợp lệ" };
  return { ok: true, input };
}

export async function createChartFor(
  userId: string,
  input: BirthInput,
  actor: Actor,
): Promise<{ id: string } | { error: string }> {
  const db = getDB();
  if (actor.kind !== "web") {
    const since = new Date(Date.now() - 24 * 3600_000).toISOString();
    const n = await db
      .prepare("select count(*) as n from chart_versions where user_id = ?1 and action = 'create' and actor_kind <> 'web' and created_at > ?2")
      .bind(userId, since)
      .first<{ n: number }>();
    if ((n?.n ?? 0) >= AGENT_CREATE_LIMIT_PER_DAY) return { error: `Agent đã tạo quá ${AGENT_CREATE_LIMIT_PER_DAY} lá số trong 24 giờ. Thử lại sau.` };
  }
  const id = crypto.randomUUID();
  const name = input.name?.trim() || "Lá số";
  const at = nowIso();
  await db.batch([
    db
      .prepare("insert into charts (id, user_id, name, input, is_public, created_at, updated_at) values (?1, ?2, ?3, ?4, 0, ?5, ?5)")
      .bind(id, userId, name, JSON.stringify({ ...input, name }), at),
    versionInsert(db, { chartId: id, userId, action: "create", actor, at }),
  ]);
  return { id };
}

/**
 * Sửa thông tin sinh / tuỳ chọn. Luận giải LLM đã cache không còn đúng → xoá, trừ khi `keepReadings` (thay đổi không đụng tới lá số).
 * `expectedVersion` (tuỳ chọn): chống ghi đè khi phiên bản hiện tại đã khác.
 */
export async function updateChartFor(
  userId: string,
  chartId: string,
  input: BirthInput,
  actor: Actor,
  opts: { expectedVersion?: number; action?: VersionAction; restoredFrom?: number; keepReadings?: boolean } = {},
): Promise<{ ok: true; version: number } | { error: string }> {
  if (!UUID_RE.test(chartId)) return { error: "Lá số không tồn tại" };
  const db = getDB();
  if (opts.expectedVersion !== undefined) {
    const cur = await currentVersion(chartId);
    if (cur !== opts.expectedVersion) return { error: `Lá số đã đổi sang phiên bản ${cur ?? "?"} (bạn gửi ${opts.expectedVersion}). Đọc lại rồi sửa.` };
  }
  const name = input.name?.trim() || "Lá số";
  const [res] = await db.batch([
    db
      .prepare("update charts set name = ?1, input = ?2, updated_at = ?5 where id = ?3 and user_id = ?4")
      .bind(name, JSON.stringify({ ...input, name }), chartId, userId, nowIso()),
    ...(opts.keepReadings ? [] : [
      db
        .prepare("delete from llm_cache where chart_id = ?1 and exists (select 1 from charts where id = ?1 and user_id = ?2)")
        .bind(chartId, userId),
    ]),
    versionInsert(db, { chartId, userId, action: opts.action ?? "update", actor, restoredFrom: opts.restoredFrom }),
  ]);
  if (!res.meta?.changes) return { error: "Bạn không có quyền sửa lá số này" };
  return { ok: true, version: (await currentVersion(chartId)) ?? 0 };
}

export async function setChartPublicFor(userId: string, chartId: string, isPublic: boolean, actor: Actor): Promise<{ ok: true } | { error: string }> {
  if (!UUID_RE.test(chartId)) return { error: "Lá số không tồn tại" };
  const db = getDB();
  const [res] = await db.batch([
    db
      .prepare("update charts set is_public = ?1, updated_at = ?4 where id = ?2 and user_id = ?3 and is_public <> ?1")
      .bind(isPublic ? 1 : 0, chartId, userId, nowIso()),
    // Chỉ ghi phiên bản khi trạng thái công khai khác phiên bản mới nhất (tức là thật sự đổi).
    db
      .prepare(
        `insert into chart_versions (id, chart_id, user_id, version, action, name, input, is_public, actor_kind, actor_name, created_at)
         select ?1, c.id, c.user_id, coalesce((select max(v.version) from chart_versions v where v.chart_id = c.id), 0) + 1,
                'visibility', c.name, c.input, c.is_public, ?4, ?5, ?6
           from charts c where c.id = ?2 and c.user_id = ?3
            and c.is_public <> coalesce((select v.is_public from chart_versions v where v.chart_id = c.id order by v.version desc limit 1), -1)`,
      )
      .bind(crypto.randomUUID(), chartId, userId, actor.kind, actor.kind === "web" ? null : actor.name, nowIso()),
  ]);
  if (!res.meta?.changes) {
    const owned = await db.prepare("select 1 as x from charts where id = ?1 and user_id = ?2").bind(chartId, userId).first();
    if (!owned) return { error: "Bạn không có quyền sửa lá số này" };
  }
  return { ok: true };
}

/** Lá số agent được thấy: chủ không tắt ở trang Kết nối (mcp_settings.enabled = 0). `c` là alias của charts. */
export const AGENT_ENABLED_SQL = "not exists (select 1 from mcp_settings s where s.chart_id = c.id and s.enabled = 0)";

export interface HiddenChart {
  id: string;
  name: string;
  input: BirthInput;
  isPublic: boolean;
  hiddenAt: string;
  version: number | null;
}

/**
 * Ẩn / mở lại một lá số. Ghi phiên bản `hide` / `unhide` trong cùng batch, chỉ khi trạng thái thật sự đổi.
 * `agentOnly`: chỉ cho lá số mà agent được thấy (MCP) — lá số chủ đã tắt với agent coi như không tồn tại.
 */
export async function setChartHiddenFor(
  userId: string,
  chartId: string,
  hidden: boolean,
  actor: Actor,
  opts: { agentOnly?: boolean } = {},
): Promise<{ ok: true; changed: boolean } | { error: string }> {
  if (typeof chartId !== "string" || !UUID_RE.test(chartId)) return { error: "Lá số không tồn tại" };
  const id = chartId.toLowerCase();
  const db = getDB();
  const at = nowIso();
  const agentCond = opts.agentOnly ? ` and ${AGENT_ENABLED_SQL}` : "";
  // Chỉ ghi phiên bản khi trạng thái khác lần ẩn / mở gần nhất trong lịch sử (tức là thật sự đổi), như setChartPublicFor.
  const [res] = await db.batch([
    db
      .prepare(
        `update charts set hidden_at = ?1, updated_at = ?2
          where id = ?3 and user_id = ?4 and hidden_at is ${hidden ? "null" : "not null"}
            and exists (select 1 from charts c where c.id = charts.id${agentCond})`,
      )
      .bind(hidden ? at : null, at, id, userId),
    db
      .prepare(
        `insert into chart_versions (id, chart_id, user_id, version, action, name, input, is_public, actor_kind, actor_name, created_at)
         select ?1, c.id, c.user_id, coalesce((select max(v.version) from chart_versions v where v.chart_id = c.id), 0) + 1,
                ?4, c.name, c.input, c.is_public, ?5, ?6, ?7
           from charts c where c.id = ?2 and c.user_id = ?3 and c.hidden_at is ${hidden ? "not null" : "null"}
            and coalesce((select v.action from chart_versions v where v.chart_id = c.id and v.action in ('hide', 'unhide')
                          order by v.version desc limit 1), 'unhide') <> ?4`,
      )
      .bind(crypto.randomUUID(), id, userId, hidden ? "hide" : "unhide", actor.kind, actor.kind === "web" ? null : actor.name.slice(0, 100), at),
  ]);
  if (res.meta?.changes) return { ok: true, changed: true };
  const row = await db
    .prepare(`select c.hidden_at from charts c where c.id = ?1 and c.user_id = ?2${agentCond}`)
    .bind(id, userId)
    .first<{ hidden_at: string | null }>();
  if (!row) return { error: "Lá số không tồn tại" };
  return { ok: true, changed: false };
}

/** Lá số đã ẩn của user (mới ẩn trước). `agentOnly`: bỏ lá số chủ đã tắt với agent. */
export async function listHiddenChartsFor(userId: string, opts: { agentOnly?: boolean; limit?: number; offset?: number } = {}): Promise<HiddenChart[]> {
  const { results } = await getDB()
    .prepare(
      `select c.id, c.name, c.input, c.is_public, c.hidden_at,
              (select max(v.version) from chart_versions v where v.chart_id = c.id) as version
         from charts c where c.user_id = ?1 and c.hidden_at is not null and json_valid(c.input)${opts.agentOnly ? ` and ${AGENT_ENABLED_SQL}` : ""}
        order by c.hidden_at desc, c.id limit ?2 offset ?3`,
    )
    .bind(userId, opts.limit ?? 200, opts.offset ?? 0)
    .all<{ id: string; name: string; input: string; is_public: number; hidden_at: string; version: number | null }>();
  return results.flatMap((r) => {
    try {
      return [{ id: r.id, name: r.name, input: JSON.parse(r.input) as BirthInput, isPublic: !!r.is_public, hiddenAt: r.hidden_at, version: r.version }];
    } catch {
      return [];
    }
  });
}

export async function currentVersion(chartId: string): Promise<number | null> {
  const r = await getDB()
    .prepare("select max(version) as v from chart_versions where chart_id = ?1")
    .bind(chartId)
    .first<{ v: number | null }>();
  return r?.v ?? null;
}

interface VersionRow {
  version: number; action: VersionAction; name: string; input: string; is_public: number;
  actor_kind: Actor["kind"]; actor_name: string | null; restored_from: number | null; created_at: string;
}

function toVersion(r: VersionRow): ChartVersion {
  let input: BirthInput;
  try {
    input = JSON.parse(r.input) as BirthInput;
  } catch {
    input = { name: r.name, gender: "male", calendar: "solar", date: "", timeIndex: 0 };
  }
  return {
    version: r.version, action: r.action, name: r.name, input, isPublic: !!r.is_public,
    actorKind: r.actor_kind, actorName: r.actor_name, restoredFrom: r.restored_from, createdAt: r.created_at,
  };
}

/** Lịch sử của một lá số (mới nhất trước). Chỉ chủ. */
export async function listVersions(userId: string, chartId: string, limit = 50, offset = 0): Promise<ChartVersion[] | null> {
  if (!UUID_RE.test(chartId)) return null;
  const db = getDB();
  const owned = await db.prepare("select 1 as x from charts where id = ?1 and user_id = ?2").bind(chartId, userId).first();
  if (!owned) return null;
  const { results } = await db
    .prepare(
      `select version, action, name, input, is_public, actor_kind, actor_name, restored_from, created_at
         from chart_versions where chart_id = ?1 order by version desc limit ?2 offset ?3`,
    )
    .bind(chartId, Math.min(Math.max(limit, 1), 200), offset)
    .all<VersionRow>();
  return results.map(toVersion);
}

/**
 * Khôi phục thông tin sinh (tên + input) của một phiên bản cũ → tạo phiên bản mới.
 * KHÔNG khôi phục chế độ công khai: quay về bản cũ không được âm thầm công khai lá số.
 */
export async function restoreVersion(userId: string, chartId: string, version: number, actor: Actor): Promise<{ ok: true; version: number } | { error: string }> {
  if (!UUID_RE.test(chartId) || !Number.isInteger(version) || version < 1) return { error: "Phiên bản không hợp lệ" };
  const row = await getDB()
    .prepare(
      `select version, action, name, input, is_public, actor_kind, actor_name, restored_from, created_at
         from chart_versions where chart_id = ?1 and user_id = ?2 and version = ?3`,
    )
    .bind(chartId, userId, version)
    .first<VersionRow>();
  if (!row) return { error: "Không tìm thấy phiên bản này" };
  const v = toVersion(row);
  return updateChartFor(userId, chartId, { ...v.input, name: v.name }, actor, { action: "restore", restoredFrom: version });
}
