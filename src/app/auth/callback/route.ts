import { NextResponse } from "next/server";
import { withBase } from "@/lib/base-path";

/**
 * Legacy Supabase callback URL. Better Auth tự xử lý callback tại
 * /api/auth/callback/google và /api/auth/magic-link/verify — route này chỉ
 * redirect các link cũ về trang chủ.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const next = url.searchParams.get("next") ?? "/";
  return NextResponse.redirect(`${url.origin}${withBase(next.startsWith("/") && !next.startsWith("//") ? next : "/")}`);
}
