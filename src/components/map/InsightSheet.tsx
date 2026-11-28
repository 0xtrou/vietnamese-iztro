"use client";

/**
 * Bottom sheet "Soi chiếu" cho mobile: thu gọn (tên cung + sao chính) / kéo lên để đọc hết.
 * Đặt trên tab bar dưới (nếu có) qua biến CSS --mobile-tabbar-h (mặc định 0).
 */
import { useRef, useState, type ReactNode } from "react";

export const SHEET_PEEK_PX = 132;

export function InsightSheet({ peek, children }: { peek: ReactNode; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const startY = useRef<number | null>(null);
  const dragged = useRef(false);

  return (
    <section
      aria-label="Soi chiếu cung đang chọn"
      style={{
        position: "fixed", left: 0, right: 0, bottom: "var(--mobile-tabbar-h, 0px)", zIndex: 30,
        height: open ? "min(78vh, 680px)" : SHEET_PEEK_PX, transition: "height .22s ease",
        background: "var(--paper-raised)", borderTop: "1px solid var(--rule)", borderRadius: "18px 18px 0 0",
        boxShadow: "0 -6px 20px rgba(0,0,0,0.14)", display: "flex", flexDirection: "column", overflow: "hidden",
      }}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-label={open ? "Thu gọn panel Soi chiếu" : "Kéo lên để mở panel Soi chiếu"}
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
