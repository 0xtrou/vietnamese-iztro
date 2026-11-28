/**
 * Gửi magic link qua Resend HTTP API (chạy được trên Workers, không cần SMTP).
 * Thiếu RESEND_API_KEY: dev → log URL ra console; production → throw (UI hiện lỗi).
 */
export async function sendMagicLinkEmail(email: string, url: string): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from) {
    if (process.env.NODE_ENV !== "production") {
      console.log(`[auth] magic link cho ${email}: ${url}`);
      return;
    }
    throw new Error("Email chưa được cấu hình (RESEND_API_KEY / EMAIL_FROM)");
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [email],
      subject: "Đường dẫn đăng nhập Tử Vi",
      text: `Bấm vào đường dẫn sau để đăng nhập (hiệu lực 15 phút):\n\n${url}\n\nNếu bạn không yêu cầu, có thể bỏ qua thư này.`,
      html: `<p>Bấm vào đường dẫn sau để đăng nhập (hiệu lực 15 phút):</p><p><a href="${url}">Đăng nhập</a></p><p style="color:#666">Nếu bạn không yêu cầu, có thể bỏ qua thư này.</p>`,
    }),
  });
  if (!res.ok) {
    throw new Error(`Resend ${res.status}: ${await res.text()}`);
  }
}
