/**
 * Markdown — minimal Vietnamese markdown renderer.
 *
 * Hỗ trợ:
 *  - Headings: # ## ### ####
 *  - Lists: -, *, + (ul) và 1. 2. (ol) — group consecutive items
 *  - Blockquote: >
 *  - Code fence: ``` ... ```
 *  - Inline: **bold**, *em* (hoặc _em_), `code`, [text](url)
 *  - Paragraph grouping (consecutive non-special lines)
 *
 * Dùng `inline` prop khi text ngắn (1 dòng) — render `<span>` thay `<div>`.
 */

import React from "react";
import { parseAnnotation } from "@/lib/interpretation/annotations";
import { AnnotationChip } from "./AnnotationChip";

type Block =
  | { kind: "heading"; level: number; content: string }
  | { kind: "para"; content: string }
  | { kind: "ul"; items: string[] }
  | { kind: "ol"; items: string[] }
  | { kind: "quote"; content: string }
  | { kind: "code"; content: string };

function parseBlocks(text: string): Block[] {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const blocks: Block[] = [];
  let para: string[] = [];
  let ul: string[] | null = null;
  let ol: string[] | null = null;
  let quote: string[] = [];
  let code: string[] | null = null;

  function flushPara() {
    if (para.length === 0) return;
    blocks.push({ kind: "para", content: para.join(" ").trim() });
    para = [];
  }
  function flushUl() {
    if (!ul) return;
    blocks.push({ kind: "ul", items: ul });
    ul = null;
  }
  function flushOl() {
    if (!ol) return;
    blocks.push({ kind: "ol", items: ol });
    ol = null;
  }
  function flushQuote() {
    if (quote.length === 0) return;
    blocks.push({ kind: "quote", content: quote.join(" ").trim() });
    quote = [];
  }
  function flushAll() {
    flushPara();
    flushUl();
    flushOl();
    flushQuote();
  }

  for (const raw of lines) {
    const line = raw;
    const trimmed = line.trim();

    // Code fence
    if (trimmed.startsWith("```")) {
      if (code) {
        blocks.push({ kind: "code", content: code.join("\n") });
        code = null;
      } else {
        flushAll();
        code = [];
      }
      continue;
    }
    if (code) {
      code.push(line);
      continue;
    }

    // Blank
    if (trimmed === "") {
      flushAll();
      continue;
    }

    // Heading
    const h = /^(#{1,4})\s+(.*)$/.exec(trimmed);
    if (h) {
      flushAll();
      blocks.push({ kind: "heading", level: h[1].length, content: h[2] });
      continue;
    }

    // Quote
    if (trimmed.startsWith("> ")) {
      flushPara();
      flushUl();
      flushOl();
      quote.push(trimmed.slice(2));
      continue;
    }

    // Unordered list
    const uli = /^[-*+]\s+(.*)$/.exec(trimmed);
    if (uli) {
      flushPara();
      flushOl();
      flushQuote();
      if (!ul) ul = [];
      ul.push(uli[1]);
      continue;
    }

    // Ordered list
    const oli = /^\d+\.\s+(.*)$/.exec(trimmed);
    if (oli) {
      flushPara();
      flushUl();
      flushQuote();
      if (!ol) ol = [];
      ol.push(oli[1]);
      continue;
    }

    // Paragraph line
    flushUl();
    flushOl();
    flushQuote();
    para.push(trimmed);
  }

  if (code) blocks.push({ kind: "code", content: code.join("\n") });
  flushAll();
  return blocks;
}

function renderInline(s: string, keyPrefix = ""): React.ReactNode {
  const out: React.ReactNode[] = [];
  // Tokenize: code, bold, italic, markdown link, annotation tag (with optional +Mutagen suffix)
  // Annotation: [content]+Word — content chứa × / → / ⟵ / ↔. Suffix optional.
  const re =
    /(`[^`]+`|\*\*[^*]+\*\*|\*[^*\n]+\*|_[^_\n]+_|\[[^\]]+\]\([^)]+\)|\[[^\]]+\](?:\+\p{L}+)?)/gu;
  let last = 0;
  let i = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s)) !== null) {
    if (m.index > last)
      out.push(
        <React.Fragment key={`${keyPrefix}t${i++}`}>
          {s.slice(last, m.index)}
        </React.Fragment>,
      );
    const tok = m[0];
    if (tok.startsWith("`")) {
      out.push(<code key={`${keyPrefix}c${i++}`}>{tok.slice(1, -1)}</code>);
    } else if (tok.startsWith("**")) {
      out.push(
        <strong key={`${keyPrefix}b${i++}`}>{tok.slice(2, -2)}</strong>,
      );
    } else if (tok.startsWith("*") || tok.startsWith("_")) {
      out.push(<em key={`${keyPrefix}e${i++}`}>{tok.slice(1, -1)}</em>);
    } else if (tok.startsWith("[")) {
      // Markdown link: [text](url)
      const lm = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(tok);
      if (lm) {
        out.push(
          <a
            key={`${keyPrefix}l${i++}`}
            href={lm[2]}
            target="_blank"
            rel="noreferrer noopener"
            style={{ color: "var(--accent)", textDecoration: "underline" }}
          >
            {lm[1]}
          </a>,
        );
      } else {
        // Annotation tag: [...]+Word? — try parse
        const am = /^\[([^\]]+)\](?:\+(\p{L}+))?$/u.exec(tok);
        if (am) {
          const ann = parseAnnotation(am[1], am[2]);
          if (ann) {
            out.push(<AnnotationChip key={`${keyPrefix}a${i++}`} ann={ann} />);
          } else {
            out.push(
              <React.Fragment key={`${keyPrefix}r${i++}`}>{tok}</React.Fragment>,
            );
          }
        } else {
          out.push(
            <React.Fragment key={`${keyPrefix}r${i++}`}>{tok}</React.Fragment>,
          );
        }
      }
    }
    last = m.index + tok.length;
  }
  if (last < s.length)
    out.push(
      <React.Fragment key={`${keyPrefix}t${i++}`}>
        {s.slice(last)}
      </React.Fragment>,
    );
  return out;
}

export function Markdown({ text, inline = false }: { text: string; inline?: boolean }) {
  if (!text) return null;
  if (inline) {
    // Inline mode: span output, hỗ trợ inline tokens + line breaks.
    // `\n\n` = paragraph break (2× <br>); single `\n` = hard break (<br>).
    const normalized = text.replace(/\r\n/g, "\n");
    const paras = normalized.split(/\n{2,}/);
    return (
      <span>
        {paras.map((para, i) => {
          const lines = para.split("\n");
          return (
            <React.Fragment key={`p${i}`}>
              {i > 0 && (
                <>
                  <br />
                  <br />
                </>
              )}
              {lines.map((line, j) => (
                <React.Fragment key={`l${i}-${j}`}>
                  {j > 0 && <br />}
                  {renderInline(line, `i-${i}-${j}-`)}
                </React.Fragment>
              ))}
            </React.Fragment>
          );
        })}
      </span>
    );
  }
  const blocks = parseBlocks(text);
  return (
    <>
      {blocks.map((b, i) => {
        switch (b.kind) {
          case "heading": {
            const Tag = (`h${Math.min(6, b.level + 1)}` as unknown) as keyof JSX.IntrinsicElements;
            return <Tag key={i}>{renderInline(b.content, `h${i}-`)}</Tag>;
          }
          case "para":
            return <p key={i}>{renderInline(b.content, `p${i}-`)}</p>;
          case "ul":
            return (
              <ul key={i}>
                {b.items.map((it, j) => (
                  <li key={j}>{renderInline(it, `u${i}-${j}-`)}</li>
                ))}
              </ul>
            );
          case "ol":
            return (
              <ol key={i}>
                {b.items.map((it, j) => (
                  <li key={j}>{renderInline(it, `o${i}-${j}-`)}</li>
                ))}
              </ol>
            );
          case "quote":
            return (
              <blockquote key={i}>{renderInline(b.content, `q${i}-`)}</blockquote>
            );
          case "code":
            return (
              <pre key={i}>
                <code>{b.content}</code>
              </pre>
            );
        }
      })}
    </>
  );
}
