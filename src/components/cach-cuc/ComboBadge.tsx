"use client";

/**
 * Badge combo "Đắc cách ×N" / "Phản vi kỳ cách ×N" (vuông góc). Mức 1 chip thường (không hiện ×1 trừ khi showCount),
 * mức 2 đậm hơn + viền sáng nhịp chậm, mức 3 đậm nhất + vệt sáng chạy qua, mức 4 mạnh nhất. Hiệu ứng ở globals.css (.cb*),
 * tắt khi prefers-reduced-motion. Bấm mở danh sách các cách (popover desktop / bottom sheet <=767px) + link #cach-cuc.
 */
import Link from "next/link";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { useMedia } from "@/components/map/use-layout-mode";
import { COMBO_LABEL, comboLevel, type ComboItem, type ComboKind } from "./combo";
import { CACH_CUC_ANCHOR } from "./useCachCuc";

const FOCUSABLE = 'button, [href], [tabindex]:not([tabindex="-1"])';
const stop = (e: { stopPropagation: () => void }) => e.stopPropagation();

export interface ComboBadgeProps {
  kind: ComboKind;
  count: number;
  size?: "normal" | "small" | "tiny";
  /** Các cách thuộc nhóm (để mở danh sách). */
  items?: ComboItem[];
  /** Link tới trang cung của một cách. */
  hrefOf?: (branch: string) => string;
  /** Hiện "×N" kể cả N = 1 (badge tổng). */
  showCount?: boolean;
  /** Hiện tên cung trước tên cách (danh sách của cả lá số). */
  withPalace?: boolean;
  style?: CSSProperties;
}

export function ComboBadge({ kind, count, size = "normal", items, hrefOf, showCount, withPalace, style }: ComboBadgeProps) {
  const [open, setOpen] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);
  const id = useId();
  const close = useCallback(() => { setOpen(false); btnRef.current?.focus(); }, []);
  if (count <= 0) return null;
  const lv = comboLevel(count);
  const label = COMBO_LABEL[kind];
  const text = count >= 2 || showCount ? `${label} ×${count}` : label;
  const font = size === "tiny" ? 8.5 : size === "small" ? 9.5 : 11;
  const pad = size === "tiny" ? "0 3px" : size === "small" ? "0 5px" : "1px 7px";
  return (
    <>
      <button
        ref={btnRef}
        type="button"
        data-combo={kind}
        data-combo-count={count}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-haspopup="dialog"
        aria-label={`${text}: xem danh sách cách`}
        className={`cb ${kind === "phanvi" ? "cb-pv" : "cb-dac"} cb-l${lv}`}
        onClick={(e) => { e.stopPropagation(); setOpen((v) => !v); }}
        onKeyDown={stop}
        onKeyUp={stop}
        style={{ flexShrink: 0, alignSelf: "flex-start", fontSize: font, lineHeight: 1.3, padding: pad, maxWidth: "100%", textAlign: "left", whiteSpace: size === "tiny" ? "normal" : "nowrap", ...style }}
      >
        <span style={{ position: "relative", zIndex: 1 }}>{text}</span>
      </button>
      {open && <ComboList id={id} kind={kind} count={count} items={items ?? []} hrefOf={hrefOf} withPalace={withPalace} anchor={btnRef} onClose={close} />}
    </>
  );
}

function ComboList({ id, kind, count, items, hrefOf, withPalace, anchor, onClose }: {
  id: string; kind: ComboKind; count: number; items: ComboItem[]; hrefOf?: (b: string) => string; withPalace?: boolean;
  anchor: React.RefObject<HTMLButtonElement | null>; onClose: () => void;
}) {
  const sheet = useMedia("(max-width: 767px)");
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number; width: number } | null>(null);

  useLayoutEffect(() => {
    if (sheet) return;
    const place = () => {
      const r = anchor.current?.getBoundingClientRect();
      if (!r) return;
      const width = Math.min(440, window.innerWidth - 24);
      const left = Math.max(12, Math.min(r.left, window.innerWidth - width - 12));
      setPos({ top: Math.min(r.bottom + 6, Math.max(12, window.innerHeight - 200)), left, width });
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => { window.removeEventListener("resize", place); window.removeEventListener("scroll", place, true); };
  }, [sheet, anchor]);

  useEffect(() => {
    const onEsc = (e: globalThis.KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onEsc);
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (ref.current?.contains(t) || anchor.current?.contains(t)) return;
      onClose();
    };
    document.addEventListener("pointerdown", onDown, true);
    return () => { document.removeEventListener("keydown", onEsc); document.removeEventListener("pointerdown", onDown, true); };
  }, [anchor, onClose]);

  const ready = sheet || !!pos;
  useEffect(() => {
    if (ready) ref.current?.querySelector<HTMLElement>("[data-close]")?.focus({ preventScroll: true });
  }, [ready]);

  const onKey = (e: KeyboardEvent) => {
    e.stopPropagation();
    if (e.key === "Escape") { e.preventDefault(); onClose(); return; }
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
    : { position: "fixed", top: pos?.top ?? 0, left: pos?.left ?? 0, width: pos?.width ?? 440, maxHeight: "min(70vh, 560px)", borderRadius: 8, boxShadow: "0 8px 28px rgba(0,0,0,0.2)", visibility: pos ? "visible" : "hidden" };
  const label = COMBO_LABEL[kind];
  const tone = kind === "phanvi" ? "var(--teal)" : "var(--accent)";

  return createPortal(
    <>
      {sheet && <div aria-hidden onClick={(e) => { stop(e); onClose(); }} style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.35)" }} />}
      <div
        ref={ref}
        id={id}
        role="dialog"
        aria-modal={sheet ? true : undefined}
        aria-label={`${label} ×${count}`}
        data-combo-list={kind}
        onKeyDown={onKey}
        onClick={stop}
        onPointerDown={stop}
        style={{ zIndex: 1001, overflowY: "auto", boxSizing: "border-box", padding: "14px 16px 16px", background: "var(--paper-raised)", color: "var(--ink)", border: "1px solid var(--rule)", borderTop: `3px solid ${tone}`, display: "flex", flexDirection: "column", gap: 10, overflowWrap: "anywhere", ...panel }}
      >
        <div style={{ fontFamily: "var(--serif)", fontSize: 19, fontWeight: 500, lineHeight: 1.3 }}>{label} ×{count}</div>
        <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 10 }}>
          {items.map((it) => (
            <li key={`${it.branch}:${it.key}`} style={{ borderLeft: `2px solid ${tone}`, paddingLeft: 10, display: "flex", flexDirection: "column", gap: 2 }}>
              <span style={{ fontFamily: "var(--serif)", fontSize: 16, fontWeight: 500, lineHeight: 1.35 }}>
                {withPalace && <span style={{ fontFamily: "var(--sans)", fontSize: 12, color: "var(--ink-soft)", fontWeight: 600 }}>Cung {it.palaceName} · </span>}
                {it.name}
              </span>
              {it.why && (
                <span style={{ fontSize: 13, lineHeight: 1.55, color: "var(--ink-soft)" }}>
                  <strong style={{ color: "var(--ink)" }}>Vì sao thành cách: </strong>{it.why}
                </span>
              )}
              {hrefOf && (
                <Link href={`${hrefOf(it.branch)}#${CACH_CUC_ANCHOR}`} onClick={onClose} style={{ color: "var(--accent)", fontSize: 13, minHeight: 32, display: "inline-flex", alignItems: "center" }}>
                  Xem ở trang cung {it.palaceName}
                </Link>
              )}
            </li>
          ))}
        </ul>
        <button
          type="button"
          data-close
          onClick={onClose}
          style={{ alignSelf: "stretch", minHeight: 44, minWidth: 44, border: "1px solid var(--rule)", borderRadius: 0, background: "var(--paper-deep)", color: "var(--ink)", fontSize: 14, fontWeight: 600, cursor: "pointer" }}
        >
          Đóng
        </button>
      </div>
    </>,
    document.body,
  );
}

/** Hai badge của một cung (hoặc của cả lá số khi showCount) — mỗi nhóm có ≥ minCount cách mới hiện. */
export function ComboBadges({ dac, phanvi, hrefOf, size, minCount = 2, showCount, withPalace, max = 2 }: {
  dac: ComboItem[]; phanvi: ComboItem[]; hrefOf?: (b: string) => string; size?: "normal" | "small" | "tiny";
  minCount?: number; showCount?: boolean; withPalace?: boolean; max?: number;
}) {
  const list: { kind: ComboKind; items: ComboItem[] }[] = [];
  if (dac.length >= minCount) list.push({ kind: "dac", items: dac });
  if (phanvi.length >= minCount) list.push({ kind: "phanvi", items: phanvi });
  if (list.length === 0) return null;
  return (
    <div data-combo-row style={{ display: "flex", flexWrap: "wrap", gap: size === "tiny" ? 3 : 6, alignItems: "flex-start", minWidth: 0 }}>
      {list.slice(0, max).map((b) => (
        <ComboBadge key={b.kind} kind={b.kind} count={b.items.length} items={b.items} hrefOf={hrefOf} size={size} showCount={showCount} withPalace={withPalace} />
      ))}
    </div>
  );
}
