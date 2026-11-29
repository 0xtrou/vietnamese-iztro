/**
 * Thư hệ thống qua Resend HTTP API (chạy được trên Workers, không cần SMTP).
 * Thiếu RESEND_API_KEY: dev → log ra console; production → throw (UI hiện lỗi).
 *
 * Mã chống lừa đảo (như Binance): nếu người nhận đã đặt mã, MỌI thư đều in mã ở đầu thư.
 * Thư không có đúng mã = không phải từ chúng tôi.
 */
import { getDB } from "@/lib/db/d1";

const SITE = "Tử Vi Đẩu Số";

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

/** Mã chống lừa đảo của chủ địa chỉ thư (null nếu chưa có tài khoản / chưa đặt). */
export async function antiPhishingCodeForEmail(email: string): Promise<string | null> {
  try {
    const row = await getDB()
      .prepare(`select s.anti_phishing_code as code from "user" u join user_security s on s.user_id = u.id where lower(u.email) = lower(?1)`)
      .bind(email)
      .first<{ code: string | null }>();
    return row?.code ?? null;
  } catch {
    return null;
  }
}

export interface MailContent {
  subject: string;
  /** Các đoạn văn bản thuần (không HTML). */
  paragraphs: string[];
  /** Mã nổi bật (OTP). */
  code?: string;
  footnote?: string;
}

export function renderMail(c: MailContent, antiPhishing: string | null): { subject: string; text: string; html: string } {
  const ap = antiPhishing
    ? { text: `Mã chống lừa đảo: ${antiPhishing}\n\n`, html: `<div style="margin:0 0 20px;padding:10px 14px;border-radius:8px;background:#F8EDE6;color:#1A1916;font-size:14px">Mã chống lừa đảo: <strong style="letter-spacing:1px">${escapeHtml(antiPhishing)}</strong></div>` }
    : { text: "", html: "" };
  const text = [
    ap.text + c.paragraphs.join("\n\n"),
    c.code ? `\n\n${c.code}\n` : "",
    c.footnote ? `\n${c.footnote}` : "",
    `\n\n— ${SITE}`,
  ].join("");
  const html = `<!doctype html><html lang="vi"><body style="margin:0;padding:24px;background:#F5EFE0;font-family:-apple-system,Segoe UI,Roboto,sans-serif;color:#1A1916">
<div style="max-width:480px;margin:0 auto;background:#FBF8F1;border:1px solid #E2D9C5;border-radius:12px;padding:24px">
${ap.html}${c.paragraphs.map((p) => `<p style="margin:0 0 12px;font-size:15px;line-height:1.55">${escapeHtml(p)}</p>`).join("")}
${c.code ? `<div style="margin:18px 0;font-size:32px;font-weight:600;letter-spacing:8px;font-family:ui-monospace,Menlo,monospace">${escapeHtml(c.code)}</div>` : ""}
${c.footnote ? `<p style="margin:16px 0 0;font-size:13px;color:#6B6860;line-height:1.5">${escapeHtml(c.footnote)}</p>` : ""}
<p style="margin:20px 0 0;font-size:12px;color:#888780">— ${SITE}</p>
</div></body></html>`;
  return { subject: c.subject, text, html };
}

export async function sendMail(to: string, content: MailContent): Promise<void> {
  const mail = renderMail(content, await antiPhishingCodeForEmail(to));
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from) {
    if (process.env.NODE_ENV !== "production") {
      console.log(`[mail] tới ${to} · ${mail.subject}\n${mail.text}`);
      return;
    }
    throw new Error("Email chưa được cấu hình (RESEND_API_KEY / EMAIL_FROM)");
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [to], subject: mail.subject, text: mail.text, html: mail.html }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
}

const OTP_SUBJECT: Record<string, string> = {
  "sign-in": "Mã đăng nhập",
  "email-verification": "Mã xác minh email",
  "change-email": "Mã xác minh đổi email",
  "forget-password": "Mã xác minh",
  "anti-phishing": "Mã xác minh đổi mã chống lừa đảo",
};

export async function sendOtpEmail(email: string, otp: string, type: string): Promise<void> {
  const what = type === "anti-phishing" ? "đổi mã chống lừa đảo" : "đăng nhập";
  await sendMail(email, {
    // Không đưa mã vào tiêu đề: tiêu đề hiện trên màn hình khoá.
    subject: `${OTP_SUBJECT[type] ?? "Mã xác minh"} · ${SITE}`,
    paragraphs: [`Mã ${what} của bạn (hiệu lực 10 phút):`],
    code: otp,
    footnote: "Không chia sẻ mã này với ai, kể cả người xưng là nhân viên. Nếu bạn không yêu cầu, hãy bỏ qua thư này — tài khoản vẫn an toàn.",
  });
}
