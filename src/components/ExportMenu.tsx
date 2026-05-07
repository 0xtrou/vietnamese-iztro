"use client";

import { useEffect, useRef, useState } from "react";
import type { ChartRow } from "@/lib/actions/chart";
import {
  PdfExportOverlay,
  type PdfExportKind,
} from "./pdf/PdfExportOverlay";

/**
 * Export PDF dropdown — opens an inline overlay to build and preview a PDF.
 *
 * Two modes:
 *   - "Chỉ lá số": single A4 landscape page with chart frame + chart image.
 *   - "Đầy đủ luận giải": multi-page report with cover, foreword, 12 palaces,
 *     4 domains, all decadal periods, current ±1 yearly, glossary.
 *
 * The overlay handles cache-probe, chart rasterize, and pdfmake build inline;
 * we do NOT navigate the user away from the chart screen.
 */
export function ExportMenu({ chart }: { chart: ChartRow }) {
  const [open, setOpen] = useState(false);
  const [activeKind, setActiveKind] = useState<PdfExportKind | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && !activeKind) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [activeKind]);

  const handlePick = (kind: PdfExportKind) => {
    setOpen(false);
    setActiveKind(kind);
  };

  return (
    <>
      <div ref={ref} style={{ position: "relative", display: "inline-block", maxWidth: "100%" }}>
        <button
          onClick={() => setOpen((v) => !v)}
          className="compact-action"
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
            maxWidth: "100%",
          }}
          aria-expanded={open}
          aria-haspopup="menu"
        >
          Xuất tệp PDF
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
              padding: 6,
              minWidth: 220,
              maxWidth: "calc(100vw - 28px)",
              zIndex: 50,
              boxShadow: "0 4px 16px rgba(0,0,0,0.12)",
            }}
          >
            <MenuItem
              label="Tệp PDF lá số"
              hint="Một trang A4 ngang, gồm lá số và thông tin chính."
              onClick={() => handlePick("chart-only")}
            />
            <MenuItem
              label="Tệp PDF luận giải đầy đủ"
              hint="Tệp nhiều trang, gồm 12 cung, bốn khía cạnh, Đại Hạn và Lưu Niên."
              onClick={() => handlePick("full")}
            />
          </div>
        )}
      </div>
      {activeKind && (
        <PdfExportOverlay
          chart={chart}
          kind={activeKind}
          onClose={() => setActiveKind(null)}
        />
      )}
    </>
  );
}

function MenuItem({
  label,
  hint,
  onClick,
}: {
  label: string;
  hint: string;
  onClick: () => void;
}) {
  return (
    <button
      role="menuitem"
      onClick={onClick}
      style={{
        display: "block",
        width: "100%",
        background: "transparent",
        border: "none",
        borderRadius: 6,
        padding: "10px 10px",
        minHeight: 44,
        textAlign: "left",
        fontFamily: "var(--sans)",
        cursor: "pointer",
        color: "var(--ink)",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLButtonElement).style.background =
          "rgba(0,0,0,0.04)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLButtonElement).style.background = "transparent";
      }}
    >
      <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 2 }}>
        {label}
      </div>
      <div style={{ fontSize: 11, color: "var(--ink-faint)", lineHeight: 1.35 }}>{hint}</div>
    </button>
  );
}
