import { NextResponse } from "next/server";
import { withBase } from "@/lib/base-path";
import { getAuth } from "@/lib/auth/server";
import { safeNextPath } from "@/lib/auth/next-path";

export async function POST(request: Request) {
  const url = new URL(request.url);
  // ?next=/path nội bộ (vd "Đổi tài khoản" trên màn đồng ý OAuth → đăng nhập lại rồi quay về).
  const next = safeNextPath(url.searchParams.get("next"), "/");
  const response = NextResponse.redirect(`${url.origin}${withBase(next)}`, { status: 303 });
  try {
    const res = await getAuth().api.signOut({ headers: request.headers, asResponse: true });
    for (const cookie of res.headers.getSetCookie()) response.headers.append("set-cookie", cookie);
  } catch (error) {
    console.warn("[auth/signout] failed", error);
  }
  return response;
}
