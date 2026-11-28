"use client";

import { useEffect } from "react";
import { IconList, IconMap, IconScale, IconSliders } from "./icons";
import type { AppNavTab } from "./AppNav";
import { useDrawer } from "./drawer-context";

export function MobileTabBar({ chartId, active, isOwner }: { chartId: string; active?: AppNavTab; isOwner?: boolean }) {
  const { openDrawer } = useDrawer();

  // Chừa chỗ cho tab bar cố định ở đáy trang.
  useEffect(() => {
    document.body.classList.add("has-tabbar");
    return () => document.body.classList.remove("has-tabbar");
  }, []);

  const items: { key: AppNavTab; href: string; label: string; icon: React.ReactNode }[] = [
    { key: "map", href: `/chart/${chartId}`, label: "Lá số", icon: <IconMap /> },
    { key: "overview", href: `/chart/${chartId}/overview?periodKind=natal`, label: "Luận giải chung", icon: <IconList /> },
    { key: "canxuong", href: `/chart/${chartId}/can-xuong`, label: "Cân xương", icon: <IconScale /> },
  ];
  const isActive = (k: AppNavTab) => active === k || (k === "map" && active === "palace");

  const cell = (on: boolean): React.CSSProperties => ({
    flex: 1,
    minWidth: 0,
    minHeight: 56,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    textDecoration: "none",
    border: "none",
    background: "transparent",
    color: on ? "var(--accent)" : "var(--ink-soft)",
    fontFamily: "var(--sans)",
    fontSize: 11,
    fontWeight: on ? 600 : 400,
    whiteSpace: "nowrap",
    cursor: "pointer",
    padding: 0,
  });

  return (
    <nav
      className="nav-m-only"
      aria-label="Trang của lá số"
      style={{
        position: "fixed",
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 60,
        background: "var(--paper)",
        borderTop: "1px solid var(--line)",
        paddingBottom: "env(safe-area-inset-bottom)",
      }}
    >
      {items.map((it) => (
        <a key={it.key} href={it.href} aria-current={isActive(it.key) ? "page" : undefined} style={cell(isActive(it.key))}>
          {it.icon}
          {it.label}
        </a>
      ))}
      <button type="button" onClick={() => openDrawer(isOwner ? "chart" : "lens")} style={cell(false)}>
        <IconSliders size={22} />
        Cài đặt
      </button>
    </nav>
  );
}
