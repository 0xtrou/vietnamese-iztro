"use client";

import Link from "next/link";
/**
 * Đăng nhập không mật khẩu: passkey · mã 6 số qua email · Google (nếu cấu hình).
 * Tài khoản mới được tạo ở lần đăng nhập email đầu tiên.
 */
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth/client";
import { AppNav } from "@/components/nav/AppNav";
import { withBase } from "@/lib/base-path";

type Step = "start" | "code";

const ERRORS: Record<string, string> = {
  INVALID_OTP: "Mã không đúng. Kiểm tra lại thư mới nhất.",
  OTP_EXPIRED: "Mã đã hết hạn. Gửi mã mới.",
  TOO_MANY_ATTEMPTS: "Nhập sai quá nhiều lần. Gửi mã mới.",
  AUTH_CANCELLED: "Đã huỷ đăng nhập bằng passkey.",
  AUTHENTICATION_FAILED: "Không xác thực được passkey này. Thử cách khác.",
  PASSKEY_NOT_FOUND: "Passkey này chưa gắn với tài khoản nào. Đăng nhập bằng email rồi thêm passkey ở trang Tài khoản.",
};

function messageOf(error: { code?: string; status?: number; message?: string } | null | undefined, fallback: string): string {
  if (!error) return fallback;
  if (error.status === 429) return "Thao tác quá nhanh. Đợi một chút rồi thử lại.";
  return (error.code && ERRORS[error.code]) || fallback;
}

export function SignInForm({ googleEnabled, next = "/", notice }: { googleEnabled: boolean; next?: string; notice?: string | null }) {
  const [step, setStep] = useState<Step>("start");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState<null | "passkey" | "google" | "send" | "verify">(null);
  const [error, setError] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [passkeyOk, setPasskeyOk] = useState(false);
  const codeRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setPasskeyOk(typeof window !== "undefined" && !!window.PublicKeyCredential);
  }, []);
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);
  useEffect(() => {
    if (step === "code") codeRef.current?.focus();
  }, [step]);

  const router = useRouter();
  // Client-side routing: phiên đã có trong cookie → chuyển trang + làm mới dữ liệu server, không tải lại trang.
  const done = () => {
    router.replace(next);
    router.refresh();
  };

  async function withPasskey() {
    setBusy("passkey");
    setError(null);
    try {
      const { error: e } = await authClient.signIn.passkey();
      if (e) {
        setError(messageOf(e, "Không đăng nhập được bằng passkey."));
        setBusy(null);
      } else done(); // giữ spinner tới khi trang chuyển
    } catch {
      setError("Trình duyệt không hỗ trợ passkey ở đây.");
      setBusy(null);
    }
  }

  async function withGoogle() {
    setBusy("google");
    setError(null);
    const { error: e } = await authClient.signIn.social({
      provider: "google",
      // Better Auth chuyển hướng thẳng tới URL này (không qua router của Next) → cần basePath.
      callbackURL: withBase(next),
      errorCallbackURL: withBase(`/auth/signin?error=callback&next=${encodeURIComponent(next)}`),
    });
    if (e) {
      setError(messageOf(e, "Không đăng nhập được bằng Google."));
      setBusy(null);
    }
  }

  async function sendCode(e?: React.FormEvent) {
    e?.preventDefault();
    const addr = email.trim();
    if (!addr) return;
    setBusy("send");
    setError(null);
    const { error: err } = await authClient.emailOtp.sendVerificationOtp({ email: addr, type: "sign-in" });
    setBusy(null);
    if (err) {
      setError(messageOf(err, "Chưa gửi được mã. Thử lại sau ít phút."));
      return;
    }
    setStep("code");
    setCode("");
    setCooldown(60);
  }

  async function verify(e?: React.FormEvent) {
    e?.preventDefault();
    if (code.length !== 6) return;
    setBusy("verify");
    setError(null);
    const { error: err } = await authClient.signIn.emailOtp({ email: email.trim(), otp: code });
    if (err) {
      setError(messageOf(err, "Không đăng nhập được. Thử gửi mã mới."));
      setBusy(null);
      return;
    }
    done();
  }

  const primary: React.CSSProperties = { justifyContent: "center", padding: "12px 16px", fontSize: 14, fontWeight: 500, minHeight: 46 };

  return (
    <div style={{ minHeight: "100vh", background: "var(--paper)" }}>
      <AppNav />

      <main className="screen-main" style={{ maxWidth: 420 }}>
        <div style={{ marginBottom: 24 }}>
          <div className="label-eyebrow" style={{ marginBottom: 8 }}>Đăng nhập</div>
          <h1 className="h1-screen" style={{ fontFamily: "var(--serif)", fontWeight: 500 }}>
            Lưu lá số <em style={{ fontStyle: "italic", color: "var(--accent)" }}>của bạn</em>
          </h1>
          <p style={{ marginTop: 12, fontSize: 14, color: "var(--ink-2)", lineHeight: 1.6 }}>
            Không dùng mật khẩu. Đăng nhập bằng passkey hoặc mã gửi qua email.
          </p>
        </div>

        {notice && (
          <div role="status" style={{ marginBottom: 18, padding: "10px 12px", borderRadius: 10, background: "var(--accent-soft)", fontSize: 13, lineHeight: 1.5 }}>
            {notice}
          </div>
        )}

        {step === "start" ? (
          <>
            <div style={{ display: "grid", gap: 8 }}>
              {passkeyOk && (
                <button type="button" onClick={withPasskey} disabled={busy !== null} className="btn btn-primary" style={primary}>
                  {busy === "passkey" && <span className="spinner" aria-hidden="true" />}
                  {busy === "passkey" ? "Đang chờ passkey…" : "Đăng nhập bằng passkey"}
                </button>
              )}
              {googleEnabled && (
                <button type="button" onClick={withGoogle} disabled={busy !== null} className="btn btn-ghost" style={primary}>
                  {busy === "google" && <span className="spinner" aria-hidden="true" />}
                  {busy === "google" ? "Đang chuyển…" : "Tiếp tục với Google"}
                </button>
              )}
            </div>

            {(passkeyOk || googleEnabled) && (
              <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "20px 0", color: "var(--ink-3)", fontSize: 11, textTransform: "uppercase", letterSpacing: 1 }}>
                <div style={{ flex: 1, height: 1, background: "var(--rule-soft)" }} />
                hoặc nhận mã qua email
                <div style={{ flex: 1, height: 1, background: "var(--rule-soft)" }} />
              </div>
            )}

            <form onSubmit={sendCode} style={{ display: "grid", gap: 12 }}>
              <input
                type="email"
                className="input"
                placeholder="ban@vidu.com"
                aria-label="Địa chỉ email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="username webauthn"
                maxLength={254}
              />
              <button type="submit" disabled={busy !== null || !email.trim()} className="btn btn-accent" style={primary}>
                {busy === "send" && <span className="spinner" aria-hidden="true" />}
                {busy === "send" ? "Đang gửi…" : "Gửi mã đăng nhập"}
              </button>
            </form>
          </>
        ) : (
          <form onSubmit={verify} style={{ display: "grid", gap: 12 }}>
            <p style={{ margin: 0, fontSize: 14, lineHeight: 1.55, color: "var(--ink-2)" }}>
              Đã gửi mã 6 số tới <strong style={{ color: "var(--ink)", overflowWrap: "anywhere" }}>{email.trim()}</strong>. Mã hiệu lực 10 phút.
            </p>
            <input
              ref={codeRef}
              className="input"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              aria-label="Mã 6 số"
              placeholder="••••••"
              value={code}
              onChange={(e) => {
                const v = e.target.value.replace(/\D/g, "").slice(0, 6);
                setCode(v);
              }}
              style={{ fontSize: 24, letterSpacing: 10, textAlign: "center", fontFamily: "ui-monospace, Menlo, monospace", minHeight: 56 }}
            />
            <button type="submit" disabled={busy !== null || code.length !== 6} className="btn btn-accent" style={primary}>
              {busy === "verify" && <span className="spinner" aria-hidden="true" />}
              {busy === "verify" ? "Đang kiểm tra…" : "Đăng nhập"}
            </button>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
              <button type="button" className="btn btn-ghost" style={{ fontSize: 13, minHeight: 44 }} onClick={() => { setStep("start"); setError(null); }}>
                Đổi email
              </button>
              <button type="button" className="btn btn-ghost" style={{ fontSize: 13, minHeight: 44 }} disabled={cooldown > 0 || busy !== null} onClick={() => sendCode()}>
                {busy === "send" && <span className="spinner" aria-hidden="true" />}
                {busy === "send" ? "Đang gửi…" : cooldown > 0 ? `Gửi lại sau ${cooldown}s` : "Gửi lại mã"}
              </button>
            </div>
            <p style={{ margin: 0, fontSize: 12, color: "var(--ink-3)", lineHeight: 1.55 }}>
              Nếu bạn đã đặt mã chống lừa đảo, thư thật từ chúng tôi luôn có mã đó ở đầu thư. Không thấy mã đó thì đừng nhập.
            </p>
          </form>
        )}

        {error && (
          <div role="alert" style={{ marginTop: 14, padding: "10px 12px", border: "1px solid var(--crimson)", borderRadius: 8, color: "var(--crimson)", fontSize: 13, lineHeight: 1.5 }}>
            {error}
          </div>
        )}

        <p style={{ marginTop: 24, fontSize: 11, color: "var(--ink-3)", lineHeight: 1.6, textAlign: "center" }}>
          Lần đầu đăng nhập bằng email sẽ tạo tài khoản. Bằng việc tiếp tục, bạn đồng ý với <Link href="/terms" style={{ color: "inherit" }}>điều khoản</Link> và <Link href="/privacy" style={{ color: "inherit" }}>chính sách bảo mật</Link>.
        </p>
      </main>
    </div>
  );
}
