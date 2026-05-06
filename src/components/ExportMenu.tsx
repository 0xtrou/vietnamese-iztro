"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Export PDF dropdown — disabled trong khi migrate sang pdfmake.
 * TODO: enable lại khi pdfmake pipeline ready (lib/pdf/*).
 */
export function ExportMenu({ chartId: _chartId }: { chartId: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div ref={ref} style={{ position: "relative", display: "inline-block" }}>
      <button
        onClick={() => setOpen((v) => !v)}
        style={{
          background: "transparent",
          border: "1px solid var(--line)",
          borderRadius: 6,
          padding: "6px 12px",
          fontSize: 13,
          color: "var(--ink-faint)",
          cursor: "pointer",
          fontFamily: "var(--sans)",
          display: "flex",
          alignItems: "center",
          gap: 6,
          opacity: 0.7,
        }}
        aria-expanded={open}
        aria-haspopup="menu"
      >
        📄 Xuất PDF
        <span style={{ fontSize: 9, opacity: 0.7 }}>▾</span>
      </button>
      {open && (
        <div
          role="menu"
          style={{
            position: "absolute",
            top: "calc(100% + 4px)",
            right: 0,
            background: "var(--paper)",
            border: "1px solid var(--line)",
            borderRadius: 8,
            padding: 12,
            minWidth: 280,
            zIndex: 50,
            boxShadow: "0 4px 16px rgba(0,0,0,0.12)",
            fontSize: 12,
            lineHeight: 1.5,
            color: "var(--ink-2)",
          }}
        >
          <div style={{ fontWeight: 600, marginBottom: 6 }}>🚧 Đang nâng cấp pipeline PDF</div>
          <div style={{ color: "var(--ink-faint)" }}>
            Pipeline cũ (jsPDF + html2canvas) bị thay bằng <code>pdfmake</code> —
            text-based, file nhỏ, Vietnamese stable. Sẽ enable lại sớm.
          </div>
        </div>
      )}
    </div>
  );
}

