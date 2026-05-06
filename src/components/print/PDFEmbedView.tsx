"use client";

/**
 * PDF Embed View — auto-generate PDF binary section-by-section to handle
 * very long reports (100+ pages) without hitting canvas size limits.
 *
 * Pipeline:
 *  1. Wait until ready (parent signals via prop)
 *  2. Get all direct children of targetRef (each = 1 PDF page)
 *  3. For each child: html2canvas rasterize → addImage to jsPDF
 *  4. addPage() between sections, last one no addPage
 *  5. Output blob → URL.createObjectURL → iframe src
 *
 * Why section-by-section:
 *  - Browser canvas max ~32K pixels per axis. Full report ~150 trang × 297mm
 *    = 35m ≈ 130K pixels @ scale 1.5. Single canvas FAILS silently.
 *  - Rendering each section separately keeps every canvas under limit.
 */

import { useEffect, useRef, useState } from "react";

type Stage = "waiting" | "generating" | "ready" | "error";

interface PDFEmbedViewProps {
  targetRef: React.RefObject<HTMLElement>;
  filename: string;
  orientation?: "portrait" | "landscape";
  ready?: boolean;
  onClose?: () => void;
}

export function PDFEmbedView({
  targetRef,
  filename,
  orientation = "portrait",
  ready = true,
  onClose,
}: PDFEmbedViewProps) {
  const [stage, setStage] = useState<Stage>("waiting");
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const startedRef = useRef(false);

  useEffect(() => {
    if (!ready) return;
    if (startedRef.current) return;
    if (!targetRef.current) {
      const t = setTimeout(() => {
        if (targetRef.current && !startedRef.current) {
          startedRef.current = true;
          generate();
        }
      }, 200);
      return () => clearTimeout(t);
    }
    startedRef.current = true;
    generate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  async function generate() {
    if (!targetRef.current) {
      setError("Không tìm thấy nội dung để dựng PDF.");
      setStage("error");
      return;
    }
    setStage("generating");

    try {
      const [{ default: jsPDF }, { default: html2canvas }] = await Promise.all([
        import("jspdf"),
        import("html2canvas"),
      ]);

      // ── Viewport budget (game-style fixed dims) ──────────────────────────
      // PDF page A4: 210 × 297mm portrait, 297 × 210mm landscape
      // Margin: 8mm all sides → content 194 × 281mm (or 281 × 194mm)
      // Source CSS px: chosen sao cho scale = 0.2425 mm/px (portrait) / 0.25 mm/px (landscape)
      const ORIENTATION = orientation;
      const PAGE_W = ORIENTATION === "landscape" ? 297 : 210;
      const PAGE_H = ORIENTATION === "landscape" ? 210 : 297;
      const MARGIN = 8;
      const CONTENT_W = PAGE_W - MARGIN * 2;
      const CONTENT_H = PAGE_H - MARGIN * 2;
      const SOURCE_W_PX = ORIENTATION === "landscape" ? 1124 : 800;
      const PX_TO_MM = CONTENT_W / SOURCE_W_PX;
      const PAGE_SLICE_PX = Math.floor(CONTENT_H / PX_TO_MM); // CSS px per page row

      const pdf = new jsPDF({
        unit: "mm",
        format: "a4",
        orientation: ORIENTATION,
        compress: true,
      });

      // Disable @media screen "paper sheet" presentation while measuring
      targetRef.current.dataset.pdfRendering = "true";

      // Wait for fonts (Roboto) to load — html2canvas measures via getBoundingClientRect
      // sau khi font loaded, layout reflow đúng width.
      if (typeof document !== "undefined" && document.fonts) {
        await document.fonts.ready;
        await new Promise((r) => requestAnimationFrame(() => r(null)));
      }

      // ── Section-by-section render ──────────────────────────────────────────
      // Mỗi direct child của targetRef = 1 logical section.
      // Render từng section thành canvas riêng → nếu canvas tall hơn 1 page → slice.
      const sections = Array.from(targetRef.current.children) as HTMLElement[];
      const totalSections = sections.length;
      setProgress({ done: 0, total: totalSections });

      let isFirstPage = true;

      for (let i = 0; i < sections.length; i++) {
        const section = sections[i];
        setProgress({ done: i, total: totalSections });

        const canvas = await html2canvas(section, {
          scale: 2,                 // 2x for sharpness (192 dpi equivalent)
          useCORS: true,
          logging: false,
          backgroundColor: "#fffef9",
          width: SOURCE_W_PX,
          windowWidth: SOURCE_W_PX,
        });

        const sectionPxH = canvas.height / 2; // back to CSS px (canvas was 2x)
        const sectionMM_H = sectionPxH * PX_TO_MM;

        // Each section starts on a new page (clean separation)
        if (!isFirstPage) pdf.addPage();
        isFirstPage = false;

        if (sectionMM_H <= CONTENT_H) {
          // Section fits in 1 page
          const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
          pdf.addImage(dataUrl, "JPEG", MARGIN, MARGIN, CONTENT_W, sectionMM_H);
        } else {
          // Section needs slicing across multiple pages
          let yPx = 0;
          let pageIdx = 0;
          while (yPx < canvas.height) {
            if (pageIdx > 0) pdf.addPage();
            pageIdx++;
            const sliceHPx = Math.min(PAGE_SLICE_PX * 2, canvas.height - yPx); // canvas px (scale 2)
            const sliceCanvas = document.createElement("canvas");
            sliceCanvas.width = canvas.width;
            sliceCanvas.height = sliceHPx;
            const ctx = sliceCanvas.getContext("2d");
            if (!ctx) break;
            ctx.fillStyle = "#fffef9";
            ctx.fillRect(0, 0, canvas.width, sliceHPx);
            ctx.drawImage(
              canvas,
              0, yPx, canvas.width, sliceHPx,
              0, 0, canvas.width, sliceHPx
            );
            const sliceMM = (sliceHPx / 2) * PX_TO_MM;
            const dataUrl = sliceCanvas.toDataURL("image/jpeg", 0.85);
            pdf.addImage(dataUrl, "JPEG", MARGIN, MARGIN, CONTENT_W, sliceMM);
            yPx += sliceHPx;
          }
        }
      }

      setProgress({ done: totalSections, total: totalSections });
      delete targetRef.current.dataset.pdfRendering;

      const blob = pdf.output("blob");
      const url = URL.createObjectURL(blob);
      setBlobUrl(url);
      setStage("ready");
    } catch (e) {
      console.error("PDF generation failed:", e);
      // Restore DOM marker if error
      if (targetRef.current?.dataset.pdfRendering) {
        delete targetRef.current.dataset.pdfRendering;
      }
      setError((e as Error).message || "Unknown error");
      setStage("error");
    }
  }

  useEffect(() => {
    return () => {
      if (blobUrl) URL.revokeObjectURL(blobUrl);
    };
  }, [blobUrl]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && onClose) onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const percent = progress.total > 0 ? Math.round((progress.done / progress.total) * 100) : 0;

  return (
    <div
      className="no-print"
      style={{
        position: "fixed",
        inset: 0,
        background: "#1A1916",
        zIndex: 200,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          padding: "10px 18px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          background: "#1A1916",
          color: "#fffef9",
          borderBottom: "1px solid #3A3530",
        }}
      >
        <div style={{ fontSize: 14, fontWeight: 500, display: "flex", alignItems: "center", gap: 12 }}>
          <span>📄 {filename}</span>
          {stage === "ready" && (
            <span style={{ fontSize: 12, color: "#6FB57A" }}>✓ Sẵn sàng</span>
          )}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {stage === "ready" && blobUrl && (
            <a
              href={blobUrl}
              download={filename}
              style={{
                background: "#993C1D",
                color: "#fffef9",
                padding: "8px 16px",
                borderRadius: 4,
                textDecoration: "none",
                fontSize: 13,
                fontWeight: 600,
                fontFamily: "inherit",
              }}
            >
              ⬇ Tải xuống PDF
            </a>
          )}
          {onClose && (
            <button
              onClick={onClose}
              style={{
                background: "transparent",
                border: "1px solid #fffef9",
                color: "#fffef9",
                padding: "8px 14px",
                borderRadius: 4,
                cursor: "pointer",
                fontSize: 13,
                fontFamily: "inherit",
              }}
            >
              Đóng
            </button>
          )}
        </div>
      </div>

      <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
        {blobUrl && (
          <iframe
            src={blobUrl}
            title={filename}
            style={{ width: "100%", height: "100%", border: "none", background: "#3A3530" }}
          />
        )}

        {(stage === "waiting" || stage === "generating") && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "#1A1916",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 16,
              color: "#fffef9",
            }}
          >
            <div style={{ fontSize: 17, fontWeight: 500 }}>
              {stage === "waiting" ? "📚 Đang chuẩn bị dữ liệu báo cáo…" : "📄 Đang dựng PDF…"}
            </div>
            <div style={{ width: 360, height: 6, background: "rgba(255,254,249,0.15)", borderRadius: 3, overflow: "hidden" }}>
              <div
                style={{
                  width: stage === "waiting" ? "20%" : `${percent}%`,
                  height: "100%",
                  background: "#993C1D",
                  transition: "width 0.3s ease",
                }}
              />
            </div>
            <div style={{ fontSize: 12, color: "rgba(255,254,249,0.7)" }}>
              {stage === "waiting" && "Đang tải kiến thức + kiểm tra cache LLM…"}
              {stage === "generating" && progress.total > 0 && (
                <>Section {progress.done} / {progress.total} ({percent}%)</>
              )}
            </div>
            {stage === "generating" && (
              <div style={{ fontSize: 11, color: "rgba(255,254,249,0.5)", maxWidth: 480, textAlign: "center", lineHeight: 1.55, marginTop: 8 }}>
                Render từng section thành ảnh độc lập + đóng gói PDF. Viewport budget 800×1108px → A4 194×281mm.
              </div>
            )}
          </div>
        )}

        {stage === "error" && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "#1A1916",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 12,
              color: "#fffef9",
            }}
          >
            <div style={{ fontSize: 16, color: "#E08585" }}>⚠ Dựng PDF thất bại</div>
            <div style={{ fontSize: 12, color: "rgba(255,254,249,0.7)", maxWidth: 480, textAlign: "center" }}>
              {error}
            </div>
            <button
              onClick={() => {
                startedRef.current = false;
                setStage("waiting");
                setError(null);
                generate();
              }}
              style={{
                marginTop: 12,
                background: "#993C1D",
                color: "#fffef9",
                border: "none",
                padding: "8px 14px",
                borderRadius: 4,
                cursor: "pointer",
                fontSize: 13,
              }}
            >
              Thử lại
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
