import { getAuth } from "@/lib/auth/server";
import { BASE_PATH } from "@/lib/base-path";

export const dynamic = "force-dynamic";

/**
 * Router của Better Auth khớp theo basePath đầy đủ (/iztro/api/auth, xem src/lib/auth/server.ts), nhưng request tới
 * route handler có thể đã bị Next/OpenNext bỏ basePath (/api/auth/…) → thêm lại cho khớp.
 */
function withAppBase(request: Request): Request {
  if (!BASE_PATH) return request;
  const url = new URL(request.url);
  if (url.pathname === BASE_PATH || url.pathname.startsWith(`${BASE_PATH}/`)) return request;
  url.pathname = `${BASE_PATH}${url.pathname}`;
  return new Request(url, request);
}

// Better Auth endpoints: /api/auth/sign-in/*, /api/auth/callback/google,
// /api/auth/email-otp/*, /api/auth/get-session, /api/auth/sign-out, ...
export async function GET(request: Request) {
  return getAuth().handler(withAppBase(request));
}

export async function POST(request: Request) {
  return getAuth().handler(withAppBase(request));
}
