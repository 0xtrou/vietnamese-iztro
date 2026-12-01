"use server";

/**
 * Trang Tài khoản: hồ sơ (tên, avatar) + mã chống lừa đảo. Passkey và phiên đăng nhập gọi thẳng
 * Better Auth từ client (authClient.passkey.* / listSessions / revokeSession).
 * Mọi action yêu cầu phiên hợp lệ; chỉ thao tác trên chính tài khoản đang đăng nhập.
 */
import { getDB, nowIso } from "@/lib/db/d1";
import { getSessionUser } from "@/lib/auth/session";
import { sendOtpEmail } from "@/lib/auth/email";
import { sha256Hex, timingSafeEqual } from "@/lib/server/mcp/crypto";
import { ANTI_PHISHING_RE } from "@/lib/account-rules";

export interface AccountOverview {
  id: string;
  name: string;
  email: string;
  image: string | null;
  createdAt: string;
  /** Nhà cung cấp đã liên kết (google…). Email OTP luôn dùng được. */
  providers: string[];
  antiPhishing: { set: boolean; masked: string | null; updatedAt: string | null };
}

type Fail = { error: string };
const NEED_LOGIN: Fail = { error: "Phiên đăng nhập đã hết hạn. Tải lại trang để đăng nhập." };

const CHALLENGE_TTL_MS = 10 * 60_000;
const CHALLENGE_MAX_ATTEMPTS = 5;
const CHALLENGE_MAX_PER_WINDOW = 3; // tối đa 3 mã / 10 phút / tài khoản
const AVATAR_MAX_BYTES = 256 * 1024;

function mask(code: string): string {
  if (code.length <= 4) return code[0] + "•".repeat(code.length - 1);
  return `${code.slice(0, 2)}${"•".repeat(code.length - 4)}${code.slice(-2)}`;
}

export async function getAccountOverview(): Promise<AccountOverview | Fail> {
  const user = await getSessionUser();
  if (!user) return NEED_LOGIN;
  const db = getDB();
  const [u, acc, sec] = await db.batch<Record<string, unknown>>([
    db.prepare(`select id, name, email, image, "createdAt" as created_at from "user" where id = ?1`).bind(user.id),
    db.prepare(`select distinct "providerId" as p from account where "userId" = ?1`).bind(user.id),
    db.prepare("select anti_phishing_code as code, updated_at from user_security where user_id = ?1").bind(user.id),
  ]);
  const row = u.results[0] as { id: string; name: string; email: string; image: string | null; created_at: unknown } | undefined;
  if (!row) return NEED_LOGIN;
  const s = sec.results[0] as { code: string | null; updated_at: string } | undefined;
  const created = typeof row.created_at === "number" ? new Date(row.created_at).toISOString() : String(row.created_at);
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    image: row.image,
    createdAt: created,
    providers: acc.results.map((r) => String((r as { p: string }).p)).filter((p) => p !== "credential" && p !== "email-otp"),
    antiPhishing: { set: !!s?.code, masked: s?.code ? mask(s.code) : null, updatedAt: s?.code ? s.updated_at : null },
  };
}

/** Hiện đầy đủ mã chống lừa đảo cho chính chủ (đã đăng nhập). */
export async function revealAntiPhishingCode(): Promise<{ code: string | null } | Fail> {
  const user = await getSessionUser();
  if (!user) return NEED_LOGIN;
  const row = await getDB().prepare("select anti_phishing_code as code from user_security where user_id = ?1").bind(user.id).first<{ code: string | null }>();
  return { code: row?.code ?? null };
}

/** Nhận diện ảnh theo magic bytes (không tin Content-Type client gửi). SVG không nhận (có thể chứa script). */
function sniffImage(b: Uint8Array): "image/png" | "image/jpeg" | "image/webp" | null {
  if (b.length > 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.length > 12 && String.fromCharCode(...b.slice(0, 4)) === "RIFF" && String.fromCharCode(...b.slice(8, 12)) === "WEBP") return "image/webp";
  return null;
}

export async function uploadAvatar(form: FormData): Promise<{ ok: true; image: string } | Fail> {
  const user = await getSessionUser();
  if (!user) return NEED_LOGIN;
  const file = form.get("file");
  if (!(file instanceof Blob)) return { error: "Chưa chọn ảnh." };
  if (file.size === 0 || file.size > AVATAR_MAX_BYTES) return { error: "Ảnh quá lớn (tối đa 256 KB sau khi thu nhỏ)." };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const mime = sniffImage(bytes);
  if (!mime) return { error: "Chỉ nhận ảnh PNG, JPEG hoặc WebP." };
  const at = nowIso();
  const image = `/api/avatar/${user.id}?v=${Date.parse(at)}`;
  try {
    await getDB()
      .prepare(
        `insert into user_avatar (user_id, mime, data, updated_at) values (?1, ?2, ?3, ?4)
         on conflict (user_id) do update set mime = excluded.mime, data = excluded.data, updated_at = excluded.updated_at`,
      )
      .bind(user.id, mime, bytes, at)
      .run();
    // Client đặt user.image = image qua authClient.updateUser (hook server chỉ nhận URL /api/avatar/<id>):
    // tránh server action đổi cookie phiên → Next refresh route, mất trạng thái trang.
    return { ok: true, image };
  } catch (e) {
    console.warn("[account/avatar] failed", e);
    return { error: "Chưa lưu được ảnh. Thử lại sau." };
  }
}

export async function removeAvatar(): Promise<{ ok: true } | Fail> {
  const user = await getSessionUser();
  if (!user) return NEED_LOGIN;
  try {
    await getDB().prepare("delete from user_avatar where user_id = ?1").bind(user.id).run();
    return { ok: true };
  } catch (e) {
    console.warn("[account/avatar] remove failed", e);
    return { error: "Chưa xoá được ảnh. Thử lại sau." };
  }
}

// ---------------------------------------------------------------- mã chống lừa đảo

const challengeHash = (userId: string, code: string) => sha256Hex(`${userId}:anti-phishing:${code}`);

/**
 * Bước 1: gửi mã xác minh 6 số tới email tài khoản. Thư này in mã chống lừa đảo HIỆN TẠI (nếu có),
 * nên kẻ chiếm phiên trên máy khác không đổi được mã mà không có quyền đọc hộp thư.
 */
export async function requestAntiPhishingChallenge(): Promise<{ ok: true; email: string } | Fail> {
  const user = await getSessionUser();
  if (!user) return NEED_LOGIN;
  const db = getDB();
  const since = new Date(Date.now() - CHALLENGE_TTL_MS).toISOString();
  const n = await db
    .prepare("select count(*) as n from security_challenges where user_id = ?1 and purpose = 'anti-phishing' and created_at > ?2")
    .bind(user.id, since)
    .first<{ n: number }>();
  if ((n?.n ?? 0) >= CHALLENGE_MAX_PER_WINDOW) return { error: "Đã gửi nhiều mã. Đợi 10 phút rồi thử lại." };
  const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000).padStart(6, "0");
  const now = Date.now();
  await db.batch([
    // Chỉ mã mới nhất còn hiệu lực.
    db.prepare("update security_challenges set used_at = ?1 where user_id = ?2 and purpose = 'anti-phishing' and used_at is null").bind(new Date(now).toISOString(), user.id),
    db
      .prepare("insert into security_challenges (id, user_id, purpose, code_hash, expires_at, created_at) values (?1, ?2, 'anti-phishing', ?3, ?4, ?5)")
      .bind(crypto.randomUUID(), user.id, await challengeHash(user.id, code), new Date(now + CHALLENGE_TTL_MS).toISOString(), new Date(now).toISOString()),
  ]);
  try {
    await sendOtpEmail(user.email, code, "anti-phishing");
  } catch (e) {
    console.warn("[account/anti-phishing] mail failed", e);
    return { error: "Chưa gửi được thư. Thử lại sau." };
  }
  return { ok: true, email: user.email };
}

/** Bước 2: đặt / đổi / xoá (newCode = null) mã chống lừa đảo, kèm mã xác minh từ email. */
export async function setAntiPhishingCode(newCode: string | null, otp: string): Promise<{ ok: true; masked: string | null } | Fail> {
  const user = await getSessionUser();
  if (!user) return NEED_LOGIN;
  if (newCode !== null && !ANTI_PHISHING_RE.test(newCode)) return { error: "Mã gồm 4–20 ký tự: chữ không dấu, số hoặc dấu gạch dưới." };
  if (!/^\d{6}$/.test(String(otp ?? ""))) return { error: "Nhập mã xác minh 6 số trong email." };
  const db = getDB();
  const ch = await db
    .prepare(
      `select id, code_hash, attempts, expires_at from security_challenges
        where user_id = ?1 and purpose = 'anti-phishing' and used_at is null order by created_at desc limit 1`,
    )
    .bind(user.id)
    .first<{ id: string; code_hash: string; attempts: number; expires_at: string }>();
  if (!ch) return { error: "Chưa có mã xác minh. Bấm gửi mã trước." };
  if (ch.expires_at <= nowIso()) return { error: "Mã xác minh đã hết hạn. Gửi mã mới." };
  if (ch.attempts >= CHALLENGE_MAX_ATTEMPTS) return { error: "Nhập sai quá nhiều lần. Gửi mã mới." };
  // Tăng số lần thử TRƯỚC khi so (chống thử song song).
  await db.prepare("update security_challenges set attempts = attempts + 1 where id = ?1").bind(ch.id).run();
  if (!timingSafeEqual(ch.code_hash, await challengeHash(user.id, otp))) {
    const left = CHALLENGE_MAX_ATTEMPTS - ch.attempts - 1;
    return { error: left > 0 ? `Mã xác minh không đúng (còn ${left} lần).` : "Nhập sai quá nhiều lần. Gửi mã mới." };
  }
  const claimed = await db.prepare("update security_challenges set used_at = ?1 where id = ?2 and used_at is null").bind(nowIso(), ch.id).run();
  if (!claimed.meta?.changes) return { error: "Mã xác minh đã được dùng." };
  await db
    .prepare(
      `insert into user_security (user_id, anti_phishing_code, updated_at) values (?1, ?2, ?3)
       on conflict (user_id) do update set anti_phishing_code = excluded.anti_phishing_code, updated_at = excluded.updated_at`,
    )
    .bind(user.id, newCode, nowIso())
    .run();
  return { ok: true, masked: newCode ? mask(newCode) : null };
}
