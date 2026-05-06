"use client";

/**
 * Loading overlay khi đang probe cache + chuẩn bị báo cáo PDF.
 * Hiển thị progress bar + status realtime.
 */

interface ProbeItem {
  label: string;
  status: "pending" | "hit" | "miss";
}

export function PrintLoadingOverlay({
  stage,
  progress,
  items,
  estimatedPages,
}: {
  stage: "loading-knowledge" | "probing" | "rendering" | "done";
  progress: { done: number; total: number };
  items?: ProbeItem[];
  estimatedPages?: number;
}) {
  const percent = progress.total > 0 ? Math.round((progress.done / progress.total) * 100) : 0;

  const stageLabel = {
    "loading-knowledge": "Đang tải kiến thức Tử Vi từ kho dữ liệu…",
    "probing": "Đang kiểm tra luận giải LLM đã lưu…",
    "rendering": "Đang dựng báo cáo…",
    "done": "Sẵn sàng in",
  }[stage];

  const groupedByStatus = items?.reduce(
    (acc, it) => {
      acc[it.status] = (acc[it.status] ?? 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );

  return (
    <div
      className="no-print"
      style={{
        position: "fixed",
        inset: 0,
        background: "var(--paper)",
        zIndex: 200,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
      }}
    >
      <div style={{ maxWidth: 540, width: "100%", textAlign: "center" }}>
        <div
          style={{
            fontFamily: "var(--serif)",
            fontSize: 24,
            fontWeight: 500,
            color: "var(--ink)",
            marginBottom: 8,
          }}
        >
          📚 Đang chuẩn bị báo cáo PDF
        </div>
        <div
          style={{
            fontSize: 13,
            color: "var(--ink-faint)",
            fontStyle: "italic",
            marginBottom: 24,
          }}
        >
          Báo cáo đầy đủ ~120-180 trang. Chỉ mất vài giây để chuẩn bị.
        </div>

        {/* Stage indicator */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            marginBottom: 20,
          }}
        >
          {stage !== "done" && <span className="synth-spinner synth-spinner-lg" />}
          {stage === "done" && (
            <span style={{ fontSize: 22, color: "#3B6D11" }}>✓</span>
          )}
          <span style={{ fontSize: 14, color: "var(--ink-2)", fontWeight: 500 }}>
            {stageLabel}
          </span>
        </div>

        {/* Progress bar */}
        {progress.total > 0 && (
          <>
            <div
              style={{
                width: "100%",
                height: 6,
                background: "var(--rule)",
                borderRadius: 3,
                overflow: "hidden",
                marginBottom: 8,
              }}
            >
              <div
                style={{
                  height: "100%",
                  width: `${percent}%`,
                  background: stage === "done" ? "#3B6D11" : "var(--accent)",
                  transition: "width 0.2s ease",
                }}
              />
            </div>
            <div style={{ fontSize: 11, color: "var(--ink-faint)", marginBottom: 18 }}>
              {progress.done}/{progress.total} ({percent}%)
              {groupedByStatus && (
                <>
                  {" · "}
                  <span style={{ color: "#3B6D11" }}>{groupedByStatus.hit ?? 0} đã có cache</span>
                  {" · "}
                  <span style={{ color: "var(--ink-faint)" }}>{groupedByStatus.miss ?? 0} cache miss</span>
                </>
              )}
            </div>
          </>
        )}

        {/* Item list (compact) */}
        {items && items.length > 0 && stage === "probing" && (
          <div
            style={{
              maxHeight: 200,
              overflowY: "auto",
              background: "var(--paper-deep)",
              border: "1px solid var(--rule)",
              borderRadius: 6,
              padding: "8px 12px",
              fontSize: 11,
              color: "var(--ink-faint)",
              textAlign: "left",
              lineHeight: 1.6,
              fontFamily: "ui-monospace, monospace",
            }}
          >
            {items.slice(-12).map((it, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span
                  style={{
                    color:
                      it.status === "hit" ? "#3B6D11" :
                      it.status === "miss" ? "var(--ink-faint)" :
                      "var(--accent)",
                    minWidth: 14,
                  }}
                >
                  {it.status === "hit" ? "✓" : it.status === "miss" ? "—" : "…"}
                </span>
                <span style={{ flex: 1 }}>{it.label}</span>
              </div>
            ))}
          </div>
        )}

        {stage === "done" && estimatedPages != null && (
          <div
            style={{
              marginTop: 18,
              fontSize: 13,
              color: "var(--ink-2)",
              padding: "12px 16px",
              background: "var(--paper-deep)",
              border: "1px solid var(--rule)",
              borderRadius: 8,
            }}
          >
            <div style={{ fontWeight: 500 }}>~{estimatedPages} trang</div>
            <div style={{ fontSize: 11, color: "var(--ink-faint)", marginTop: 4 }}>
              Bấm <strong>Cmd+P</strong> (hoặc dùng nút In ở thanh công cụ) → Save as PDF.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
