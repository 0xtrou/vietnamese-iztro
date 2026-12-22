"use client";

/**
 * Bản đồ 4×4 (Tỵ góc trên trái) + la bàn ở giữa + lớp SVG:
 *  - tam phương tứ chính nét đứt từ cung đang xem tới tam hợp / xung chiếu,
 *  - Phi Hóa của giai đoạn đang xem (mũi tên màu Hóa) từ Mệnh giai đoạn tới cung nhận.
 * Lớp SVG chỉ là hình minh họa (aria-hidden); thông tin vẫn nằm đủ ở ô cung + panel Luận cung.
 */
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import type {
  Astrolabe,
  BirthInput,
  PeriodInfo,
  PeriodKind,
  PhiHoaLanding,
  MutagenKey,
} from "@/lib/iztro-service";
import { HOA_VAR, MIEN_LABEL, MIEN_VAR, type Mien } from "@/lib/mien";
import { usePathname } from "next/navigation";
import { useCachCuc } from "@/components/cach-cuc/useCachCuc";
import { comboOf } from "@/components/cach-cuc/combo";
import { periodQuery } from "@/components/detail/DetailBar";
import { MapCell, type CellTag } from "./MapCell";
import { CompassCell } from "./ChartCompass";
import { cachLinesOf, relationsOf, type CellModel } from "./map-data";

export const PERIOD_KIND_LABEL: Record<string, string> = {
  decadal: "Đại hạn",
  yearly: "Lưu niên",
  ageYearly: "Tiểu hạn",
};

interface Box { cx: number; cy: number; hw: number; hh: number }

function edgePoint(from: Box, to: Box, gap = 2): { x: number; y: number } {
  const dx = to.cx - from.cx;
  const dy = to.cy - from.cy;
  if (dx === 0 && dy === 0) return { x: from.cx, y: from.cy };
  const t = Math.min(dx !== 0 ? from.hw / Math.abs(dx) : Infinity, dy !== 0 ? from.hh / Math.abs(dy) : Infinity);
  const len = Math.hypot(dx, dy);
  const k = Math.min(t, 1) + gap / len;
  return { x: from.cx + dx * Math.min(k, 1), y: from.cy + dy * Math.min(k, 1) };
}

const MIEN_ORDER: Mien[] = ["noitam", "xahoi", "giadinh", "disan"];
const HOA_ORDER: { k: MutagenKey; label: string }[] = [
  { k: "loc", label: "Lộc" }, { k: "quyen", label: "Quyền" }, { k: "khoa", label: "Khoa" }, { k: "ki", label: "Kỵ" },
];

export interface LifeMapProps {
  cells: Record<string, CellModel>;
  astrolabe: Astrolabe;
  input: BirthInput;
  period: PeriodInfo;
  periodKind: PeriodKind;
  phiHoa: PhiHoaLanding[];
  selected: string;
  onSelect: (branch: string) => void;
  /** Mở trang luận giải cung từ ô đang chọn. */
  onOpen?: (branch: string) => void;
  onOverview: () => void;
  compact: boolean;
  /** Các chi có bản luận giải đã lưu (ghim "Đã luận"). */
  pinned?: Set<string>;
}

export function LifeMap({ cells, astrolabe, input, period, periodKind, phiHoa, selected, onSelect, onOpen, onOverview, compact, pinned }: LifeMapProps) {
  const chartId = /^\/dashboard\/chart\/([^/]+)/.exec(usePathname() ?? "")?.[1] ?? null;
  const cachState = useCachCuc(astrolabe, period);
  const cachByBranch = useMemo(() => {
    const m = new Map<string, ReturnType<typeof cachLinesOf>>();
    if (cachState.status === "ready") cachState.byBranch.forEach((row, b) => m.set(b, cachLinesOf(row)));
    return m;
  }, [cachState]);
  const comboByBranch = useMemo(() => {
    const m = new Map<string, ReturnType<typeof comboOf>>();
    if (cachState.status === "ready") cachState.byBranch.forEach((row, b) => m.set(b, comboOf(row)));
    return m;
  }, [cachState]);
  const comboQuery = periodQuery(period);
  const comboHref = useCallback((b: string) => `/dashboard/chart/${chartId}/palace/${encodeURIComponent(b)}${comboQuery}`, [chartId, comboQuery]);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const refs = useRef<Record<string, HTMLDivElement | null>>({});
  const [boxes, setBoxes] = useState<Record<string, Box>>({});
  const [size, setSize] = useState({ w: 0, h: 0 });

  const setRef = useCallback((branch: string, el: HTMLDivElement | null) => {
    refs.current[branch] = el;
  }, []);

  const measure = useCallback(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const wr = wrap.getBoundingClientRect();
    const next: Record<string, Box> = {};
    Object.entries(refs.current).forEach(([b, el]) => {
      if (!el) return;
      const r = el.getBoundingClientRect();
      next[b] = { cx: r.left - wr.left + r.width / 2, cy: r.top - wr.top + r.height / 2, hw: r.width / 2, hh: r.height / 2 };
    });
    setBoxes(next);
    setSize({ w: wr.width, h: wr.height });
  }, []);

  useLayoutEffect(() => {
    measure();
    const wrap = wrapRef.current;
    if (!wrap || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [measure, cells, compact]);

  const rel = useMemo(() => relationsOf(selected), [selected]);
  const relatedSet = useMemo(() => new Set([selected, ...rel.trine, rel.opposite]), [selected, rel]);

  const natalSoul = astrolabe.earthlyBranchOfSoulPalace;
  const periodTag = periodKind !== "natal" ? PERIOD_KIND_LABEL[periodKind] : null;

  const flows = useMemo(() => {
    if (periodKind === "natal" || !period.startBranch) return [];
    const src = boxes[period.startBranch];
    if (!src) return [];
    return phiHoa
      .filter((ph) => ph.branch && ph.branch !== period.startBranch && boxes[ph.branch])
      .map((ph, i, arr) => {
        const dst = boxes[ph.branch as string];
        // lệch nhẹ để 4 mũi tên không chồng lên nhau
        const off = (i - (arr.length - 1) / 2) * 7;
        const a = { ...src, cx: src.cx + off, cy: src.cy + off * 0.6 };
        const b = { ...dst, cx: dst.cx - off, cy: dst.cy - off * 0.6 };
        const p0 = edgePoint(a, b, 0);
        const p1 = edgePoint(b, a, 5);
        const mx = (p0.x + p1.x) / 2;
        const my = (p0.y + p1.y) / 2;
        const dx = p1.x - p0.x;
        const dy = p1.y - p0.y;
        const len = Math.hypot(dx, dy) || 1;
        const bend = 0.18 * len * (i % 2 === 0 ? 1 : -1);
        const qx = mx + (-dy / len) * bend;
        const qy = my + (dx / len) * bend;
        return { key: ph.key, d: `M${p0.x} ${p0.y} Q${qx} ${qy} ${p1.x} ${p1.y}`, id: `${ph.key}-${ph.starName}` };
      });
  }, [boxes, phiHoa, period.startBranch, periodKind]);

  const lines = useMemo(() => {
    const from = boxes[selected];
    if (!from) return [];
    return [...rel.trine, rel.opposite]
      .filter((b) => boxes[b])
      .map((b) => {
        const p0 = edgePoint(from, boxes[b], 0);
        const p1 = edgePoint(boxes[b], from, 0);
        return { b, x1: p0.x, y1: p0.y, x2: p1.x, y2: p1.y, opposite: b === rel.opposite };
      });
  }, [boxes, selected, rel]);

  const tagsFor = (c: CellModel): CellTag[] => {
    const t: CellTag[] = [];
    if (c.branch === selected) t.push({ text: "Đang xem", tone: "accent" });
    if (periodTag && c.branch === period.startBranch) t.push({ text: periodTag, tone: "ink" });
    if (periodKind !== "natal" && c.branch === natalSoul) t.push({ text: "Mệnh bản mệnh", tone: "indigo" });
    return t;
  };

  const gap = compact ? 5 : 10;

  return (
    <div>
      <div ref={wrapRef} style={{ position: "relative", paddingTop: 10 }}>
        <div
          role="group"
          aria-label="Lá số 12 cung"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
            gridTemplateRows: compact ? "repeat(4, minmax(88px, auto))" : "repeat(4, minmax(230px, auto))",
            gap,
          }}
        >
          {Object.values(cells).map((c) => (
            <MapCell
              key={c.branch}
              cell={c}
              mode={compact ? "compact" : "full"}
              selected={c.branch === selected}
              dimmed={!relatedSet.has(c.branch)}
              tags={tagsFor(c)}
              onSelect={onSelect}
              onOpen={onOpen}
              pin={pinned?.has(c.branch)}
              cach={cachByBranch.get(c.branch)}
              combo={comboByBranch.get(c.branch)}
              comboHref={chartId ? comboHref : undefined}
              setRef={setRef}
            />
          ))}
          <CompassCell
            astrolabe={astrolabe}
            input={input}
            period={period}
            phiHoa={phiHoa}
            onOverview={onOverview}
            mini={compact}
          />
        </div>

        {/* Lớp phủ trên cùng (trên ô cung + ô giữa, không bắt chuột): tam phương tứ chính + Phi Hóa.
            Nét mờ vừa phải (opacity ~0.55) để vẫn đọc được chữ bên dưới. */}
        <svg width={size.w} height={size.h} viewBox={`0 0 ${size.w || 1} ${size.h || 1}`} aria-hidden="true" focusable="false"
          style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", overflow: "visible", zIndex: 10 }}>
          <defs>
            {HOA_ORDER.map(({ k }) => (
              <marker key={k} id={`lm-arrow-${k}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                <path d="M0 0 L10 5 L0 10 z" style={{ fill: HOA_VAR[k] }} />
              </marker>
            ))}
          </defs>
          <g style={{ stroke: "var(--accent)" }} strokeWidth={compact ? 1.2 : 1.6} strokeDasharray="5 5" opacity={0.55}>
            {lines.map((l) => (
              <line key={l.b} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} />
            ))}
          </g>
          <g fill="none" strokeWidth={compact ? 1.8 : 2.4} strokeLinecap="round" opacity={0.7}>
            {flows.map((f) => (
              <path key={f.id} d={f.d} style={{ stroke: HOA_VAR[f.key] }} markerEnd={`url(#lm-arrow-${f.key})`} />
            ))}
          </g>
        </svg>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 18px", marginTop: 12, fontSize: 12, color: "var(--ink-soft)", alignItems: "center" }}>
        <span style={{ display: "flex", flexWrap: "wrap", gap: "6px 12px" }}>
          {MIEN_ORDER.map((m) => (
            <span key={m} style={{ display: "flex", alignItems: "center", gap: 6, whiteSpace: "nowrap" }}>
              <span aria-hidden style={{ width: 11, height: 11, borderRadius: 3, background: MIEN_VAR[m], border: "1px solid var(--rule)" }} />
              {MIEN_LABEL[m]}
            </span>
          ))}
        </span>
        <span style={{ display: "flex", alignItems: "center", gap: 6, whiteSpace: "nowrap" }}>
          <svg width="26" height="6" aria-hidden="true"><line x1="0" y1="3" x2="26" y2="3" style={{ stroke: "var(--accent)" }} strokeWidth="1.5" strokeDasharray="5 5" /></svg>
          Tam phương tứ chính (tam hợp, xung chiếu)
        </span>
        <span style={{ display: "flex", alignItems: "center", gap: 6, whiteSpace: "nowrap" }}>
          <svg width="26" height="6" aria-hidden="true"><line x1="0" y1="3" x2="26" y2="3" style={{ stroke: "var(--hoa-loc)" }} strokeWidth="2.4" /></svg>
          Phi Hóa
          {HOA_ORDER.map(({ k, label }) => (
            <span key={k} style={{ color: HOA_VAR[k], fontWeight: 600 }}>{label}</span>
          ))}
        </span>
      </div>
    </div>
  );
}
