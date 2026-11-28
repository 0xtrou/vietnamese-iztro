import { NextResponse } from "next/server";
import { getAuth } from "@/lib/auth/server";

export async function POST(request: Request) {
  const url = new URL(request.url);
  const response = NextResponse.redirect(`${url.origin}/`, { status: 302 });
  try {
    const res = await getAuth().api.signOut({ headers: request.headers, asResponse: true });
    for (const cookie of res.headers.getSetCookie()) response.headers.append("set-cookie", cookie);
  } catch (error) {
    console.warn("[auth/signout] failed", error);
  }
  return response;
}
