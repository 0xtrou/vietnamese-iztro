"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { AppHeader } from "@/components/AppHeader";

type Provider = "google" | "facebook";

export default function SignInPage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<
    | { kind: "idle" }
    | { kind: "loading" }
    | { kind: "sent" }
    | { kind: "error"; message: string }
  >({ kind: "idle" });

  const supabase = createClient();
  const redirectTo =
    typeof window !== "undefined"
      ? `${window.location.origin}/auth/callback`
      : "/auth/callback";

  async function sendMagicLink(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus({ kind: "loading" });
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: redirectTo },
    });
    if (error) {
      setStatus({ kind: "error", message: error.message });
    } else {
      setStatus({ kind: "sent" });
    }
  }

  async function signInWithProvider(provider: Provider) {
    setStatus({ kind: "loading" });
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo },
    });
    if (error) setStatus({ kind: "error", message: error.message });
    // OAuth redirects browser — no need to handle success here
  }

  return (
    <div style={{ minHeight: "100vh", background: "var(--paper)" }}>
      <AppHeader title="Tử Vi Đẩu Số" />

      <main className="screen-main" style={{ maxWidth: 420 }}>
        <div style={{ marginBottom: 28 }}>
          <div className="label-eyebrow" style={{ marginBottom: 8 }}>Đăng nhập</div>
          <h1 className="h1-screen" style={{ fontFamily: "var(--serif)" }}>
            Lưu lá số <em style={{ fontStyle: "italic", color: "var(--accent)" }}>của bạn</em>
          </h1>
          <p style={{ marginTop: 12, fontSize: 14, color: "var(--ink-2)", lineHeight: 1.6 }}>
            Đăng nhập để lưu lá số + chia sẻ qua link. Không cần mật khẩu.
          </p>
        </div>

        {status.kind === "sent" ? (
          <div style={{ padding: 18, border: "1px solid var(--accent)", borderRadius: 10, background: "var(--paper-2)" }}>
            <div style={{ fontFamily: "var(--serif)", fontSize: 16, color: "var(--ink)", marginBottom: 8 }}>
              ✉ Đã gửi email
            </div>
            <p style={{ fontSize: 13, color: "var(--ink-2)", lineHeight: 1.6 }}>
              Em đã gửi magic link đến <strong>{email}</strong>. Mở email và bấm vào link để đăng nhập.
            </p>
            <button
              onClick={() => setStatus({ kind: "idle" })}
              className="btn btn-ghost"
              style={{ marginTop: 12, padding: "6px 12px", fontSize: 12 }}
            >Đăng nhập email khác</button>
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
              <button
                onClick={() => signInWithProvider("facebook")}
                disabled={status.kind === "loading"}
                className="btn btn-ghost"
                style={{ justifyContent: "center", padding: "12px 16px", fontSize: 14, fontWeight: 500 }}
              >
                <span style={{ fontSize: 16 }}>f</span>
                Tiếp tục với Facebook
              </button>
            </div>

            {/* Divider */}
            <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "20px 0", color: "var(--ink-3)", fontSize: 11, fontFamily: "var(--sans)", textTransform: "uppercase", letterSpacing: 1 }}>
              <div style={{ flex: 1, height: 1, background: "var(--rule-soft)" }} />
              hoặc
              <div style={{ flex: 1, height: 1, background: "var(--rule-soft)" }} />
            </div>

            {/* Email magic link */}
            <form onSubmit={sendMagicLink} style={{ display: "grid", gap: 12 }}>
              <input
                type="email"
                className="input"
                placeholder="email@example.com"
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
                {status.kind === "loading" ? "Đang gửi..." : "Gửi magic link"}
              </button>
            </form>

            {status.kind === "error" && (
              <div style={{ marginTop: 14, padding: "10px 12px", border: "1px solid var(--crimson)", borderRadius: 8, color: "var(--crimson)", fontSize: 13 }}>
                {status.message}
              </div>
            )}

            <p style={{ marginTop: 24, fontSize: 11, color: "var(--ink-3)", lineHeight: 1.6, textAlign: "center" }}>
              Không có mật khẩu. Chỉ email/social provider để xác thực danh tính.
            </p>
          </>
        )}
      </main>
    </div>
  );
}
