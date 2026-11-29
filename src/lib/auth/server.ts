import { betterAuth } from "better-auth";
import { emailOTP } from "better-auth/plugins";
import { passkey } from "@better-auth/passkey";
import { dash } from "@better-auth/infra";
import { nextCookies } from "better-auth/next-js";
import { headers } from "next/headers";
import { getDB } from "@/lib/db/d1";
import { sendOtpEmail } from "./email";
import { isAllowedAvatarUrl } from "./avatar-url";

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
 *   RESEND_API_KEY / EMAIL_FROM — gửi mã OTP đăng nhập (thiếu ở dev → in ra console)
 *   BETTER_AUTH_API_KEY  — Better Auth Dash (xác minh ownership + analytics)
 */
/** Đăng nhập không mật khẩu: passkey, mã OTP qua email, Google (tuỳ chọn). */
function createAuth(db: D1Database) {
  const google = googleConfig();
  const baseURL = process.env.BETTER_AUTH_URL;
  let rpID = "localhost";
  try {
    if (baseURL) rpID = new URL(baseURL).hostname;
  } catch { /* giữ localhost */ }
  return betterAuth({
    database: db,
    secret: process.env.BETTER_AUTH_SECRET,
    baseURL,
    trustedOrigins: baseURL ? [baseURL] : undefined,
    socialProviders: google ? { google } : undefined,
    session: {
      expiresIn: 60 * 60 * 24 * 30, // 30 ngày
      updateAge: 60 * 60 * 24,
      cookieCache: { enabled: true, maxAge: 5 * 60 },
    },
    advanced: {
      // Sau Cloudflare: IP thật nằm ở cf-connecting-ip (rate limit theo IP).
      ipAddress: { ipAddressHeaders: ["cf-connecting-ip", "x-forwarded-for"] },
    },
    // Lưu D1: bộ nhớ isolate của Worker không dùng chung giữa các instance.
    rateLimit: {
      enabled: true,
      storage: "database",
      window: 60,
      max: 100,
      customRules: {
        "/email-otp/send-verification-otp": { window: 60, max: 3 },
        "/sign-in/email-otp": { window: 300, max: 10 },
        "/passkey/verify-authentication": { window: 60, max: 10 },
        "/passkey/generate-authenticate-options": { window: 60, max: 20 },
        "/update-user": { window: 60, max: 10 },
      },
    },
    databaseHooks: {
      user: {
        update: {
          // Chặn client tự đặt user.image thành URL tuỳ ý (theo dõi / nội dung lạ): chỉ avatar tự host hoặc ảnh Google.
          before: async (data) => {
            if ("image" in data && data.image != null && !isAllowedAvatarUrl(String(data.image))) return false;
            if ("name" in data && data.name != null) {
              const n = String(data.name).replace(/[\u0000-\u001f\u007f]/g, "").trim();
              if (!n || n.length > 60) return false;
              return { data: { ...data, name: n } };
            }
          },
        },
      },
    },
    plugins: [
      dash({ apiKey: process.env.BETTER_AUTH_API_KEY }),
      emailOTP({
        otpLength: 6,
        expiresIn: 10 * 60,
        allowedAttempts: 5,
        storeOTP: "hashed",
        sendVerificationOTP: async ({ email, otp, type }) => {
          await sendOtpEmail(email, otp, type);
        },
      }),
      passkey({
        rpID,
        rpName: "Tử Vi Đẩu Số",
        origin: baseURL ? new URL(baseURL).origin : undefined,
        authenticatorSelection: { residentKey: "preferred", userVerification: "preferred" },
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
