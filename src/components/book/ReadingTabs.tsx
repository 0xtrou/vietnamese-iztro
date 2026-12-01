"use client";

/**
 * Hai chế độ của trang luận giải: "Đọc" (cuốn sách) và "Dữ kiện" (phụ lục: sơ đồ sao, cách cục, Tràng Sinh…);
 * nút chọn nằm ở sidebar của BookShell.
 * Link có hash trỏ vào một khối dữ kiện (vd #cach-cuc) thì tự mở tab Dữ kiện để anchor vẫn chạy.
 */
import { useEffect, useState } from "react";

export type ReadingTab = "doc" | "du-kien";

export function useReadingTab(initial: ReadingTab, dataAnchors: string[]): [ReadingTab, (t: ReadingTab) => void] {
  const [tab, setTab] = useState<ReadingTab>(initial);
  const key = dataAnchors.join("|");
  useEffect(() => {
    const sync = () => {
      const h = decodeURIComponent(window.location.hash.replace(/^#/, ""));
      if (!h) return;
      if (dataAnchors.some((a) => h === a || h.startsWith(`${a}-`) || h.startsWith("sao-"))) setTab("du-kien");
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return [tab, setTab];
}
