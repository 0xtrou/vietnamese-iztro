"use client";

/**
 * HỢP ĐỒNG: thanh điều hướng. Các màn hình gọi:
 *   <AppNav chart={{ id, name, subtitle }} active="map" isOwner={isOwner} input={birthInput} subBar={<.../>} />
 * - chart: lá số đang xem (không có = trang chung như home / signin)
 * - active: tab đang mở
 * - isOwner: chủ lá số → thêm mục "Thông tin" (sửa lá số) và "Kết nối" (MCP) trên nav
 * - input: BirthInput của lá số
 * Không còn drawer: Cách luận / Thông tin / Kết nối là trang riêng (/chart/<id>/cach-luan|thong-tin|ket-noi).
 * - subBar: dải phụ dưới thanh trên (đường dẫn + chuyển cung ở trang chi tiết)
 */
import type { CSSProperties, ReactNode } from "react";
import type { BirthInput } from "@/lib/iztro-service";
import { useBindChartLens, useSettings } from "@/lib/settings-context";
import { AccountMenu } from "./AccountMenu";
import { ChartSwitcher } from "./ChartSwitcher";
import { ReadingsBar } from "./ReadingsBar";
import { IconLens, IconLogo } from "./icons";
import { FRAME_NAME, LAYER_NAME } from "./lens-labels";
import { MobileTabBar } from "./MobileTabBar";
import { ThemeButton } from "./ThemeButton";

export type AppNavTab = "map" | "overview" | "palace" | "canxuong" | "vanhan" | "lens" | "info" | "connect";

export interface AppNavProps {
  chart?: { id: string; name: string; subtitle?: string };
  active?: AppNavTab;
  isOwner?: boolean;
  input?: BirthInput;
  subBar?: ReactNode;
}

export function AppNav({ chart, active, isOwner, input, subBar }: AppNavProps) {
  const { frame, layer } = useSettings();
  useBindChartLens(chart?.id, !!isOwner);

  const canOwner = !!(isOwner && chart && input);
  const lensLabel = `${LAYER_NAME[layer]} · ${FRAME_NAME[frame]}`;
  const base = chart ? `/chart/${chart.id}` : "";
  const lensHref = `${base}/cach-luan`;
  const lensOn = active === "lens";

  const navLink = (href: string, label: string, on: boolean) => (
    <a
      key={href}
      href={href}
      aria-current={on ? "page" : undefined}
      className="nav-item"
      style={{
        height: 40, padding: "0 12px", borderRadius: 8, display: "inline-flex", alignItems: "center", flexShrink: 0,
        textDecoration: "none", whiteSpace: "nowrap", fontSize: 14, fontWeight: on ? 600 : 500,
        color: on ? "var(--ink)" : "var(--ink-soft)", background: on ? "var(--paper-deep)" : "transparent",
      } as CSSProperties}
    >
      {label}
    </a>
  );

  const lensBtn = (compact: boolean) => (
    <a
      href={lensHref}
      aria-label={`Cách luận: ${lensLabel}`}
      aria-current={lensOn ? "page" : undefined}
      style={{
        textDecoration: "none",
        boxSizing: "border-box",
        height: compact ? 44 : 40,
        padding: "0 12px 0 10px",
        borderRadius: 999,
        border: `${lensOn ? 2 : 1}px solid var(--accent)`,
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
    </a>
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
              <div style={{ flex: "0 1 auto", minWidth: 120, display: "flex" }}><ChartSwitcher chart={chart} /></div>

            </>
          )}
          <div style={{ flexGrow: 1 }} />
          {chart && lensBtn(false)}
          {canOwner && (
            <nav aria-label="Thiết lập lá số" style={{ display: "flex", gap: 2, flexShrink: 0 }}>
              {navLink(`${base}/thong-tin`, "Thông tin", active === "info")}
              {navLink(`${base}/ket-noi`, "Kết nối", active === "connect")}
            </nav>
          )}
          <ThemeButton />
          <AccountMenu connectHref={canOwner ? `${base}/ket-noi` : undefined} infoHref={canOwner ? `${base}/thong-tin` : undefined} />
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
          {chart && lensBtn(true)}
          <AccountMenu connectHref={canOwner ? `${base}/ket-noi` : undefined} infoHref={canOwner ? `${base}/thong-tin` : undefined} compact />
        </div>
      </header>
      {chart && <ReadingsBar chartId={chart.id} isOwner={isOwner} input={input} />}
      {subBar}
      {chart && <MobileTabBar chartId={chart.id} active={active} isOwner={canOwner} />}
    </>
  );
}
