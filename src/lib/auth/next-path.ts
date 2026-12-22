/** Đường dẫn quay lại sau đăng nhập — chỉ nhận path nội bộ, chặn open redirect. */
export function safeNextPath(next: string | null | undefined, fallback = "/dashboard"): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  return next;
}

export function signInHref(next: string): string {
  return `/auth/signin?next=${encodeURIComponent(safeNextPath(next))}`;
}

export function pathWithQuery(path: string, searchParams: Record<string, string | string[] | undefined>): string {
  const q = new URLSearchParams(
    Object.entries(searchParams).filter((e): e is [string, string] => typeof e[1] === "string"),
  ).toString();
  return q ? `${path}?${q}` : path;
}
