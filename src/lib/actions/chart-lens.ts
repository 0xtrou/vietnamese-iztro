"use server";

import { getDB, nowIso } from "@/lib/db/d1";
import { getSessionUser } from "@/lib/auth/session";
import type { Frame, Layer } from "@/lib/interpretation/types";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const FRAMES: Frame[] = ["nature", "lesson"];
const LAYERS: Layer[] = ["truyenthong", "tamly", "tamlinh"];

/** Cách luận đã lưu của lá số — chỉ chủ lá số (người khác: null, dùng localStorage). */
export async function getChartLens(chartId: string): Promise<{ frame: Frame; layer: Layer } | null> {
  if (!UUID_RE.test(chartId)) return null;
  const user = await getSessionUser();
  if (!user) return null;
  try {
    const row = await getDB()
      .prepare("select l.frame, l.layer from chart_lens l join charts c on c.id = l.chart_id where l.chart_id = ?1 and c.user_id = ?2")
      .bind(chartId, user.id)
      .first<{ frame: Frame; layer: Layer }>();
    return row && FRAMES.includes(row.frame) && LAYERS.includes(row.layer) ? row : null;
  } catch {
    return null;
  }
}

/** Lưu cách luận cho lá số. Owner-only; người khác: no-op (không lỗi — họ dùng localStorage). */
export async function saveChartLens(chartId: string, frame: Frame, layer: Layer): Promise<{ ok: boolean }> {
  if (!UUID_RE.test(chartId) || !FRAMES.includes(frame) || !LAYERS.includes(layer)) return { ok: false };
  const user = await getSessionUser();
  if (!user) return { ok: false };
  try {
    const res = await getDB()
      .prepare(
        `insert into chart_lens (chart_id, frame, layer, updated_at)
         select c.id, ?2, ?3, ?4 from charts c where c.id = ?1 and c.user_id = ?5
         on conflict (chart_id) do update set frame = excluded.frame, layer = excluded.layer, updated_at = excluded.updated_at`,
      )
      .bind(chartId, frame, layer, nowIso(), user.id)
      .run();
    return { ok: !!res.meta?.changes };
  } catch {
    return { ok: false };
  }
}
