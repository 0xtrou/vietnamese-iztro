import { betterAuth } from "better-auth";
import { emailOTP } from "better-auth/plugins";
import { passkey } from "@better-auth/passkey";
import { dash } from "@better-auth/infra";
import { nextCookies } from "better-auth/next-js";
import { getDB } from "@/lib/db/d1";
import { sendOtpEmail } from "./email";
import { isAllowedAvatarUrl } from "./avatar-url";
import { BASE_PATH } from "@/lib/base-path";
import { LEGACY_BASE } from "@/lib/legacy-base";

/**
 * Better Auth trên D1. SERVER ONLY.
 *
 * Binding D1 chỉ có trong request context của Worker → tạo instance lazily,
 * cache theo binding object (mỗi isolate một instance).
 *
 * Env (wrangler secrets / .dev.vars):
 *   BETTER_AUTH_SECRET    — bắt buộc
 *   BETTER_AUTH_URL       — URL public của app; chỉ dùng phần origin, đường dẫn lấy từ BASE_PATH
 *   GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET — tuỳ chọn; thiếu thì ẩn nút Google
 *   RESEND_API_KEY / EMAIL_FROM — gửi mã OTP đăng nhập (thiếu ở dev → in ra console)
 *   BETTER_AUTH_API_KEY  — Better Auth Dash (xác minh ownership + analytics)
 */
/** Đăng nhập không mật khẩu: passkey, mã OTP qua email, Google (tuỳ chọn). */
function createAuth(db: D1Database) {
  const google = googleConfig();
  // BETTER_AUTH_URL có thể mang path (app ở /story): Better Auth nhận origin trần + basePath riêng
  // (/story/api/auth); passkey rpID = hostname, origin = origin trần.
  let origin: string | undefined;
  let rpID = "localhost";
  try {
    if (process.env.BETTER_AUTH_URL) {
      const u = new URL(process.env.BETTER_AUTH_URL);
      origin = u.origin;
      rpID = u.hostname;
    }
  } catch { /* giữ localhost */ }
  // Google Console còn đăng ký địa chỉ quay về cũ; legacy-base.ts đưa request ấy sang /story kèm nguyên code + state.
  // shortcut: bỏ redirectURI khi Console đã có ${BASE_PATH}/api/auth/callback/google.
  const redirectURI = origin?.startsWith("https:") ? `${origin}${LEGACY_BASE}/api/auth/callback/google` : undefined;
  return betterAuth({
    database: db,
    secret: process.env.BETTER_AUTH_SECRET,
    baseURL: origin,
    basePath: `${BASE_PATH}/api/auth`,
    trustedOrigins: origin ? [origin] : undefined,
    socialProviders: google ? { google: { ...google, redirectURI } } : undefined,
    session: {
      expiresIn: 60 * 60 * 24 * 30, // 30 ngày
      updateAge: 60 * 60 * 24,
      cookieCache: { enabled: true, maxAge: 5 * 60 },
    },
    advanced: {
      // Sau Cloudflare: IP thật nằm ở cf-connecting-ip (rate limit theo IP).
      ipAddress: { ipAddressHeaders: ["cf-connecting-ip", "x-forwarded-for"] },
      // Host opensource.solo.engineer dùng chung cho nhiều app → cookie chỉ gửi cho /story.
      defaultCookieAttributes: { path: BASE_PATH || "/" },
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
        rpName: "Story",
        origin,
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

export { getSessionUser, isGoogleEnabled, type SessionUser } from "./session";
