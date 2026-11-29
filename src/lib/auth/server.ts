import { betterAuth } from "better-auth";
import { magicLink } from "better-auth/plugins";
import { dash } from "@better-auth/infra";
import { nextCookies } from "better-auth/next-js";
import { headers } from "next/headers";
import { getDB } from "@/lib/db/d1";
import { sendMagicLinkEmail } from "./email";

/**
 * Better Auth trên D1. SERVER ONLY.
 *
 * Binding D1 chỉ có trong request context của Worker → tạo instance lazily,
 * cache theo binding object (mỗi isolate một instance).
 *
 * Env (wrangler secrets / .dev.vars):
 *   BETTER_AUTH_SECRET    — bắt buộc
 *   BETTER_AUTH_URL       — origin public, vd https://tuvi.<subdomain>.workers.dev
 *   GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET — tuỳ chọn; thiếu thì ẩn nút Google
 *   RESEND_API_KEY / EMAIL_FROM — gửi magic link
 *   BETTER_AUTH_API_KEY  — Better Auth Dash (xác minh ownership + analytics)
 */
function createAuth(db: D1Database) {
  const google = googleConfig();
  return betterAuth({
    database: db,
    secret: process.env.BETTER_AUTH_SECRET,
    baseURL: process.env.BETTER_AUTH_URL,
    trustedOrigins: process.env.BETTER_AUTH_URL ? [process.env.BETTER_AUTH_URL] : undefined,
    socialProviders: google ? { google } : undefined,
    session: {
      expiresIn: 60 * 60 * 24 * 30, // 30 ngày
      updateAge: 60 * 60 * 24,
      cookieCache: { enabled: true, maxAge: 5 * 60 },
    },
    plugins: [
      dash({ apiKey: process.env.BETTER_AUTH_API_KEY }),
      magicLink({
        expiresIn: 60 * 15,
        sendMagicLink: async ({ email, url }) => {
          await sendMagicLinkEmail(email, url);
        },
      }),
      nextCookies(), // phải đứng cuối — cho phép server actions set cookie
    ],
  });
}

export type Auth = ReturnType<typeof createAuth>;

const instances = new WeakMap<D1Database, Auth>();

export function getAuth(): Auth {
  const db = getDB();
  let auth = instances.get(db);
  if (!auth) {
    auth = createAuth(db);
    instances.set(db, auth);
  }
  return auth;
}

function googleConfig() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  return clientId && clientSecret ? { clientId, clientSecret } : null;
}

export function isGoogleEnabled(): boolean {
  return googleConfig() !== null;
}

export interface SessionUser {
  id: string;
  email: string;
  name?: string;
}

/** User hiện tại từ cookie session (Server Components, Route Handlers, Server Actions). */
export async function getSessionUser(reqHeaders?: Headers): Promise<SessionUser | null> {
  try {
    const session = await getAuth().api.getSession({ headers: reqHeaders ?? headers() });
    if (!session?.user) return null;
    return { id: session.user.id, email: session.user.email, name: session.user.name || undefined };
  } catch (error) {
    console.warn("[auth] getSession failed", error);
    return null;
  }
}
