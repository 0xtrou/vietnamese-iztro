/**
 * Quyết định cache HTML ở edge (Cache API trong worker.ts) — hàm THUẦN, không phụ thuộc runtime để test được.
 *
 * Nguyên tắc: chỉ cache khi HTML chắc chắn GIỐNG NHAU cho mọi người xem ẩn danh:
 *  - request GET, không cookie phiên, không Authorization, không query string, không RSC / prefetch của router;
 *  - đường dẫn thuộc danh sách trắng (trang chủ bản khách, trang tĩnh, lá số + trang con của lá số);
 *  - trang lá số: worker còn phải xác nhận lá số is_public = 1 (truy vấn D1 nhẹ) và đưa charts.updated_at vào khoá,
 *    nên sửa lá số → khoá mới ngay (mọi colo), chuyển sang riêng tư → không còn được phục vụ từ cache;
 *  - response: 200, không Set-Cookie, kiểu html / markdown / text.
 * Người có cookie phiên luôn đi thẳng SSR (nav / quyền sở hữu khác nhau).
 */

export type RouteKind = "home" | "static" | "chart";

export interface RouteClass {
  kind: RouteKind;
  /** TTL (giây) của bản lưu ở edge. */
  ttl: number;
  /** Chỉ kind "chart". */
  chartId?: string;
}

export const EDGE_TTL = { home: 300, static: 3600, chart: 300 } as const;

const STATIC_PATHS = new Set(["/privacy", "/terms", "/science", "/llms.txt"]);
const UUID = "[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}";
// Trang con công khai của lá số. KHÔNG gồm thong-tin / ket-noi / cach-luan (riêng tư, cần đăng nhập).
const CHART_RE = new RegExp(`^/chart/(${UUID})(?:/(?:overview|van-han|can-xuong|llm\\.md|palace/[A-Za-z0-9_-]{1,16}))?$`);

export function classifyPath(pathname: string): RouteClass | null {
  if (pathname === "/") return { kind: "home", ttl: EDGE_TTL.home };
  if (STATIC_PATHS.has(pathname)) return { kind: "static", ttl: EDGE_TTL.static };
  const m = CHART_RE.exec(pathname);
  if (m) return { kind: "chart", ttl: EDGE_TTL.chart, chartId: m[1].toLowerCase() };
  return null;
}

/** Có cookie phiên Better Auth (tên có thể kèm tiền tố __Secure-) hoặc cookie dữ liệu phiên. */
export function hasSessionCookie(cookie: string | null | undefined): boolean {
  if (!cookie) return false;
  return /(?:^|[;\s])(?:__Secure-)?better-auth[.\w-]*=/i.test(cookie) || /session_token|session_data/i.test(cookie);
}

export interface RequestLike {
  method: string;
  url: string;
  headers: { get(name: string): string | null };
}

export type Decision =
  | { cacheable: true; route: RouteClass; pathname: string }
  | { cacheable: false; reason: string };

export function decideRequest(req: RequestLike): Decision {
  if (req.method !== "GET") return { cacheable: false, reason: "method" };
  let url: URL;
  try {
    url = new URL(req.url);
  } catch {
    return { cacheable: false, reason: "url" };
  }
  if (url.search) return { cacheable: false, reason: "query" };
  const route = classifyPath(url.pathname);
  if (!route) return { cacheable: false, reason: "path" };
  if (hasSessionCookie(req.headers.get("cookie"))) return { cacheable: false, reason: "session" };
  if (req.headers.get("authorization")) return { cacheable: false, reason: "authorization" };
  if (req.headers.get("range")) return { cacheable: false, reason: "range" };
  // Điều hướng client của App Router (payload RSC, prefetch) cùng URL nhưng KHÁC nội dung HTML.
  if (req.headers.get("rsc") || req.headers.get("next-router-state-tree") || req.headers.get("next-router-prefetch") || req.headers.get("next-action")) {
    return { cacheable: false, reason: "rsc" };
  }
  return { cacheable: true, route, pathname: url.pathname };
}

export interface ResponseLike {
  status: number;
  headers: { get(name: string): string | null };
}

export function isCacheableResponse(res: ResponseLike): boolean {
  if (res.status !== 200) return false;
  if (res.headers.get("set-cookie")) return false;
  const ct = (res.headers.get("content-type") ?? "").toLowerCase();
  return ct.startsWith("text/html") || ct.startsWith("text/markdown") || ct.startsWith("text/plain");
}

/**
 * Khoá cache (URL tổng hợp, không dùng host thật). `deployId` = id phiên bản worker (đổi mỗi lần deploy);
 * `chartVersion` = charts.updated_at của lá số (chỉ trang lá số).
 */
export function edgeCacheKey(deployId: string, route: RouteClass, pathname: string, chartVersion?: string | null): string {
  const v = route.kind === "chart" ? `c-${encodeURIComponent(chartVersion ?? "")}` : "s";
  return `https://edge-cache.invalid/${encodeURIComponent(deployId)}/${v}${pathname}`;
}
