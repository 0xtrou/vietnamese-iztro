/**
 * Thứ tự hiển thị cách cục: cách của chính tinh (bộ chính tinh, chính tinh hội chiếu) luôn đứng trước
 * (chủ dự án chốt 2026-12-01). Dùng chung cho hậu xử lý, ô cung, thẻ Cách cục, badge, trang cung, MCP.
 */
const CHINH_TINH_CATEGORIES = new Set(["chinh_tinh_bo", "chinh_tinh_doi"]);
const CHINH_TINH_SPECIALS = new Set(["tu-phu-vu-tuong", "sat-pha-tham-hoi-menh"]);

export const isChinhTinhRule = (r: { category?: string | null }): boolean => CHINH_TINH_CATEGORIES.has(r.category ?? "");
export const isChinhTinhSpecial = (s: { id: string }): boolean => CHINH_TINH_SPECIALS.has(s.id);

/** Sắp ổn định: phần tử thoả `first` lên trước, giữ nguyên thứ tự trong từng nhóm. */
export function stableFirst<T>(items: readonly T[], first: (x: T) => boolean): T[] {
  return [...items.filter(first), ...items.filter((x) => !first(x))];
}
