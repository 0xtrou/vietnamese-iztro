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
import { SpinBtn } from "@/components/agent/agent-ui";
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

  return (
    <>
      <AppNav />
      <main className="pg pg-split">
        <div>
          <h1>Lưu lá số <em style={{ color: "var(--accent)" }}>của bạn</em></h1>
          <p>Không dùng mật khẩu. Đăng nhập bằng passkey hoặc mã gửi qua email.</p>
          <p className="pg-dim">Lần đầu đăng nhập bằng email sẽ tạo tài khoản. Bằng việc tiếp tục, bạn đồng ý với <Link href="/terms" style={{ color: "var(--accent)" }}>điều khoản</Link> và <Link href="/privacy" style={{ color: "var(--accent)" }}>chính sách bảo mật</Link>.</p>
        </div>

        <div className="pg-panel">
          {notice && <p role="status" style={{ padding: "12px 14px", borderRadius: 10, background: "var(--accent-soft)", fontSize: 14 }}>{notice}</p>}

          {step === "start" ? (
            <>
              {passkeyOk && (
                <SpinBtn className="btn btn-primary" onClick={withPasskey} disabled={busy !== null} loading={busy === "passkey"}>
                  {busy === "passkey" ? "Đang chờ passkey…" : "Đăng nhập bằng passkey"}
                </SpinBtn>
              )}
              {googleEnabled && (
                <SpinBtn onClick={withGoogle} disabled={busy !== null} loading={busy === "google"}>
                  {busy === "google" ? "Đang chuyển…" : "Tiếp tục với Google"}
                </SpinBtn>
              )}
              {(passkeyOk || googleEnabled) && <div className="pg-or">hoặc nhận mã qua email</div>}

              <form onSubmit={sendCode} style={{ display: "grid", gap: 14 }}>
                <label className="pg-field">
                  <span>Email</span>
                  <input type="email" className="input" placeholder="ban@vidu.com" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username webauthn" maxLength={254} />
                </label>
                <SpinBtn type="submit" className="btn btn-accent" disabled={busy !== null || !email.trim()} loading={busy === "send"}>
                  {busy === "send" ? "Đang gửi…" : "Gửi mã đăng nhập"}
                </SpinBtn>
              </form>
            </>
          ) : (
            <form onSubmit={verify} style={{ display: "grid", gap: 14 }}>
              <p>Đã gửi mã 6 số tới <strong className="pg-wrap">{email.trim()}</strong>. Mã hiệu lực 10 phút.</p>
              <input
                ref={codeRef}
                className="input pg-mono"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength={6}
                aria-label="Mã 6 số"
                placeholder="••••••"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                style={{ fontSize: 24, letterSpacing: 10, textAlign: "center", minHeight: 60 }}
              />
              <SpinBtn type="submit" className="btn btn-accent" disabled={busy !== null || code.length !== 6} loading={busy === "verify"}>
                {busy === "verify" ? "Đang kiểm tra…" : "Đăng nhập"}
              </SpinBtn>
              <div className="pg-cols" style={{ gap: 8, gridTemplateColumns: "1fr 1fr" }}>
                <SpinBtn onClick={() => { setStep("start"); setError(null); }}>Đổi email</SpinBtn>
                <SpinBtn disabled={cooldown > 0 || busy !== null} loading={busy === "send"} onClick={() => sendCode()}>
                  {busy === "send" ? "Đang gửi…" : cooldown > 0 ? `Gửi lại sau ${cooldown}s` : "Gửi lại mã"}
                </SpinBtn>
              </div>
              <p className="pg-dim">Nếu bạn đã đặt mã chống lừa đảo, thư thật từ chúng tôi luôn có mã đó ở đầu thư. Không thấy mã đó thì đừng nhập.</p>
            </form>
          )}

          {error && <p role="alert" className="pg-err">{error}</p>}
        </div>
      </main>
    </>
  );
}
