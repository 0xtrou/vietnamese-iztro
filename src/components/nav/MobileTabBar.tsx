"use client";

import Link from "next/link";
import { useEffect } from "react";
import { IconHome, IconList, IconMap, IconScale } from "./icons";
import type { AppNavTab } from "./AppNav";

export function MobileTabBar({ chartId, active }: { chartId: string; active?: AppNavTab }) {
  // Chừa chỗ cho tab bar cố định ở đáy trang.
  useEffect(() => {
    document.body.classList.add("has-tabbar");
    return () => document.body.classList.remove("has-tabbar");
  }, []);

  const items: { key: AppNavTab; href: string; label: string; icon: React.ReactNode }[] = [
    { key: "home", href: `/dashboard/chart/${chartId}/tong-quan`, label: "Tổng quan", icon: <IconHome size={22} /> },
    { key: "map", href: `/dashboard/chart/${chartId}`, label: "Lá số", icon: <IconMap /> },
    { key: "vanhan", href: `/dashboard/chart/${chartId}/van-han`, label: "Vận hạn", icon: <IconList /> },
    { key: "canxuong", href: `/dashboard/chart/${chartId}/can-xuong`, label: "Cân xương", icon: <IconScale /> },
  ];
  const isActive = (k: AppNavTab) => active === k || (k === "map" && active === "palace") || (k === "home" && active === "journal");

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
      aria-label="Trang của hồ sơ"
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
