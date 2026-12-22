import { NextResponse } from "next/server";
import { withBase } from "@/lib/base-path";
import { safeNextPath } from "@/lib/auth/next-path";

/**
 * Legacy Supabase callback URL. Better Auth tự xử lý callback tại
 * /api/auth/callback/google và /api/auth/magic-link/verify — route này chỉ
 * redirect các link cũ về dashboard.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  return NextResponse.redirect(`${url.origin}${withBase(safeNextPath(url.searchParams.get("next")))}`);
}
