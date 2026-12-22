"use client";

/**
 * AnnotationChip — render annotation tag inline với hover tooltip.
 *
 * Dùng trong Markdown để biến `[Tật Ách×Liêm Trinh(L)+Kỵ]` từ noise đặc
 * thành 1 chip nhỏ + popover chi tiết khi hover/tap.
 *
 * Mobile: chạm để mở, chạm ra ngoài để đóng. Desktop: hover.
 */

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  type Annotation,
  annotationShortLabel,
  annotationSpeech,
  annotationTitle,
  BRIGHTNESS_FULL,
  MUTAGEN_COLORS,
} from "@/lib/interpretation/annotations";

const BLOCK_COLORS: Record<string, string> = {
  "Triệt": "#A32D2D",
  "Tuần": "#185FA5",
};

export function AnnotationChip({ ann }: { ann: Annotation }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ x: number; y: number; below: boolean } | null>(null);
  const ref = useRef<HTMLSpanElement>(null);

  // Tooltip render qua portal (position: fixed) để không bị cắt bởi khung sách lật trang (overflow: hidden).
  useLayoutEffect(() => {
    if (!open || !ref.current) { setPos(null); return; }
    const r = ref.current.getBoundingClientRect();
    const below = r.top < 140;
    const x = Math.min(Math.max(r.left + r.width / 2, 170), window.innerWidth - 170);
    setPos({ x, y: below ? r.bottom + 6 : r.top - 6, below });
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onDocClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const accent = pickAccentColor(ann);

  return (
    <span
      ref={ref}
      className="ann-chip"
      data-say={annotationSpeech(ann)}
      tabIndex={0}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onClick={(e) => {
        e.stopPropagation();
        setOpen(true); // không đảo trạng thái: chạm trên điện thoại đã mở bằng focus ngay trước click
      }}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
      style={{
        position: "relative",
        display: "inline-block",
        padding: "1px 6px",
        margin: "0 1px",
        borderRadius: 3,
        background: accent ? `${accent}1a` : "rgba(0,0,0,0.05)",
        borderBottom: accent ? `2px solid ${accent}` : "2px solid var(--rule)",
        cursor: "help",
        fontSize: "0.78em",
        fontFamily: "var(--sans)",
        lineHeight: 1.2,
        verticalAlign: "baseline",
        userSelect: "none",
        whiteSpace: "nowrap",
        color: "var(--ink-2)",
      }}
    >
      <span style={{ fontWeight: 500 }}>{annotationShortLabel(ann)}</span>

      {open && pos && typeof document !== "undefined" &&
        createPortal(
          <span
            role="tooltip"
            style={{
              position: "fixed",
              top: pos.y,
              left: pos.x,
              transform: pos.below ? "translateX(-50%)" : "translate(-50%, -100%)",
              background: "var(--paper)",
              color: "var(--ink)",
              border: "1px solid var(--line)",
              padding: "8px 10px",
              borderRadius: 6,
              boxShadow: "0 4px 16px rgba(0,0,0,0.12)",
              zIndex: 1000,
              fontSize: "12px",
              fontWeight: 400,
              lineHeight: 1.5,
              minWidth: 200,
              maxWidth: 320,
              whiteSpace: "normal",
              textAlign: "left",
              fontStyle: "normal",
              fontFamily: "var(--sans)",
              pointerEvents: "none",
            }}
          >
            <span style={{ display: "block", fontWeight: 600, marginBottom: 4, fontFamily: "var(--serif)" }}>
              {annotationTitle(ann)}
            </span>
            <Detail ann={ann} />
          </span>,
          document.body,
        )}
    </span>
  );
}

function pickAccentColor(ann: Annotation): string | undefined {
  if (ann.kind === "star" || ann.kind === "out" || ann.kind === "in") {
    return ann.mutagen ? MUTAGEN_COLORS[ann.mutagen] : undefined;
  }
  if (ann.kind === "axis") {
    return ann.block ? BLOCK_COLORS[ann.block] : undefined;
  }
  return undefined;
}

function Detail({ ann }: { ann: Annotation }) {
  switch (ann.kind) {
    case "star": {
      const brightnessFull = ann.brightness
        ? BRIGHTNESS_FULL[ann.brightness] ?? ann.brightness
        : null;
      return (
        <div style={{ display: "grid", gap: 3, color: "var(--ink-2)" }}>
          <KV k="Cung" v={ann.palace ?? "—"} />
          <KV k="Sao" v={ann.star ?? "—"} />
          {brightnessFull && <KV k="Độ sáng" v={brightnessFull} />}
          {ann.mutagen && (
            <KV
              k="Hóa"
              v={ann.mutagen}
              vColor={MUTAGEN_COLORS[ann.mutagen]}
            />
          )}
        </div>
      );
    }
    case "out":
      return (
        <div style={{ display: "grid", gap: 3, color: "var(--ink-2)" }}>
          <KV k="Phi Hóa từ" v={ann.fromPalace ?? "—"} />
          <KV k="Nhập cung" v={ann.toPalace ?? "—"} />
          {ann.mutagen && (
            <KV
              k="Hóa"
              v={ann.mutagen}
              vColor={MUTAGEN_COLORS[ann.mutagen]}
            />
          )}
        </div>
      );
    case "in":
      return (
        <div style={{ display: "grid", gap: 3, color: "var(--ink-2)" }}>
          <KV k="Cung phát" v={ann.fromPalace ?? "—"} />
          <KV k="Cung nhập" v={ann.toPalace ?? "—"} />
          {ann.mutagen && (
            <KV
              k="Hóa"
              v={ann.mutagen}
              vColor={MUTAGEN_COLORS[ann.mutagen]}
            />
          )}
        </div>
      );
    case "axis":
      return (
        <div style={{ display: "grid", gap: 3, color: "var(--ink-2)" }}>
          <KV k="Cung A" v={ann.axisA ?? "—"} />
          <KV k="Cung B" v={ann.axisB ?? "—"} />
          {ann.block && (
            <KV
              k="Án ngữ"
              v={ann.block}
              vColor={BLOCK_COLORS[ann.block]}
            />
          )}
        </div>
      );
  }
}

function KV({
  k,
  v,
  vColor,
}: {
  k: string;
  v: string;
  vColor?: string;
}) {
  return (
    <div style={{ display: "flex", gap: 6, fontSize: 12 }}>
      <span style={{ color: "var(--ink-faint)", minWidth: 60 }}>{k}</span>
      <span style={{ color: vColor ?? "var(--ink)", fontWeight: vColor ? 600 : 400 }}>
        {v}
      </span>
    </div>
  );
}
