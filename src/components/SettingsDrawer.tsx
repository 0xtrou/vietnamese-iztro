"use client";

/**
 * Settings drawer — toàn cục, áp dụng cho mọi LLM request luận giải.
 * Mở qua nút gear ở AppHeader.
 *
 * Bao gồm:
 *  - Khung diễn giải (frame): Bản chất / Bài học
 *  - Tầng đọc (layer): Tử Vi cổ điển / Biểu hiện đời thường / Cấu trúc tâm lý / Thiết kế linh hồn
 *  - Description từ DB cho mỗi lựa chọn
 */

import { useEffect } from "react";
import { useSettings } from "@/lib/settings-context";
import { useKnowledge } from "@/lib/knowledge-context";
import type { Frame, Layer } from "@/lib/interpretation/types";
import { Markdown } from "./Markdown";

const FRAMES: Frame[] = ["nature", "lesson"];
const LAYERS: Layer[] = ["tuvi", "truyenthong", "tamly", "tamlinh"];

export function SettingsDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { frame, layer, setFrame, setLayer } = useSettings();
  const { index } = useKnowledge();

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    if (open) {
      document.addEventListener("keydown", onKey);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  const frameRow = index?.frameByKey.get(frame);
  const layerRow = index?.layerFrameByCombo.get(`${frame}|${layer}`);

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0,0,0,0.4)",
          zIndex: 100,
          backdropFilter: "blur(2px)",
        }}
      />
      {/* Drawer */}
      <aside
        role="dialog"
        aria-label="Cài đặt luận giải"
        style={{
          position: "fixed",
          top: 0,
          right: 0,
          bottom: 0,
          width: "min(440px, 100vw)",
          background: "var(--paper)",
          borderLeft: "1px solid var(--line)",
          zIndex: 101,
          overflowY: "auto",
          boxShadow: "-8px 0 24px rgba(0,0,0,0.1)",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "16px 20px",
            borderBottom: "1px solid var(--line)",
            background: "var(--paper-deep)",
            position: "sticky",
            top: 0,
            zIndex: 1,
          }}
        >
          <div>
            <div className="label-eyebrow">Cài đặt</div>
            <div style={{ fontFamily: "var(--serif)", fontSize: 17, fontWeight: 500 }}>Cấu hình luận giải</div>
          </div>
          <button
            onClick={onClose}
            aria-label="Đóng"
            style={{
              background: "transparent",
              border: "1px solid var(--line)",
              color: "var(--ink-2)",
              width: 32,
              height: 32,
              borderRadius: 6,
              cursor: "pointer",
              fontSize: 16,
              lineHeight: 1,
            }}
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: "20px", display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ fontSize: 12, color: "var(--ink-faint)", lineHeight: 1.5, fontStyle: "italic" }}>
            Cấu hình áp dụng cho TẤT CẢ luận giải sâu trong ứng dụng — Cung Mệnh, Khía cạnh, Khung lá số, Đại Hạn / Lưu Niên / Tiểu Hạn.
          </div>

          {/* Khung */}
          <section style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div className="label-eyebrow">Khung diễn giải</div>
            <div
              role="group"
              style={{
                display: "flex",
                border: "1px solid var(--line)",
                borderRadius: 999,
                padding: 3,
                background: "var(--paper-deep)",
              }}
            >
              {FRAMES.map((f) => (
                <button
                  key={f}
                  onClick={() => setFrame(f)}
                  aria-pressed={frame === f}
                  style={{
                    flex: 1,
                    padding: "8px 14px",
                    border: "none",
                    borderRadius: 999,
                    background: frame === f ? "var(--accent)" : "transparent",
                    color: frame === f ? "var(--paper)" : "var(--ink-2)",
                    fontWeight: frame === f ? 600 : 500,
                    cursor: "pointer",
                    fontFamily: "inherit",
                    fontSize: 13,
                  }}
                >
                  {index?.frameByKey.get(f)?.vi_label ?? f}
                </button>
              ))}
            </div>
            {frameRow?.description && (
              <div
                className="md-inline"
                style={{
                  fontSize: 12,
                  color: "var(--ink-soft)",
                  lineHeight: 1.55,
                  paddingLeft: 4,
                }}
              >
                <Markdown text={frameRow.description} inline />
              </div>
            )}
          </section>

          {/* Layer */}
          <section style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div className="label-eyebrow">Tầng đọc</div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                background: "var(--paper-deep)",
                border: "1px solid var(--line)",
                borderRadius: 8,
                padding: 3,
                gap: 2,
              }}
            >
              {LAYERS.map((l) => {
                const lr = index?.layerFrameByCombo.get(`${frame}|${l}`);
                return (
                  <button
                    key={l}
                    onClick={() => setLayer(l)}
                    aria-pressed={layer === l}
                    style={{
                      background: layer === l ? "var(--ink)" : "transparent",
                      color: layer === l ? "var(--paper)" : "var(--ink-2)",
                      border: "none",
                      borderRadius: 6,
                      padding: "9px 12px",
                      fontSize: 13,
                      fontWeight: layer === l ? 600 : 500,
                      cursor: "pointer",
                      fontFamily: "inherit",
                      textAlign: "left",
                    }}
                  >
                    {lr?.vi_label ?? l}
                  </button>
                );
              })}
            </div>
            {layerRow?.description && (
              <div
                className="md-inline"
                style={{
                  fontSize: 12,
                  color: "var(--ink-faint)",
                  fontStyle: "italic",
                  lineHeight: 1.55,
                  paddingLeft: 4,
                }}
              >
                <Markdown text={layerRow.description} inline />
              </div>
            )}
          </section>

          <div
            style={{
              fontSize: 11,
              color: "var(--ink-faint)",
              lineHeight: 1.5,
              padding: "10px 12px",
              border: "1px dashed var(--rule)",
              borderRadius: 6,
              background: "var(--paper-deep)",
            }}
          >
            Cấu hình được lưu trên trình duyệt của bạn. Các luận giải đã tạo trước đó vẫn dùng lại được. Nếu cấu hình mới chưa có sẵn luận giải, bạn có thể bấm &quot;Luận giải&quot; để tạo mới.
          </div>
        </div>
      </aside>
    </>
  );
}

export function SettingsButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-label="Cài đặt"
      title="Cài đặt luận giải"
      style={{
        background: "transparent",
        border: "1px solid var(--line)",
        borderRadius: 6,
        padding: "6px 10px",
        fontSize: 14,
        color: "var(--ink-2)",
        cursor: "pointer",
        fontFamily: "var(--sans)",
        lineHeight: 1,
        minWidth: 32,
      }}
    >
      ⚙
    </button>
  );
}
