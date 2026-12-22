"use client";

import Link from "next/link";
/**
 * HỢP ĐỒNG: thanh điều hướng. Các màn hình gọi:
 *   <AppNav chart={{ id, name, subtitle }} active="map" isOwner={isOwner} input={birthInput} subBar={<.../>} />
 * - chart: lá số đang xem (không có = trang chung như home / signin)
 * - active: tab đang mở
 * - isOwner: chủ lá số → thêm mục "Nhật ký", "Thông tin" (sửa lá số) và "Kết nối" (MCP) trên nav
 * - input: BirthInput của lá số
 * Không còn drawer: Cách luận / Nhật ký / Thông tin / Kết nối là trang riêng (/chart/<id>/cach-luan|nhat-ky|thong-tin|ket-noi).
 * - drawer: dựng thành danh sách dọc để đặt trong ngăn trái của khung đọc sách (điện thoại), thay cho thanh trên + tab bar
 * - subBar: dải phụ dưới thanh trên (đường dẫn + chuyển cung ở trang chi tiết)
 */
import { useEffect, type ReactNode } from "react";
import { rememberNav } from "@/lib/nav-cache";
import type { BirthInput } from "@/lib/iztro-service";
import { useBindChartLens, useSettings } from "@/lib/settings-context";
import { AccountMenu } from "./AccountMenu";
import { ChartSwitcher } from "./ChartSwitcher";
import { ReadingsBar } from "./ReadingsBar";
import { IconLens, IconLogo } from "./icons";
import { FRAME_NAME, LAYER_NAME } from "./lens-labels";
import { MobileTabBar } from "./MobileTabBar";
import { ThemeButton } from "./ThemeButton";

export type AppNavTab = "map" | "overview" | "palace" | "canxuong" | "vanhan" | "lens" | "info" | "connect" | "journal";

export interface AppNavProps {
  chart?: { id: string; name: string; subtitle?: string };
  active?: AppNavTab;
  isOwner?: boolean;
  input?: BirthInput;
  subBar?: ReactNode;
  drawer?: boolean;
}

export function AppNav({ chart, active, isOwner, input, subBar, drawer }: AppNavProps) {
  const { frame, layer } = useSettings();
  useBindChartLens(chart?.id, !!isOwner);

  const canOwner = !!(isOwner && chart && input);

  // Nhớ lá số đang xem để khung chờ của trang kế tiếp vẽ ngay header + đường dẫn thật (InstantNav).
  useEffect(() => {
    if (chart && input) rememberNav({ chartId: chart.id, isOwner: !!isOwner, input });
  }, [chart?.id, isOwner, input]); // eslint-disable-line react-hooks/exhaustive-deps
  const lensLabel = `${LAYER_NAME[layer]} · ${FRAME_NAME[frame]}`;
  const base = chart ? `/chart/${chart.id}` : "";
  const lensHref = `${base}/cach-luan`;
  const lensOn = active === "lens";

  // Mục thiết lập ở cuối nav chung của lá số (ReadingsBar).
  const settingsItems = chart && (
    <>
      <Link href={lensHref} className="rb-lens" aria-label={`Cách luận: ${lensLabel}`} aria-current={lensOn ? "page" : undefined} data-active={lensOn ? "1" : undefined}>
        <span style={{ color: "var(--accent)", display: "inline-flex" }}><IconLens /></span>
        <span>{LAYER_NAME[layer]}<span className="nav-hide-md">{" · " + FRAME_NAME[frame]}</span></span>
      </Link>
      {canOwner && (
        <>
          {/* Không rb-desk: thanh tab đáy điện thoại đã đủ 5 mục, Nhật ký nằm ở hàng này trên mọi cỡ màn. */}
          <Link href={`${base}/nhat-ky`} className="rb-btn" aria-current={active === "journal" ? "page" : undefined} data-active={active === "journal" ? "1" : undefined} style={{ textDecoration: "none" }}>Nhật ký</Link>
          <Link href={`${base}/thong-tin`} className="rb-btn rb-desk" aria-current={active === "info" ? "page" : undefined} data-active={active === "info" ? "1" : undefined} style={{ textDecoration: "none" }}>Thông tin</Link>
          <Link href={`${base}/ket-noi`} className="rb-btn rb-desk" aria-current={active === "connect" ? "page" : undefined} data-active={active === "connect" ? "1" : undefined} style={{ textDecoration: "none" }}>Kết nối</Link>
        </>
      )}
    </>
  );

  if (drawer && chart) {
    const row = (tab: AppNavTab, href: string, label: string, value?: string) => (
      <Link href={href} className="rb-btn" aria-current={active === tab ? "page" : undefined} data-active={active === tab ? "1" : undefined}>
        <span>{label}</span>
        {value ? <span className="nav-drawer-value">{value}</span> : null}
      </Link>
    );
    return (
      <div className="nav-drawer">
        <div className="nav-drawer-chart">
          <ChartSwitcher chart={chart} compact />
          <AccountMenu infoHref={canOwner ? `${base}/thong-tin` : undefined} compact />
        </div>
        {subBar}
        <ReadingsBar
          chartId={chart.id}
          isOwner={isOwner}
          input={input}
          active={active}
          trailing={
            <>
              <span className="rb-title">Lá số</span>
              {row("map", base, "Xem lá số")}
              {row("lens", lensHref, "Cách luận", lensLabel)}
              {canOwner ? row("journal", `${base}/nhat-ky`, "Nhật ký") : null}
              {canOwner ? row("info", `${base}/thong-tin`, "Thông tin") : null}
              {canOwner ? row("connect", `${base}/ket-noi`, "Kết nối") : null}
            </>
          }
        />
      </div>
    );
  }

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
        <div className="nav-d-only nav-d-row" style={{ height: 60, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 12 }}>
          <Link href="/" aria-label="Trang chủ" style={{ display: "flex", alignItems: "center", gap: 8, textDecoration: "none", color: "var(--ink)", whiteSpace: "nowrap", flexShrink: 0 }}>
            <IconLogo />
            <span className="nav-hide-md" style={{ fontFamily: "var(--serif)", fontSize: 19, fontWeight: 500 }}>Tử Vi</span>
          </Link>
          {chart && (
            <>
              <span aria-hidden="true" style={{ width: 1, height: 28, background: "var(--line)", flexShrink: 0 }} />
              <div style={{ flex: "0 1 auto", minWidth: 120, display: "flex" }}><ChartSwitcher chart={chart} /></div>

            </>
          )}
          <div style={{ flexGrow: 1 }} />
          <ThemeButton />
          <AccountMenu infoHref={canOwner ? `${base}/thong-tin` : undefined} />
        </div>

        {/* Mobile */}
        <div className="nav-m-only" style={{ height: 56, boxSizing: "border-box", padding: "0 var(--page-x)", alignItems: "center", gap: 8 }}>
          {chart ? (
            <div style={{ flex: 1, minWidth: 0, display: "flex" }}>
              <ChartSwitcher chart={chart} compact />
            </div>
          ) : (
            <Link href="/" aria-label="Trang chủ" style={{ display: "flex", alignItems: "center", gap: 8, textDecoration: "none", color: "var(--ink)", flex: 1, minWidth: 0 }}>
              <IconLogo size={24} />
              <span style={{ fontFamily: "var(--serif)", fontSize: 18, fontWeight: 500, whiteSpace: "nowrap" }}>Tử Vi</span>
            </Link>
          )}
          <AccountMenu infoHref={canOwner ? `${base}/thong-tin` : undefined} compact />
        </div>
      </header>
      {chart && <ReadingsBar chartId={chart.id} isOwner={isOwner} input={input} active={active} trailing={settingsItems} />}
      {subBar}
      {chart && <MobileTabBar chartId={chart.id} active={active} isOwner={canOwner} />}
    </>
  );
}
