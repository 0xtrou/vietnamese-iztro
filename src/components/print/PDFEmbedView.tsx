"use client";

/**
 * PDF Embed View — generate PDF binary in browser from element ref,
 * display embedded iframe (blob URL) so user sees exactly what they'll download.
 *
 * Stack: html2pdf.js (jsPDF + html2canvas under the hood).
 * Rendering pipeline:
 *  1. Element ref → html2canvas (rasterize) → image
 *  2. Image → jsPDF → PDF blob
 *  3. URL.createObjectURL(blob) → iframe src
 *  4. Download button = anchor with `download` attr pointing to blob URL
 *
 * KHÔNG dùng Cmd+P — generate PDF programmatically.
 */

import { useEffect, useRef, useState } from "react";

type Stage = "idle" | "generating" | "ready" | "error";

interface PDFEmbedViewProps {
  /** Tham chiếu DOM element cần render thành PDF */
  targetRef: React.RefObject<HTMLElement>;
  /** Tên file PDF khi download */
  filename: string;
  /** Chế độ trang: portrait | landscape */
  orientation?: "portrait" | "landscape";
  /** Trigger generate ngay khi ready (sau khi user click button) */
  triggerKey?: number;
  /** Callback khi PDF ready (caller có thể disable spinner overlay) */
  onReady?: () => void;
}

export function PDFEmbedView({
  targetRef,
  filename,
  orientation = "portrait",
  triggerKey = 0,
  onReady,
}: PDFEmbedViewProps) {
  const [stage, setStage] = useState<Stage>("idle");
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const lastTriggerRef = useRef<number>(-1);

  useEffect(() => {
    if (triggerKey === lastTriggerRef.current) return;
    lastTriggerRef.current = triggerKey;
    if (triggerKey === 0) return; // chưa trigger
    if (!targetRef.current) {
      setError("Không tìm thấy nội dung để dựng PDF.");
      setStage("error");
      return;
    }
    let cancelled = false;
    (async () => {
      setStage("generating");
      setProgress(0);
      try {
        const html2pdf = (await import("html2pdf.js")).default;

        // Tính dimensions A4
        const opts = {
          margin: [10, 10, 12, 10] as [number, number, number, number], // mm
          filename,
          image: { type: "jpeg" as const, quality: 0.92 },
          html2canvas: {
            scale: 1.5, // 1.5x resolution — balance file size vs sharpness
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
          pagebreak: {
            mode: ["css", "legacy"] as ("css" | "legacy")[],
          },
        };

        // Progress simulation (html2pdf không expose realtime progress).
        // Tăng dần đến 90% theo thời gian, đến 100% khi blob ready.
        const startTime = Date.now();
        const progressTimer = setInterval(() => {
          if (cancelled) return clearInterval(progressTimer);
          const elapsed = Date.now() - startTime;
          // Tăng tới 90% trong ~30s đầu
          const fakePct = Math.min(90, Math.round((elapsed / 30000) * 90));
          setProgress(fakePct);
        }, 200);

        const blob = await html2pdf()
          .from(targetRef.current!)
          .set(opts)
          .toPdf()
          .output("blob");

        clearInterval(progressTimer);

        if (cancelled) return;
        const url = URL.createObjectURL(blob as Blob);
        setBlobUrl(url);
        setProgress(100);
        setStage("ready");
        onReady?.();
      } catch (e) {
        if (cancelled) return;
        setError((e as Error).message);
        setStage("error");
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [triggerKey, filename, orientation]);

  // Cleanup blob URL khi unmount
  useEffect(() => {
    return () => {
      if (blobUrl) URL.revokeObjectURL(blobUrl);
    };
  }, [blobUrl]);

  if (stage === "idle") return null;

  return (
    <div
      className="no-print"
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(20, 18, 16, 0.95)",
        zIndex: 200,
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Top toolbar */}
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
        <div style={{ fontSize: 14, fontWeight: 500 }}>
          📄 {filename}
          {stage === "generating" && (
            <span style={{ marginLeft: 14, fontSize: 12, color: "rgba(255,254,249,0.7)" }}>
              <span className="synth-spinner" style={{ marginRight: 8, verticalAlign: "middle" }} />
              Đang dựng PDF… {progress}%
            </span>
          )}
          {stage === "ready" && (
            <span style={{ marginLeft: 14, fontSize: 12, color: "#6FB57A" }}>
              ✓ Sẵn sàng — xem trước hoặc tải xuống
            </span>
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
                padding: "8px 14px",
                borderRadius: 4,
                textDecoration: "none",
                fontSize: 13,
                fontFamily: "inherit",
              }}
            >
              ⬇ Tải xuống
            </a>
          )}
          <button
            onClick={() => {
              if (blobUrl) URL.revokeObjectURL(blobUrl);
              setBlobUrl(null);
              setStage("idle");
              setError(null);
              setProgress(0);
            }}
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
        </div>
      </div>

      {/* Body */}
      <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
        {stage === "generating" && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", color: "#fffef9", gap: 14 }}>
            <div style={{ fontSize: 16 }}>📚 Đang dựng PDF binary…</div>
            <div style={{ width: 320, height: 6, background: "rgba(255,254,249,0.15)", borderRadius: 3, overflow: "hidden" }}>
              <div
                style={{
                  width: `${progress}%`,
                  height: "100%",
                  background: "#993C1D",
                  transition: "width 0.3s ease",
                }}
              />
            </div>
            <div style={{ fontSize: 12, color: "rgba(255,254,249,0.7)", maxWidth: 480, textAlign: "center", lineHeight: 1.5 }}>
              Báo cáo dài có thể mất 30-90 giây để dựng. Trình duyệt rasterize từng trang
              thành ảnh + đóng gói thành file PDF, font Việt được giữ qua canvas.
            </div>
          </div>
        )}

        {stage === "error" && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", color: "#fffef9", gap: 12 }}>
            <div style={{ fontSize: 16, color: "#E08585" }}>⚠ Dựng PDF thất bại</div>
            <div style={{ fontSize: 12, color: "rgba(255,254,249,0.7)", maxWidth: 480, textAlign: "center" }}>
              {error}
            </div>
          </div>
        )}

        {stage === "ready" && blobUrl && (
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
      </div>
    </div>
  );
}
