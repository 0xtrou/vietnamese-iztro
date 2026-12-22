"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDB } from "@/lib/db/d1";
import { getSessionUser } from "@/lib/auth/session";
import type { BirthInput } from "@/lib/iztro-service";
import { parseBirthMoment, type BirthMoment } from "@/lib/birth-moment";
import { validateBirthInput } from "@/lib/birth-validate";
import {
  createChartFor, listVersions, restoreVersion, setChartHiddenFor, setChartPublicFor, updateChartFor, type ChartVersion,
} from "@/lib/server/chart-store";

export interface ChartRow {
  id: string;
  user_id: string;
  name: string;
  input: BirthInput;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

interface ChartDbRow {
  id: string;
  user_id: string;
  name: string;
  input: string;
  is_public: number;
  created_at: string;
  updated_at: string;
}

function toChartRow(r: ChartDbRow): ChartRow {
  return { ...r, input: JSON.parse(r.input) as BirthInput, is_public: !!r.is_public };
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Create chart in DB. Requires signed-in user.
 * Returns chart id; caller can redirect to /dashboard/chart/[id].
 */
export async function createChart(input: BirthInput): Promise<{ id: string } | { error: string }> {
  const user = await getSessionUser();
  if (!user) return { error: "Bạn cần đăng nhập để tạo hồ sơ" };

  let id: string;
  try {
    const r = await createChartFor(user.id, input, { kind: "web" });
    if ("error" in r) return r;
    id = r.id;
  } catch (error) {
    console.warn("[chart/create] insert failed", error);
    return { error: "Chưa an được lá số. Bạn có thể thử lại sau ít phút." };
  }

  revalidatePath("/dashboard");
  return { id };
}

/**
 * List current user's charts (newest first). Returns [] if not signed in.
 * Ném lỗi khi đọc không được: trả [] sẽ làm người dùng tưởng lá số đã mất.
 */
export async function listMyCharts(): Promise<ChartRow[]> {
  const user = await getSessionUser();
  if (!user) return [];
  const { results } = await getDB()
    .prepare("select * from charts where user_id = ?1 and hidden_at is null order by created_at desc")
    .bind(user.id)
    .all<ChartDbRow>();
  return results.map(toChartRow);
}

/**
 * Get chart by id — anyone if is_public, else owner-only (thay RLS policy charts_select_public).
 * Lá số đã ẩn trả null với mọi người, kể cả chủ: trang lá số, link công khai, luận giải đều coi như không có.
 */
export async function getChart(id: string): Promise<ChartRow | null> {
  if (!UUID_RE.test(id)) return null;
  try {
    const row = await getDB().prepare("select * from charts where id = ?1 and hidden_at is null").bind(id).first<ChartDbRow>();
    if (!row) return null;
    if (!row.is_public) {
      const user = await getSessionUser();
      if (user?.id !== row.user_id) return null;
    }
    return toChartRow(row);
  } catch {
    return null;
  }
}

/**
 * Sửa thông tin sinh / tuỳ chọn an sao. Owner-only.
 * Lá số đổi thì các luận giải LLM đã cache cho lá số này không còn đúng → xoá hết.
 */
export async function updateChart(id: string, input: BirthInput): Promise<{ ok: true } | { error: string }> {
  const user = await getSessionUser();
  if (!user) return { error: "Bạn cần đăng nhập để sửa hồ sơ" };
  if (!UUID_RE.test(id)) return { error: "Hồ sơ không tồn tại" };
  const v = validateBirthInput(input);
  if (!v.ok) return { error: Object.values(v.errors)[0] ?? "Thông tin chưa hợp lệ" };

  try {
    const r = await updateChartFor(user.id, id, input, { kind: "web" });
    if ("error" in r) return r;
  } catch (error) {
    console.warn("[chart/update] update failed", error);
    return { error: "Chưa lưu được thay đổi. Bạn có thể thử lại sau ít phút." };
  }

  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/chart/${id}`, "layout");
  return { ok: true };
}

/** Lưu giờ đồng hồ và nơi sinh cho Hoàng Đạo (null = bỏ). Không đổi lá số Tử Vi nên giữ luận giải đã lưu. Owner-only. */
export async function setBirthMoment(id: string, raw: BirthMoment | null): Promise<{ ok: true } | { error: string }> {
  const moment = raw === null ? undefined : parseBirthMoment(raw);
  if (typeof moment === "string") return { error: moment };
  const [user, chart] = await Promise.all([getSessionUser(), getChart(id)]);
  if (!user || chart?.user_id !== user.id) return { error: "Bạn không có quyền sửa hồ sơ này" };
  try {
    const r = await updateChartFor(user.id, id, { ...chart.input, moment }, { kind: "web" }, { keepReadings: true });
    if ("error" in r) return r;
  } catch (error) {
    console.warn("[chart/moment] update failed", error);
    return { error: "Chưa lưu được giờ sinh. Bạn có thể thử lại sau ít phút." };
  }
  revalidatePath(`/dashboard/chart/${id}`, "layout");
  return { ok: true };
}

/**
 * Bật/tắt công khai. Owner-only. Công khai = ai có link đều xem lá số, đọc bản llm.md và đọc qua MCP
 * không cần token (luận giải đã lưu vẫn chỉ chủ đọc). Lá số mới mặc định riêng tư.
 */
export async function setChartPublic(id: string, isPublic: boolean): Promise<{ ok: true } | { error: string }> {
  const user = await getSessionUser();
  if (!user) return { error: "Bạn cần đăng nhập" };
  if (!UUID_RE.test(id)) return { error: "Hồ sơ không tồn tại" };
  try {
    const r = await setChartPublicFor(user.id, id, isPublic, { kind: "web" });
    if ("error" in r) return r;
  } catch (error) {
    console.warn("[chart/public] update failed", error);
    return { error: "Chưa đổi được chế độ chia sẻ. Bạn có thể thử lại sau ít phút." };
  }
  revalidatePath(`/dashboard/chart/${id}`, "layout");
  return { ok: true };
}

/**
 * Ẩn lá số (không xoá). Owner-only. Web chỉ có chiều ẩn: mở lại qua API /api/chart/<id>/unhide hoặc tool MCP.
 */
export async function hideChart(id: string): Promise<{ ok: true } | { error: string }> {
  const user = await getSessionUser();
  if (!user) return { error: "Bạn cần đăng nhập" };
  if (!UUID_RE.test(id)) return { error: "Hồ sơ không tồn tại" };
  try {
    const r = await setChartHiddenFor(user.id, id, true, { kind: "web" });
    if ("error" in r) return r;
  } catch (error) {
    console.warn("[chart/hide] failed", error);
    return { error: "Chưa ẩn được hồ sơ. Bạn có thể thử lại sau ít phút." };
  }
  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/chart/${id}`, "layout");
  return { ok: true };
}

/**
 * Delete chart. Owner-only (thay RLS policy charts_delete_own).
 */
export async function deleteChart(id: string) {
  const user = await getSessionUser();
  if (!user) return { error: "Bạn cần đăng nhập để xoá hồ sơ" };
  try {
    await getDB().prepare("delete from charts where id = ?1 and user_id = ?2").bind(id, user.id).run();
  } catch (error) {
    console.warn("[chart/delete] delete failed", error);
    return { error: "Chưa xoá được hồ sơ. Bạn có thể thử lại sau ít phút." };
  }
  revalidatePath("/dashboard");
  redirect("/dashboard");
}

/**
 * Bulk import — used by localStorage migration.
 * Skips charts that already exist (by id).
 */
export async function importLocalCharts(
  charts: { id?: string; input: BirthInput; createdAt?: string }[],
): Promise<{ imported: number; skipped: number }> {
  const user = await getSessionUser();
  if (!user) return { imported: 0, skipped: 0 };
  if (charts.length === 0) return { imported: 0, skipped: 0 };

  const db = getDB();
  const stmts = charts.flatMap((c) => {
    const id = c.id && UUID_RE.test(c.id) ? c.id : crypto.randomUUID();
    const createdAt = c.createdAt && !Number.isNaN(Date.parse(c.createdAt))
      ? new Date(c.createdAt).toISOString()
      : new Date().toISOString();
    const insert = db
      .prepare(
        `insert into charts (id, user_id, name, input, is_public, created_at, updated_at)
         values (?1, ?2, ?3, ?4, 0, ?5, ?5)
         on conflict (id) do nothing`,
      )
      .bind(id, user.id, c.input.name?.trim() || "Hồ sơ", JSON.stringify(c.input), createdAt);
    // Phiên bản 1 chỉ khi lá số vừa được chèn (chưa có lịch sử) — on conflict do nothing thì bỏ qua.
    const v1 = db
      .prepare(
        `insert into chart_versions (id, chart_id, user_id, version, action, name, input, is_public, actor_kind, created_at)
         select ?1, c.id, c.user_id, 1, 'import', c.name, c.input, c.is_public, 'web', c.created_at
           from charts c where c.id = ?2 and c.user_id = ?3
            and not exists (select 1 from chart_versions v where v.chart_id = c.id)`,
      )
      .bind(crypto.randomUUID(), id, user.id);
    return [insert, v1];
  });

  try {
    const results = await db.batch(stmts);
    const imported = results.filter((_, i) => i % 2 === 0).reduce((n, r) => n + (r.meta?.changes ?? 0), 0);
    return { imported, skipped: charts.length - imported };
  } catch {
    return { imported: 0, skipped: charts.length };
  }
}

/** Lịch sử thay đổi của lá số (mới nhất trước). Owner-only. */
export async function getChartVersions(id: string): Promise<{ versions: ChartVersion[] } | { error: string }> {
  const user = await getSessionUser();
  if (!user) return { error: "Bạn cần đăng nhập" };
  try {
    const versions = await listVersions(user.id, id, 100);
    if (!versions) return { error: "Bạn không có quyền với hồ sơ này" };
    return { versions };
  } catch (error) {
    console.warn("[chart/versions] failed", error);
    return { error: "Chưa tải được lịch sử." };
  }
}

/** Khôi phục thông tin sinh của một phiên bản cũ (tạo phiên bản mới, không mất lịch sử). Owner-only. */
export async function restoreChartVersion(id: string, version: number): Promise<{ ok: true; version: number } | { error: string }> {
  const user = await getSessionUser();
  if (!user) return { error: "Bạn cần đăng nhập" };
  try {
    const r = await restoreVersion(user.id, id, version, { kind: "web" });
    if ("error" in r) return r;
    revalidatePath("/dashboard");
    revalidatePath(`/dashboard/chart/${id}`, "layout");
    return r;
  } catch (error) {
    console.warn("[chart/restore] failed", error);
    return { error: "Chưa khôi phục được. Thử lại sau." };
  }
}
