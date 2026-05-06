"use client";

/**
 * PDF Embed View — auto-generate PDF binary từ element ref khi `ready`,
 * show iframe full-screen với chỉ Download + Đóng button.
 *
 * Single-step UX:
 *  - User vào print route
 *  - Component mount + targetRef sẵn sàng → auto-trigger generation
 *  - Loading overlay với progress
 *  - Khi xong → iframe blob URL fullscreen + Download button
 */

import { useEffect, useRef, useState } from "react";

type Stage = "waiting" | "generating" | "ready" | "error";

interface PDFEmbedViewProps {
  /** Tham chiếu DOM element cần render thành PDF */
  targetRef: React.RefObject<HTMLElement>;
  /** Tên file PDF khi download */
  filename: string;
  /** Chế độ trang */
  orientation?: "portrait" | "landscape";
  /** Khi nào sẵn sàng generate (vd: cache đã probe xong). Default true. */
  ready?: boolean;
  /** Callback khi user đóng */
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
  const [progress, setProgress] = useState(0);
  const startedRef = useRef(false);

  // Auto-trigger khi ready chuyển sang true
  useEffect(() => {
    if (!ready) return;
    if (startedRef.current) return;
    if (!targetRef.current) {
      // Đợi 1 tick cho ref attach
      const t = setTimeout(() => {
        if (targetRef.current && !startedRef.current) {
          startedRef.current = true;
          generatePDF();
        }
      }, 100);
      return () => clearTimeout(t);
    }
    startedRef.current = true;
    generatePDF();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  async function generatePDF() {
    if (!targetRef.current) {
      setError("Không tìm thấy nội dung để dựng PDF.");
      setStage("error");
      return;
    }
    setStage("generating");
    setProgress(0);

    try {
      const html2pdf = (await import("html2pdf.js")).default;
      const opts = {
        margin: [10, 10, 12, 10] as [number, number, number, number],
        filename,
        image: { type: "jpeg" as const, quality: 0.92 },
        html2canvas: {
          scale: 1.5,
          useCORS: true,
          logging: false,
          backgroundColor: "#fffef9",
        },
        jsPDF: {
          unit: "mm" as const,
          format: "a4" as const,
          orientation,
          compress: true,
        },
        pagebreak: { mode: ["css", "legacy"] as ("css" | "legacy")[] },
      };

      // Progress simulation
      const startTime = Date.now();
      const progressTimer = setInterval(() => {
        const elapsed = Date.now() - startTime;
        const fakePct = Math.min(92, Math.round((elapsed / 30000) * 92));
        setProgress(fakePct);
      }, 200);

      const blob = await html2pdf()
        .from(targetRef.current!)
        .set(opts)
        .toPdf()
        .output("blob");

      clearInterval(progressTimer);

      const url = URL.createObjectURL(blob as Blob);
      setBlobUrl(url);
      setProgress(100);
      setStage("ready");
    } catch (e) {
      setError((e as Error).message);
      setStage("error");
    }
  }

  // Cleanup blob khi unmount
  useEffect(() => {
    return () => {
      if (blobUrl) URL.revokeObjectURL(blobUrl);
    };
  }, [blobUrl]);

  // ESC để close
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && onClose) onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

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
      {/* Top toolbar — chỉ Download + Đóng */}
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

      {/* Body — luôn show iframe nếu có blob, overlay loading nếu chưa */}
      <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
        {blobUrl && (
          <iframe
            src={blobUrl}
            title={filename}
            style={{
              width: "100%",
              height: "100%",
              border: "none",
              background: "#3A3530",
            }}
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
                  width: stage === "waiting" ? "20%" : `${progress}%`,
                  height: "100%",
                  background: "#993C1D",
                  transition: "width 0.3s ease",
                }}
              />
            </div>
            <div style={{ fontSize: 12, color: "rgba(255,254,249,0.7)" }}>
              {stage === "waiting" && "Đang tải kiến thức + kiểm tra cache LLM…"}
              {stage === "generating" && `${progress}% — báo cáo dài có thể mất 30-90 giây`}
            </div>
            {stage === "generating" && (
              <div style={{ fontSize: 11, color: "rgba(255,254,249,0.5)", maxWidth: 480, textAlign: "center", lineHeight: 1.55, marginTop: 8 }}>
                Trình duyệt rasterize từng trang thành ảnh + đóng gói thành file PDF.
                Vietnamese fonts giữ nguyên qua canvas.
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
                generatePDF();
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
