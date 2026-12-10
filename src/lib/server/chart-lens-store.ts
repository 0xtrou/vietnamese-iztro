/**
 * Cách luận (khung + tầng) của lá số cho agent (MCP get_lens / set_lens).
 * Cùng bảng chart_lens với server action src/lib/actions/chart-lens.ts (web), nên đổi ở đây thì web của chủ cũng đổi theo.
 * Không đụng server action đó: nó dùng session cookie, còn agent đi bằng token (userId từ principal).
 * Không gọi LLM.
 */

import { getDB, nowIso } from "@/lib/db/d1";
import type { Frame, Layer } from "@/lib/interpretation/types";
import { LAYER_LABELS_BY_FRAME } from "@/lib/interpretation/types";
import { loadKnowledgeDump } from "@/lib/server/knowledge-db";

export const FRAMES: Frame[] = ["nature", "lesson"];
export const LAYERS: Layer[] = ["truyenthong", "tamly", "tamlinh"];
export const DEFAULT_LENS = { frame: "nature" as Frame, layer: "truyenthong" as Layer };

const FRAME_FALLBACK: Record<Frame, string> = { nature: "Bản chất", lesson: "Bài học" };
const LAYER_BASE: Record<Layer, string> = { truyenthong: "Truyền thống", tamly: "Tâm lý", tamlinh: "Tâm linh" };

export interface Lens {
  frame: Frame;
  layer: Layer;
  /** false = chưa lưu, đang dùng mặc định. */
  saved: boolean;
  updatedAt: string | null;
}

export async function getLensFor(userId: string, chartId: string): Promise<Lens> {
  const row = await getDB()
    .prepare("select l.frame, l.layer, l.updated_at from chart_lens l join charts c on c.id = l.chart_id where l.chart_id = ?1 and c.user_id = ?2")
    .bind(chartId, userId)
    .first<{ frame: Frame; layer: Layer; updated_at: string }>();
  if (row && FRAMES.includes(row.frame) && LAYERS.includes(row.layer)) return { frame: row.frame, layer: row.layer, saved: true, updatedAt: row.updated_at };
  return { ...DEFAULT_LENS, saved: false, updatedAt: null };
}

/** Chỉ chủ lá số. Trả false nếu lá số không thuộc userId. */
export async function setLensFor(userId: string, chartId: string, frame: Frame, layer: Layer): Promise<boolean> {
  const res = await getDB()
    .prepare(
      `insert into chart_lens (chart_id, frame, layer, updated_at)
       select c.id, ?2, ?3, ?4 from charts c where c.id = ?1 and c.user_id = ?5
       on conflict (chart_id) do update set frame = excluded.frame, layer = excluded.layer, updated_at = excluded.updated_at`,
    )
    .bind(chartId, frame, layer, nowIso(), userId)
    .run();
  return !!res.meta?.changes;
}

export interface LensOption {
  frame: Frame;
  frameLabel: string;
  frameDescription: string | null;
  layer: Layer;
  layerLabel: string;
  layerDescription: string | null;
}

/** Đủ 2 khung × 3 tầng, nhãn + mô tả lấy từ kho kiến thức (tuvi_frames, tuvi_layer_frames). */
export async function lensOptions(): Promise<LensOption[]> {
  let frames: { key: string; vi_label: string; description: string }[] = [];
  let layerFrames: { frame_key: string; layer_key: string; vi_label: string; description: string }[] = [];
  try {
    const dump = await loadKnowledgeDump();
    frames = dump.frames ?? [];
    layerFrames = dump.layerFrames ?? [];
  } catch { /* kho chưa nạp → dùng nhãn tĩnh */ }
  return FRAMES.flatMap((frame) => {
    const f = frames.find((x) => x.key === frame);
    return LAYERS.map((layer) => {
      const lf = layerFrames.find((x) => x.frame_key === frame && x.layer_key === layer);
      return {
        frame, frameLabel: f?.vi_label ?? FRAME_FALLBACK[frame], frameDescription: f?.description ?? null,
        layer, layerLabel: lf?.vi_label ?? LAYER_LABELS_BY_FRAME[frame][layer], layerDescription: lf?.description ?? null,
      };
    });
  });
}

export function lensLine(o: LensOption | undefined, lens: { frame: Frame; layer: Layer }): string {
  const fl = o?.frameLabel ?? FRAME_FALLBACK[lens.frame];
  const ll = o?.layerLabel ?? LAYER_LABELS_BY_FRAME[lens.frame][lens.layer];
  return `Khung ${fl} (${lens.frame}) · tầng ${LAYER_BASE[lens.layer]} — ${ll} (${lens.layer})`;
}
