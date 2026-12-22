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
 * Gọi `cb` khi người đọc chuyển tới một khối trong trang: hash đổi, hoặc bấm link `#…` trong cùng trang
 * (<Link> của Next dùng pushState nên không phát hashchange). Trả về hàm gỡ.
 */
export function onHash(cb: (id: string) => void): () => void {
  const idOf = (hash: string) => decodeURIComponent(hash.slice(1));
  const onChange = () => cb(idOf(window.location.hash));
  const onClick = (e: MouseEvent) => {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as Element).closest?.("a");
    if (a?.hash && a.pathname === window.location.pathname) cb(idOf(a.hash));
  };
  window.addEventListener("hashchange", onChange);
  document.addEventListener("click", onClick, true);
  return () => {
    window.removeEventListener("hashchange", onChange);
    document.removeEventListener("click", onClick, true);
  };
}

/** Cuộn tới `el` và giữ nó ở đó khi nội dung phía trên còn đang tải, tới khi người đọc tự thao tác hoặc hết 5 giây. */
export function scrollAndHold(el: HTMLElement): () => void {
  const ro = new ResizeObserver(() => el.scrollIntoView({ block: "start" }));
  const events = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
  const stop = () => {
    ro.disconnect();
    window.clearTimeout(timer);
    events.forEach((n) => window.removeEventListener(n, stop));
  };
  const timer = window.setTimeout(stop, 5000);
  events.forEach((n) => window.addEventListener(n, stop, { passive: true }));
  ro.observe(document.body);
  return stop;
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
