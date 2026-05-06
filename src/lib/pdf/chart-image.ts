"use client";

/**
 * Chart rasterizer — render <ChartView /> offscreen, capture to JPEG dataURL,
 * return a string that pdfmake can embed as `{ image: dataUrl, ... }`.
 *
 * Why an image (not native pdfmake primitives)?
 *   The 12-cung grid is dense (12 palaces × ~6 lines each, multiple colors,
 *   sub/sup brightness, badges, dashed borders, decadal range...). Rebuilding
 *   it as a pdfmake table is lossy and a maintenance trap — we'd have two
 *   sources of truth for chart visuals. html2canvas → JPEG keeps ChartView
 *   as canonical and gives the PDF a pixel-faithful reproduction.
 *
 * Browser-only. ChartView itself is a "use client" component and html2canvas
 * needs a real DOM, so this module guards against SSR / Worker contexts and
 * throws clearly.
 *
 * ChartView verified to NOT depend on KnowledgeContext or SettingsContext
 * (it only consumes the props passed in + a few pure helpers). So the
 * offscreen render does not need provider wrapping.
 */

import { createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import html2canvas from "html2canvas";

import { ChartView } from "@/components/chart/ChartView";
import type { PdfContent } from "./types";
import { PALETTE } from "./styles";
import type {
  Astrolabe,
  BirthInput,
  PeriodInfo,
  PeriodKind,
} from "@/lib/iztro-service";

export interface ChartImageOptions {
  astrolabe: Astrolabe;
  input: BirthInput;
  period: PeriodInfo;
  periodKind: PeriodKind;
  refYear: number;
  /**
   * Width of rendered chart in source CSS px. Caller chooses based on PDF target.
   * Recommend 720 for portrait A4 (fits content area after pdfmake margins).
   */
  widthPx?: number;
}

export interface ChartImageResult {
  /** "data:image/jpeg;base64,..." — pass directly to `{ image: dataUrl }`. */
  dataUrl: string;
  /** Source CSS px (= widthPx option, default 720). */
  widthPx: number;
  /** Captured CSS height (canvas.height / scale). */
  heightPx: number;
}

const DEFAULT_WIDTH = 1200;  // wider source = bigger cells = phi-hóa/decadal/changsheng12 không overlap
const RENDER_TIMEOUT_MS = 5000;
const CAPTURE_SCALE = 2;

/**
 * Rasterize <ChartView /> into an offscreen container and capture as JPEG.
 *
 * Steps:
 *   1. Mount <ChartView size="compact" /> into a fixed offscreen <div>.
 *   2. Force `theme-light` on <html> while capturing so PDF colours mirror
 *      the light-mode design tokens regardless of user's current theme.
 *   3. Wait for fonts.ready + 2 RAFs so star glyphs and layout settle.
 *   4. html2canvas at scale=2 → toDataURL("image/jpeg", 0.85).
 *   5. Cleanup: unmount React root, remove offscreen div, restore theme.
 *
 * Throws if SSR / Worker, or if the chart container has zero dimensions
 * after a 5s safety timeout (i.e. never rendered).
 */
export async function rasterizeChart(
  opts: ChartImageOptions,
): Promise<ChartImageResult> {
  if (typeof window === "undefined" || typeof document === "undefined") {
    throw new Error(
      "[pdf/chart-image] rasterizeChart() is browser-only — no DOM available",
    );
  }

  const widthPx = opts.widthPx ?? DEFAULT_WIDTH;

  // Offscreen container: laid out at the desired width but parked far off the
  // viewport so it never paints / steals focus / disturbs scroll.
  const container = document.createElement("div");
  container.setAttribute("data-pdf-chart-offscreen", "true");
  container.style.cssText = [
    "position: fixed",
    "left: -10000px",
    "top: 0",
    `width: ${widthPx}px`,
    "pointer-events: none",
    "background: #fffef9",
    "padding: 0",
    "margin: 0",
    "z-index: -1",
  ].join(";");

  // CSS overrides — fix các issue khi html2canvas raster ChartView:
  //  1. Outgoing phi-hóa lines có inline `overflow: hidden + whiteSpace: nowrap` →
  //     glyph descenders bị clip vertical (chỉ thấy nửa trên chữ).
  //  2. Tăng grid row min-height + line-height để cells thoải mái.
  //  3. Bỏ min-width 680 (ta set width = 1200).
  // Style được mount ở <head> để đảm bảo cascade tới mọi element trong container.
  const styleOverride = document.createElement("style");
  styleOverride.setAttribute("data-pdf-chart-override", "true");
  styleOverride.textContent = `
    [data-pdf-chart-offscreen] .chart-grid {
      min-width: 0 !important;
      grid-template-rows: repeat(4, minmax(240px, auto)) !important;
    }
    /* Sledgehammer: override mọi overflow:hidden + line-height tight trong cells */
    [data-pdf-chart-offscreen] .chart-grid * {
      overflow: visible !important;
      line-height: 1.55 !important;
      text-overflow: clip !important;
    }
    /* Phi-hóa rows: cho text wrap nếu cần, không clip */
    [data-pdf-chart-offscreen] .chart-grid div[style*="white-space"] {
      white-space: normal !important;
    }
    /* Cell padding gọn hơn để dành space cho text */
    [data-pdf-chart-offscreen] .chart-grid > div[style*="padding"] {
      padding: 5px 7px !important;
    }
    /* Badges có background color (Triệt/Tuần/Lưu Hóa/Landing) — Vietnamese diacritics
       below-baseline (ệ, ộ, ậ, ị, ụ, ỳ, ý...) extend dưới line-box. Cần generous
       padding + line-height để bg ôm trọn glyph. */
    [data-pdf-chart-offscreen] .chart-grid span[style*="background:"][style*="color: white"],
    [data-pdf-chart-offscreen] .chart-grid span[style*="background:"][style*="color:white"] {
      display: inline-block !important;
      padding: 4px 8px 5px 8px !important;
      line-height: 1.4 !important;
      vertical-align: middle !important;
      border-radius: 3px !important;
    }
    /* Font sizes — giảm ~5-10% so với compactFonts của ChartView. */
    [data-pdf-chart-offscreen] .chart-grid [style*="font-size: 11px"] { font-size: 10.5px !important; }
    [data-pdf-chart-offscreen] .chart-grid [style*="font-size: 10.5px"] { font-size: 10px !important; }
    [data-pdf-chart-offscreen] .chart-grid [style*="font-size: 10px"] { font-size: 9px !important; }
    [data-pdf-chart-offscreen] .chart-grid [style*="font-size: 9px"] { font-size: 8px !important; }
    [data-pdf-chart-offscreen] .chart-grid [style*="font-size: 8.5px"] { font-size: 7.5px !important; }
    [data-pdf-chart-offscreen] .chart-grid [style*="font-size: 7.5px"] { font-size: 7px !important; }
    [data-pdf-chart-offscreen] .chart-grid [style*="font-size: 7px"] { font-size: 6.5px !important; }
  `;
  document.head.appendChild(styleOverride);
  document.body.appendChild(container);

  // Save + force light theme (PDF design tokens mirror light mode).
  const html = document.documentElement;
  const savedThemeClasses = Array.from(html.classList);
  html.classList.remove("theme-light", "theme-dark", "theme-auto");
  html.classList.add("theme-light");

  let root: Root | null = null;
  try {
    root = createRoot(container);
    root.render(
      createElement(ChartView, {
        astrolabe: opts.astrolabe,
        input: opts.input,
        period: opts.period,
        periodKind: opts.periodKind,
        refYear: opts.refYear,
        size: "compact",
      }),
    );

    // Wait for layout + fonts before capture.
    await waitForReady(container);

    // Sanity: chart did render with non-zero dimensions.
    const rect = container.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) {
      throw new Error(
        "[pdf/chart-image] ChartView did not render (offscreen container has zero dimensions)",
      );
    }

    const canvas = await html2canvas(container, {
      scale: CAPTURE_SCALE,
      useCORS: true,
      backgroundColor: PALETTE.paper,
      logging: false,
      width: widthPx,
      windowWidth: widthPx,
    });

    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
    const heightPx = canvas.height / CAPTURE_SCALE;

    return { dataUrl, widthPx, heightPx };
  } finally {
    // Cleanup in reverse order. Wrapped individually so a failure in one
    // step doesn't leak the others.
    try {
      root?.unmount();
    } catch {
      /* swallow — we're already on the error path or done */
    }
    try {
      container.remove();
    } catch {
      /* idem */
    }
    try {
      styleOverride.remove();
    } catch {
      /* idem */
    }
    try {
      html.classList.remove("theme-light", "theme-dark", "theme-auto");
      savedThemeClasses.forEach((c) => html.classList.add(c));
    } catch {
      /* idem */
    }
  }
}

/**
 * Wait until React has flushed, fonts are loaded, and layout has settled.
 *
 * - 2 RAFs: React renders synchronously after createRoot + render(), but the
 *   browser still needs a frame to paint + apply CSS. 2 RAFs is empirically
 *   enough for nested grid + custom CSS vars to settle.
 * - document.fonts.ready: only matters if any Vietnamese fallback font is
 *   still resolving; usually a no-op since system stack glyphs are immediate.
 * - Hard timeout (5s) as a safety so a stuck render does not hang the caller.
 */
function waitForReady(container: HTMLElement): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    const timeout = window.setTimeout(() => {
      reject(
        new Error(
          "[pdf/chart-image] timed out waiting for ChartView to render (>5s)",
        ),
      );
    }, RENDER_TIMEOUT_MS);

    const finish = () => {
      window.clearTimeout(timeout);
      resolve();
    };

    requestAnimationFrame(() => {
      requestAnimationFrame(async () => {
        try {
          // document.fonts may be undefined in older browsers; tolerate.
          if (typeof document !== "undefined" && (document as Document).fonts) {
            await (document as Document).fonts.ready;
          }
          // One last RAF after fonts to flush any glyph re-layout.
          requestAnimationFrame(() => {
            // Touch container so closure isn't elided.
            void container.getBoundingClientRect();
            finish();
          });
        } catch {
          finish();
        }
      });
    });
  });
}

/**
 * Build a pdfmake content node embedding the chart image.
 *
 * Note on units: pdfmake measures `width` in PDF points (pt), NOT mm.
 *   1 mm ≈ 2.8346 pt    →  180 mm ≈ 510 pt
 *   A4 page width = 595 pt; with 40pt left + 40pt right margins from the
 *   runtime defaults, the content area is ~515 pt wide. 510 pt sits inside
 *   that with a touch of breathing room.
 *
 * Caller passes `widthMM` for ergonomics; we convert to points internally.
 *
 * @param dataUrl  JPEG dataURL from `rasterizeChart`.
 * @param widthMM  Target image width in millimetres. Default 180 (~510 pt).
 */
export function chartImageNode(
  dataUrl: string,
  widthMM: number = 180,
): PdfContent {
  const widthPt = mmToPt(widthMM);
  return {
    image: dataUrl,
    width: widthPt,
    alignment: "center",
    margin: [0, 4, 0, 4],
  };
}

/** mm → pt (PDF point). 1 inch = 25.4 mm = 72 pt → 1 mm = 72/25.4 pt. */
function mmToPt(mm: number): number {
  return (mm * 72) / 25.4;
}
