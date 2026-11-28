"use client";

/**
 * Spinner tức thì cho CTA điều hướng: bấm <a href> nội bộ (hoặc phần tử có data-cta) → đặt data-pending="1"
 * (CSS ở globals.css vẽ spinner + chặn bấm lặp) cho tới khi pathname+search đổi, tối đa 10 giây.
 * Không đổi hành vi điều hướng — chỉ gắn thuộc tính hiển thị.
 */
import { useEffect } from "react";

const MAX_MS = 10_000;

function here(): string {
  return location.pathname + location.search;
}

export function NavPending() {
  useEffect(() => {
    let el: HTMLElement | null = null;
    let from = "";
    let poll: ReturnType<typeof setInterval> | null = null;
    let timeout: ReturnType<typeof setTimeout> | null = null;

    function clear() {
      if (el) el.removeAttribute("data-pending");
      el = null;
      if (poll) clearInterval(poll);
      if (timeout) clearTimeout(timeout);
      poll = timeout = null;
    }

    function start(target: HTMLElement) {
      clear();
      el = target;
      from = here();
      target.setAttribute("data-pending", "1");
      poll = setInterval(() => {
        if (here() !== from || !el?.isConnected) clear();
      }, 80);
      timeout = setTimeout(clear, MAX_MS);
    }

    function onClick(e: MouseEvent) {
      // React handler chạy trước (root container), nên preventDefault của app đã được phản ánh ở đây.
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const t = e.target as Element | null;
      const cta = t?.closest<HTMLElement>("[data-cta]");
      if (cta) {
        const inner = t?.closest("button, a[href]"); // nút/liên kết con (vd Xoá trong hàng) không kích hoạt spinner của hàng
        if (inner && inner !== cta && cta.contains(inner)) return;
        if (!cta.hasAttribute("data-pending")) start(cta);
        return;
      }
      const a = t?.closest<HTMLAnchorElement>("a[href]");
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      let url: URL;
      try {
        url = new URL(a.href, location.href);
      } catch {
        return;
      }
      if (url.origin !== location.origin) return;
      if (url.pathname + url.search === here()) return; // chỉ đổi hash / cùng trang
      if (!a.hasAttribute("data-pending")) start(a);
    }

    document.addEventListener("click", onClick);
    window.addEventListener("pageshow", clear);
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("pageshow", clear);
      clear();
    };
  }, []);

  return null;
}
