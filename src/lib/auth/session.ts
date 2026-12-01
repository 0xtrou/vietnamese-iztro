import { headers } from "next/headers";
import { getDB } from "@/lib/db/d1";

/**
 * Đọc phiên NHẸ cho Server Components / Route Handlers: KHÔNG import better-auth (khởi tạo + nạp
 * better-auth, passkey, @better-auth/infra tốn ~150–200ms CPU trên isolate lạnh — vượt hẳn trần 10ms của gói Free).
 * Chỉ: tách cookie `better-auth.session_token`, kiểm chữ ký HMAC-SHA256 (WebCrypto), một truy vấn D1.
 * Không gia hạn phiên / không ghi cookie — việc đó vẫn do /api/auth/* (Better Auth) làm khi client gọi get-session.
 * SERVER ONLY.
 */

export interface SessionUser {
  id: string;
  email: string;
  name?: string;
}

const COOKIE_NAME = "better-auth.session_token";

function readCookie(header: string, name: string): string | null {
  for (const part of header.split(";")) {
    const i = part.indexOf("=");
    if (i < 0) continue;
    if (part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return null;
}

function b64ToBytes(b64: string): Uint8Array<ArrayBuffer> | null {
  try {
    const bin = atob(b64);
    const out = new Uint8Array(new ArrayBuffer(bin.length));
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  } catch {
    return null;
  }
}

/** Trả token phiên nếu cookie có chữ ký hợp lệ, ngược lại null. */
export async function verifySessionCookie(cookieHeader: string | null, secret: string | undefined): Promise<string | null> {
  if (!cookieHeader || !secret) return null;
  const raw = readCookie(cookieHeader, `__Secure-${COOKIE_NAME}`) ?? readCookie(cookieHeader, COOKIE_NAME);
  if (!raw) return null;
  let decoded: string;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    return null;
  }
  const dot = decoded.lastIndexOf(".");
  if (dot <= 0) return null;
  const token = decoded.slice(0, dot);
  const sig = b64ToBytes(decoded.slice(dot + 1));
  if (!sig) return null;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
  const ok = await crypto.subtle.verify("HMAC", key, sig, new TextEncoder().encode(token));
  return ok ? token : null;
}

/** User hiện tại từ cookie session (Server Components, Route Handlers, Server Actions). */
export async function getSessionUser(reqHeaders?: Headers): Promise<SessionUser | null> {
  try {
    const h = reqHeaders ?? headers();
    const token = await verifySessionCookie(h.get("cookie"), process.env.BETTER_AUTH_SECRET);
    if (!token) return null;
    const row = await getDB()
      .prepare(
        `select u.id as id, u.email as email, u.name as name, s.expiresAt as expiresAt
           from session s join "user" u on u.id = s.userId where s.token = ?1`,
      )
      .bind(token)
      .first<{ id: string; email: string; name: string | null; expiresAt: string | number }>();
    if (!row) return null;
    const exp = new Date(row.expiresAt).getTime();
    if (!Number.isFinite(exp) || exp <= Date.now()) return null;
    return { id: row.id, email: row.email, name: row.name || undefined };
  } catch (error) {
    console.warn("[auth] getSession failed", error);
    return null;
  }
}

export function isGoogleEnabled(): boolean {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}
