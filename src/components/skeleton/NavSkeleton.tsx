"use client";

/**
 * Skeleton của AppNav (+ thanh "Luận giải" + tab bar dưới trên điện thoại), khớp kích thước thật:
 * thanh trên 60px (desktop) / 56px (mobile) + viền 1px, thanh Luận giải 53px / 49px, tab bar 56px.
 * Phần chữ tĩnh (logo, nhãn nút Luận giải, tab) hiện thật; phần phụ thuộc dữ liệu/đăng nhập là khối shimmer.
 * Dùng chung class CSS của AppNav (nav-d-only, nav-m-only, nav-hide-md, rb-*) nên đổi breakpoint cùng lúc với bản thật.
 */
import { Suspense, useEffect, type CSSProperties, type ReactNode } from "react";
import { InstantNav } from "../nav/InstantNav";
import { IconChevronDown, IconList, IconLogo, IconMap, IconScale, IconSliders } from "../nav/icons";
import { Skel } from "./Skel";

type Tab = "map" | "vanhan" | "canxuong" | "overview" | "palace";

const READINGS: { label: string; chevron: boolean }[] = [
  { label: "Khung lá số", chevron: false },
  { label: "Luận giải chung", chevron: true },
  { label: "Cung", chevron: true },
  { label: "Sao", chevron: true },
  { label: "Vận hạn", chevron: true },
  { label: "Cân xương", chevron: false },
];

const staticBtn: CSSProperties = { pointerEvents: "none", textDecoration: "none" };

function Readings() {
  return (
    <div className="rb-wrap">
      <div className="rb-row" role="group" aria-label="Luận giải">
        <span className="rb-btn" style={staticBtn}><span>Lá số</span></span>
        <span aria-hidden="true" style={{ width: 1, height: 24, background: "var(--rule)", flexShrink: 0, margin: "0 4px" }} />
        <span className="rb-title">Luận giải</span>
        {READINGS.map((r) => (
          <span key={r.label} className="rb-btn" style={staticBtn}>
            <span>{r.label}</span>
            {r.chevron && <IconChevronDown size={12} />}
          </span>
        ))}
      </div>
    </div>
  );
}

function TabBar({ active }: { active?: Tab }) {
  // Giống MobileTabBar thật: chừa chỗ cho tab bar cố định ở đáy trang (tránh nhảy chiều cao trang khi thay bằng bản thật).
  useEffect(() => {
    document.body.classList.add("has-tabbar");
    return () => document.body.classList.remove("has-tabbar");
  }, []);
  const items: { key: Tab; label: string; icon: ReactNode }[] = [
    { key: "map", label: "Lá số", icon: <IconMap /> },
    { key: "vanhan", label: "Vận hạn", icon: <IconList /> },
    { key: "canxuong", label: "Cân xương", icon: <IconScale /> },
    { key: "overview", label: "Cài đặt", icon: <IconSliders size={22} /> },
  ];
  const on = (k: Tab) => (k === "overview" ? false : active === k || (k === "map" && active === "palace"));
  return (
    <nav
      className="nav-m-only"
      aria-hidden="true"
      style={{
        position: "fixed", left: 0, right: 0, bottom: 0, zIndex: 60, background: "var(--paper)",
        borderTop: "1px solid var(--line)", paddingBottom: "env(safe-area-inset-bottom)",
      }}
    >
      {items.map((it) => (
        <span
          key={it.key}
          style={{
            flex: 1, minWidth: 0, minHeight: 56, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
            gap: 3, color: on(it.key) ? "var(--accent)" : "var(--ink-soft)", fontFamily: "var(--sans)", fontSize: 11,
            fontWeight: on(it.key) ? 600 : 400, whiteSpace: "nowrap",
          }}
        >
          {it.icon}
          {it.label}
        </span>
      ))}
    </nav>
  );
}

/**
 * withReadings: có ngữ cảnh lá số (đổi lá số + thanh Luận giải + tab bar dưới). Không có = trang chung.
 * Trang lá số đã xem trong tab: vẽ ngay header + đường dẫn thật (InstantNav) thay cho khối shimmer.
 */
export function NavSkeleton({ withReadings = false, active }: { withReadings?: boolean; active?: Tab }) {
  if (!withReadings) return <NavSkeletonBody withReadings={false} active={active} />;
  const fallback = <NavSkeletonBody withReadings active={active} />;
  return (
    <Suspense fallback={fallback}>
      <InstantNav fallback={fallback} />
    </Suspense>
  );
}

function NavSkeletonBody({ withReadings = false, active }: { withReadings?: boolean; active?: Tab }) {
  return (
    <>
      <header
        aria-hidden="true"
        style={{ position: "relative", zIndex: 50, background: "var(--paper)", borderBottom: "1px solid var(--line)", fontFamily: "var(--sans)" }}
      >
        <div className="nav-d-only nav-d-row" style={{ height: 60, boxSizing: "border-box", padding: "0 24px", display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--ink)", whiteSpace: "nowrap", flexShrink: 0 }}>
            <IconLogo />
            <span className="nav-hide-md" style={{ fontFamily: "var(--serif)", fontSize: 19, fontWeight: 500 }}>Tử Vi</span>
          </span>
          {withReadings && (
            <>
              <span style={{ width: 1, height: 28, background: "var(--line)", flexShrink: 0 }} />
              <div style={{ flex: "0 1 auto", minWidth: 120, display: "flex" }}><Skel w={250} h={40} r={8} style={{ flexShrink: 1, maxWidth: "100%" }} /></div>
            </>
          )}
          <div style={{ flexGrow: 1 }} />
          <Skel w={200} h={40} r={999} style={{ flexShrink: 0 }} />
          <Skel w={40} h={40} r={8} style={{ flexShrink: 0 }} />
          <Skel w={105} h={40} r={8} style={{ flexShrink: 0 }} />
        </div>

        <div className="nav-m-only" style={{ height: 56, boxSizing: "border-box", padding: "0 12px", alignItems: "center", gap: 8 }}>
          {withReadings ? (
            <div style={{ flex: 1, minWidth: 0, display: "flex" }}><Skel w={113} h={44} r={8} /></div>
          ) : (
            <span style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--ink)", flex: 1, minWidth: 0 }}>
              <IconLogo size={24} />
              <span style={{ fontFamily: "var(--serif)", fontSize: 18, fontWeight: 500, whiteSpace: "nowrap" }}>Tử Vi</span>
            </span>
          )}
          <Skel w={132} h={44} r={999} style={{ flexShrink: 0 }} />
          <Skel w={105} h={44} r={8} style={{ flexShrink: 0 }} />
        </div>
      </header>
      {withReadings && <Readings />}
      {withReadings && <TabBar active={active} />}
    </>
  );
}
