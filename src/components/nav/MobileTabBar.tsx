"use client";

import Link from "next/link";
import { useEffect } from "react";
import { IconInfo, IconList, IconMap, IconPlug, IconScale } from "./icons";
import type { AppNavTab } from "./AppNav";

export function MobileTabBar({ chartId, active, isOwner }: { chartId: string; active?: AppNavTab; isOwner?: boolean }) {
  // Chừa chỗ cho tab bar cố định ở đáy trang.
  useEffect(() => {
    document.body.classList.add("has-tabbar");
    return () => document.body.classList.remove("has-tabbar");
  }, []);

  const items: { key: AppNavTab; href: string; label: string; icon: React.ReactNode }[] = [
    { key: "map", href: `/chart/${chartId}`, label: "Lá số", icon: <IconMap /> },
    { key: "vanhan", href: `/chart/${chartId}/van-han`, label: "Vận hạn", icon: <IconList /> },
    { key: "canxuong", href: `/chart/${chartId}/can-xuong`, label: "Cân xương", icon: <IconScale /> },
  ];
  if (isOwner) {
    items.push(
      { key: "info", href: `/chart/${chartId}/thong-tin`, label: "Thông tin", icon: <IconInfo /> },
      { key: "connect", href: `/chart/${chartId}/ket-noi`, label: "Kết nối", icon: <IconPlug /> },
    );
  }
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
        <Link key={it.key} href={it.href} aria-current={isActive(it.key) ? "page" : undefined} style={cell(isActive(it.key))}>
          {it.icon}
          {it.label}
        </Link>
      ))}
    </nav>
  );
}
