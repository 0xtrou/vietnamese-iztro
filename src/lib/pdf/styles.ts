/**
 * pdfmake StyleDictionary — derived from app design tokens (see globals.css).
 *
 * Print mode mirrors light theme tokens, since PDFs are read on white paper.
 *  paper      #F5EFE3   (background — pdf bg defaults to white, used for cells)
 *  ink        #2A2520   (default body text)
 *  ink-soft   #4A4239   (secondary)
 *  ink-faint  #888780   (muted captions)
 *  rule       #C9BFA7   (table borders)
 *  accent     #993C1D   (headlines, accent rules)
 *  gold       #BA7517   (Khoa)
 *  teal       #0F6E56   (Lộc — success)
 *  indigo     #534AB7   (Quyền — auth/lift)
 *  crimson    #A32D2D   (Kỵ — caution)
 *
 * Agents B/C: extend by spreading PALETTE into ad-hoc style objects in a
 * builder, or add a new named style here if it is reused across files.
 */

import type { PdfStyleDictionary } from "./types";

export const PALETTE = {
  paper: "#F5EFE3",
  paperDeep: "#E8DFC9",
  ink: "#2A2520",
  inkSoft: "#4A4239",
  inkFaint: "#888780",
  rule: "#C9BFA7",
  ruleSoft: "#D9D0BC",
  accent: "#993C1D",
  gold: "#BA7517",
  indigo: "#534AB7",
  teal: "#0F6E56",
  crimson: "#A32D2D",
  // Phi hoá colors (per CLAUDE.md decision)
  phiLoc: "#3B6D11",
  phiQuyen: "#185FA5",
  phiKhoa: "#BA7517",
  phiKy: "#A32D2D",
  // Ngũ hành
  elKim: "#6E7A86",
  elMoc: "#2E6B3F",
  elThuy: "#1E5E6F",
  elHoa: "#B85432",
  elTho: "#9A7333",
} as const;

const STYLES: PdfStyleDictionary = {
  // Headings
  h1: {
    fontSize: 22,
    bold: true,
    color: PALETTE.accent,
    margin: [0, 0, 0, 8],
  },
  h2: {
    fontSize: 16,
    bold: true,
    color: PALETTE.ink,
    margin: [0, 12, 0, 6],
  },
  h3: {
    fontSize: 13,
    bold: true,
    color: PALETTE.inkSoft,
    margin: [0, 8, 0, 4],
  },

  // Body
  body: {
    fontSize: 10.5,
    lineHeight: 1.45,
    color: PALETTE.ink,
  },
  small: {
    fontSize: 9,
    color: PALETTE.inkSoft,
  },
  muted: {
    fontSize: 9.5,
    color: PALETTE.inkFaint,
  },
  mutedItalic: {
    fontSize: 9.5,
    italics: true,
    color: PALETTE.inkFaint,
  },

  // Key/value rows (e.g. metadata block)
  kvKey: {
    fontSize: 9.5,
    color: PALETTE.inkFaint,
  },
  kvValue: {
    fontSize: 10.5,
    color: PALETTE.ink,
  },

  // Inline accents
  codeInline: {
    fontSize: 9.5,
    color: PALETTE.accent,
    // pdfmake supports `background` only at top-level fills, so we just colorize text
  },
  accent: {
    color: PALETTE.accent,
  },
  caption: {
    fontSize: 8.5,
    color: PALETTE.inkFaint,
    italics: true,
  },

  // 12-cung grid cell parts (Agent B will use these inside a table layout)
  palaceCellHeader: {
    fontSize: 9,
    bold: true,
    color: PALETTE.accent,
  },
  palaceCellName: {
    fontSize: 11,
    bold: true,
    color: PALETTE.ink,
  },
  palaceCellStar: {
    fontSize: 9,
    color: PALETTE.ink,
  },
  palaceCellMinor: {
    fontSize: 8,
    color: PALETTE.inkSoft,
  },
  palaceCellMeta: {
    fontSize: 7.5,
    color: PALETTE.inkFaint,
  },

  // Phi hoá tags
  phiLoc: { color: PALETTE.phiLoc, bold: true },
  phiQuyen: { color: PALETTE.phiQuyen, bold: true },
  phiKhoa: { color: PALETTE.phiKhoa, bold: true },
  phiKy: { color: PALETTE.phiKy, bold: true },

  // Footer line (page numbers, generated date)
  footer: {
    fontSize: 8,
    color: PALETTE.inkFaint,
    italics: true,
  },
};

export default STYLES;
