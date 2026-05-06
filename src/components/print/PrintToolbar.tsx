"use client";

import { useEffect } from "react";

/**
 * Toolbar trên đầu print page (chỉ hiện trên screen, ẩn khi in).
 * Cung cấp button "In ngay (Cmd+P)" và "Đóng".
 */
export function PrintToolbar({
  title,
  estimatedPages,
  onClose,
  cacheStatus,
}: {
  title: string;
  estimatedPages?: number;
  onClose?: () => void;
  cacheStatus?: { hit: number; total: number };
}) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "p") {
        // Browser handles native — just don't block
      }
      if (e.key === "Escape" && onClose) onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="print-toolbar">
      <div>
        <strong>{title}</strong>
        {estimatedPages != null && (
          <span className="info" style={{ marginLeft: 12 }}>
            ~{estimatedPages} trang
          </span>
        )}
        {cacheStatus && (
          <span className="info" style={{ marginLeft: 12 }}>
            Luận giải LLM cached: {cacheStatus.hit}/{cacheStatus.total}
          </span>
        )}
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <button onClick={() => window.print()}>
          🖨 In · Cmd+P
        </button>
        {onClose && (
          <button className="secondary" onClick={onClose}>
            Đóng
          </button>
        )}
      </div>
    </div>
  );
}
