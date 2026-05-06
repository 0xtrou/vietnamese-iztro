/**
 * Minimal markdown → pdfmake content nodes.
 *
 * Hỗ trợ:
 *  - Headings: ## h2, ### h3 (## map style "h3", ### map style "h4-ish")
 *  - Paragraphs (consecutive non-special lines joined by space)
 *  - Lists: -, *, + (ul) và 1. (ol)
 *  - Blockquote: > ...
 *  - Inline: **bold**, *italic*, _italic_, `code`
 *
 * Parser viết tay theo logic của src/components/Markdown.tsx — pdfmake không
 * support HTML, nên ta map blocks → pdfmake nodes (text, ul, ol, table-as-quote).
 */
import type { PdfContent } from "../types";

/** Inline text node — pdfmake `text` field accepts recursive Content. */
type InlineNode = string | PdfContent;

type Block =
  | { kind: "heading"; level: number; content: string }
  | { kind: "para"; content: string }
  | { kind: "ul"; items: string[] }
  | { kind: "ol"; items: string[] }
  | { kind: "quote"; content: string };

function parseBlocks(text: string): Block[] {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const blocks: Block[] = [];
  let para: string[] = [];
  let ul: string[] | null = null;
  let ol: string[] | null = null;
  let quote: string[] = [];

  const flushPara = () => {
    if (para.length === 0) return;
    blocks.push({ kind: "para", content: para.join(" ").trim() });
    para = [];
  };
  const flushUl = () => {
    if (!ul) return;
    blocks.push({ kind: "ul", items: ul });
    ul = null;
  };
  const flushOl = () => {
    if (!ol) return;
    blocks.push({ kind: "ol", items: ol });
    ol = null;
  };
  const flushQuote = () => {
    if (quote.length === 0) return;
    blocks.push({ kind: "quote", content: quote.join(" ").trim() });
    quote = [];
  };
  const flushAll = () => {
    flushPara();
    flushUl();
    flushOl();
    flushQuote();
  };

  for (const raw of lines) {
    const trimmed = raw.trim();
    if (trimmed === "") {
      flushAll();
      continue;
    }
    const h = /^(#{1,4})\s+(.*)$/.exec(trimmed);
    if (h) {
      flushAll();
      blocks.push({ kind: "heading", level: h[1].length, content: h[2] });
      continue;
    }
    if (trimmed.startsWith("> ")) {
      flushPara();
      flushUl();
      flushOl();
      quote.push(trimmed.slice(2));
      continue;
    }
    const uli = /^[-*+]\s+(.*)$/.exec(trimmed);
    if (uli) {
      flushPara();
      flushOl();
      flushQuote();
      if (!ul) ul = [];
      ul.push(uli[1]);
      continue;
    }
    const oli = /^\d+\.\s+(.*)$/.exec(trimmed);
    if (oli) {
      flushPara();
      flushUl();
      flushQuote();
      if (!ol) ol = [];
      ol.push(oli[1]);
      continue;
    }
    flushUl();
    flushOl();
    flushQuote();
    para.push(trimmed);
  }
  flushAll();
  return blocks;
}

/**
 * Tokenize inline text → pdfmake text-array (parts with bold/italic).
 * Drops links/codes' surrounding chars but preserves visible text.
 */
export function renderInline(s: string): InlineNode[] {
  const out: InlineNode[] = [];
  const re = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*\n]+\*|_[^_\n]+_|\[[^\]]+\]\([^)]+\))/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s)) !== null) {
    if (m.index > last) out.push(s.slice(last, m.index));
    const tok = m[0];
    if (tok.startsWith("`")) {
      out.push({ text: tok.slice(1, -1), style: "codeInline" });
    } else if (tok.startsWith("**")) {
      out.push({ text: tok.slice(2, -2), bold: true });
    } else if (tok.startsWith("*") || tok.startsWith("_")) {
      out.push({ text: tok.slice(1, -1), italics: true });
    } else if (tok.startsWith("[")) {
      const lm = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(tok);
      if (lm) {
        out.push({ text: lm[1], style: "accent" });
      } else {
        out.push(tok);
      }
    }
    last = m.index + tok.length;
  }
  if (last < s.length) out.push(s.slice(last));
  return out;
}

function headingStyle(level: number): string {
  if (level <= 2) return "h2";
  return "h3";
}

/**
 * Convert markdown → pdfmake content array.
 * Caller can wrap result in a stack/columns. Margins are minimal (rely on styles).
 */
export function buildMarkdownContent(md: string): PdfContent[] {
  if (!md || !md.trim()) return [];
  const blocks = parseBlocks(md);
  const out: PdfContent[] = [];
  for (const b of blocks) {
    switch (b.kind) {
      case "heading":
        out.push({ text: b.content, style: headingStyle(b.level) });
        break;
      case "para":
        out.push({ text: renderInline(b.content), style: "body", margin: [0, 0, 0, 6] });
        break;
      case "ul":
        out.push({
          ul: b.items.map((it) => ({ text: renderInline(it) })),
          style: "body",
          margin: [0, 0, 0, 6],
        });
        break;
      case "ol":
        out.push({
          ol: b.items.map((it) => ({ text: renderInline(it) })),
          style: "body",
          margin: [0, 0, 0, 6],
        });
        break;
      case "quote":
        // pdfmake không có blockquote — dùng table 1×1 với left border accent.
        out.push({
          table: {
            widths: ["*"],
            body: [[{ text: renderInline(b.content), style: "body" }]],
          },
          layout: {
            hLineWidth: () => 0,
            vLineWidth: (i: number) => (i === 0 ? 2 : 0),
            vLineColor: () => "#993C1D",
            paddingLeft: () => 8,
            paddingRight: () => 4,
            paddingTop: () => 2,
            paddingBottom: () => 2,
          },
          margin: [0, 2, 0, 6],
        });
        break;
    }
  }
  return out;
}
