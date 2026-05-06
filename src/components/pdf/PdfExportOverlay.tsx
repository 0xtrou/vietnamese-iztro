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
import {
  buildFullReportDocDefinition,
  buildChartOnlyDocDefinition,
} from "@/lib/pdf/build-full-report";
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
          phase: knStatus === "error" ? "Lỗi tải kiến thức" : "Đang tải kiến thức",
          done: 0,
          total: 1,
        },
      });
      return;
    }

    setState({ kind: "loading", progress: null });

    (async () => {
      try {
        let docDef;
        if (kind === "full") {
          docDef = await buildFullReportDocDefinition({
            chart,
            frame,
            layer,
            index: index!,
            onProgress: (step) => {
              if (cancelled) return;
              setState({ kind: "loading", progress: step });
            },
          });
        } else {
          setState({
            kind: "loading",
            progress: { phase: "Đang vẽ lá số", done: 0, total: 1 },
          });
          docDef = await buildChartOnlyDocDefinition({ chart });
        }

        if (cancelled) return;
        setState({
          kind: "loading",
          progress: { phase: "Đang dựng PDF", done: 1, total: 1 },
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
        const message =
          err instanceof Error ? err.message : "Lỗi không xác định";
        console.error("[PdfExportOverlay] build failed:", err);
        setState({ kind: "error", message });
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
      aria-label="Xuất PDF"
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(15, 13, 10, 0.78)",
        zIndex: 1000,
        display: "flex",
        flexDirection: "column",
        padding: 24,
      }}
    >
      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 16,
          color: "#F5EFE3",
        }}
      >
        <div style={{ fontFamily: "var(--serif)", fontSize: 18 }}>
          {kind === "full" ? "Báo cáo đầy đủ" : "Lá số"} — {chart.input.name}
        </div>
        <button
          onClick={onClose}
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
    (knowledgeStatus === "loading" ? "Đang tải kiến thức" : "Đang chuẩn bị");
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
      }}
    >
      <div
        style={{ fontFamily: "var(--serif)", fontSize: 22, textAlign: "center" }}
      >
        {phase}…
      </div>
      <div
        style={{
          width: 320,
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
        style={{
          fontSize: 11,
          color: "rgba(245, 239, 227, 0.55)",
          maxWidth: 360,
          textAlign: "center",
          fontFamily: "var(--sans)",
        }}
      >
        Quá trình này chỉ chạy ở trình duyệt — không tải gì lên server ngoài
        các yêu cầu cache LLM đã lưu.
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
      }}
    >
      <div
        style={{ fontFamily: "var(--serif)", fontSize: 22, textAlign: "center" }}
      >
        Có lỗi khi tạo PDF
      </div>
      <pre
        style={{
          maxWidth: 600,
          padding: 14,
          background: "rgba(163, 45, 45, 0.18)",
          border: "1px solid rgba(163, 45, 45, 0.5)",
          borderRadius: 6,
          fontSize: 12,
          color: "#F5EFE3",
          whiteSpace: "pre-wrap",
          wordBreak: "break-word",
          fontFamily: "var(--mono, monospace)",
        }}
      >
        {message}
      </pre>
      <div style={{ display: "flex", gap: 12 }}>
        <button
          onClick={onRetry}
          style={{
            background: "#BA7517",
            color: "#fff",
            border: "none",
            borderRadius: 6,
            padding: "8px 16px",
            fontSize: 13,
            cursor: "pointer",
            fontFamily: "var(--sans)",
          }}
        >
          Thử lại
        </button>
        <button
          onClick={onClose}
          style={{
            background: "transparent",
            color: "#F5EFE3",
            border: "1px solid rgba(245, 239, 227, 0.4)",
            borderRadius: 6,
            padding: "8px 16px",
            fontSize: 13,
            cursor: "pointer",
            fontFamily: "var(--sans)",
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
      <div
        style={{
          display: "flex",
          gap: 12,
          alignItems: "center",
          color: "#F5EFE3",
        }}
      >
        <a
          href={blobUrl}
          download={filename}
          style={{
            background: "#BA7517",
            color: "#fff",
            textDecoration: "none",
            borderRadius: 6,
            padding: "8px 16px",
            fontSize: 13,
            fontFamily: "var(--sans)",
          }}
        >
          ⬇︎ Tải xuống PDF
        </a>
        <a
          href={blobUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            background: "transparent",
            color: "#F5EFE3",
            textDecoration: "underline",
            fontSize: 13,
            fontFamily: "var(--sans)",
          }}
        >
          Mở trong tab mới
        </a>
        <span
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
        title="PDF preview"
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
