/**
 * Nhớ thông tin lá số mà AppNav vừa hiển thị (chỉ trong bộ nhớ tab, không lưu xuống máy), để khi chuyển trang
 * trong cùng lá số, khung chờ (loading.tsx / skeleton) vẽ ngay header và đường dẫn thật thay cho khối shimmer.
 * Mở trang lần đầu (tải lại trình duyệt) chưa có gì để nhớ, nên vẫn là skeleton như cũ.
 */
import type { BirthInput } from "@/lib/iztro-service";

export interface NavMemo {
  chartId: string;
  isOwner: boolean;
  input: BirthInput;
}

const memo = new Map<string, NavMemo>();

export function rememberNav(m: NavMemo): void {
  memo.set(m.chartId, m);
}

export function recallNav(chartId: string | null | undefined): NavMemo | null {
  return chartId ? memo.get(chartId) ?? null : null;
}
