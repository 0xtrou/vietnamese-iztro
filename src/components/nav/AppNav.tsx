"use client";

import Link from "next/link";
/**
 * HỢP ĐỒNG: thanh điều hướng. Các màn hình gọi:
 *   <AppNav chart={{ id, name, subtitle }} active="map" isOwner={isOwner} input={birthInput} subBar={<.../>} />
 * - chart: hồ sơ đang xem (không có = trang chung như home / signin)
 * - active: tab đang mở
 * - isOwner: chủ hồ sơ → thêm "Nhật ký" và các mục sửa hồ sơ, kết nối trong Cài đặt
 * - input: BirthInput của lá số
 * Hàng dưới: Tổng quan, các bộ môn, Cài đặt (ReadingsBar + features.tsx, ADR 0013).
 * Không còn drawer: Cách luận / Nhật ký / Thông tin / Kết nối là trang riêng (/dashboard/chart/<id>/cach-luan|nhat-ky|thong-tin|ket-noi).
 * - drawer: dựng thành danh sách dọc để đặt trong ngăn trái của khung đọc sách (điện thoại), thay cho thanh trên + tab bar
 * - subBar: dải phụ dưới thanh trên (đường dẫn + chuyển cung ở trang chi tiết)
 */
import { useEffect, type ReactNode } from "react";
import { authClient } from "@/lib/auth/client";
import { rememberNav } from "@/lib/nav-cache";
import type { BirthInput } from "@/lib/iztro-service";
import { useBindChartLens } from "@/lib/settings-context";
import { AccountMenu } from "./AccountMenu";
import { ChartSwitcher } from "./ChartSwitcher";
import { ReadingsBar } from "./ReadingsBar";
import { IconLogo } from "./icons";
import { MobileTabBar } from "./MobileTabBar";
import { ThemeButton } from "./ThemeButton";

export type AppNavTab = "home" | "map" | "overview" | "palace" | "canxuong" | "hoangdao" | "thanso" | "caoly" | "vanhan" | "lens" | "info" | "connect" | "journal";

export interface AppNavProps {
  chart?: { id: string; name: string; subtitle?: string };
  active?: AppNavTab;
  isOwner?: boolean;
  input?: BirthInput;
  subBar?: ReactNode;
  drawer?: boolean;
}

export function AppNav({ chart, active, isOwner, input, subBar, drawer }: AppNavProps) {
  useBindChartLens(chart?.id, !!isOwner);

  // Khách xem hồ sơ công khai thì logo về trang giới thiệu, không đẩy sang đăng nhập.
  const home = authClient.useSession().data?.user ? "/dashboard" : "/";
  const canOwner = !!(isOwner && chart && input);

  // Nhớ lá số đang xem để khung chờ của trang kế tiếp vẽ ngay header + đường dẫn thật (InstantNav).
  useEffect(() => {
    if (chart && input) rememberNav({ chartId: chart.id, isOwner: !!isOwner, input });
  }, [chart?.id, isOwner, input]); // eslint-disable-line react-hooks/exhaustive-deps
  if (drawer && chart) {
    return (
      <div className="nav-drawer">
        <div className="nav-drawer-chart">
          <ChartSwitcher chart={chart} compact />
          <AccountMenu infoHref={canOwner ? `/dashboard/chart/${chart?.id}/thong-tin` : undefined} compact />
        </div>
        {subBar}
        <ReadingsBar chartId={chart.id} isOwner={isOwner} input={input} active={active} drawer />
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
          <Link href={home} aria-label="Trang chủ" style={{ display: "flex", alignItems: "center", gap: 8, textDecoration: "none", color: "var(--ink)", whiteSpace: "nowrap", flexShrink: 0 }}>
            <IconLogo />
            <span className="nav-hide-md" style={{ fontFamily: "var(--serif)", fontSize: 19, fontWeight: 500 }}>Story</span>
          </Link>
          {chart && (
            <>
              <span aria-hidden="true" style={{ width: 1, height: 28, background: "var(--line)", flexShrink: 0 }} />
              <div style={{ flex: "0 1 auto", minWidth: 120, display: "flex" }}><ChartSwitcher chart={chart} /></div>

            </>
          )}
          <div style={{ flexGrow: 1 }} />
          <ThemeButton />
          <AccountMenu infoHref={canOwner ? `/dashboard/chart/${chart?.id}/thong-tin` : undefined} />
        </div>

        {/* Mobile */}
        <div className="nav-m-only" style={{ height: 56, boxSizing: "border-box", padding: "0 var(--page-x)", alignItems: "center", gap: 8 }}>
          {chart ? (
            <div style={{ flex: 1, minWidth: 0, display: "flex" }}>
              <ChartSwitcher chart={chart} compact />
            </div>
          ) : (
            <Link href={home} aria-label="Trang chủ" style={{ display: "flex", alignItems: "center", gap: 8, textDecoration: "none", color: "var(--ink)", flex: 1, minWidth: 0 }}>
              <IconLogo size={24} />
              <span style={{ fontFamily: "var(--serif)", fontSize: 18, fontWeight: 500, whiteSpace: "nowrap" }}>Story</span>
            </Link>
          )}
          <AccountMenu infoHref={canOwner ? `/dashboard/chart/${chart?.id}/thong-tin` : undefined} compact />
        </div>
      </header>
      {chart && <ReadingsBar chartId={chart.id} isOwner={isOwner} input={input} active={active} />}
      {subBar}
      {chart && <MobileTabBar chartId={chart.id} active={active} />}
    </>
  );
}
