/**
 * Shared types cho knowledge base — match schema migration 004.
 * Phase 1 (DB render) và Phase 2 (LLM synthesis) đều dùng các types này.
 */

export type StarCategory = "major" | "minor" | "adjective";
export type MutagenKey = "loc" | "quyen" | "khoa" | "ki";
// 5 cấp chuẩn (voice-guide v1.2 / migration 040): Miếu > Vượng > Đắc > Bình > Hãm.
// Legacy "loi" và "han" đã được consolidate (Lợi → Đắc, Hạn → Hãm).
export type BrightnessKey = "mieu" | "vuong" | "dac" | "binh" | "ham";

/**
 * Migration 041 — Việt phái tracking fields. Optional (present after schema
 * migrate). Used cho citation tracking khi re-author content theo phái nguồn.
 *
 *   phai_authority   — phái nguồn của content
 *                      (vd. "thai_thu_lang" | "thien_luong" | "nguyen_phat_loc"
 *                       | "bac_phai" | "hybrid")
 *   viet_source      — sách / tài liệu nguồn cụ thể
 *   citation         — câu trích / phú điển (jsonb — multiple sources possible)
 *   last_authored_at — timestamp lần cuối content được rewrite (ISO string)
 *   authored_by      — marker ai author (vd. "claude-code-agent-c1" | "manual")
 */
export interface PhaiTrackingFields {
  phai_authority?: string | null;
  viet_source?: string | null;
  last_authored_at?: string | null;
  authored_by?: string | null;
}

export interface StarRow extends PhaiTrackingFields {
  name: string;
  category: StarCategory;
  ngu_hanh: string | null;
  archetype: string;
  description: string;
  light_side: string | null;
  shadow_side: string | null;
  brightness_notes: Record<string, string>;
  partners: string[];
  /** JSONB: array of cited sources hoặc structured citation object. */
  citation?: unknown;
}

export interface PalaceDimension {
  name: string;
  note: string;
}

export interface PalaceRow extends PhaiTrackingFields {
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

export interface BrightnessRow extends Pick<PhaiTrackingFields, "phai_authority" | "viet_source"> {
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

/** Directed phi hóa: source × target × mutagen — 576 rows mỗi bảng. */
export interface PhiHoaEmitRow extends PhaiTrackingFields {
  source_palace: string;
  target_palace: string;
  mutagen_key: MutagenKey;
  meaning: string;
}

export interface PhiHoaReceiveRow extends PhaiTrackingFields {
  target_palace: string;
  source_palace: string;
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
 * Vòng Tràng Sinh (bảng tuvi_trang_sinh, content/trang_sinh.jsonl).
 * - kind "star": key = tên sao (Tràng Sinh … Dưỡng); palace_notes = câu đọc riêng khi sao đóng Mệnh / Thân / Tài Bạch / Quan Lộc.
 * - kind "triad": key = `${triad}|${group}` (triad: TrangSinhTriadKey; group: "chung" hoặc nhóm cung tam hợp — xem src/lib/trang-sinh.ts).
 */
export interface TrangSinhRow {
  kind: "star" | "triad";
  key: string;
  title: string;
  essence: string;
  description: string;
  light_side: string;
  shadow_side: string;
  /** chỉ kind "star": { "Mệnh": "...", "Thân": "...", "Tài Bạch": "...", "Quan Lộc": "..." } */
  palace_notes: Record<string, string> | null;
  /** chỉ kind "triad": 3 tên sao của bộ */
  stars: string[] | null;
  authored_by?: string | null;
  last_authored_at?: string | null;
}

/**
 * Thân cư (bảng tuvi_than_cu, content/than_cu.jsonl). key = tên cung natal chứa Thân:
 * "Mệnh" | "Phúc Đức" | "Quan Lộc" | "Thiên Di" | "Tài Bạch" | "Phu Thê" (Thân chỉ cư 6 cung này).
 */
export interface ThanCuRow {
  key: string;
  title: string;
  essence: string;
  description: string;
  light_side: string;
  shadow_side: string;
  authored_by?: string | null;
  last_authored_at?: string | null;
}

/** Lai Nhân cung (bảng tuvi_lai_nhan, content/lai_nhan.jsonl): cùng cột với Thân cư, key = tên cung natal, đủ 12 cung. */
export type LaiNhanRow = ThanCuRow;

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
  /** Directed: source × target × mutagen. */
  phiHoaEmit: PhiHoaEmitRow[];
  phiHoaReceive: PhiHoaReceiveRow[];
  frames: FrameRow[];
  layerFrames: LayerFrameRow[];
  /** Vòng Tràng Sinh: 12 sao + 4 bộ tam hợp × (chung + 4 nhóm cung). */
  trangSinh?: TrangSinhRow[];
  /** Thân cư: 6 dòng theo cung chứa Thân. */
  thanCu?: ThanCuRow[];
  /** Lai Nhân cung: 12 dòng theo cung. */
  laiNhan?: LaiNhanRow[];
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
  /** Directed lookup. key: `${source}|${target}|${mutagen}` → meaning. */
  emitDirected: Map<string, string>;
  receiveDirected: Map<string, string>;
  frameByKey: Map<FrameKey, FrameRow>;
  layerFrameByCombo: Map<string, LayerFrameRow>; // key: `${frame}|${layer}`
  /** key: tên sao vòng Tràng Sinh */
  trangSinhStar: Map<string, TrangSinhRow>;
  /** key: `${triad}|${group}` (group "chung" | nhóm cung) */
  trangSinhTriad: Map<string, TrangSinhRow>;
  /** key: tên cung natal chứa Thân */
  thanCu: Map<string, ThanCuRow>;
  /** key: tên cung natal là Lai Nhân cung */
  laiNhan: Map<string, LaiNhanRow>;
}

export function buildKnowledgeIndex(dump: KnowledgeDump): KnowledgeIndex {
  // Safety: dump fields có thể undefined nếu API trả shape cũ (browser cache)
  // hoặc server-side bug. Default về [] để tránh crash.
  const stars = dump.stars ?? [];
  const palaces = dump.palaces ?? [];
  const mutagens = dump.mutagens ?? [];
  const brightness = dump.brightness ?? [];
  const branchRelations = dump.branchRelations ?? [];
  const phiHoaEmit = dump.phiHoaEmit ?? [];
  const phiHoaReceive = dump.phiHoaReceive ?? [];
  const frames = dump.frames ?? [];
  const layerFrames = dump.layerFrames ?? [];
  return {
    starByName: new Map(stars.map((s) => [s.name, s])),
    palaceByName: new Map(palaces.map((p) => [p.name, p])),
    mutagenByKey: new Map(mutagens.map((m) => [m.key, m])),
    brightnessByKey: new Map(brightness.map((b) => [b.key, b])),
    branchByName: new Map(branchRelations.map((b) => [b.branch, b])),
    emitDirected: new Map(
      phiHoaEmit.map((r) => [
        `${r.source_palace}|${r.target_palace}|${r.mutagen_key}`,
        r.meaning,
      ]),
    ),
    receiveDirected: new Map(
      phiHoaReceive.map((r) => [
        `${r.target_palace}|${r.source_palace}|${r.mutagen_key}`,
        r.meaning,
      ]),
    ),
    frameByKey: new Map(frames.map((f) => [f.key, f])),
    layerFrameByCombo: new Map(
      layerFrames.map((lf) => [`${lf.frame_key}|${lf.layer_key}`, lf]),
    ),
    trangSinhStar: new Map((dump.trangSinh ?? []).filter((r) => r.kind === "star").map((r) => [r.key, r])),
    trangSinhTriad: new Map((dump.trangSinh ?? []).filter((r) => r.kind === "triad").map((r) => [r.key, r])),
    thanCu: new Map((dump.thanCu ?? []).map((r) => [r.key, r])),
    laiNhan: new Map((dump.laiNhan ?? []).map((r) => [r.key, r])),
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
