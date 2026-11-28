"use client";

/**
 * HỢP ĐỒNG: thanh điều hướng mới (agent Nav sẽ thay phần thân). Các màn hình gọi:
 *   <AppNav chart={{ id, name, subtitle }} active="map" isOwner={isOwner} input={birthInput} subBar={<.../>} />
 * - chart: lá số đang xem (không có = trang chung như home / signin)
 * - active: tab đang mở
 * - isOwner: chủ lá số → drawer có tab "Lá số" (sửa) và "Kết nối" (MCP)
 * - input: BirthInput của lá số (cho tab "Lá số" của drawer)
 * - subBar: dải phụ dưới thanh trên (đường dẫn + chuyển cung ở trang chi tiết)
 */
import type { ReactNode } from "react";
import type { BirthInput } from "@/lib/iztro-service";
import { AppHeader } from "../AppHeader";

export type AppNavTab = "map" | "overview" | "palace" | "canxuong";

export interface AppNavProps {
  chart?: { id: string; name: string; subtitle?: string };
  active?: AppNavTab;
  isOwner?: boolean;
  input?: BirthInput;
  subBar?: ReactNode;
}

export function AppNav({ subBar }: AppNavProps) {
  // Stub tạm: giữ header cũ cho tới khi agent Nav thay.
  return (
    <>
      <AppHeader title="Tử Vi Đẩu Số Việt" />
      {subBar}
    </>
  );
}
