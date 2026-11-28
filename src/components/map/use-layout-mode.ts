"use client";

import { useEffect, useState } from "react";

/** matchMedia với giá trị khởi tạo đúng ngay lần render đầu (trang này chỉ chạy client, ssr:false). */
export function useMedia(query: string): boolean {
  const [matches, setMatches] = useState<boolean>(() =>
    typeof window !== "undefined" && typeof window.matchMedia === "function" ? window.matchMedia(query).matches : false,
  );
  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mql = window.matchMedia(query);
    const update = () => setMatches(mql.matches);
    update();
    mql.addEventListener("change", update);
    return () => mql.removeEventListener("change", update);
  }, [query]);
  return matches;
}

/** desktop: panel cột phải; phone: ô gọn + bottom sheet. Giữa hai mức: ô đầy đủ + bottom sheet. */
export function useLayoutMode(): { desktop: boolean; phone: boolean } {
  const desktop = useMedia("(min-width: 1100px)");
  const phone = useMedia("(max-width: 640px)");
  return { desktop, phone };
}
