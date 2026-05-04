import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static, _next/image (build assets)
     * - favicon, *.png, *.svg, *.ico (static files)
     * - api/interpret (heavy stream — skip session refresh to avoid latency)
     */
    "/((?!_next/static|_next/image|favicon.ico|api/interpret|.*\\.(?:png|svg|webmanifest|txt|xml)$).*)",
  ],
};
