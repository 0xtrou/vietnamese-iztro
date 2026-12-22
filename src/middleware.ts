import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

/**
 * Lớp guard đầu tiên cho trang cần đăng nhập: không có cookie phiên → 307 sang /auth/signin?next=… ngay
 * (trước khi render, tránh trang streaming trả 200 kèm meta refresh). Chỉ kiểm cookie CÓ hay không —
 * tính hợp lệ của phiên và quyền sở hữu vẫn do guard phía server (src/lib/auth/guards.ts) quyết định.
 */
export function middleware(req: NextRequest) {
  if (getSessionCookie(req)) return NextResponse.next();
  const url = req.nextUrl.clone();
  const next = `${req.nextUrl.pathname}${req.nextUrl.search}`;
  url.pathname = "/auth/signin";
  url.search = `?next=${encodeURIComponent(next)}`;
  const res = NextResponse.redirect(url, 307);
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
}

export const config = {
  matcher: ["/dashboard", "/dashboard/tai-khoan", "/dashboard/tai-khoan/:path*", "/dashboard/chart/:id/thong-tin", "/dashboard/chart/:id/ket-noi", "/dashboard/chart/:id/nhat-ky"],
};
