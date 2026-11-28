"use client";

/**
 * HỢP ĐỒNG: thanh điều hướng. Các màn hình gọi:
 *   <AppNav chart={{ id, name, subtitle }} active="map" isOwner={isOwner} input={birthInput} subBar={<.../>} />
 * - chart: lá số đang xem (không có = trang chung như home / signin)
 * - active: tab đang mở
 * - isOwner: chủ lá số → drawer có tab "Lá số" (sửa) và "Kết nối" (MCP)
 * - input: BirthInput của lá số (cho tab "Lá số" của drawer)
 * - subBar: dải phụ dưới thanh trên (đường dẫn + chuyển cung ở trang chi tiết)
 */
import { useEffect, type ReactNode } from "react";
import type { BirthInput } from "@/lib/iztro-service";
import { useSettings } from "@/lib/settings-context";
import { AccountMenu } from "./AccountMenu";
import { ChartSwitcher } from "./ChartSwitcher";
import { ReadingsBar } from "./ReadingsBar";
import { useDrawer } from "./drawer-context";
import { IconLens, IconLogo, IconSliders } from "./icons";
import { FRAME_NAME, LAYER_NAME } from "./lens-labels";
import { MobileTabBar } from "./MobileTabBar";
import { RightDrawer } from "./RightDrawer";
import { ThemeButton, iconBtn } from "./ThemeButton";

export type AppNavTab = "map" | "overview" | "palace" | "canxuong";

export interface AppNavProps {
  chart?: { id: string; name: string; subtitle?: string };
  active?: AppNavTab;
  isOwner?: boolean;
  input?: BirthInput;
  subBar?: ReactNode;
}

export function AppNav({ chart, active, isOwner, input, subBar }: AppNavProps) {
  const { openDrawer } = useDrawer();
  const { frame, layer } = useSettings();

  // Tương thích sự kiện cũ "tuvi:open-settings".
  useEffect(() => {
    const open = () => openDrawer("lens");
    window.addEventListener("tuvi:open-settings", open);
    return () => window.removeEventListener("tuvi:open-settings", open);
  }, [openDrawer]);

  const canOwner = !!(isOwner && chart && input);
  const lensLabel = `${LAYER_NAME[layer]} · ${FRAME_NAME[frame]}`;
  const tabHref = chart
    ? { map: `/chart/${chart.id}`, overview: `/chart/${chart.id}/overview?periodKind=natal`, canxuong: `/chart/${chart.id}/can-xuong` }
    : null;
  const tabs = tabHref
    ? ([
        { key: "map", label: "Lá số", href: tabHref.map },
        { key: "overview", label: "Luận giải chung", href: tabHref.overview },
        { key: "canxuong", label: "Cân xương", href: tabHref.canxuong },
      ] as const)
    : [];
  const isActive = (k: string) => active === k || (k === "map" && active === "palace");

  const lensBtn = (compact: boolean) => (
    <button
      type="button"
      aria-label={`Mở cách luận: ${lensLabel}`}
      onClick={() => openDrawer("lens")}
      style={{
        height: compact ? 44 : 40,
        padding: "0 12px 0 10px",
        borderRadius: 999,
        border: "1px solid var(--accent)",
        background: "var(--accent-soft)",
        color: "var(--ink)",
        fontFamily: "var(--sans)",
        display: "flex",
        alignItems: "center",
        gap: 8,
        cursor: "pointer",
        whiteSpace: "nowrap",
        flexShrink: 0,
        minWidth: 0,
      }}
    >
      <span style={{ color: "var(--accent)", display: "inline-flex" }}><IconLens /></span>
      <span style={{ fontSize: 13, fontWeight: 500 }}>
        {LAYER_NAME[layer]}
        {!compact && <span className="nav-hide-md">{" · " + FRAME_NAME[frame]}</span>}
      </span>
    </button>
  );

  return (
    <>
      <header
        style={{
          position: "relative",
          zIndex: 50,
          background: "var(--paper)",
          borderBottom: "1px solid var(--line)",
          fontFamily: "var(--sans)",
        }}
      >
        {/* Desktop */}
        <div className="nav-d-only nav-d-row" style={{ height: 60, boxSizing: "border-box", padding: "0 24px", display: "flex", alignItems: "center", gap: 12 }}>
          <a href="/" aria-label="Trang chủ" style={{ display: "flex", alignItems: "center", gap: 8, textDecoration: "none", color: "var(--ink)", whiteSpace: "nowrap", flexShrink: 0 }}>
            <IconLogo />
            <span className="nav-hide-md" style={{ fontFamily: "var(--serif)", fontSize: 19, fontWeight: 500 }}>Tử Vi</span>
          </a>
          {chart && (
            <>
              <span aria-hidden="true" style={{ width: 1, height: 28, background: "var(--line)", flexShrink: 0 }} />
              <div style={{ flex: "0 1 240px", minWidth: 120, display: "flex" }}><ChartSwitcher chart={chart} /></div>
              <nav aria-label="Trang của lá số" style={{ display: "flex", gap: 4, marginLeft: 8, flexShrink: 0 }}>
                {tabs.map((t) => (
                  <a
                    key={t.key}
                    href={t.href}
                    className="nav-tab"
                    aria-current={isActive(t.key) ? "page" : undefined}
                    style={{
                      height: 40,
                      padding: "0 14px",
                      display: "flex",
                      alignItems: "center",
                      borderRadius: 8,
                      background: isActive(t.key) ? "var(--ink)" : "transparent",
                      color: isActive(t.key) ? "var(--paper)" : "var(--ink-soft)",
                      textDecoration: "none",
                      fontSize: 14,
                      fontWeight: 500,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {t.label}
                    
                  </a>
                ))}
              </nav>
            </>
          )}
          <div style={{ flexGrow: 1 }} />
          {lensBtn(false)}
          {canOwner && (
            <button type="button" aria-label="Cài đặt lá số" title="Cài đặt lá số" className="nav-hide-900" onClick={() => openDrawer("chart")} style={iconBtn}>
              <IconSliders />
            </button>
          )}
          <ThemeButton />
          <AccountMenu canConnect={canOwner} />
        </div>

        {/* Mobile */}
        <div className="nav-m-only" style={{ height: 56, boxSizing: "border-box", padding: "0 12px", alignItems: "center", gap: 8 }}>
          {chart ? (
            <div style={{ flex: 1, minWidth: 0, display: "flex" }}>
              <ChartSwitcher chart={chart} compact />
            </div>
          ) : (
            <a href="/" aria-label="Trang chủ" style={{ display: "flex", alignItems: "center", gap: 8, textDecoration: "none", color: "var(--ink)", flex: 1, minWidth: 0 }}>
              <IconLogo size={24} />
              <span style={{ fontFamily: "var(--serif)", fontSize: 18, fontWeight: 500, whiteSpace: "nowrap" }}>Tử Vi</span>
            </a>
          )}
          {lensBtn(true)}
          <AccountMenu canConnect={canOwner} compact />
        </div>
      </header>
      {chart && <ReadingsBar chartId={chart.id} isOwner={isOwner} input={input} />}
      {subBar}
      <RightDrawer chart={chart} isOwner={isOwner} input={input} />
      {chart && <MobileTabBar chartId={chart.id} active={active} isOwner={canOwner} />}
    </>
  );
}
