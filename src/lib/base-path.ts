/**
 * App chạy dưới đường dẫn con: https://opensource.solo.engineer/iztro (next.config.js `basePath`).
 *
 * `<Link>`, `router.push`, `redirect()` và matcher của middleware tự thêm basePath. Những chỗ KHÔNG tự thêm —
 * `fetch("/api/…")`, `<a href>` / `<img src>` / `<form action>` thô, `navigator.serviceWorker.register`,
 * `history.replaceState`, icon/manifest trong metadata, callbackURL gửi cho Better Auth — phải bọc `withBase()`.
 */
export const BASE_PATH: string = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Địa chỉ public của app (gồm cả basePath), dùng cho canonical / OG / JSON-LD / sitemap / llms.txt. */
export const SITE_URL = "https://opensource.solo.engineer/iztro";

/** Thêm basePath vào đường dẫn tuyệt đối trong app ("/api/x" → "/iztro/api/x"). URL ngoài / tương đối giữ nguyên. */
export function withBase(path: string): string {
  if (!BASE_PATH || !path.startsWith("/") || path.startsWith("//")) return path;
  if (path === BASE_PATH || path.startsWith(`${BASE_PATH}/`) || path.startsWith(`${BASE_PATH}?`)) return path;
  return `${BASE_PATH}${path}`;
}
