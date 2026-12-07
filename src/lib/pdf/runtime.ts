/**
 * pdfmake runtime façade.
 *
 * Responsibilities:
 *  1. Lazy-load `pdfmake/build/pdfmake` once per browser session.
 *  2. Fetch the 4 Be Vietnam Pro TTF files from `/public/fonts/`, base64-encode
 *     them, and register into pdfmake's VFS + font dictionary.
 *  3. Expose ergonomic helpers for downstream agents:
 *       - getPdfMake() → configured pdfmake module
 *       - createPdfDoc() → TCreatedPdf (wraps pdfMake.createPdf)
 *       - generatePdfBlob() → Blob, ready for download / iframe
 *
 * Constraints:
 *  - Browser-only. Smoke test calls these from a "use client" component;
 *    Agent D's ExportMenu will do the same.
 *  - Server bundling of pdfmake is a known footgun (it pulls in fs/path);
 *    we keep `import("pdfmake/build/pdfmake")` dynamic so SSR never imports it.
 */

import type {
  TCreatedPdf,
  TDocumentDefinitions,
  TFontDictionary,
} from "pdfmake/interfaces";

import STYLES_DICT from "./styles";
import { withBase } from "@/lib/base-path";
export { default as STYLES } from "./styles";
export { PALETTE } from "./styles";

/** Internal pdfmake module shape (loose — pdfmake's typing is partial).
 *  v0.3.x: addFonts() + addVirtualFileSystem() thay vì direct assignment vào
 *  .fonts / .vfs (which are getters trên ESM module hoặc internal-only). */
type PdfMakeModule = typeof import("pdfmake/build/pdfmake") & {
  addFonts: (fonts: TFontDictionary) => void;
  addVirtualFileSystem: (vfs: Record<string, string>) => void;
};

/** Default font config — used by all builders. */
export const PDF_FONTS: TFontDictionary = {
  BeVietnamPro: {
    normal: "BeVietnamPro-Regular.ttf",
    bold: "BeVietnamPro-Bold.ttf",
    italics: "BeVietnamPro-Italic.ttf",
    bolditalics: "BeVietnamPro-BoldItalic.ttf",
  },
};

const FONT_VARIANTS = ["Regular", "Bold", "Italic", "BoldItalic"] as const;

/** Cached singleton — first call configures, subsequent calls return the same instance. */
let configuredPdfMakePromise: Promise<PdfMakeModule> | null = null;

/**
 * Convert ArrayBuffer → base64 string in the browser.
 * pdfmake's VFS expects base64-encoded font payloads.
 */
function arrayBufferToBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let binary = "";
  // Chunk to avoid `apply` argument-count limits on large fonts.
  const CHUNK = 0x8000;
  for (let i = 0; i < bytes.length; i += CHUNK) {
    const slice = bytes.subarray(i, i + CHUNK);
    binary += String.fromCharCode.apply(null, Array.from(slice));
  }
  return typeof btoa === "function"
    ? btoa(binary)
    : Buffer.from(binary, "binary").toString("base64");
}

let fontsLoaded = false;

/** Fetch all 4 Be Vietnam Pro variants and load into pdfmake's VFS via v0.3 API. */
async function loadFontVFS(pdfMake: PdfMakeModule): Promise<void> {
  if (fontsLoaded) return;

  const vfs: Record<string, string> = {};
  await Promise.all(
    FONT_VARIANTS.map(async (variant) => {
      const fileName = `BeVietnamPro-${variant}.ttf`;
      const res = await fetch(withBase(`/fonts/${fileName}`));
      if (!res.ok) {
        throw new Error(
          `[pdf/runtime] Failed to load font ${fileName} (HTTP ${res.status})`,
        );
      }
      const buf = await res.arrayBuffer();
      vfs[fileName] = arrayBufferToBase64(buf);
    }),
  );

  pdfMake.addVirtualFileSystem(vfs);
  pdfMake.addFonts(PDF_FONTS);
  fontsLoaded = true;
}

/**
 * Lazy-load pdfmake + register fonts. Cache the configured pdfMake instance.
 * Calling repeatedly is cheap.
 *
 * NOTE: dynamic `import("pdfmake/build/pdfmake")` returns a frozen ES module
 * namespace; we cannot `mod.fonts = ...` on it. The actual mutable pdfmake
 * object lives at `.default` (UMD interop). Resolve it explicitly.
 */
export async function getPdfMake(): Promise<PdfMakeModule> {
  if (typeof window === "undefined") {
    throw new Error("[pdf/runtime] getPdfMake() is browser-only");
  }
  if (!configuredPdfMakePromise) {
    configuredPdfMakePromise = (async () => {
      const ns = (await import("pdfmake/build/pdfmake")) as Record<string, unknown>;
      const pdfMake = ((ns.default as unknown) ?? ns) as PdfMakeModule;
      await loadFontVFS(pdfMake);
      return pdfMake;
    })();
  }
  return configuredPdfMakePromise;
}

/**
 * Fill in defaults (font, styles, page size) on a doc definition.
 * Builders may override any of these.
 */
function applyDocDefaults(doc: TDocumentDefinitions): TDocumentDefinitions {
  return {
    pageSize: "A4",
    pageMargins: [40, 48, 40, 48],
    ...doc,
    defaultStyle: {
      font: "BeVietnamPro",
      fontSize: 10.5,
      lineHeight: 1.45,
      ...(doc.defaultStyle ?? {}),
    },
    styles: {
      ...STYLES_DICT,
      ...(doc.styles ?? {}),
    },
  };
}

/**
 * Helper: create a configured pdfMake document object.
 * Returns a TCreatedPdf — call .getBlob() / .download() / .open() on it.
 */
export async function createPdfDoc(
  docDefinition: TDocumentDefinitions,
): Promise<TCreatedPdf> {
  const pdfMake = await getPdfMake();
  return pdfMake.createPdf(applyDocDefaults(docDefinition));
}

/**
 * Helper: generate a Blob suitable for download or iframe preview.
 */
export async function generatePdfBlob(
  docDefinition: TDocumentDefinitions,
): Promise<Blob> {
  const created = await createPdfDoc(docDefinition);
  return created.getBlob();
}
