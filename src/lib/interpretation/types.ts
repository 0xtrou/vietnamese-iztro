import type { Astrolabe, PeriodInfo, PhiHoaLanding, MutagenKey } from "../iztro-service";

export type Layer = "truyenthong" | "tamly" | "tamlinh";

/**
 * Frame = lăng kính diễn giải. User xoay được để chuyển góc nhìn:
 * - "lesson"  : Bài học nghiệp duyên — nhân quả, phúc đức, bài học của đời này
 * - "nature"  : Bản chất sẵn có — phát triển trong môi trường + hướng phù hợp
 *
 * Frame ảnh hưởng: system prompt LLM, label tầng, banner UI, layer description.
 * Static narrative content (clusters/axes/triangles) vẫn neutral, là fallback.
 */
export type Frame = "lesson" | "nature";

/**
 * @deprecated — Source of truth = Supabase tables `tuvi_frames` + `tuvi_layer_frames`.
 * Mọi user-facing text load qua `useKnowledge()` ở client hoặc `loadKnowledgeDump()`
 * server-side. Constants dưới đây CHỈ giữ làm template cho dead-code paths
 * (old `palace` / `overview` / `star` scopes trong llm-prompt.ts) sẽ remove ở pass cleanup tiếp theo.
 */
export const LAYER_LABELS_BY_FRAME: Record<Frame, Record<Layer, string>> = {
  lesson: {
    truyenthong: "Truyền thống",
    tamly: "Bài học tâm lý",
    tamlinh: "Bài học nghiệp duyên",
  },
  nature: {
    truyenthong: "Truyền thống",
    tamly: "Cấu trúc tâm lý",
    tamlinh: "Phúc đức và gốc tâm",
  },
};

export interface NarrativeBlock {
  title: string;
  body: string;
}

export interface ClusterMatch {
  id: string;
  name: string;
  stars: string[];
  layers: Partial<Record<Layer, NarrativeBlock>>;
  questions: string[];
}

export interface AxisMatch {
  id: string;
  name: string;
  selfPalace: string;
  oppositePalace: string;
  layers: Partial<Record<Layer, NarrativeBlock>>;
  questions: string[];
}

export interface TriangleMatch {
  id: string;
  name: string;
  palaces: [string, string, string];
  layers: Partial<Record<Layer, NarrativeBlock>>;
  questions: string[];
}

export interface SpecialPatternMatch {
  id: string;
  name: string;
  scope: "chart" | "palace" | "axis" | "triangle";
  layers: Partial<Record<Layer, NarrativeBlock>>;
  evidence: string;
  /** Dữ kiện ngắn, cụ thể theo lá số, từng dòng một ("Vì sao thành cách" trên UI). `evidence` là bản nối liền cho payload LLM. */
  evidenceLines?: string[];
  /** Một câu: vì sao cách này là kỳ cách / phản vi kỳ cách / phá cách / cách (kèm nguồn ngắn). */
  lyDoLoai?: string;
  /** kinh_dien (mặc định): hiện trên ô cung bản đồ; phu: chỉ hiện ở trang cung. */
  tier?: "kinh_dien" | "phu";
  /** ky_cach | phan_vi_ky_cach | pha_cach | cach (mặc định cach). */
  cachType?: "ky_cach" | "phan_vi_ky_cach" | "pha_cach" | "dac_cach_bi_pha" | "dac_biet" | "cach";
  /** Tên các cách trùng đã gộp vào mẫu này (cach-cuc-dedup.ts). */
  merged?: string[];
  /** Chính tinh tọa thủ mà mẫu nói tới (dùng để gộp cách gốc cùng bộ sao — cach-cuc-dedup.ts). */
  stars?: string[];
}

export interface NarrativeSet {
  palace: {
    name: string;
    branch: string;
    heavenlyStem: string;
    isMing: boolean;
    isBody: boolean;
  };
  detectedClusters: ClusterMatch[];
  axisContext: AxisMatch | null;
  triangleContext: TriangleMatch | null;
  specialPatterns: SpecialPatternMatch[];
  questions: string[];
}

export interface ComposerInput {
  astrolabe: Astrolabe;
  palaceBranch: string;
  period: PeriodInfo;
  phiHoa: PhiHoaLanding[];
}

export interface PalaceContext {
  name: string;
  branch: string;
  heavenlyStem: string;
  majorStars: { name: string; brightness?: string; mutagen?: MutagenKey }[];
  minorStars: { name: string; brightness?: string }[];
  adjectiveStars: { name: string }[];
  isMing: boolean;
  isBody: boolean;
}
