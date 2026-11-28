"use client";

import { authClient } from "@/lib/auth/client";

export function AuthButton() {
  const { data: session, isPending } = authClient.useSession();
  const state = { email: session?.user?.email ?? null, loading: isPending };

  if (state.loading) {
    return (
      <span style={{ fontSize: 11, color: "var(--ink-3)", fontFamily: "var(--sans)", minHeight: 36, display: "inline-flex", alignItems: "center" }}>…</span>
    );
  }

  if (!state.email) {
    return (
      <a
        href="/auth/signin"
        className="compact-action"
        style={{
          fontFamily: "var(--sans)",
          fontSize: 11,
          letterSpacing: 1,
          textTransform: "uppercase",
          color: "var(--ink-3)",
          background: "transparent",
          border: "1px solid var(--line)",
          padding: "6px 10px",
          textDecoration: "none",
          display: "inline-flex",
          alignItems: "center",
        }}
      >
        Đăng nhập
      </a>
    );
  }

  // Truncate long emails for compact display
  const display = state.email.length > 20 ? state.email.slice(0, 18) + "…" : state.email;

  return (
    <form action="/auth/signout" method="post" className="auth-button-form">
      <span
        className="auth-email"
        style={{ fontSize: 11, color: "var(--ink-2)", fontFamily: "var(--sans)" }}
        title={state.email}
      >
        {display}
      </span>
      <button
        type="submit"
        className="compact-action"
        style={{
          fontFamily: "var(--sans)",
          fontSize: 11,
          letterSpacing: 1,
          textTransform: "uppercase",
          color: "var(--ink-3)",
          background: "transparent",
          border: "1px solid var(--line)",
          padding: "6px 10px",
          cursor: "pointer",
        }}
      >
        Đăng xuất
      </button>
    </form>
  );
}
