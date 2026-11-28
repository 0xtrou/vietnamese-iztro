"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDB } from "@/lib/db/d1";
import { getSessionUser } from "@/lib/auth/server";
import type { BirthInput } from "@/lib/iztro-service";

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
 * Returns chart id; caller can redirect to /chart/[id].
 */
export async function createChart(input: BirthInput): Promise<{ id: string } | { error: string }> {
  const user = await getSessionUser();
  if (!user) return { error: "Bạn cần đăng nhập để tạo lá số" };

  const id = crypto.randomUUID();
  const name = input.name?.trim() || "Lá số";
  try {
    await getDB()
      .prepare("insert into charts (id, user_id, name, input, is_public) values (?1, ?2, ?3, ?4, 1)")
      .bind(id, user.id, name, JSON.stringify(input))
      .run();
  } catch (error) {
    console.warn("[chart/create] insert failed", error);
    return { error: "Chưa an được lá số. Bạn có thể thử lại sau ít phút." };
  }

  revalidatePath("/");
  return { id };
}

/**
 * List current user's charts (newest first). Returns [] if not signed in.
 */
export async function listMyCharts(): Promise<ChartRow[]> {
  const user = await getSessionUser();
  if (!user) return [];
  try {
    const { results } = await getDB()
      .prepare("select * from charts where user_id = ?1 order by created_at desc")
      .bind(user.id)
      .all<ChartDbRow>();
    return results.map(toChartRow);
  } catch {
    return [];
  }
}

/**
 * Get chart by id — anyone if is_public, else owner-only (thay RLS policy charts_select_public).
 */
export async function getChart(id: string): Promise<ChartRow | null> {
  if (!UUID_RE.test(id)) return null;
  try {
    const row = await getDB().prepare("select * from charts where id = ?1").bind(id).first<ChartDbRow>();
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
 * Delete chart. Owner-only (thay RLS policy charts_delete_own).
 */
export async function deleteChart(id: string) {
  const user = await getSessionUser();
  if (!user) return { error: "Bạn cần đăng nhập để xoá lá số" };
  try {
    await getDB().prepare("delete from charts where id = ?1 and user_id = ?2").bind(id, user.id).run();
  } catch (error) {
    console.warn("[chart/delete] delete failed", error);
    return { error: "Chưa xoá được lá số. Bạn có thể thử lại sau ít phút." };
  }
  revalidatePath("/");
  redirect("/");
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
  const stmts = charts.map((c) => {
    const id = c.id && UUID_RE.test(c.id) ? c.id : crypto.randomUUID();
    const createdAt = c.createdAt && !Number.isNaN(Date.parse(c.createdAt))
      ? new Date(c.createdAt).toISOString()
      : new Date().toISOString();
    return db
      .prepare(
        `insert into charts (id, user_id, name, input, is_public, created_at, updated_at)
         values (?1, ?2, ?3, ?4, 1, ?5, ?5)
         on conflict (id) do nothing`,
      )
      .bind(id, user.id, c.input.name?.trim() || "Lá số", JSON.stringify(c.input), createdAt);
  });

  try {
    const results = await db.batch(stmts);
    const imported = results.reduce((n, r) => n + (r.meta?.changes ?? 0), 0);
    return { imported, skipped: charts.length - imported };
  } catch {
    return { imported: 0, skipped: charts.length };
  }
}
