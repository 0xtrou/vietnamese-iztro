import { lunarMonthDays } from "./viet-calendar";
import type { BirthInput, ValidationResult } from "./iztro-service";

/** Kiểm tra thông tin sinh. KHÔNG import iztro (chỉ import type) — dùng được ở server action nhẹ. */
export function validateBirthInput(input: BirthInput): ValidationResult {
  const errors: Record<string, string> = {};
  if (!input.name.trim()) errors.name = "Cần nhập họ tên";

  const m = input.date.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (!m) {
    errors.date = "Ngày không hợp lệ — định dạng YYYY-M-D";
  } else {
    const year = Number(m[1]), month = Number(m[2]), day = Number(m[3]);
    if (year < 1900 || year > 2100) errors.date = "Năm phải từ 1900 đến 2100";
    else if (month < 1 || month > 12) errors.date = "Tháng phải từ 1 đến 12";
    else if (day < 1 || day > 31) errors.date = "Ngày phải từ 1 đến 31";
    if (!errors.date && input.calendar === "lunar") {
      const days = lunarMonthDays(year, month, !!input.isLeapMonth);
      if (!days) errors.date = "Năm này không có tháng nhuận đã chọn";
      else if (day > days) errors.date = `Tháng âm lịch này chỉ có ${days} ngày`;
    }
    if (!errors.date && input.calendar === "solar") {
      const dt = new Date(year, month - 1, day);
      if (dt.getFullYear() !== year || dt.getMonth() !== month - 1 || dt.getDate() !== day) {
        errors.date = "Ngày tháng không tồn tại";
      }
    }
  }

  if (!Number.isInteger(input.timeIndex) || input.timeIndex < 0 || input.timeIndex > 12) errors.time = "Giờ sinh không hợp lệ";
  return { ok: Object.keys(errors).length === 0, errors };
}

// Tý sớm và Tý muộn là hai chỉ số riêng để iztro áp dụng dayDivide.
export function birthTimeIndex(clock: string): number {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(clock)) return -1;
  return Math.floor((Number(clock.slice(0, 2)) + 1) / 2);
}
