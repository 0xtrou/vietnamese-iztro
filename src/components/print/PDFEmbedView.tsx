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

      // Lấy children của print-page làm các "page" của PDF.
      // Mỗi top-level <section> = 1 page (có thể spawn multiple pages nếu content dài).
      const sections = Array.from(targetRef.current.children) as HTMLElement[];
      if (sections.length === 0) {
        // Fallback: render toàn bộ targetRef
        sections.push(targetRef.current);
      }

      setProgress({ done: 0, total: sections.length });

      // A4 dimensions in mm
      const pageW = orientation === "landscape" ? 297 : 210;
      const pageH = orientation === "landscape" ? 210 : 297;
      const margin = 8; // mm
      const contentW = pageW - margin * 2;
      const contentH = pageH - margin * 2;

      const pdf = new jsPDF({
        unit: "mm",
        format: "a4",
        orientation,
        compress: true,
      });

      const SCALE = 2; // upscale for sharpness; section ~297mm = ~600mm @ 2x scale ≈ 2300px → safe

      for (let i = 0; i < sections.length; i++) {
        const section = sections[i];
        if (!section) continue;

        // Render section to canvas
        const canvas = await html2canvas(section, {
          scale: SCALE,
          useCORS: true,
          logging: false,
          backgroundColor: "#fffef9",
          // Force trở về screen-paint để CSS @media screen apply (bao gồm
          // các rule ngũ hành color, mutagen color, v.v.)
          windowWidth: section.offsetWidth || pageW * 3.78, // mm to px
        });

        const imgData = canvas.toDataURL("image/jpeg", 0.92);

        // Tính scale để fit width content area, có thể cao hơn 1 trang → split
        const imgWmm = contentW;
        const imgHmm = (canvas.height / canvas.width) * contentW;

        if (imgHmm <= contentH) {
          // Fit 1 page
          if (i > 0) pdf.addPage();
          pdf.addImage(imgData, "JPEG", margin, margin, imgWmm, imgHmm, undefined, "FAST");
        } else {
          // Section dài hơn 1 page → split image bằng cách dịch y offset
          let y = 0;
          const pageHpx = (contentH / contentW) * canvas.width; // h px tương ứng 1 page
          while (y < canvas.height) {
            if (i > 0 || y > 0) pdf.addPage();
            // Crop canvas slice
            const sliceCanvas = document.createElement("canvas");
            sliceCanvas.width = canvas.width;
            sliceCanvas.height = Math.min(pageHpx, canvas.height - y);
            const ctx = sliceCanvas.getContext("2d");
            if (!ctx) break;
            ctx.fillStyle = "#fffef9";
            ctx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
            ctx.drawImage(
              canvas,
              0, y, canvas.width, sliceCanvas.height,
              0, 0, canvas.width, sliceCanvas.height,
            );
            const sliceData = sliceCanvas.toDataURL("image/jpeg", 0.92);
            const sliceHmm = (sliceCanvas.height / sliceCanvas.width) * contentW;
            pdf.addImage(sliceData, "JPEG", margin, margin, contentW, sliceHmm, undefined, "FAST");
            y += pageHpx;
          }
        }

        setProgress({ done: i + 1, total: sections.length });
      }

      const blob = pdf.output("blob");
      const url = URL.createObjectURL(blob);
      setBlobUrl(url);
      setStage("ready");
    } catch (e) {
      console.error("PDF generation failed:", e);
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
                <>Trang {progress.done} / {progress.total} ({percent}%)</>
              )}
            </div>
            {stage === "generating" && (
              <div style={{ fontSize: 11, color: "rgba(255,254,249,0.5)", maxWidth: 480, textAlign: "center", lineHeight: 1.55, marginTop: 8 }}>
                Render từng section thành ảnh + đóng gói PDF. Vietnamese fonts giữ qua canvas.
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
