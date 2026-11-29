/**
 * Key cho shell của trang khi điều hướng phía client: đổi lá số / cung / query (periodKind, refYear…) → shell
 * mount lại với state mới (giống tải trang trước đây, nhưng không reload). history.replaceState của chính trang
 * (vd Vận hạn đồng bộ URL) không đi qua server nên không đổi key → không mất state đang thao tác.
 */
export function routeKey(parts: (string | undefined)[], searchParams?: Record<string, string | string[] | undefined>): string {
  const qs = searchParams
    ? Object.keys(searchParams).sort().map((k) => `${k}=${String(searchParams[k])}`).join("&")
    : "";
  return `${parts.filter(Boolean).join("/")}?${qs}`;
}
