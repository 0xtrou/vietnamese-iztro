"use client";

/**
 * Thanh mỏng ở đáy màn hình điện thoại (thay ngăn kéo "Luận cung" cũ): tên cung đang chọn, sao chính
 * và nút "Xem luận giải cung →" sang trang cung. Nằm ngay trên tab bar dưới của AppNav (<=767px).
 */
import { useMedia } from "./use-layout-mode";
import { starColor } from "./MapCell";

/** Chiều cao thanh (để trang chừa chỗ ở đáy). */
export const PALACE_BAR_PX = 76;

export function PalaceBar({
  name,
  meta,
  stars,
  onOpen,
}: {
  name: string;
  meta: string;
  stars: { name: string; brightness: string | null }[];
  onOpen: () => void;
}) {
  const hasTabbar = useMedia("(max-width: 767px)");
  return (
    <section
      aria-label="Cung đang chọn"
      style={{
        position: "fixed", left: 0, right: 0, zIndex: 30,
        bottom: hasTabbar ? "calc(56px + env(safe-area-inset-bottom))" : 0,
        minHeight: PALACE_BAR_PX, boxSizing: "border-box",
        background: "var(--paper-raised)", borderTop: "1px solid var(--rule)", boxShadow: "0 -6px 20px rgba(0,0,0,0.10)",
        display: "flex", alignItems: "center", gap: 12, padding: "10px 16px", fontFamily: "var(--sans)", color: "var(--ink)",
      }}
    >
      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
        <span style={{ display: "flex", alignItems: "baseline", gap: 8, minWidth: 0 }}>
          <span style={{ fontFamily: "var(--serif)", fontSize: 19, fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{name}</span>
          <span style={{ fontSize: 12, color: "var(--ink-soft)", whiteSpace: "nowrap" }}>{meta}</span>
        </span>
        <span style={{ fontSize: 13, color: "var(--ink-soft)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {stars.length === 0
            ? "Cung không có chính tinh"
            : stars.map((s, i) => (
                <span key={s.name}>
                  {i > 0 && " · "}
                  <strong style={{ color: starColor(s.name) }}>{s.name}</strong>
                  {s.brightness ? ` ${s.brightness}` : ""}
                </span>
              ))}
        </span>
      </div>
      <button
        type="button"
        onClick={onOpen}
        style={{
          flexShrink: 0, minHeight: 44, padding: "0 14px", borderRadius: 8, border: "none", background: "var(--accent)",
          color: "#FFF8EE", fontFamily: "var(--sans)", fontSize: 14, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap",
        }}
      >
        Xem luận giải →
      </button>
    </section>
  );
}
