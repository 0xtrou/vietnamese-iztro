"use client";

import { AppNav } from "./nav/AppNav";

/**
 * Tương thích ngược: các trang chưa chuyển sang <AppNav chart=... /> vẫn dùng AppHeader.
 * Props cũ (title, onTitleClick, rightSlot) không còn tác dụng.
 */
interface HeaderProps {
  title?: string;
  onTitleClick?: () => void;
  rightSlot?: React.ReactNode;
}

export function AppHeader(props: HeaderProps) {
  void props;
  return <AppNav />;
}
