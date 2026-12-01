"use client";

/**
 * Chip loại cách cục (vuông góc) — là <button>, bấm mở giải thích khái niệm.
 * Desktop: popover neo dưới chip; <=767px: bottom sheet. Đóng bằng Esc, bấm ngoài, hoặc nút "Đóng".
 * Render qua portal để không bị overflow của ô cung cắt; mọi sự kiện được chặn nổi bọt để không chọn ô cung.
 */
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { CACH_TYPE_GLOSSARY, type CachTypeKey } from "@/lib/cach-type-glossary";
import { CACH_TYPE_LABEL } from "./useCachCuc";
import { useMedia } from "@/components/map/use-layout-mode";

const TONE: Record<CachTypeKey, { color: string; border: string; bg: string }> = {
  ky_cach: { color: "var(--accent)", border: "var(--accent)", bg: "var(--paper-raised)" },
  phan_vi_ky_cach: { color: "var(--teal)", border: "var(--teal)", bg: "var(--paper-raised)" },
  pha_cach: { color: "var(--ink-soft)", border: "var(--ink-soft)", bg: "var(--paper-raised)" },
  dac_cach_bi_pha: { color: "var(--gold)", border: "var(--gold)", bg: "var(--paper-raised)" },
  dac_biet: { color: "var(--indigo)", border: "var(--indigo)", bg: "var(--paper-raised)" },
  cach: { color: "var(--ink-soft)", border: "var(--rule)", bg: "var(--paper-deep)" },
};

const FOCUSABLE = 'button, [href], [tabindex]:not([tabindex="-1"])';
const stop = (e: { stopPropagation: () => void }) => e.stopPropagation();

export function CachTypeChip({ type, size = "normal", style }: { type: CachTypeKey; size?: "normal" | "small" | "tiny"; style?: CSSProperties }) {
  const [open, setOpen] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);
  const id = useId();
  const tone = TONE[type];
  const label = CACH_TYPE_LABEL[type];
  const close = useCallback(() => {
    setOpen(false);
    btnRef.current?.focus();
  }, []);

  const font = size === "tiny" ? 8.5 : size === "small" ? 9.5 : 11;
  const pad = size === "tiny" ? "0 3px" : size === "small" ? "0 5px" : "1px 6px";

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-haspopup="dialog"
        aria-label={`${label}: xem giải thích`}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        onKeyDown={stop}
        onKeyUp={stop}
        style={{
          flexShrink: 0, alignSelf: "flex-start", fontFamily: "inherit", fontSize: font, fontWeight: 600, lineHeight: 1.3, letterSpacing: 0.3, padding: pad,
          border: `1px solid ${tone.border}`, borderRadius: 6, color: tone.color, background: tone.bg, whiteSpace: "nowrap", cursor: "help",
          textDecoration: "underline dotted", textUnderlineOffset: 2, ...style,
        }}
      >
        {label}
      </button>
      {open && <Explainer id={id} type={type} anchor={btnRef} onClose={close} />}
    </>
  );
}

function Explainer({ id, type, anchor, onClose }: { id: string; type: CachTypeKey; anchor: React.RefObject<HTMLButtonElement | null>; onClose: () => void }) {
  const sheet = useMedia("(max-width: 767px)");
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number; width: number } | null>(null);
  const entry = CACH_TYPE_GLOSSARY[type];

  // Neo dưới chip (desktop), kẹp trong khung nhìn.
  useLayoutEffect(() => {
    if (sheet) return;
    const place = () => {
      const r = anchor.current?.getBoundingClientRect();
      if (!r) return;
      const width = Math.min(420, window.innerWidth - 24);
      const left = Math.max(12, Math.min(r.left, window.innerWidth - width - 12));
      setPos({ top: r.bottom + 6, left, width });
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [sheet, anchor]);

  useEffect(() => {
    const onEsc = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onEsc);
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (ref.current?.contains(t) || anchor.current?.contains(t)) return;
      onClose();
    };
    document.addEventListener("pointerdown", onDown, true);
    return () => {
      document.removeEventListener("keydown", onEsc);
      document.removeEventListener("pointerdown", onDown, true);
    };
  }, [anchor, onClose]);

  // Đưa focus vào hộp khi đã hiện (popover desktop ẩn tới khi có vị trí).
  const ready = sheet || !!pos;
  useEffect(() => {
    if (ready) ref.current?.querySelector<HTMLElement>("[data-close]")?.focus({ preventScroll: true });
  }, [ready]);

  const onKey = (e: KeyboardEvent) => {
    e.stopPropagation();
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key !== "Tab") return;
    const els = ref.current?.querySelectorAll<HTMLElement>(FOCUSABLE);
    if (!els || els.length === 0) return;
    const first = els[0];
    const last = els[els.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };

  const panel: CSSProperties = sheet
    ? { position: "fixed", left: 0, right: 0, bottom: 0, maxHeight: "80vh", borderRadius: "16px 16px 0 0", paddingBottom: "calc(16px + env(safe-area-inset-bottom))", boxShadow: "0 -6px 24px rgba(0,0,0,0.2)" }
    : { position: "fixed", top: pos?.top ?? 0, left: pos?.left ?? 0, width: pos?.width ?? 420, maxHeight: "min(70vh, 560px)", borderRadius: 8, boxShadow: "0 8px 28px rgba(0,0,0,0.2)", visibility: pos ? "visible" : "hidden" };

  return createPortal(
    <>
      {sheet && <div aria-hidden onClick={(e) => { stop(e); onClose(); }} style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.35)" }} />}
      <div
        ref={ref}
        id={id}
        role="dialog"
        aria-modal={sheet ? true : undefined}
        aria-label={`Giải thích: ${entry.title}`}
        onKeyDown={onKey}
        onClick={stop}
        onPointerDown={stop}
        style={{
          zIndex: 1001, overflowY: "auto", boxSizing: "border-box", padding: "14px 16px 16px", background: "var(--paper-raised)", color: "var(--ink)",
          border: "1px solid var(--rule)", display: "flex", flexDirection: "column", gap: 10, overflowWrap: "anywhere", ...panel,
        }}
      >
        <div style={{ fontFamily: "var(--serif)", fontSize: 19, fontWeight: 500, lineHeight: 1.3 }}>{entry.title}</div>
        <div style={{ fontSize: 14, lineHeight: 1.55, color: "var(--ink-soft)", fontWeight: 600 }}>{entry.short}</div>
        {entry.body.map((p, i) => (
          <p key={i} style={{ margin: 0, fontSize: 14, lineHeight: 1.6 }}>{p}</p>
        ))}
        {entry.quotes.map((q, i) => (
          <blockquote key={i} style={{ margin: 0, padding: "2px 0 2px 10px", borderLeft: "2px solid var(--rule)", fontFamily: "var(--serif)", fontSize: 14, lineHeight: 1.55 }}>
            {q.text}
            <footer style={{ marginTop: 2, fontFamily: "var(--sans)", fontSize: 12, color: "var(--ink-soft)" }}>{q.source}</footer>
          </blockquote>
        ))}
        <p style={{ margin: 0, fontSize: 13, lineHeight: 1.55, color: "var(--ink-soft)", fontStyle: "italic" }}>{entry.note}</p>
        <button
          type="button"
          data-close
          onClick={onClose}
          style={{ alignSelf: "stretch", minHeight: 44, minWidth: 44, border: "1px solid var(--rule)", borderRadius: 8, background: "var(--paper-deep)", color: "var(--ink)", fontSize: 14, fontWeight: 600, cursor: "pointer" }}
        >
          Đóng
        </button>
      </div>
    </>,
    document.body,
  );
}
