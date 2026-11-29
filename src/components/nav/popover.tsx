"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

/** Đóng khi bấm ra ngoài hoặc Esc. */
export function useDismiss(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    function onDown(e: MouseEvent | TouchEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);
  return ref;
}

export function MenuPanel({ children, align = "left", width = 300 }: { children: ReactNode; align?: "left" | "right"; width?: number }) {
  return (
    <div
      role="menu"
      style={{
        position: "absolute",
        top: "calc(100% + 6px)",
        [align]: 0,
        width,
        maxWidth: "calc(100vw - 24px)",
        background: "var(--paper-raised)",
        border: "1px solid var(--line)",
        borderRadius: 12,
        boxShadow: "0 10px 24px rgba(0,0,0,0.14)",
        padding: 6,
        display: "flex",
        flexDirection: "column",
        // Khe giữa các mục: mục hover và mục đang chọn (cùng nền) không dính vào nhau.
        gap: 2,
        zIndex: 70,
      }}
    >
      {children}
    </div>
  );
}

export const menuItemStyle: CSSProperties = {
  minHeight: 44,
  padding: "0 10px",
  borderRadius: 8,
  display: "flex",
  alignItems: "center",
  gap: 10,
  textDecoration: "none",
  color: "var(--ink)",
  fontSize: 14,
  fontFamily: "var(--sans)",
  background: "transparent",
  border: "none",
  cursor: "pointer",
  width: "100%",
  textAlign: "left",
  whiteSpace: "nowrap",
  boxSizing: "border-box",
};

export const ellipsis: CSSProperties = { whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", minWidth: 0 };

export function MenuDivider() {
  return <span role="separator" style={{ height: 1, background: "var(--line)", margin: "4px 6px", flexShrink: 0 }} />;
}
