/**
 * Shared types for PDF pipeline.
 *
 * Agents B / C / D consume these. Do not import pdfmake directly in builders;
 * instead import the runtime + these types so we can swap implementation later
 * if needed.
 */

import type {
  Content,
  Style,
  StyleDictionary,
  TableCell,
  TDocumentDefinitions,
  TFontDictionary,
} from "pdfmake/interfaces";

/** Top-level pdfmake document definition. */
export type PdfDocDefinition = TDocumentDefinitions;

/** A pdfmake content node (paragraph, table, columns, stack, image, ...). */
export type PdfContent = Content;

/** Inline / block style descriptor. */
export type PdfStyle = Style;

/** Named-style dictionary (used in `styles:` of a doc). */
export type PdfStyleDictionary = StyleDictionary;

/** Single cell inside a pdfmake table body. */
export type PdfTableCell = TableCell;

/** Font registry expected by pdfmake. */
export type PdfFontDictionary = TFontDictionary;

/**
 * Inputs we hand to a builder. Agents B/C will export functions that take this
 * (or a richer subset) and return a PdfDocDefinition.
 */
export interface PdfBuildContext {
  /** Locale string passed through to iztro. */
  locale: "vi-VN";
  /** ISO timestamp of generation, used in footer. */
  generatedAt: string;
  /** Application version / build tag, optional. */
  appVersion?: string;
}

/** Simple labelled key/value pair, common building block. */
export interface PdfKeyValue {
  key: string;
  value: string;
}
