import { solar2lunar } from "iztro/lib/calendar/convertor";
import type { BirthInput } from "./iztro-service";

export type CanXuongTableVersion = "yuan-tiangang-common-cn-v1";
export type CanXuongPartKey = "year" | "month" | "day" | "hour";

export interface LunarBirthComponents {
  lunarYear: number;
  lunarMonth: number;
  lunarDay: number;
  hourBranchIndex: number;
  isLeapMonth?: boolean;
}

export interface CanXuongPart {
  key: CanXuongPartKey;
  label: string;
  value: string;
  weightChi: number;
  weight: string;
  note?: string;
}

export interface CanXuongResult {
  totalChi: number;
  totalWeight: string;
  formatted: string;
  parts: CanXuongPart[];
  summary: string;
  version: CanXuongTableVersion;
  lunar: {
    year: number;
    month: number;
    day: number;
    isLeapMonth: boolean;
    yearLabel: string;
    hourBranch: string;
  };
  caveats: string[];
}

const TABLE_VERSION: CanXuongTableVersion = "yuan-tiangang-common-cn-v1";

const STEMS_VI = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"] as const;
const BRANCHES_VI = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"] as const;

const YEAR_WEIGHTS = [
  12, 9, 6, 7, 12, 5, 9, 8, 7, 8,
  15, 9, 16, 8, 8, 19, 12, 6, 8, 7,
  5, 15, 6, 16, 15, 7, 9, 12, 10, 7,
  15, 6, 5, 14, 14, 9, 7, 7, 9, 12,
  8, 7, 13, 5, 14, 5, 9, 17, 5, 7,
  12, 8, 8, 6, 19, 6, 8, 16, 10, 6,
] as const;

const MONTH_WEIGHTS = [6, 7, 18, 9, 5, 16, 9, 15, 18, 8, 9, 5] as const;

const DAY_WEIGHTS = [
  5, 10, 8, 15, 16, 15, 8, 16, 8, 16,
  9, 17, 8, 17, 10, 8, 9, 18, 5, 15,
  10, 9, 8, 9, 15, 18, 7, 8, 16, 6,
] as const;

const HOUR_WEIGHTS = [16, 6, 7, 10, 9, 16, 10, 8, 8, 9, 6, 6] as const;

export function checkTableCompleteness() {
  const yearOk = YEAR_WEIGHTS.length === 60;
  const monthOk = MONTH_WEIGHTS.length === 12;
  const dayOk = DAY_WEIGHTS.length === 30;
  const hourOk = HOUR_WEIGHTS.length === 12;
  return { yearOk, monthOk, dayOk, hourOk, allOk: yearOk && monthOk && dayOk && hourOk };
}

export function formatWeight(totalChi: number): string {
  const safeChi = Math.max(0, Math.trunc(totalChi));
  return `${Math.floor(safeChi / 10)} lượng ${safeChi % 10} chỉ`;
}

export function timeIndexToHourBranchIndex(timeIndex: number): number {
  if (timeIndex === 12) return 0;
  if (timeIndex < 0 || timeIndex > 11) {
    throw new Error(`Invalid timeIndex: ${timeIndex}. Must be 0-12.`);
  }
  return timeIndex;
}

function parseDateParts(date: string): { year: number; month: number; day: number } {
  const match = date.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (!match) throw new Error(`Invalid date format: ${date}. Expected YYYY-M-D.`);
  return { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
}

function lunarYearToJiaziIndex(lunarYear: number): number {
  return ((lunarYear - 4) % 60 + 60) % 60;
}

function jiaziLabel(index: number): string {
  return `${STEMS_VI[index % 10]} ${BRANCHES_VI[index % 12]}`;
}

function reflectiveSummary(totalChi: number): string {
  if (totalChi <= 32) {
    return "Cân lượng này có thể được đọc như một biểu tượng về cảm giác phải tự nâng đỡ mình sớm. Điểm đáng quan sát không phải là nặng hay nhẹ, mà là cách bạn nhờ người giúp, giữ sức bền và không biến mọi việc thành gánh riêng.";
  }
  if (totalChi <= 42) {
    return "Cân lượng này gợi một đời cần tích lũy đều: từng bước gây dựng chỗ dựa, từng bước biết mình đang dùng sức vào đâu. Điều đáng quan sát là cách bạn giữ cân giữa nỗ lực, sự an toàn và điều mình mong.";
  }
  if (totalChi <= 52) {
    return "Cân lượng này có thể xem như biểu tượng của khả năng gom nguồn lực và tạo thế ổn định. Mặt cần quan sát là đừng để cảm giác kiểm soát khiến bạn khó mềm lại khi hoàn cảnh đổi thay.";
  }
    return "Cân lượng này thường được dân gian xem như một hình ảnh nhiều lực nâng. Khi xem như gợi ý quan sát, điều quan trọng là cách bạn dùng thuận lợi, quan hệ và tài nguyên để sống có trách nhiệm hơn, không phải để tự xếp hạng mình.";
}

export function calculateCanXuong(components: LunarBirthComponents): CanXuongResult {
  const { lunarYear, lunarMonth, lunarDay, isLeapMonth = false } = components;
  const hourBranchIndex = timeIndexToHourBranchIndex(components.hourBranchIndex);

  if (lunarMonth < 1 || lunarMonth > 12) throw new Error(`Invalid lunar month: ${lunarMonth}. Must be 1-12.`);
  if (lunarDay < 1 || lunarDay > 30) throw new Error(`Invalid lunar day: ${lunarDay}. Must be 1-30.`);

  const yearIndex = lunarYearToJiaziIndex(lunarYear);
  const yearWeight = YEAR_WEIGHTS[yearIndex];
  const monthWeight = MONTH_WEIGHTS[lunarMonth - 1];
  const dayWeight = DAY_WEIGHTS[lunarDay - 1];
  const hourWeight = HOUR_WEIGHTS[hourBranchIndex];
  const yearLabel = jiaziLabel(yearIndex);
  const hourBranch = BRANCHES_VI[hourBranchIndex];
  const totalChi = yearWeight + monthWeight + dayWeight + hourWeight;

  return {
    totalChi,
    totalWeight: formatWeight(totalChi),
    formatted: formatWeight(totalChi),
    summary: reflectiveSummary(totalChi),
    version: TABLE_VERSION,
    lunar: {
      year: lunarYear,
      month: lunarMonth,
      day: lunarDay,
      isLeapMonth,
      yearLabel,
      hourBranch,
    },
    parts: [
      { key: "year", label: "Năm âm lịch", value: yearLabel, weightChi: yearWeight, weight: formatWeight(yearWeight) },
      { key: "month", label: "Tháng âm lịch", value: isLeapMonth ? `Tháng ${lunarMonth} nhuận` : `Tháng ${lunarMonth}`, weightChi: monthWeight, weight: formatWeight(monthWeight) },
      { key: "day", label: "Ngày âm lịch", value: `Ngày ${lunarDay}`, weightChi: dayWeight, weight: formatWeight(dayWeight) },
      { key: "hour", label: "Giờ sinh", value: `Giờ ${hourBranch}`, weightChi: hourWeight, weight: formatWeight(hourWeight) },
    ],
    caveats: [
      "Cân xương dùng ngày giờ sinh âm lịch; nếu nhập dương lịch, hệ thống quy đổi sang âm lịch trước khi tính.",
      "Một số truyền bản có cách xử lý tháng nhuận và giờ Tý khác nhau. Phiên bản này giữ quy tắc rõ ràng theo bảng metadata.",
      "Kết quả là lăng kính văn hóa dân gian, không phải kết luận số phận.",
    ],
  };
}

export function calculateCanXuongFromBirthInput(input: BirthInput): CanXuongResult {
  const hourBranchIndex = timeIndexToHourBranchIndex(input.timeIndex);

  if (input.calendar === "lunar") {
    const lunar = parseDateParts(input.date);
    return calculateCanXuong({
      lunarYear: lunar.year,
      lunarMonth: lunar.month,
      lunarDay: lunar.day,
      hourBranchIndex,
      isLeapMonth: input.isLeapMonth ?? false,
    });
  }

  const lunar = solar2lunar(input.date);
  return calculateCanXuong({
    lunarYear: lunar.lunarYear,
    lunarMonth: lunar.lunarMonth,
    lunarDay: lunar.lunarDay,
    hourBranchIndex,
    isLeapMonth: lunar.isLeap,
  });
}

export function calculateCanXuongFromSolar(solarDate: string, timeIndex: number): CanXuongResult {
  const lunar = solar2lunar(solarDate);
  return calculateCanXuong({
    lunarYear: lunar.lunarYear,
    lunarMonth: lunar.lunarMonth,
    lunarDay: lunar.lunarDay,
    hourBranchIndex: timeIndexToHourBranchIndex(timeIndex),
    isLeapMonth: lunar.isLeap,
  });
}
