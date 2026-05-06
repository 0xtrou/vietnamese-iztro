"use client";

import { useEffect } from "react";

/**
 * Toolbar trên đầu print page (chỉ hiện trên screen, ẩn khi in).
 * Cung cấp button "Tạo PDF binary" (preferred) + "In native (Cmd+P)" (fallback)
 * + "Đóng".
 */
export function PrintToolbar({
  title,
  estimatedPages,
  onClose,
  cacheStatus,
  onGeneratePDF,
  pdfReady,
}: {
  title: string;
  estimatedPages?: number;
  onClose?: () => void;
  cacheStatus?: { hit: number; total: number };
  onGeneratePDF?: () => void;
  pdfReady?: boolean;
}) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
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
        {onGeneratePDF && (
          <button onClick={onGeneratePDF} disabled={!pdfReady}>
            📄 Tạo PDF binary
          </button>
        )}
        <button className="secondary" onClick={() => window.print()}>
          🖨 In native (Cmd+P)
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
