"use client";

/**
 * Bottom sheet "Luận cung" cho mobile: thu gọn (tên cung + sao chính) / kéo lên để đọc hết.
 * Đặt ngay trên tab bar dưới của AppNav khi tab bar hiện (<=767px).
 */
import { useRef, useState, type ReactNode } from "react";
import { useMedia } from "./use-layout-mode";

export const SHEET_PEEK_PX = 132;

export function InsightSheet({ peek, children }: { peek: ReactNode; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const startY = useRef<number | null>(null);
  const dragged = useRef(false);
  // Tab bar dưới của AppNav (56px) hiện ở <=767px.
  const hasTabbar = useMedia("(max-width: 767px)");

  return (
    <section
      aria-label="Luận cung đang chọn"
      style={{
        position: "fixed", left: 0, right: 0, bottom: hasTabbar ? "calc(56px + env(safe-area-inset-bottom))" : 0, zIndex: 30,
        height: open ? "min(78vh, 680px)" : "auto", minHeight: SHEET_PEEK_PX, maxHeight: open ? undefined : "40vh", transition: "height .22s ease",
        background: "var(--paper-raised)", borderTop: "1px solid var(--rule)", borderRadius: "18px 18px 0 0",
        boxShadow: "0 -6px 20px rgba(0,0,0,0.14)", display: "flex", flexDirection: "column", overflow: "hidden",
      }}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-label={open ? "Thu gọn panel Luận cung" : "Kéo lên để xem chi tiết cung"}
        onClick={() => {
          if (dragged.current) { dragged.current = false; return; }
          setOpen((v) => !v);
        }}
        onPointerDown={(e) => { startY.current = e.clientY; dragged.current = false; }}
        onPointerUp={(e) => {
          if (startY.current == null) return;
          const dy = e.clientY - startY.current;
          startY.current = null;
          if (Math.abs(dy) > 24) {
            dragged.current = true;
            setOpen(dy < 0);
          }
        }}
        style={{
          width: "100%", minHeight: 44, flexShrink: 0, background: "transparent", border: "none", cursor: "pointer",
          display: "flex", flexDirection: "column", alignItems: "stretch", gap: 4, padding: "8px 20px 0", textAlign: "left",
          touchAction: "none", color: "var(--ink)", fontFamily: "var(--sans)",
        }}
      >
        <span aria-hidden style={{ alignSelf: "center", width: 40, height: 4, borderRadius: 4, background: "var(--rule)" }} />
        {peek}
      </button>
      <div
        style={{
          flex: 1, minHeight: 0, overflowY: open ? "auto" : "hidden", padding: "6px 20px 24px",
          visibility: open ? "visible" : "hidden",
        }}
      >
        {children}
      </div>
    </section>
  );
}
