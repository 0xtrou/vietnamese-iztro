import { getAuth } from "@/lib/auth/server";

export const dynamic = "force-dynamic";

// Better Auth endpoints: /api/auth/sign-in/*, /api/auth/callback/google,
// /api/auth/magic-link/verify, /api/auth/get-session, /api/auth/sign-out, ...
export async function GET(request: Request) {
  return getAuth().handler(request);
}

export async function POST(request: Request) {
  return getAuth().handler(request);
}
