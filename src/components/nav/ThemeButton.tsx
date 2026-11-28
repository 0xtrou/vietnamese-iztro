"use client";

import { useEffect, useState } from "react";
import { loadPrefs, savePrefs } from "@/lib/local-store";
import { IconAuto, IconMoon, IconSun } from "./icons";

export type Theme = "light" | "dark" | "system";
const ORDER: Theme[] = ["system", "light", "dark"];
const LABEL: Record<Theme, string> = { light: "Sáng", dark: "Tối", system: "Tự động" };

function applyTheme(t: Theme) {
  const html = document.documentElement;
  html.classList.remove("theme-light", "theme-dark", "theme-auto");
  html.classList.add(t === "system" ? "theme-auto" : `theme-${t}`);
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>("system");
  useEffect(() => {
    const initial = (loadPrefs().theme as Theme) ?? "system";
    setTheme(initial);
    applyTheme(initial);
  }, []);
  function cycle() {
    const next = ORDER[(ORDER.indexOf(theme) + 1) % ORDER.length];
    setTheme(next);
    applyTheme(next);
    savePrefs({ theme: next });
  }
  return { theme, cycle };
}

export function ThemeIcon({ theme }: { theme: Theme }) {
  return theme === "light" ? <IconSun /> : theme === "dark" ? <IconMoon /> : <IconAuto />;
}

export function themeLabel(t: Theme) {
  return LABEL[t];
}

export function ThemeButton() {
  const { theme, cycle } = useTheme();
  return (
    <button
      type="button"
      onClick={cycle}
      aria-label={`Giao diện: ${LABEL[theme]}. Bấm để đổi`}
      title={`Giao diện: ${LABEL[theme]}`}
      style={iconBtn}
    >
      <ThemeIcon theme={theme} />
    </button>
  );
}

export const iconBtn: React.CSSProperties = {
  width: 40,
  height: 40,
  borderRadius: 8,
  border: "1px solid var(--rule)",
  background: "transparent",
  color: "var(--ink)",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  cursor: "pointer",
  flexShrink: 0,
  padding: 0,
};
