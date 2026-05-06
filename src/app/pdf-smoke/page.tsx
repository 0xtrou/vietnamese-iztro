"use client";

/**
 * /pdf-smoke — sanity check for the pdfmake foundation.
 *
 * Used during the migration from jsPDF + html2canvas → pdfmake to verify:
 *  - Be Vietnam Pro TTFs load + register correctly into pdfmake's VFS.
 *  - Vietnamese diacritics render cleanly (đ ạ ọ ư ờ ã ễ etc).
 *  - Bold + italic + bolditalic variants resolve.
 *  - Tables, lists, and headings work end-to-end.
 *
 * Once Agents B/C/D land, this page can stay as a smoke harness or be removed.
 */

import { useState } from "react";
import type { PdfDocDefinition } from "@/lib/pdf/types";
import { generatePdfBlob, PALETTE } from "@/lib/pdf/runtime";

function buildSmokeDoc(): PdfDocDefinition {
  return {
    info: {
      title: "Tử Vi — Smoke Test",
      author: "tuvi-app",
      subject: "pdfmake Vietnamese font smoke test",
    },
    content: [
      { text: "Hello Tử Vi Đẩu Số", style: "h1" },
      {
        text: "chào mừng bạn đến với báo cáo phản chiếu — tấm gương quan sát cấu hình năng lượng bản mệnh.",
        style: "body",
        margin: [0, 0, 0, 12],
      },

      { text: "Chính tinh chủ đạo", style: "h2" },
      {
        ul: ["Tử Vi", "Thiên Cơ", "Liêm Trinh", "Phá Quân"],
        style: "body",
        margin: [0, 0, 0, 12],
      },

      { text: "Định dạng inline", style: "h3" },
      {
        text: [
          { text: "Mệnh", bold: true },
          " ",
          { text: "trọng", italics: true },
          " Phúc Đức — câu này kết hợp ",
          { text: "đậm", bold: true },
          ", ",
          { text: "nghiêng", italics: true },
          ", và ",
          { text: "đậm-nghiêng", bold: true, italics: true },
          ".",
        ],
        style: "body",
        margin: [0, 0, 0, 12],
      },

      { text: "Bảng thông tin", style: "h3" },
      {
        table: {
          widths: ["auto", "*"],
          body: [
            [
              { text: "Năm sinh", style: "kvKey" },
              { text: "1996", style: "kvValue" },
            ],
            [
              { text: "Giới tính", style: "kvKey" },
              { text: "Nữ", style: "kvValue" },
            ],
            [
              { text: "Cục", style: "kvKey" },
              { text: "Hỏa Lục Cục", style: "kvValue" },
            ],
          ],
        },
        layout: {
          hLineColor: () => PALETTE.ruleSoft,
          vLineColor: () => PALETTE.ruleSoft,
          hLineWidth: () => 0.5,
          vLineWidth: () => 0.5,
          paddingTop: () => 4,
          paddingBottom: () => 4,
          paddingLeft: () => 6,
          paddingRight: () => 6,
        },
        margin: [0, 0, 0, 12],
      },

      {
        text: "Phản chiếu, không phải bói. Cấu hình này mời bạn quan sát chính mình — không tiên đoán điều gì cả.",
        style: "mutedItalic",
      },
    ],
    footer: (currentPage, pageCount) => ({
      text: `tuvi · trang ${currentPage}/${pageCount}`,
      style: "footer",
      alignment: "center",
      margin: [0, 16, 0, 0],
    }),
  };
}

export default function PdfSmokePage() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  async function handleGenerate() {
    setBusy(true);
    setError(null);
    try {
      const blob = await generatePdfBlob(buildSmokeDoc());
      // Revoke the previous preview blob URL to avoid leaks across clicks.
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      const url = URL.createObjectURL(blob);
      setPreviewUrl(url);
    } catch (err) {
      console.error("[pdf-smoke] generation failed:", err);
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main
      style={{
        maxWidth: 900,
        margin: "0 auto",
        padding: "32px 24px",
        fontFamily: "var(--sans)",
        color: "var(--ink)",
      }}
    >
      <h1 style={{ fontSize: 22, marginBottom: 8 }}>PDF smoke test</h1>
      <p style={{ color: "var(--ink-faint)", fontSize: 13, marginBottom: 16 }}>
        Sanity check cho pdfmake + Be Vietnam Pro. Bấm nút để render 1 trang
        kiểm tra dấu tiếng Việt + bold/italic + table.
      </p>

      <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 16 }}>
        <button
          type="button"
          onClick={handleGenerate}
          disabled={busy}
          style={{
            background: "var(--accent)",
            color: "white",
            border: "none",
            borderRadius: 6,
            padding: "8px 16px",
            fontSize: 14,
            cursor: busy ? "wait" : "pointer",
            opacity: busy ? 0.6 : 1,
          }}
        >
          {busy ? "Đang tạo…" : "Generate test PDF"}
        </button>
        {previewUrl && (
          <a
            href={previewUrl}
            download="tuvi-pdf-smoke.pdf"
            style={{
              fontSize: 13,
              color: "var(--accent)",
              textDecoration: "underline",
            }}
          >
            Tải xuống
          </a>
        )}
      </div>

      {error && (
        <div
          style={{
            padding: 12,
            border: "1px solid var(--crimson)",
            background: "rgba(163,45,45,0.08)",
            borderRadius: 6,
            color: "var(--crimson)",
            fontSize: 13,
            marginBottom: 16,
          }}
        >
          {error}
        </div>
      )}

      {previewUrl && (
        <iframe
          title="PDF preview"
          src={previewUrl}
          style={{
            width: "100%",
            height: 720,
            border: "1px solid var(--rule)",
            borderRadius: 6,
            background: "white",
          }}
        />
      )}
    </main>
  );
}
