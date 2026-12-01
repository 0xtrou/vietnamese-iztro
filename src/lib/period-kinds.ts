import type { PeriodKind } from "@/lib/iztro-service";

/** Loại giai đoạn hợp lệ. Module nhẹ (chỉ kiểu): trang / route không phải nạp chart-export (iztro, composer, knowledge…) chỉ để kiểm tham số. */
export const PERIOD_KINDS: PeriodKind[] = ["natal", "decadal", "yearly", "ageYearly"];
