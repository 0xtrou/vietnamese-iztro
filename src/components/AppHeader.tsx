"use client";

import { useEffect, useState } from "react";
import { loadPrefs, savePrefs } from "@/lib/iztro-service";
import { AuthButton } from "./AuthButton";

type Theme = "light" | "dark" | "system";

interface HeaderProps {
  title: string;
  onTitleClick?: () => void;
  rightSlot?: React.ReactNode;
}

export function AppHeader({ title, onTitleClick, rightSlot }: HeaderProps) {
  const [theme, setTheme] = useState<Theme>("system");

  useEffect(() => {
    const prefs = loadPrefs();
    const initial: Theme = (prefs.theme as Theme) ?? "system";
    setTheme(initial);
    applyTheme(initial);
  }, []);

  function applyTheme(t: Theme) {
    const html = document.documentElement;
    html.classList.remove("theme-light", "theme-dark", "theme-auto");
    html.classList.add(t === "system" ? "theme-auto" : `theme-${t}`);
  }

  function cycle() {
    const next: Theme = theme === "light" ? "dark" : theme === "dark" ? "system" : "light";
    setTheme(next);
    applyTheme(next);
    savePrefs({ theme: next });
  }

  const themeLabel = theme === "light" ? "☀ Sáng" : theme === "dark" ? "☾ Tối" : "◐ Tự động";

  return (
    <header
      style={{
        borderBottom: "1px solid var(--line)",
        background: "var(--paper)",
        padding: "16px 24px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 16,
      }}
    >
      <a
        href="/"
        onClick={(e) => {
          if (onTitleClick) {
            e.preventDefault();
            onTitleClick();
          }
        }}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          textDecoration: "none",
          color: "inherit",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logo.svg"
          alt=""
          width={32}
          height={32}
          style={{ display: "block", borderRadius: 7 }}
        />
        <span
          style={{
            fontFamily: "var(--serif)",
            fontWeight: 500,
            fontSize: 17,
            letterSpacing: 0.3,
            color: "var(--ink)",
          }}
        >
          {title}
        </span>
      </a>
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", justifyContent: "flex-end" }}>
        {rightSlot}
        <AuthButton />
        <button
          onClick={cycle}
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
          title="Đổi giao diện"
        >
          {themeLabel}
        </button>
      </div>
    </header>
  );
}
