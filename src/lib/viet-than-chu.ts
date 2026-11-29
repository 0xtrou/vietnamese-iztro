/**
 * Thân chủ phái Việt. iztro gộp tuổi Tý và Ngọ đều là Hỏa Tinh; phái Việt (hocvienlyso.org, tuvisonkhiem.vn —
 * chủ dự án chốt 2026-11-29): tuổi Tý → Hỏa Tinh, tuổi Ngọ → Linh Tinh. Các chi khác iztro đã khớp
 * (Sửu/Mùi Thiên Tướng, Dần/Thân Thiên Lương, Mão/Dậu Thiên Đồng, Thìn/Tuất Văn Xương, Tỵ/Hợi Thiên Cơ).
 * Tân Biên (1956) không có mục Thân chủ.
 */
import type { Astrolabe } from "./iztro-service";

export const VIET_THAN_CHU: Record<string, string> = { "Tý": "Hỏa Tinh", "Ngọ": "Linh Tinh" };

/** Chi năm sinh từ trụ năm (chineseDate dạng "Canh Ngọ - Nhâm Ngọ - …"). */
export function yearBranchOf(astrolabe: Astrolabe): string | null {
  const year = String(astrolabe.chineseDate ?? "").split("-")[0]?.trim().split(/\s+/);
  return year && year.length >= 2 ? year[1] : null;
}

export function applyVietThanChu(astrolabe: Astrolabe): Astrolabe {
  const b = yearBranchOf(astrolabe);
  const star = b ? VIET_THAN_CHU[b] : undefined;
  if (star) (astrolabe as unknown as { body: string }).body = star;
  return astrolabe;
}
