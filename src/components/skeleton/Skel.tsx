/**
 * Khối skeleton có shimmer (class .sk ở globals.css). Dùng để dựng skeleton KHỚP bố cục thật:
 * truyền đúng kích thước (px/%) của phần tử thật tương ứng.
 */
import type { CSSProperties } from "react";

export function Skel({ w = "100%", h = 14, r = 6, style }: { w?: number | string; h?: number | string; r?: number; style?: CSSProperties }) {
  return <span aria-hidden="true" className="sk" style={{ width: w, height: h, borderRadius: r, ...style }} />;
}

/** Vùng chờ cho trình đọc màn hình (skeleton thì aria-hidden). */
export function SkelRegion({ label, children, style }: { label: string; children: React.ReactNode; style?: CSSProperties }) {
  return (
    <div role="status" aria-live="polite" aria-busy="true" style={style}>
      <span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>{label}</span>
      {children}
    </div>
  );
}
