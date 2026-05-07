"use client";

/**
 * Banner top — hiện tuỳ chỉnh luận giải đang áp dụng (frame + layer).
 * Render full-width ngay dưới AppHeader.
 *
 * Ẩn nếu chưa load knowledge index. Click vào banner → mở Settings drawer
 * thông qua custom event "tuvi:open-settings".
 */

import { useSettings } from "@/lib/settings-context";
import { useKnowledge } from "@/lib/knowledge-context";

export function ActiveSettingsBanner() {
  const { frame, layer } = useSettings();
  const { index } = useKnowledge();

  if (!index) return null;

  const frameLabel = index.frameByKey.get(frame)?.vi_label ?? frame;
  const layerLabel = index.layerFrameByCombo.get(`${frame}|${layer}`)?.vi_label ?? layer;

  function openSettings() {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("tuvi:open-settings"));
    }
  }

  return (
    <button
      onClick={openSettings}
      style={{
        width: "100%",
        background: "var(--paper-deep)",
        borderBottom: "1px solid var(--rule)",
        borderTop: "none",
        borderLeft: "none",
        borderRight: "none",
        padding: "8px 24px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        flexWrap: "wrap",
        fontSize: 12,
        color: "var(--ink-faint)",
        cursor: "pointer",
        fontFamily: "inherit",
        lineHeight: 1.5,
        transition: "background 0.15s",
      }}
      onMouseEnter={(e) => { e.currentTarget.style.background = "var(--paper)"; }}
      onMouseLeave={(e) => { e.currentTarget.style.background = "var(--paper-deep)"; }}
      title="Chọn để đổi cách luận giải"
    >
      <span style={{ textTransform: "uppercase", letterSpacing: 0.6, fontSize: 10 }}>
        Cách luận giải đang dùng
      </span>
      <span style={{ color: "var(--ink-2)", fontWeight: 600, fontSize: 13 }}>{frameLabel}</span>
      <span style={{ color: "var(--ink-faint)" }}>·</span>
      <span style={{ color: "var(--ink-2)", fontWeight: 600, fontSize: 13 }}>{layerLabel}</span>
      <span style={{ color: "var(--ink-faint)", fontStyle: "italic", marginLeft: 4 }}>
        — chọn để đổi cách luận giải
      </span>
    </button>
  );
}
