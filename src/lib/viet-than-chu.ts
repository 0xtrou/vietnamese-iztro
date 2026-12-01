/**
 * Thân chủ phái Việt. iztro gộp tuổi Tý và Ngọ đều là Hỏa Tinh; phái Việt (hocvienlyso.org, tuvisonkhiem.vn —
 * chủ dự án chốt 2026-11-29): tuổi Tý → Hỏa Tinh, tuổi Ngọ → Linh Tinh. Các chi khác iztro đã khớp
 * (Sửu/Mùi Thiên Tướng, Dần/Thân Thiên Lương, Mão/Dậu Thiên Đồng, Thìn/Tuất Văn Xương, Tỵ/Hợi Thiên Cơ).
 * Tân Biên (1956) không có mục Thân chủ.
 */
import type { Astrolabe } from "./iztro-service";

export const VIET_THAN_CHU: Record<string, string> = { "Tý": "Hỏa Tinh", "Ngọ": "Linh Tinh" };

/** Nguồn đọc trụ năm: chỉ cần chineseDate (Astrolabe đầy đủ hay AstrolabeLike của engine cách cục đều thoả). */
export interface YearPillarSource {
  chineseDate?: unknown;
}

export const THIEN_CAN = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"];
const THIEN_CAN_ZH = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
const DIA_CHI = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];
const DIA_CHI_ZH = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];

/** Trụ năm [can, chi] từ chineseDate dạng "Canh Ngọ - Nhâm Ngọ - …"; dự phòng rawDates (chữ Hán) của iztro. */
export function yearPillarOf(astrolabe: YearPillarSource): [string, string] | null {
  const year = String(astrolabe.chineseDate ?? "").split("-")[0]?.trim().split(/\s+/);
  if (year && year.length >= 2 && THIEN_CAN.includes(year[0]) && DIA_CHI.includes(year[1])) return [year[0], year[1]];
  const raw = (astrolabe as { rawDates?: { chineseDate?: { yearly?: string[] } } }).rawDates?.chineseDate?.yearly;
  const s = raw ? THIEN_CAN_ZH.indexOf(raw[0]) : -1;
  const b = raw ? DIA_CHI_ZH.indexOf(raw[1]) : -1;
  return s >= 0 && b >= 0 ? [THIEN_CAN[s], DIA_CHI[b]] : null;
}

/** Chi năm sinh từ trụ năm. */
export function yearBranchOf(astrolabe: YearPillarSource): string | null {
  return yearPillarOf(astrolabe)?.[1] ?? null;
}

/** Thiên can năm sinh (vd "Đinh"). */
export function yearStemOf(astrolabe: YearPillarSource): string | null {
  return yearPillarOf(astrolabe)?.[0] ?? null;
}

export function applyVietThanChu(astrolabe: Astrolabe): Astrolabe {
  const b = yearBranchOf(astrolabe);
  const star = b ? VIET_THAN_CHU[b] : undefined;
  if (star) (astrolabe as unknown as { body: string }).body = star;
  return astrolabe;
}
