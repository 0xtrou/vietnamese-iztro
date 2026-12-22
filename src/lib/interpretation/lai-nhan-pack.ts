/** Lai Nhân cung → khối dữ liệu + văn bản cho prompt / export. Văn xuôi: bảng tuvi_lai_nhan (KnowledgeIndex.laiNhan). */
import type { Astrolabe } from "@/lib/iztro-service";
import { laiNhanCung } from "@/lib/lai-nhan";
import type { KnowledgeIndex, LaiNhanRow } from "./knowledge-types";

export interface LaiNhanPack {
  /** Tên cung natal. */
  name: string;
  branch: string;
  stem: string;
  /** null khi không nạp kho kiến thức. */
  reading: LaiNhanRow | null;
}

export function buildLaiNhanPack(astrolabe: Astrolabe, index: KnowledgeIndex | null): LaiNhanPack | null {
  const at = laiNhanCung(astrolabe);
  return at && { ...at, reading: index?.laiNhan.get(at.name) ?? null };
}

const GUIDE =
  "Lai Nhân cung = cung có thiên can trùng can năm sinh, đọc là \"vì đâu mà đến\": chủ đề đời sống hay quay lại. Đây là lớp tham chiếu phụ: dùng 1-2 câu để nối các ý, KHÔNG thay cho sao và cách cục, KHÔNG nói tới kiếp trước hay định mệnh, KHÔNG nhắc tên phái.";

/** `full` = cung đang xem / bài khung lá số; không thì chỉ vị trí + ý chính. */
export function formatLaiNhan(p: LaiNhanPack, full: boolean): string[] {
  const r = p.reading;
  return [
    "═══ LAI NHÂN CUNG ═══",
    `(${GUIDE})`,
    `Lai Nhân cung của lá số: ${p.name} (chi ${p.branch}, can ${p.stem} trùng can năm sinh).`,
    ...(r ? [`Ý chính: ${r.essence}`] : []),
    ...(r && full ? [`Mô tả: ${r.description}`, `Thuận: ${r.light_side}`, `Nghịch: ${r.shadow_side}`] : []),
    "",
  ];
}
