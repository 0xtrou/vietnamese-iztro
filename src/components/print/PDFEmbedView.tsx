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
      const { default: jsPDF } = await import("jspdf");

      const pageW = orientation === "landscape" ? 297 : 210;
      const margin = 8;
      const contentW = pageW - margin * 2;

      const pdf = new jsPDF({
        unit: "mm",
        format: "a4",
        orientation,
        compress: true,
        putOnlyUsedFonts: true,
      });

      // ── Load Vietnamese-supporting TTF font + register vào VFS ──
      // jsPDF.html() autoPaging:"text" cần TTF embed (woff/woff2 không support).
      // Roboto TTF self-host trong /public/fonts/ — Vietnamese subset đầy đủ.
      setProgress({ done: 0, total: 100 });

      async function fetchAsBase64(url: string): Promise<string> {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`Font fetch ${url} failed: ${res.status}`);
        const buf = await res.arrayBuffer();
        const bytes = new Uint8Array(buf);
        let bin = "";
        const CHUNK = 0x8000;
        for (let i = 0; i < bytes.byteLength; i += CHUNK) {
          bin += String.fromCharCode.apply(null, Array.from(bytes.subarray(i, i + CHUNK)));
        }
        return btoa(bin);
      }

      const [regular, bold] = await Promise.all([
        fetchAsBase64("/fonts/Roboto-Regular-v2.ttf"),
        fetchAsBase64("/fonts/Roboto-Bold-v2.ttf"),
      ]);

      pdf.addFileToVFS("Roboto-Regular.ttf", regular);
      pdf.addFont("Roboto-Regular.ttf", "Roboto", "normal");
      pdf.addFileToVFS("Roboto-Bold.ttf", bold);
      pdf.addFont("Roboto-Bold.ttf", "Roboto", "bold");
      pdf.setFont("Roboto", "normal");

      // Wait for browser to load Roboto from CSS @font-face. document.fonts.ready
      // resolves khi all loaded fonts done, NHƯNG layout có thể chưa reflow với Roboto.
      // Explicit load + force reflow để CSS measurements khớp jsPDF Roboto VFS metrics.
      if (typeof document !== "undefined" && document.fonts) {
        await Promise.all([
          document.fonts.load("400 9pt Roboto"),
          document.fonts.load("700 9pt Roboto"),
          document.fonts.load("400 14pt Roboto"),
          document.fonts.load("700 14pt Roboto"),
        ]);
        await document.fonts.ready;
        // Force layout reflow + paint với new font — getBoundingClientRect dùng
        // measurements mới nhất.
        targetRef.current.getBoundingClientRect();
        await new Promise((r) => requestAnimationFrame(() => r(null)));
        await new Promise((r) => requestAnimationFrame(() => r(null)));
      }

      // ── Pseudo progress ──
      const startTime = Date.now();
      const progressTimer = setInterval(() => {
        const elapsed = Date.now() - startTime;
        const fakePct = Math.min(95, Math.round((elapsed / 60000) * 95));
        setProgress({ done: fakePct, total: 100 });
      }, 300);

      // Disable @media screen "paper sheet" presentation while jsPDF.html measures
      // layout — nếu không, mỗi section bị ép 210mm × 297mm, lệch khỏi viewport
      // 800px của targetRef → autoPaging chia loạn / text positioned offscreen.
      targetRef.current.dataset.pdfRendering = "true";

      // Pre-rasterize phức tạp layouts (chart-grid, legend) → <img> để autoPaging:"text"
      // không phải xử lý CSS grid + positioning. Mỗi <img> được autoPaging treat như
      // 1 block đơn giản, render đúng vị trí.
      const rasterizedReplacements: { original: HTMLElement; placeholder: HTMLImageElement }[] = [];
      const { default: html2canvas } = await import("html2canvas");

      const complexElements = Array.from(
        targetRef.current.querySelectorAll<HTMLElement>(".chart-grid")
      );
      for (const el of complexElements) {
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) continue;
        const canvas = await html2canvas(el, {
          scale: 2,
          useCORS: true,
          logging: false,
          backgroundColor: null,
        });
        const dataUrl = canvas.toDataURL("image/png");
        const img = document.createElement("img");
        img.src = dataUrl;
        img.style.width = `${rect.width}px`;
        img.style.height = `${rect.height}px`;
        img.style.display = "block";
        img.style.margin = "0 auto 4mm";
        el.parentElement?.replaceChild(img, el);
        rasterizedReplacements.push({ original: el, placeholder: img });
      }

      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await (pdf.html as any)(targetRef.current, {
          x: margin,
          y: margin,
          width: contentW,
          windowWidth: orientation === "landscape" ? 1124 : 800,  // viewport budget = contentW(mm) / 0.25 mm/px
          autoPaging: "text",
          margin: [margin, margin, margin + 3, margin],
          html2canvas: {
            scale: 1,
            useCORS: true,
            logging: false,
            letterRendering: true,
          },
        });
      } finally {
        clearInterval(progressTimer);
        // Restore DOM — img placeholders → original chart-grid elements
        for (const { original, placeholder } of rasterizedReplacements) {
          placeholder.parentElement?.replaceChild(original, placeholder);
        }
        delete targetRef.current.dataset.pdfRendering;
      }

      setProgress({ done: 100, total: 100 });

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
