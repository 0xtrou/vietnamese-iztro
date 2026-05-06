"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Export PDF dropdown — 2 lựa chọn:
 *  - Chỉ lá số (1 trang A4 landscape)
 *  - Đầy đủ luận giải (~120-180 trang A4 portrait)
 *
 * Mở print page route → user bấm Cmd+P → Save as PDF.
 */
export function ExportMenu({ chartId }: { chartId: string }) {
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

  function go(path: string) {
    window.open(path, "_blank");
    setOpen(false);
  }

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
          color: "var(--ink-2)",
          cursor: "pointer",
          fontFamily: "var(--sans)",
          display: "flex",
          alignItems: "center",
          gap: 6,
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
            padding: 4,
            minWidth: 260,
            zIndex: 50,
            boxShadow: "0 4px 16px rgba(0,0,0,0.12)",
          }}
        >
          <button
            onClick={() => go(`/chart/${chartId}/print`)}
            style={menuItemStyle}
            role="menuitem"
          >
            <div style={{ fontWeight: 600, marginBottom: 2 }}>📋 Chỉ lá số</div>
            <div style={{ fontSize: 11, color: "var(--ink-faint)", lineHeight: 1.4 }}>
              1 trang A4 — 12 cung + Khung lá số. In nhanh.
            </div>
          </button>
          <button
            onClick={() => go(`/chart/${chartId}/print/full`)}
            style={menuItemStyle}
            role="menuitem"
          >
            <div style={{ fontWeight: 600, marginBottom: 2 }}>📚 Đầy đủ luận giải</div>
            <div style={{ fontSize: 11, color: "var(--ink-faint)", lineHeight: 1.4 }}>
              ~120-180 trang — toàn bộ sao, phi hóa, đại hạn, lưu niên,
              cùng luận giải LLM đã có cache. Mất vài giây chuẩn bị.
            </div>
          </button>
          <div
            style={{
              padding: "8px 12px",
              borderTop: "1px solid var(--rule)",
              marginTop: 4,
              fontSize: 11,
              color: "var(--ink-faint)",
              fontStyle: "italic",
              lineHeight: 1.4,
            }}
          >
            💡 Để có báo cáo đầy đủ, hãy bấm &quot;Luận giải&quot; ở từng cung +
            khía cạnh + đại hạn trước khi xuất.
          </div>
        </div>
      )}
    </div>
  );
}

const menuItemStyle: React.CSSProperties = {
  display: "block",
  width: "100%",
  textAlign: "left",
  padding: "10px 12px",
  border: "none",
  background: "transparent",
  color: "var(--ink)",
  fontSize: 13,
  fontFamily: "inherit",
  cursor: "pointer",
  borderRadius: 6,
  transition: "background 0.12s",
};
