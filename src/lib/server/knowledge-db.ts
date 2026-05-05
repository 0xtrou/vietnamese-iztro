/**
 * Server-side knowledge fetcher.
 * Source of truth = Supabase tables (migrations 004-010).
 * Module-scope cache only for perf — invalidated when KNOWLEDGE_VERSION bumps
 * or via invalidateKnowledgeCache().
 */

import { adminClient } from "@/lib/supabase/admin";
import type {
  KnowledgeDump,
  StarRow,
  PalaceRow,
  MutagenRow,
  BrightnessRow,
  BranchRelationRow,
  PhiHoaEmitRow,
  PhiHoaReceiveRow,
  FrameRow,
  LayerFrameRow,
} from "@/lib/interpretation/knowledge-types";

/** Bump khi shape table thay đổi (kèm migration). */
export const KNOWLEDGE_VERSION = "k3"; // k3: tuvi_phi_hoa_emit/receive directed (source × target × mutagen)

interface CacheEntry {
  dump: KnowledgeDump;
  loadedAt: number;
}

let cached: CacheEntry | null = null;
const TTL_MS = 5 * 60_000; // 5 phút — content tĩnh, edit qua dashboard hiếm khi cần instant

export async function loadKnowledgeDump(): Promise<KnowledgeDump> {
  const now = Date.now();
  if (cached && now - cached.loadedAt < TTL_MS) {
    return cached.dump;
  }

  const sb = adminClient();
  const [stars, palaces, mutagens, brightness, branchRel, emit, receive, frames, layerFrames] = await Promise.all([
    sb.from("tuvi_stars").select("name, category, ngu_hanh, archetype, description, light_side, shadow_side, brightness_notes, partners"),
    sb.from("tuvi_palaces").select("name, essence, domain, psychological, spiritual, dimensions"),
    sb.from("tuvi_mutagens").select("key, vi_label, description, outgoing_meaning, self_meaning, landing_meaning, light_side, shadow_side"),
    sb.from("tuvi_brightness").select("key, vi_label, energy_level, description, meaning"),
    sb.from("tuvi_branch_relations").select("branch, archetype, tendencies, ngu_hanh, yang_yin, season, nhi_hop_partner, nhi_hop_meaning, luc_xung_partner, luc_xung_meaning, luc_hai_partner, luc_hai_meaning"),
    sb.from("tuvi_phi_hoa_emit").select("source_palace, target_palace, mutagen_key, meaning"),
    sb.from("tuvi_phi_hoa_receive").select("target_palace, source_palace, mutagen_key, meaning"),
    sb.from("tuvi_frames").select("key, vi_label, description"),
    sb.from("tuvi_layer_frames").select("frame_key, layer_key, vi_label, description"),
  ]);

  if (stars.error) throw new Error(`tuvi_stars: ${stars.error.message}`);
  if (palaces.error) throw new Error(`tuvi_palaces: ${palaces.error.message}`);
  if (mutagens.error) throw new Error(`tuvi_mutagens: ${mutagens.error.message}`);
  if (brightness.error) throw new Error(`tuvi_brightness: ${brightness.error.message}`);
  if (branchRel.error) throw new Error(`tuvi_branch_relations: ${branchRel.error.message}`);
  if (emit.error) throw new Error(`tuvi_phi_hoa_emit: ${emit.error.message}`);
  if (receive.error) throw new Error(`tuvi_phi_hoa_receive: ${receive.error.message}`);
  if (frames.error) throw new Error(`tuvi_frames: ${frames.error.message}`);
  if (layerFrames.error) throw new Error(`tuvi_layer_frames: ${layerFrames.error.message}`);

  const dump: KnowledgeDump = {
    version: KNOWLEDGE_VERSION,
    stars: (stars.data ?? []) as StarRow[],
    palaces: (palaces.data ?? []) as PalaceRow[],
    mutagens: (mutagens.data ?? []) as MutagenRow[],
    brightness: (brightness.data ?? []) as BrightnessRow[],
    branchRelations: (branchRel.data ?? []) as BranchRelationRow[],
    phiHoaEmit: (emit.data ?? []) as PhiHoaEmitRow[],
    phiHoaReceive: (receive.data ?? []) as PhiHoaReceiveRow[],
    frames: (frames.data ?? []) as FrameRow[],
    layerFrames: (layerFrames.data ?? []) as LayerFrameRow[],
  };

  cached = { dump, loadedAt: now };
  return dump;
}

export function invalidateKnowledgeCache() {
  cached = null;
}
