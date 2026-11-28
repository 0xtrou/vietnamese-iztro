import type { Frame, Layer } from "@/lib/interpretation/types";

export const LAYERS: Layer[] = ["truyenthong", "tamly", "tamlinh"];
export const FRAMES: Frame[] = ["nature", "lesson"];

export const LAYER_NAME: Record<Layer, string> = {
  truyenthong: "Truyền thống",
  tamly: "Tâm lý",
  tamlinh: "Tâm linh",
};
export const FRAME_NAME: Record<Frame, string> = {
  nature: "Bản chất",
  lesson: "Bài học",
};
