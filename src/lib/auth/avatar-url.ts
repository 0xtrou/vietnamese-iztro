/** URL avatar được phép lưu vào user.image: avatar tự host (/api/avatar/<id>) hoặc ảnh hồ sơ Google. */
export function isAllowedAvatarUrl(url: string): boolean {
  if (url.length > 500) return false;
  if (/^\/api\/avatar\/[A-Za-z0-9_-]{1,64}(\?v=\d{1,20})?$/.test(url)) return true;
  try {
    const u = new URL(url);
    return u.protocol === "https:" && /(^|\.)googleusercontent\.com$/.test(u.hostname);
  } catch {
    return false;
  }
}
