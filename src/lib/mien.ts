/**
 * 4 miền của "bản đồ cuộc đời" — mỗi cung một miền chính để tô màu trên bản đồ.
 * (Luận giải chung vẫn dùng 4 khía cạnh riêng ở overview.ts; một cung có thể thuộc nhiều khía cạnh.)
 */
export type Mien = "noitam" | "xahoi" | "giadinh" | "disan";

export const MIEN_LABEL: Record<Mien, string> = {
  noitam: "Nội tâm",
  xahoi: "Xã hội",
  giadinh: "Gia đình",
  disan: "Di sản",
};

/** CSS var nền của miền (định nghĩa ở globals.css, có bản dark). */
export const MIEN_VAR: Record<Mien, string> = {
  noitam: "var(--mien-noitam)",
  xahoi: "var(--mien-xahoi)",
  giadinh: "var(--mien-giadinh)",
  disan: "var(--mien-disan)",
};

const BY_PALACE: Record<string, Mien> = {
  "Mệnh": "noitam",
  "Phúc Đức": "noitam",
  "Tật Ách": "noitam",
  "Thiên Di": "xahoi",
  "Quan Lộc": "xahoi",
  "Nô Bộc": "xahoi",
  "Phu Thê": "giadinh",
  "Huynh Đệ": "giadinh",
  "Tài Bạch": "giadinh",
  "Tử Nữ": "giadinh",
  "Phụ Mẫu": "disan",
  "Điền Trạch": "disan",
};

/** Miền theo tên cung natal (iztro vi-VN). Không khớp → null. */
export function mienOf(palaceName: string): Mien | null {
  return BY_PALACE[palaceName] ?? null;
}

/** Màu chữ Tứ Hóa (CSS var, có bản dark). */
export const HOA_VAR = {
  loc: "var(--hoa-loc)",
  quyen: "var(--hoa-quyen)",
  khoa: "var(--hoa-khoa)",
  ki: "var(--hoa-ki)",
} as const;
