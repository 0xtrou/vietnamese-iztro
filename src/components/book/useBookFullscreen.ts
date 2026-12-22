"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * Đọc toàn màn hình cho khung sách (BookReader, BookAppendix): phủ kín màn hình bằng CSS (.book-full, chạy cả iPhone,
 * nơi Safari không cho Fullscreen API với phần tử thường), kèm Fullscreen API khi trình duyệt hỗ trợ (máy tính, Android)
 * để ẩn cả thanh địa chỉ. Xin toàn màn hình cho cả trang, không riêng khung sách: chú giải và bảng giải thích được vẽ ở
 * <body>, nằm ngoài phần tử toàn màn hình thì trình duyệt không hiện.
 * Khoá cuộn trang phía sau; thoát bằng nút Thoát / Esc / back; nội dung bị ẩn (`active` false) thì thoát.
 */
export function useBookFullscreen(active: boolean) {
  const [full, setFull] = useState(false);

  const enter = useCallback(() => {
    setFull(true);
    const el = document.documentElement as HTMLElement & { webkitRequestFullscreen?: () => void };
    try {
      if (el.requestFullscreen) void el.requestFullscreen().catch(() => {});
      else el.webkitRequestFullscreen?.();
    } catch {
      /* không hỗ trợ: giữ chế độ phủ bằng CSS */
    }
  }, []);

  const exit = useCallback(() => {
    setFull(false);
    if (typeof document !== "undefined" && document.fullscreenElement) void document.exitFullscreen().catch(() => {});
  }, []);

  useEffect(() => {
    if (!full) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") exit(); };
    // Thoát Fullscreen API bằng nút back / Esc của trình duyệt → thoát luôn chế độ phủ.
    let wasNative = !!document.fullscreenElement;
    const onFs = () => {
      if (document.fullscreenElement) wasNative = true;
      else if (wasNative) setFull(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("fullscreenchange", onFs);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("fullscreenchange", onFs);
    };
  }, [full, exit]);

  useEffect(() => {
    if (!active && full) exit();
  }, [active, full, exit]);

  return { full, enter, exit };
}
