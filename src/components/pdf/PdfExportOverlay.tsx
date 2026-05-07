"use client";

/**
 * Full-screen overlay shown when user triggers a PDF export.
 *
 * Phases:
 *  1. Builds the doc definition via buildFullReportDocDefinition / buildChartOnlyDocDefinition.
 *  2. Streams progress updates for cache-probe + chart-raster + builder-concat phases.
 *  3. Calls generatePdfBlob, hands a blob URL to an iframe.
 *  4. Shows Download + Close buttons; user can save or dismiss.
 *
 * Errors are caught and shown inline with a "Thử lại" button — caller stays
 * mounted so retry works without remounting the whole page.
 */

import { useEffect, useRef, useState } from "react";
import { useKnowledge } from "@/lib/knowledge-context";
import { useSettings } from "@/lib/settings-context";
import { generatePdfBlob } from "@/lib/pdf/runtime";
import { buildFullReportDocDefinition } from "@/lib/pdf/build-full-report";
import type { ChartRow } from "@/lib/actions/chart";

export type PdfExportKind = "full" | "chart-only";

interface Progress {
  phase: string;
  done: number;
  total: number;
}

interface Props {
  chart: ChartRow;
  kind: PdfExportKind;
  onClose: () => void;
}

const PDF_EXPORT_USER_ERROR = "Chưa tạo được tệp PDF lúc này. Bạn có thể thử lại sau ít phút.";

type Status =
  | { kind: "loading"; progress: Progress | null }
  | { kind: "ready"; blobUrl: string; filename: string }
  | { kind: "error"; message: string };

export function PdfExportOverlay({ chart, kind, onClose }: Props) {
  const { frame, layer } = useSettings();
  const { status: knStatus, index } = useKnowledge();
  const [state, setState] = useState<Status>({
    kind: "loading",
    progress: null,
  });
  const [retryKey, setRetryKey] = useState(0);
  const blobUrlRef = useRef<string | null>(null);

  // Build the PDF whenever knowledge is ready or retry is requested.
  useEffect(() => {
    let cancelled = false;
    if (kind === "full" && (knStatus !== "ready" || !index)) {
      // Wait for knowledge to load before starting full report.
      setState({
        kind: "loading",
        progress: {
          phase: knStatus === "error" ? "Chưa đọc được dữ liệu Tử Vi" : "Đang đọc dữ liệu Tử Vi",
          done: 0,
          total: 1,
        },
      });
      return;
    }

    setState({ kind: "loading", progress: null });

    (async () => {
      try {
        const docDef = await buildFullReportDocDefinition({
          chart,
          mode: kind === "full" ? "full" : "chart-only",
          // frame/layer/index chỉ dùng khi mode === "full" (cache probe)
          frame: kind === "full" ? frame : undefined,
          layer: kind === "full" ? layer : undefined,
          index: kind === "full" ? index! : undefined,
          onProgress: (step) => {
            if (cancelled) return;
            setState({ kind: "loading", progress: step });
          },
        });

        if (cancelled) return;
        setState({
          kind: "loading",
          progress: { phase: "Đang dựng tệp PDF", done: 1, total: 1 },
        });

        const blob = await generatePdfBlob(docDef);
        if (cancelled) return;

        // Revoke any previous blob URL.
        if (blobUrlRef.current) {
          URL.revokeObjectURL(blobUrlRef.current);
        }
        const url = URL.createObjectURL(blob);
        blobUrlRef.current = url;

        const safeName = (chart.input.name || "la-so")
          .toString()
          .normalize("NFKD")
          .replace(/[\s/\\]+/g, "-")
          .replace(/[^A-Za-z0-9\-]/g, "");
        const slug = safeName || "la-so";
        const filename =
          kind === "full"
            ? `la-so-${slug}-bao-cao-day-du.pdf`
            : `la-so-${slug}.pdf`;

        setState({ kind: "ready", blobUrl: url, filename });
      } catch (err) {
        if (cancelled) return;
        console.error("[PdfExportOverlay] build failed:", err);
        setState({ kind: "error", message: PDF_EXPORT_USER_ERROR });
      }
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chart.id, kind, knStatus, index, frame, layer, retryKey]);

  // Cleanup blob URL on unmount.
  useEffect(() => {
    return () => {
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current);
        blobUrlRef.current = null;
      }
    };
  }, []);

  // Escape key closes overlay.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Xuất tệp PDF"
      className="pdf-overlay"
    >
      <header className="pdf-overlay-header">
        <div className="pdf-overlay-title" style={{ fontFamily: "var(--serif)", fontSize: 18 }}>
          {kind === "full" ? "Tệp PDF luận giải đầy đủ" : "Tệp PDF lá số"} — {chart.input.name}
        </div>
        <button
          onClick={onClose}
          className="compact-action"
          style={{
            background: "transparent",
            color: "#F5EFE3",
            border: "1px solid rgba(245, 239, 227, 0.4)",
            borderRadius: 6,
            padding: "6px 14px",
            fontSize: 13,
            cursor: "pointer",
            fontFamily: "var(--sans)",
          }}
        >
          Đóng
        </button>
      </header>

      {state.kind === "loading" && (
        <LoadingPanel
          progress={state.progress}
          knowledgeStatus={knStatus}
        />
      )}

      {state.kind === "error" && (
        <ErrorPanel
          message={state.message}
          onRetry={() => setRetryKey((k) => k + 1)}
          onClose={onClose}
        />
      )}

      {state.kind === "ready" && (
        <ReadyPanel blobUrl={state.blobUrl} filename={state.filename} />
      )}
    </div>
  );
}

function LoadingPanel({
  progress,
  knowledgeStatus,
}: {
  progress: Progress | null;
  knowledgeStatus: string;
}) {
  const phase =
    progress?.phase ??
    (knowledgeStatus === "loading" ? "Đang đọc dữ liệu Tử Vi" : "Đang chuẩn bị tệp PDF");
  const pct =
    progress && progress.total > 0
      ? Math.round((progress.done / progress.total) * 100)
      : 0;
  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        color: "#F5EFE3",
        gap: 14,
        minWidth: 0,
      }}
    >
      <div
        style={{ fontFamily: "var(--serif)", fontSize: 22, textAlign: "center" }}
      >
        {phase}…
      </div>
      <div
        className="pdf-progress-bar"
        style={{
          height: 6,
          background: "rgba(245, 239, 227, 0.18)",
          borderRadius: 3,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${pct}%`,
            height: "100%",
            background: "#BA7517",
            transition: "width 220ms ease-out",
          }}
        />
      </div>
      {progress && progress.total > 1 && (
        <div
          style={{
            fontSize: 12,
            color: "rgba(245, 239, 227, 0.7)",
            fontFamily: "var(--sans)",
          }}
        >
          {progress.done} / {progress.total}
        </div>
      )}
      <div
        className="pdf-panel-copy"
        style={{
          fontSize: 11,
          color: "rgba(245, 239, 227, 0.55)",
          textAlign: "center",
          fontFamily: "var(--sans)",
        }}
      >
        Tệp PDF được tạo ngay trong trình duyệt này và chỉ dùng các luận giải sâu đã lưu trước đó.
      </div>
    </div>
  );
}

function ErrorPanel({
  message,
  onRetry,
  onClose,
}: {
  message: string;
  onRetry: () => void;
  onClose: () => void;
}) {
  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        color: "#F5EFE3",
        gap: 18,
        minWidth: 0,
      }}
    >
      <div
        style={{ fontFamily: "var(--serif)", fontSize: 22, textAlign: "center" }}
      >
        Chưa tạo được tệp PDF
      </div>
      <p
        style={{
          maxWidth: "min(600px, 100%)",
          margin: 0,
          padding: 14,
          background: "rgba(163, 45, 45, 0.18)",
          border: "1px solid rgba(163, 45, 45, 0.5)",
          borderRadius: 6,
          fontSize: 13,
          lineHeight: 1.6,
          color: "#F5EFE3",
          textAlign: "center",
          fontFamily: "var(--sans)",
        }}
      >
        {message}
      </p>
      <div className="pdf-error-actions">
        <button
          onClick={onRetry}
          className="compact-action"
          style={{
            background: "#BA7517",
            color: "#fff",
            border: "none",
            borderRadius: 6,
            padding: "8px 16px",
            fontSize: 13,
            cursor: "pointer",
            fontFamily: "var(--sans)",
            display: "inline-flex",
            alignItems: "center",
          }}
        >
          Thử lại
        </button>
        <button
          onClick={onClose}
          className="compact-action"
          style={{
            background: "transparent",
            color: "#F5EFE3",
            border: "1px solid rgba(245, 239, 227, 0.4)",
            borderRadius: 6,
            padding: "8px 16px",
            fontSize: 13,
            cursor: "pointer",
            fontFamily: "var(--sans)",
            display: "inline-flex",
            alignItems: "center",
          }}
        >
          Đóng
        </button>
      </div>
    </div>
  );
}

function ReadyPanel({
  blobUrl,
  filename,
}: {
  blobUrl: string;
  filename: string;
}) {
  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        gap: 12,
        minHeight: 0,
      }}
    >
      <div className="pdf-ready-toolbar" style={{ color: "#F5EFE3", minWidth: 0 }}>
        <a
          href={blobUrl}
          download={filename}
          className="compact-action"
          style={{
            background: "#BA7517",
            color: "#fff",
            textDecoration: "none",
            borderRadius: 6,
            padding: "8px 16px",
            fontSize: 13,
            fontFamily: "var(--sans)",
            display: "inline-flex",
            alignItems: "center",
          }}
        >
          Tải tệp PDF
        </a>
        <a
          href={blobUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="compact-action"
          style={{
            background: "transparent",
            color: "#F5EFE3",
            textDecoration: "underline",
            fontSize: 13,
            fontFamily: "var(--sans)",
            display: "inline-flex",
            alignItems: "center",
          }}
        >
          Mở tệp PDF ở cửa sổ mới
        </a>
        <span
          className="pdf-filename"
          style={{
            fontSize: 11,
            color: "rgba(245, 239, 227, 0.6)",
            fontFamily: "var(--sans)",
            marginLeft: "auto",
          }}
        >
          {filename}
        </span>
      </div>
      <iframe
        title="Xem trước tệp PDF"
        src={blobUrl}
        style={{
          flex: 1,
          width: "100%",
          border: "1px solid rgba(245, 239, 227, 0.2)",
          borderRadius: 6,
          background: "white",
          minHeight: 0,
        }}
      />
    </div>
  );
}
