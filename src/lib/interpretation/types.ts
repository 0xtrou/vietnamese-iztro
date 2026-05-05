import type { Astrolabe, PeriodInfo, PhiHoaLanding, MutagenKey } from "../iztro-service";

export type Layer = "tuvi" | "truyenthong" | "tamly" | "tamlinh";

/**
 * Frame = lăng kính diễn giải. User xoay được để chuyển góc nhìn:
 * - "lesson"  : Karmic curriculum — linh hồn đến học bài cụ thể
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
    tuvi: "Tử Vi cổ điển",
    truyenthong: "Bài học đời thường",
    tamly: "Bài học tâm lý",
    tamlinh: "Bài học linh hồn",
  },
  nature: {
    tuvi: "Tử Vi cổ điển",
    truyenthong: "Biểu hiện đời thường",
    tamly: "Cấu trúc tâm lý",
    tamlinh: "Thiết kế linh hồn",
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
