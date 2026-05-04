import type { Astrolabe, PeriodInfo, PhiHoaLanding, MutagenKey } from "../iztro-service";

export type Layer = "truyenthong" | "tamly" | "tamlinh";

/**
 * Frame = lăng kính diễn giải. User xoay được để chuyển góc nhìn:
 * - "lesson"  : Karmic curriculum — linh hồn đến học bài cụ thể
 * - "nature"  : Bản chất sẵn có — phát triển trong môi trường + hướng phù hợp
 *
 * Frame ảnh hưởng: system prompt LLM, label tầng, banner UI, layer description.
 * Static narrative content (clusters/axes/triangles) vẫn neutral, là fallback.
 */
export type Frame = "lesson" | "nature";

export const FRAME_LABELS: Record<Frame, string> = {
  lesson: "Bài học",
  nature: "Bản chất",
};

export const FRAME_DESCRIPTIONS: Record<Frame, string> = {
  lesson:
    "Karmic curriculum — linh hồn đến học bài cụ thể trong kiếp này. Mỗi cụm sao là một bài học. Frame: thấy → chấp nhận → chuyển hóa.",
  nature:
    "Thiết kế bản chất sẵn có — bộ năng lượng tự nhiên linh hồn mang theo. Mỗi cụm sao là một cấu hình. Frame: phát triển trong môi trường + hướng phù hợp, in flow đúng đất.",
};

export const LAYER_LABELS_BY_FRAME: Record<Frame, Record<Layer, string>> = {
  lesson: {
    truyenthong: "Bài học đời thường",
    tamly: "Bài học tâm lý",
    tamlinh: "Bài học linh hồn",
  },
  nature: {
    truyenthong: "Biểu hiện đời thường",
    tamly: "Cấu trúc tâm lý",
    tamlinh: "Thiết kế linh hồn",
  },
};

export const LAYER_DESCRIPTIONS_BY_FRAME: Record<Frame, Record<Layer, string>> = {
  lesson: {
    truyenthong:
      "Bài học đương số đang học trong lĩnh vực vật chất cụ thể — quan hệ, sức khỏe, tài, sự nghiệp, gia đình. Biểu hiện thấy được trong đời thường.",
    tamly:
      "Bài học tâm lý cần thấy + chữa lành — vô thức, shadow self, cơ chế phòng vệ, khuôn mẫu nghiệp truyền. Tổn thương đang chờ được nhìn thấy.",
    tamlinh:
      "Bài học karmic linh hồn — quy luật nhân quả, lý do linh hồn chọn cấu trúc này, đường thức tỉnh. Khi hoàn thành, linh hồn được tự do hơn ở chiều nào?",
  },
  nature: {
    truyenthong:
      "Bản chất manifest trong đời thường — môi trường + lĩnh vực mà cấu hình này nở tự nhiên. Đất nào in flow, đất nào bị nén?",
    tamly:
      "Cấu trúc tâm lý sẵn có — pattern nội tâm bẩm sinh, chiều sâu cảm xúc, cơ chế phản ứng tự nhiên. Không phải tổn thương cần chữa, là kho chất liệu cần được nuôi dưỡng đúng đất.",
    tamlinh:
      "Thiết kế linh hồn — cấu hình gốc tinh thần, lý do linh hồn chọn ngữ pháp này. Cộng hưởng với hướng đi nào sẽ in flow + tỏa sáng?",
  },
};

/** Backwards-compat alias — default = lesson frame. */
export const LAYER_LABELS: Record<Layer, string> = LAYER_LABELS_BY_FRAME.lesson;
export const LAYER_DESCRIPTIONS: Record<Layer, string> = LAYER_DESCRIPTIONS_BY_FRAME.lesson;

export interface NarrativeBlock {
  title: string;
  body: string;
}

export interface ClusterMatch {
  id: string;
  name: string;
  stars: string[];
  layers: Record<Layer, NarrativeBlock>;
  questions: string[];
}

export interface AxisMatch {
  id: string;
  name: string;
  selfPalace: string;
  oppositePalace: string;
  layers: Record<Layer, NarrativeBlock>;
  questions: string[];
}

export interface TriangleMatch {
  id: string;
  name: string;
  palaces: [string, string, string];
  layers: Record<Layer, NarrativeBlock>;
  questions: string[];
}

export interface SpecialPatternMatch {
  id: string;
  name: string;
  scope: "chart" | "palace" | "axis" | "triangle";
  layers: Record<Layer, NarrativeBlock>;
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
