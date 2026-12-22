import { validateBirthInput } from "@/lib/birth-validate";
import type { BirthInput, CalendarType, Gender } from "@/lib/iztro-service";

/** Form an lá số: để trống lúc đầu, không điền sẵn ngày sinh của người khác. */
export interface BirthDraft {
  name: string;
  gender: Gender | "";
  calendar: CalendarType;
  day: string;
  month: string;
  year: string;
  timeIndex: string;
  isLeapMonth: boolean;
  birthPlace: string;
}

export const EMPTY_DRAFT: BirthDraft = {
  name: "", gender: "", calendar: "solar", day: "", month: "", year: "", timeIndex: "", isLeapMonth: false, birthPlace: "",
};

export type DraftErrors = Partial<Record<"date" | "time" | "gender" | "name", string>>;

export function readDraft(d: BirthDraft): { input: BirthInput; errors: DraftErrors } {
  const input: BirthInput = {
    name: d.name.trim(),
    gender: d.gender || "male",
    calendar: d.calendar,
    date: `${d.year.trim()}-${d.month.trim()}-${d.day.trim()}`,
    timeIndex: d.timeIndex === "" ? -1 : Number(d.timeIndex),
    isLeapMonth: d.calendar === "lunar" ? d.isLeapMonth : undefined,
    birthPlace: d.birthPlace.trim() || undefined,
  };
  const errors: DraftErrors = { ...validateBirthInput(input).errors };
  if (!d.day.trim() || !d.month.trim() || !d.year.trim()) errors.date = "Cần nhập đủ ngày, tháng và năm sinh";
  else if (!/^\d{4}$/.test(d.year.trim())) errors.date = "Năm sinh cần đủ 4 chữ số, ví dụ 1995";
  else if (!/^\d{1,2}$/.test(d.month.trim()) || !/^\d{1,2}$/.test(d.day.trim())) errors.date = "Ngày và tháng sinh là số, ví dụ 16 và 8";
  if (d.timeIndex === "") errors.time = "Cần chọn giờ sinh";
  if (!d.gender) errors.gender = "Cần chọn giới tính";
  return { input, errors };
}

/** Đủ dữ kiện để an sao. Tên không ảnh hưởng lá số nên chưa cần. */
export function chartable(errors: DraftErrors): boolean {
  return !errors.date && !errors.time && !errors.gender;
}
