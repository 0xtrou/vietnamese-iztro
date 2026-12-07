"use client";
import { withBase } from "@/lib/base-path";

/** Lỗi ở chính root layout — phải tự render <html>. Giữ tối giản, không phụ thuộc provider. */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="vi">
      <head>
        <meta name="robots" content="noindex, nofollow" />
        <title>Có lỗi xảy ra</title>
      </head>
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", background: "#F5EFE0", color: "#1A1916" }}>
        <main style={{ maxWidth: 520, margin: "0 auto", padding: "64px 16px" }}>
          <p style={{ fontFamily: "monospace", color: "#993C1D" }}>500</p>
          <h1 style={{ fontWeight: 500 }}>Có lỗi xảy ra</h1>
          <p style={{ color: "#5F5B53", lineHeight: 1.6 }}>Hệ thống chưa tải được trang. Thử lại sau ít phút.</p>
          <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
            <button type="button" onClick={reset} style={{ minHeight: 44, padding: "0 18px", borderRadius: 10, border: "1px solid #1A1916", background: "#1A1916", color: "#F5EFE0", cursor: "pointer" }}>Thử lại</button>
            <a href={withBase("/")} style={{ minHeight: 44, padding: "0 18px", borderRadius: 10, border: "1px solid #CFC6B2", color: "#1A1916", display: "inline-flex", alignItems: "center", textDecoration: "none" }}>Về trang chủ</a>
          </div>
          {error.digest && <p style={{ fontSize: 12, color: "#888780", marginTop: 16 }}>Mã lỗi: {error.digest}</p>}
        </main>
      </body>
    </html>
  );
}
