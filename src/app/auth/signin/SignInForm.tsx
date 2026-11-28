"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth/client";
import { AppNav } from "@/components/nav/AppNav";
import { AUTH_USER_ERROR } from "@/lib/user-facing-errors";

type Provider = "google";

export function SignInForm({ googleEnabled, next = "/" }: { googleEnabled: boolean; next?: string }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<
    | { kind: "idle" }
    | { kind: "loading" }
    | { kind: "sent" }
    | { kind: "error"; message: string }
  >({ kind: "idle" });


  async function sendMagicLink(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus({ kind: "loading" });
    const { error } = await authClient.signIn.magicLink({
      email: email.trim(),
      callbackURL: next,
      errorCallbackURL: `/auth/signin?error=callback&next=${encodeURIComponent(next)}`,
    });
    if (error) {
      console.warn("[auth/signin] magic link failed", error);
      setStatus({ kind: "error", message: AUTH_USER_ERROR });
    } else {
      setStatus({ kind: "sent" });
    }
  }

  async function signInWithProvider(provider: Provider) {
    setStatus({ kind: "loading" });
    const { error } = await authClient.signIn.social({
      provider,
      callbackURL: next,
      errorCallbackURL: `/auth/signin?error=callback&next=${encodeURIComponent(next)}`,
    });
    if (error) {
      console.warn("[auth/signin] provider sign-in failed", error);
      setStatus({ kind: "error", message: AUTH_USER_ERROR });
    }
    // OAuth redirects browser — no need to handle success here
  }

  return (
    <div style={{ minHeight: "100vh", background: "var(--paper)" }}>
      <AppNav />

      <main className="screen-main" style={{ maxWidth: 420 }}>
        <div style={{ marginBottom: 28 }}>
          <div className="label-eyebrow" style={{ marginBottom: 8 }}>Đăng nhập</div>
          <h1 className="h1-screen" style={{ fontFamily: "var(--serif)", fontWeight: 500 }}>
            Lưu lá số <em style={{ fontStyle: "italic", color: "var(--accent)" }}>của bạn</em>
          </h1>
          <p style={{ marginTop: 12, fontSize: 14, color: "var(--ink-2)", lineHeight: 1.6 }}>
            Đăng nhập để lưu lá số và chia sẻ qua đường dẫn riêng. Không cần mật khẩu.
          </p>
        </div>

        {status.kind === "sent" ? (
          <div style={{ padding: 18, border: "1px solid var(--rule-soft)", borderLeft: "3px solid var(--accent)", borderRadius: 14, background: "var(--paper-raised)" }}>
            <div style={{ fontFamily: "var(--serif)", fontSize: 16, color: "var(--ink)", marginBottom: 8 }}>
              Đã gửi đường dẫn xác thực
            </div>
            <p style={{ fontSize: 13, color: "var(--ink-2)", lineHeight: 1.6 }}>
              Đường dẫn xác thực đã được gửi tới <strong>{email}</strong>. Bạn có thể mở hộp thư và bấm vào đường dẫn để đăng nhập.
            </p>
            <button
              onClick={() => setStatus({ kind: "idle" })}
              className="btn btn-ghost"
              style={{ marginTop: 12, padding: "6px 12px", fontSize: 12 }}
            >Dùng địa chỉ thư khác</button>
          </div>
        ) : (
          <>
            {/* Social providers */}
            <div style={{ display: "grid", gap: 8, marginBottom: 20 }}>
              <button
                onClick={() => signInWithProvider("google")}
                disabled={status.kind === "loading"}
                className="btn btn-ghost"
                style={{ justifyContent: "center", padding: "12px 16px", fontSize: 14, fontWeight: 500 }}
              >
                <span style={{ fontSize: 16 }}>G</span>
                Tiếp tục với Google
              </button>
            </div>

            {/* Divider */}
            <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "20px 0", color: "var(--ink-3)", fontSize: 11, fontFamily: "var(--sans)", textTransform: "uppercase", letterSpacing: 1 }}>
              <div style={{ flex: 1, height: 1, background: "var(--rule-soft)" }} />
              hoặc
              <div style={{ flex: 1, height: 1, background: "var(--rule-soft)" }} />
            </div>

            {/* Email — đường dẫn xác thực */}
            <form onSubmit={sendMagicLink} style={{ display: "grid", gap: 12 }}>
              <input
                type="email"
                className="input"
                placeholder="ban@vidu.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
              <button
                type="submit"
                disabled={status.kind === "loading" || !email.trim()}
                className="btn btn-accent"
                style={{ justifyContent: "center", padding: "12px 16px", fontSize: 14, fontWeight: 500 }}
              >
                {status.kind === "loading" ? "Đang gửi…" : "Gửi đường dẫn xác thực"}
              </button>
            </form>

            {status.kind === "error" && (
              <div style={{ marginTop: 14, padding: "10px 12px", border: "1px solid var(--crimson)", borderRadius: 8, color: "var(--crimson)", fontSize: 13 }}>
                {status.message}
              </div>
            )}

            <p style={{ marginTop: 24, fontSize: 11, color: "var(--ink-3)", lineHeight: 1.6, textAlign: "center" }}>
              Không cần mật khẩu. Xác thực qua thư điện tử hoặc tài khoản Google.
            </p>
          </>
        )}
      </main>
    </div>
  );
}
