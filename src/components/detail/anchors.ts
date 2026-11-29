"use client";

import { useEffect } from "react";

/** Slug cho anchor: bỏ dấu, chữ thường, khoảng trắng → "-". Vd "Thái Dương" → "thai-duong". */
export function slugify(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function starAnchorId(starName: string): string {
  return `sao-${slugify(starName)}`;
}

/**
 * Khi URL có hash, cuộn tới phần tử tương ứng sau khi render (nội dung client
 * render nên thăm dò tới ~4 giây cho tới khi phần tử xuất hiện).
 * Đọc lại hash ở mỗi lần thăm dò: với client-side routing, URL (kèm hash) có thể được cập nhật sau khi effect chạy.
 */
export function useScrollToHash(ready: boolean = true) {
  useEffect(() => {
    if (!ready || typeof window === "undefined") return;
    let tries = 0;
    let done = false;
    let timer = 0;
    const tick = () => {
      if (done) return;
      const hash = decodeURIComponent(window.location.hash.replace(/^#/, ""));
      const el = hash ? document.getElementById(hash) : null;
      if (el) {
        done = true;
        el.scrollIntoView({ block: "start" });
        return;
      }
      if (++tries < 40) timer = window.setTimeout(tick, 100);
    };
    timer = window.setTimeout(tick, 50);
    return () => {
      done = true;
      window.clearTimeout(timer);
    };
  }, [ready]);
}
