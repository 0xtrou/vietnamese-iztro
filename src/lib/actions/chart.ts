"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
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

/**
 * Create chart in DB. Requires signed-in user.
 * Returns chart id; caller can redirect to /chart/[id].
 */
export async function createChart(input: BirthInput): Promise<{ id: string } | { error: string }> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Bạn cần đăng nhập để tạo lá số" };

  const name = input.name?.trim() || "Lá số";
  const { data, error } = await supabase
    .from("charts")
    .insert({ user_id: user.id, name, input, is_public: true })
    .select("id")
    .single();

  if (error || !data) {
    console.warn("[chart/create] insert failed", error);
    return { error: "Chưa an được lá số. Bạn có thể thử lại sau ít phút." };
  }

  revalidatePath("/");
  return { id: data.id };
}

/**
 * List current user's charts (newest first). Returns [] if not signed in.
 */
export async function listMyCharts(): Promise<ChartRow[]> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from("charts")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) return [];
  return (data ?? []) as ChartRow[];
}

/**
 * Get chart by id (anyone if is_public, else owner-only via RLS).
 */
export async function getChart(id: string): Promise<ChartRow | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("charts")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error || !data) return null;
  return data as ChartRow;
}

/**
 * Delete chart. Owner-only via RLS.
 */
export async function deleteChart(id: string) {
  const supabase = createClient();
  const { error } = await supabase.from("charts").delete().eq("id", id);
  if (error) {
    console.warn("[chart/delete] delete failed", error);
    return { error: "Chưa xoá được lá số. Bạn có thể thử lại sau ít phút." };
  }
  revalidatePath("/");
  redirect("/");
}

/**
 * Bulk import — used by localStorage migration.
 * Skips charts that already exist (by id, owner-scoped).
 */
export async function importLocalCharts(
  charts: { id?: string; input: BirthInput; createdAt?: string }[],
): Promise<{ imported: number; skipped: number }> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { imported: 0, skipped: 0 };

  if (charts.length === 0) return { imported: 0, skipped: 0 };

  // Insert with user_id; existing IDs preserved. Conflict on id → skip.
  const rows = charts.map((c) => ({
    ...(c.id ? { id: c.id } : {}),
    user_id: user.id,
    name: c.input.name?.trim() || "Lá số",
    input: c.input,
    is_public: true,
    ...(c.createdAt ? { created_at: c.createdAt } : {}),
  }));

  const { data, error } = await supabase
    .from("charts")
    .upsert(rows, { onConflict: "id", ignoreDuplicates: true })
    .select("id");

  if (error) return { imported: 0, skipped: charts.length };
  const imported = data?.length ?? 0;
  return { imported, skipped: charts.length - imported };
}
