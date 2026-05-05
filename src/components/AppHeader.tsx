"use client";

import { useEffect, useState } from "react";
import { loadPrefs, savePrefs } from "@/lib/iztro-service";
import { AuthButton } from "./AuthButton";
import { SettingsDrawer, SettingsButton } from "./SettingsDrawer";

type Theme = "light" | "dark" | "system";

interface HeaderProps {
  title: string;
  onTitleClick?: () => void;
  rightSlot?: React.ReactNode;
}

export function AppHeader({ title, onTitleClick, rightSlot }: HeaderProps) {
  const [theme, setTheme] = useState<Theme>("system");
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    const prefs = loadPrefs();
    const initial: Theme = (prefs.theme as Theme) ?? "system";
    setTheme(initial);
    applyTheme(initial);
  }, []);

  // Custom event listener — banner ngoài có thể trigger mở settings
  useEffect(() => {
    function open() { setSettingsOpen(true); }
    window.addEventListener("tuvi:open-settings", open);
    return () => window.removeEventListener("tuvi:open-settings", open);
  }, []);

  function applyTheme(t: Theme) {
    const html = document.documentElement;
    html.classList.remove("theme-light", "theme-dark", "theme-auto");
    html.classList.add(t === "system" ? "theme-auto" : `theme-${t}`);
  }

  function pickTheme(t: Theme) {
    setTheme(t);
    applyTheme(t);
    savePrefs({ theme: t });
  }

  const THEMES: { value: Theme; icon: string; label: string }[] = [
    { value: "light", icon: "☀", label: "Sáng" },
    { value: "dark", icon: "☾", label: "Tối" },
    { value: "system", icon: "◐", label: "Tự động" },
  ];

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
        <SettingsButton onClick={() => setSettingsOpen(true)} />
        <SettingsDrawer open={settingsOpen} onClose={() => setSettingsOpen(false)} />
        <AuthButton />
        <div
          role="group"
          aria-label="Giao diện"
          style={{
            display: "inline-flex",
            border: "1px solid var(--line)",
            borderRadius: 6,
            overflow: "hidden",
          }}
        >
          {THEMES.map((t, i) => (
            <button
              key={t.value}
              onClick={() => pickTheme(t.value)}
              title={t.label}
              aria-label={t.label}
              aria-pressed={theme === t.value}
              style={{
                background: theme === t.value ? "var(--accent)" : "transparent",
                color: theme === t.value ? "var(--paper)" : "var(--ink-3)",
                border: "none",
                borderLeft: i > 0 ? "1px solid var(--line)" : "none",
                padding: "6px 10px",
                fontSize: 13,
                cursor: "pointer",
                fontFamily: "var(--sans)",
                lineHeight: 1,
                minWidth: 32,
              }}
            >
              {t.icon}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
