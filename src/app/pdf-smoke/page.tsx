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
import { rasterizeChart } from "@/lib/pdf/chart-image";
import {
  computeAstrolabe,
  resolvePeriod,
  type BirthInput,
} from "@/lib/iztro-service";

// Hardcoded sample chart for chart-image smoke test.
const SMOKE_BIRTH: BirthInput = {
  name: "Bản kiểm tra",
  gender: "male",
  calendar: "solar",
  date: "1990-6-15",
  timeIndex: 6, // Ngọ
};

function buildSmokeDoc(): PdfDocDefinition {
  return {
    info: {
      title: "Tử Vi — Kiểm tra tệp PDF",
      author: "Tử Vi Đẩu Số Việt",
      subject: "Kiểm tra phông tiếng Việt cho tệp PDF",
    },
    content: [
      { text: "Chào Tử Vi Đẩu Số", style: "h1" },
      {
        text: "chào mừng bạn đến với báo cáo luận giải — một cách quan sát cách cục và mạch bản mệnh.",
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
        text: "Gợi ý quan sát, không phải bói. Cách cục này mời bạn quan sát chính mình — không tiên đoán điều gì cả.",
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
  const [chartImageUrl, setChartImageUrl] = useState<string | null>(null);
  const [chartImageMeta, setChartImageMeta] = useState<{
    widthPx: number;
    heightPx: number;
    bytes: number;
  } | null>(null);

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
      setError("Chưa tạo được tệp PDF kiểm tra. Bạn có thể thử lại sau ít phút.");
    } finally {
      setBusy(false);
    }
  }

  async function handleRasterizeChart() {
    setBusy(true);
    setError(null);
    try {
      const astrolabe = computeAstrolabe(SMOKE_BIRTH);
      const period = resolvePeriod(astrolabe, "natal", new Date());
      const result = await rasterizeChart({
        astrolabe,
        input: SMOKE_BIRTH,
        period,
        periodKind: "natal",
        refYear: new Date().getFullYear(),
        widthPx: 720,
      });
      setChartImageUrl(result.dataUrl);
      // Roughly compute payload size from base64 length.
      const base64 = result.dataUrl.split(",", 2)[1] ?? "";
      const bytes = Math.floor((base64.length * 3) / 4);
      setChartImageMeta({
        widthPx: result.widthPx,
        heightPx: result.heightPx,
        bytes,
      });
    } catch (err) {
      console.error("[pdf-smoke] chart rasterize failed:", err);
      setError("Chưa kiểm tra được ảnh lá số. Bạn có thể thử lại sau ít phút.");
    } finally {
      setBusy(false);
    }
  }

  // Dev-only: hide in production. The page exists as an ad-hoc harness for
  // pdfmake font + chart raster spot-checks. Real export flow is in ExportMenu.
  if (process.env.NODE_ENV === "production") return null;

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
      <h1 style={{ fontSize: 22, marginBottom: 8 }}>Kiểm tra nhanh tệp PDF</h1>
      <p style={{ color: "var(--ink-faint)", fontSize: 13, marginBottom: 16 }}>
        Kiểm tra nhanh phần tạo tệp PDF. Bấm nút để tạo một trang thử dấu tiếng Việt, chữ đậm, chữ nghiêng và bảng.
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
          {busy ? "Đang tạo…" : "Tạo tệp PDF kiểm tra"}
        </button>
        {previewUrl && (
          <a
            href={previewUrl}
            download="tu-vi-ban-kiem-tra.pdf"
            style={{
              fontSize: 13,
              color: "var(--accent)",
              textDecoration: "underline",
            }}
          >
            Tải tệp PDF kiểm tra
          </a>
        )}
        <button
          type="button"
          onClick={handleRasterizeChart}
          disabled={busy}
          style={{
            background: "var(--paper-2, #E8DFC9)",
            color: "var(--ink, #2A2520)",
            border: "1px solid var(--rule, #C9BFA7)",
            borderRadius: 6,
            padding: "8px 16px",
            fontSize: 14,
            cursor: busy ? "wait" : "pointer",
            opacity: busy ? 0.6 : 1,
          }}
        >
          Kiểm tra ảnh lá số
        </button>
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
          title="Xem trước tệp PDF"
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

      {chartImageUrl && (
        <div style={{ marginTop: 24 }}>
          <h2 style={{ fontSize: 16, marginBottom: 8 }}>Xem trước ảnh lá số</h2>
          {chartImageMeta && (
            <div style={{ fontSize: 12, color: "var(--ink-faint)", marginBottom: 8 }}>
              Kích thước ảnh: {chartImageMeta.widthPx} × {Math.round(chartImageMeta.heightPx)} điểm ảnh
              {" · "}
              dung lượng khoảng {(chartImageMeta.bytes / 1024).toFixed(0)} KB
            </div>
          )}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={chartImageUrl}
            alt="Ảnh lá số đã dựng"
            style={{
              width: "100%",
              border: "1px solid var(--rule)",
              borderRadius: 6,
              background: "white",
            }}
          />
        </div>
      )}
    </main>
  );
}
