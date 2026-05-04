"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

interface AuthState {
  email: string | null;
  loading: boolean;
}

export function AuthButton() {
  const [state, setState] = useState<AuthState>({ email: null, loading: true });
  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setState({ email: data.user?.email ?? null, loading: false });
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setState({ email: session?.user?.email ?? null, loading: false });
    });

    return () => subscription.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (state.loading) {
    return (
      <span style={{ fontSize: 11, color: "var(--ink-3)", fontFamily: "var(--sans)" }}>…</span>
    );
  }

  if (!state.email) {
    return (
      <a
        href="/auth/signin"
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
        }}
      >
        Đăng nhập
      </a>
    );
  }

  // Truncate long emails for compact display
  const display = state.email.length > 20 ? state.email.slice(0, 18) + "…" : state.email;

  return (
    <form action="/auth/signout" method="post" style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
      <span
        style={{ fontSize: 11, color: "var(--ink-2)", fontFamily: "var(--sans)" }}
        title={state.email}
      >
        {display}
      </span>
      <button
        type="submit"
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
        Thoát
      </button>
    </form>
  );
}
