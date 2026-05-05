/**
 * Shared types cho knowledge base — match schema migration 004.
 * Phase 1 (DB render) và Phase 2 (LLM synthesis) đều dùng các types này.
 */

export type StarCategory = "major" | "minor" | "adjective";
export type MutagenKey = "loc" | "quyen" | "khoa" | "ki";
export type BrightnessKey = "mieu" | "vuong" | "dac" | "loi" | "binh" | "ham" | "han";

export interface StarRow {
  name: string;
  category: StarCategory;
  ngu_hanh: string | null;
  archetype: string;
  description: string;
  light_side: string | null;
  shadow_side: string | null;
  brightness_notes: Record<string, string>;
  partners: string[];
}

export interface PalaceDimension {
  name: string;
  note: string;
}

export interface PalaceRow {
  name: string;
  essence: string;
  domain: string;
  psychological: string;
  spiritual: string;
  dimensions: PalaceDimension[];
}

export interface MutagenRow {
  key: MutagenKey;
  vi_label: string;
  description: string;
  outgoing_meaning: string;
  self_meaning: string;
  landing_meaning: string;
  light_side: string | null;
  shadow_side: string | null;
}

export interface BrightnessRow {
  key: BrightnessKey;
  vi_label: string;
  energy_level: number;
  description: string;
  meaning: string;
}

export interface BranchRelationRow {
  branch: string;
  archetype: string;
  tendencies: string;
  ngu_hanh: string | null;
  yang_yin: string | null;
  season: string | null;
  nhi_hop_partner: string | null;
  nhi_hop_meaning: string | null;
  luc_xung_partner: string | null;
  luc_xung_meaning: string | null;
  luc_hai_partner: string | null;
  luc_hai_meaning: string | null;
}

export interface PalaceMutagenRow {
  palace_name: string;
  mutagen_key: MutagenKey;
  meaning: string;
}

export type FrameKey = "nature" | "lesson";
export type LayerKey = "truyenthong" | "tamly" | "tamlinh";

export interface FrameRow {
  key: FrameKey;
  vi_label: string;
  description: string;
}

export interface LayerFrameRow {
  frame_key: FrameKey;
  layer_key: LayerKey;
  vi_label: string;
  description: string;
}

/**
 * Full knowledge dump — fetch 1 lần per session, cache in-memory client side.
 * Lookups dùng Map (build từ array sau khi fetch).
 */
export interface KnowledgeDump {
  stars: StarRow[];
  palaces: PalaceRow[];
  mutagens: MutagenRow[];
  brightness: BrightnessRow[];
  branchRelations: BranchRelationRow[];
  palaceMutagenEmit: PalaceMutagenRow[];
  palaceMutagenReceive: PalaceMutagenRow[];
  frames: FrameRow[];
  layerFrames: LayerFrameRow[];
  /** Schema version — bump khi migration thay đổi shape. */
  version: string;
}

/**
 * Helper indexed shape — built client-side after fetch.
 */
export interface KnowledgeIndex {
  starByName: Map<string, StarRow>;
  palaceByName: Map<string, PalaceRow>;
  mutagenByKey: Map<MutagenKey, MutagenRow>;
  brightnessByKey: Map<string, BrightnessRow>;
  branchByName: Map<string, BranchRelationRow>;
  emitByPalaceMutagen: Map<string, string>;    // key: `${palace}|${mutagen}` → meaning
  receiveByPalaceMutagen: Map<string, string>; // same shape
  frameByKey: Map<FrameKey, FrameRow>;
  layerFrameByCombo: Map<string, LayerFrameRow>; // key: `${frame}|${layer}`
}

export function buildKnowledgeIndex(dump: KnowledgeDump): KnowledgeIndex {
  return {
    starByName: new Map(dump.stars.map((s) => [s.name, s])),
    palaceByName: new Map(dump.palaces.map((p) => [p.name, p])),
    mutagenByKey: new Map(dump.mutagens.map((m) => [m.key, m])),
    brightnessByKey: new Map(dump.brightness.map((b) => [b.key, b])),
    branchByName: new Map(dump.branchRelations.map((b) => [b.branch, b])),
    emitByPalaceMutagen: new Map(
      dump.palaceMutagenEmit.map((r) => [`${r.palace_name}|${r.mutagen_key}`, r.meaning]),
    ),
    receiveByPalaceMutagen: new Map(
      dump.palaceMutagenReceive.map((r) => [`${r.palace_name}|${r.mutagen_key}`, r.meaning]),
    ),
    frameByKey: new Map(dump.frames.map((f) => [f.key, f])),
    layerFrameByCombo: new Map(
      dump.layerFrames.map((lf) => [`${lf.frame_key}|${lf.layer_key}`, lf]),
    ),
  };
}

/**
 * Helper: resolve frame + layer labels từ index.
 * Throws nếu không tìm thấy (DB phải seed đầy đủ).
 */
export function resolveFrameLayerLabels(
  index: KnowledgeIndex,
  frame: FrameKey,
  layer: LayerKey,
): {
  frameLabel: string;
  frameDescription: string;
  layerLabel: string;
  layerDescription: string;
} {
  const frameRow = index.frameByKey.get(frame);
  const layerRow = index.layerFrameByCombo.get(`${frame}|${layer}`);
  if (!frameRow) throw new Error(`Frame "${frame}" không có trong knowledge base`);
  if (!layerRow) throw new Error(`Layer "${frame}|${layer}" không có trong knowledge base`);
  return {
    frameLabel: frameRow.vi_label,
    frameDescription: frameRow.description,
    layerLabel: layerRow.vi_label,
    layerDescription: layerRow.description,
  };
}
