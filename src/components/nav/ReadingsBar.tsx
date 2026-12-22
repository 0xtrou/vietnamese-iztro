"use client";

import Link from "next/link";
/**
 * Nav chung của lá số (một hàng): Lá số · các bản luận giải (Khung lá số, Luận giải chung, Cung, Sao,
 * Vận hạn, Cân xương) · thiết lập (Cách luận, Thông tin, Kết nối — truyền qua `trailing`).
 * Chủ lá số thấy thêm trạng thái "Đã luận" + bộ đếm.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { AppNavTab } from "./AppNav";
import { computeAstrolabe, resolvePeriod, type BirthInput } from "@/lib/iztro-service";
import { DOMAIN_LABELS, type OverviewDomain } from "@/lib/interpretation/overview";
import { listSavedReadings, type SavedReadingRef } from "@/lib/actions/readings";
import { useSettings } from "@/lib/settings-context";
import { starAnchorId } from "@/components/detail/anchors";
import { IconChevronDown, IconClose } from "./icons";
import { Skel } from "@/components/skeleton/Skel";
import {
  countPeriodReadings,
  countStarReadings,
  hasDomainReading,
  hasFrameReading,
  hasPalaceReading,
  hasPeriodReading,
  hasStarReading,
} from "./readings-match";

type GroupKey = "domain" | "palace" | "star" | "period";
const DOMAINS: OverviewDomain[] = ["spiritual", "social", "career-family", "legacy", "menh-tai-quan", "menh-tat-than", "body"];

/** Vị trí 12 cung theo lưới 4×4 truyền thống (hàng trên xuống, "" = ô giữa). */
const GRID: string[] = ["Tỵ", "Ngọ", "Mùi", "Thân", "Thìn", "", "", "Dậu", "Mão", "", "", "Tuất", "Dần", "Sửu", "Tý", "Hợi"];

export function ReadingsBar({
  chartId, isOwner, input, active, trailing,
}: {
  chartId: string;
  isOwner?: boolean;
  input?: BirthInput;
  /** Trang đang mở → mục tương ứng được đánh dấu. */
  active?: AppNavTab;
  /** Mục thiết lập ở cuối hàng (Cách luận, Thông tin, Kết nối). */
  trailing?: ReactNode;
}) {
  const { layer, frame } = useSettings();
  const [open, setOpen] = useState<GroupKey | null>(null);
  const [refs, setRefs] = useState<SavedReadingRef[] | null>(null);
  const [starTotal, setStarTotal] = useState<number | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRefs = useRef<Partial<Record<GroupKey, HTMLButtonElement | null>>>({});
  const year = new Date().getFullYear();
  const showStatus = !!isOwner && refs !== null;
  const f = useMemo(() => ({ layer, frame }), [layer, frame]);
  const list = refs ?? [];

  const refresh = useCallback(() => {
    if (!isOwner) return;
    listSavedReadings(chartId).then((r) => setRefs(r)).catch(() => {});
  }, [chartId, isOwner]);
  useEffect(() => { refresh(); }, [refresh]);

  const astrolabe = useMemo(() => (open && input ? computeAstrolabe(input) : null), [open, input]);

  const close = useCallback((refocus = false) => {
    setOpen((cur) => {
      if (cur && refocus) triggerRefs.current[cur]?.focus();
      return null;
    });
  }, []);

  useEffect(() => {
    if (!open) return;
    function onDown(e: MouseEvent | TouchEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) close();
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") close(true);
    }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown);
    document.addEventListener("keydown", onKey);
    refresh();
    panelRef.current?.querySelector<HTMLElement>("a,input,button")?.focus();
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close, refresh]);

  useEffect(() => {
    if (astrolabe) setStarTotal(astrolabe.palaces.reduce((n, p) => n + p.majorStars.length + p.minorStars.length, 0));
  }, [astrolabe]);

  const base = `/chart/${chartId}`;

  // Hàng cuộn ngang (điện thoại, màn vừa): đưa mục đang mở vào tầm nhìn.
  useEffect(() => {
    const row = wrapRef.current?.querySelector<HTMLElement>(".rb-row");
    const cur = row?.querySelector<HTMLElement>('[aria-current="page"]');
    if (row && cur) row.scrollLeft = cur.offsetLeft + cur.offsetWidth + 16 - row.clientWidth;
  }, [active]);

  // Mục trong bảng: sang trang khác thì GIỮ bảng mở (để spinner của mục còn thấy, trang tải xong sẽ thay hẳn);
  // chỉ đóng ngay khi nhảy neo (#) trong cùng trang.
  const onItemClick = (e: React.MouseEvent<HTMLElement>) => {
    const a = e.currentTarget as HTMLAnchorElement;
    if (!a.pathname || a.pathname + a.search === location.pathname + location.search) close();
  };

  const done = (on: boolean, text = true) =>
    showStatus && on ? (
      <span title="Đã luận" aria-label="Đã luận" style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11, color: "var(--hoa-loc)", whiteSpace: "nowrap", flexShrink: 0 }}>
        <span aria-hidden="true" style={{ width: 7, height: 7, borderRadius: 999, background: "var(--hoa-loc)" }} />
        {text && "Đã luận"}
      </span>
    ) : null;

  // Bộ đếm chiếm đúng số ký tự của nó; khối chờ cùng chiều rộng → số hiện ra không làm nút nhảy.
  const counter = (n: number, total?: number | null) => {
    const label = total ? `${n}/${total}` : String(n);
    return !isOwner ? null : showStatus ? (
      <span className="rb-count" data-on={n > 0 ? "1" : undefined}>{label}</span>
    ) : (
      <Skel w={label.length * 7} h={12} r={4} style={{ flexShrink: 0 }} />
    );
  };

  const domainDone = DOMAINS.filter((d) => hasDomainReading(list, f, d)).length;
  const palaceDone = astrolabe
    ? astrolabe.palaces.filter((p) => hasPalaceReading(list, f, p.earthlyBranch)).length
    : list.filter((r) => r.scope === "palace-synthesis" && r.layer === layer && r.frame === frame && r.periodKey?.startsWith("natal:")).length;

  const groupBtn = (key: GroupKey, label: string, count: ReactNode, on = false) => (
    <button
      key={key}
      data-active={on ? "1" : undefined}
      ref={(el) => { triggerRefs.current[key] = el; }}
      type="button"
      className="rb-btn"
      aria-expanded={open === key}
      aria-haspopup="true"
      aria-controls={open === key ? "rb-panel" : undefined}
      data-open={open === key ? "1" : undefined}
      onClick={() => setOpen(open === key ? null : key)}
    >
      <span>{label}</span>
      {count}
      <IconChevronDown size={12} />
    </button>
  );
  const linkBtn = (href: string, label: string, extra?: ReactNode, on = false) => (
    <Link key={label} href={href} className="rb-btn" aria-current={on ? "page" : undefined} data-active={on ? "1" : undefined} style={{ textDecoration: "none" }}>
      <span>{label}</span>
      {extra}
    </Link>
  );

  return (
    <div ref={wrapRef} className="rb-wrap" data-open={open ? "1" : undefined}>
      <nav className="rb-row" aria-label="Lá số">
        {linkBtn(base, "Lá số", undefined, active === "map")}
        <span aria-hidden="true" className="rb-sep" />
        <span className="rb-title">Luận giải</span>
        {linkBtn(`${base}/overview?periodKind=natal#khung-la-so`, "Khung lá số", done(hasFrameReading(list, f), false), active === "overview")}
        {groupBtn("domain", "Luận giải chung", counter(domainDone, DOMAINS.length))}
        {groupBtn("palace", "Cung", counter(palaceDone, 12), active === "palace")}
        {input && groupBtn("star", "Sao", counter(countStarReadings(list, f), starTotal))}
        {groupBtn("period", "Vận hạn", counter(countPeriodReadings(list, f)), active === "vanhan")}
        {linkBtn(`${base}/can-xuong`, "Cân xương", undefined, active === "canxuong")}
        {trailing && (
          <>
            <span className="rb-spacer" aria-hidden="true" />
            {trailing}
          </>
        )}
      </nav>

      {open && (
        <>
          <div className="rb-backdrop" onClick={() => close()} aria-hidden="true" />
          <div ref={panelRef} id="rb-panel" className="rb-panel" role="region" aria-label={`Luận giải: ${labelOf(open)}`}>
            <div className="rb-sheet-head">
              <span style={{ fontFamily: "var(--serif)", fontSize: 17, fontWeight: 500 }}>{labelOf(open)}</span>
              <button type="button" aria-label="Đóng" onClick={() => close(true)} style={{ width: 44, height: 44, border: "none", background: "transparent", color: "var(--ink)", cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                <IconClose />
              </button>
            </div>

            {open === "domain" && (
              <div className="rb-list">
                {DOMAINS.map((d) => (
                  <Link key={d} href={`${base}/overview?periodKind=natal#khia-canh-${d}`} className="rb-item" onClick={onItemClick}>
                    <span>{DOMAIN_LABELS[d]}</span>
                    {done(hasDomainReading(list, f, d))}
                  </Link>
                ))}
              </div>
            )}

            {open === "palace" && astrolabe && (
              <div className="rb-grid">
                {GRID.map((b, i) => {
                  const p = astrolabe.palaces.find((x) => x.earthlyBranch === b);
                  if (!p) return <span key={i} className="rb-grid-gap" aria-hidden="true" />;
                  return (
                    <Link key={b} href={`${base}/palace/${encodeURIComponent(b)}?periodKind=natal&refYear=${year}#luan-giai-cung`} className="rb-item rb-cell" onClick={onItemClick}>
                      <span style={{ fontWeight: 600 }}>{p.name}</span>
                      <span style={{ fontSize: 12, color: "var(--ink-faint)" }}>{b}</span>
                      {done(hasPalaceReading(list, f, b))}
                    </Link>
                  );
                })}
              </div>
            )}
            {open === "palace" && !astrolabe && <p className="rb-note">Cần dữ liệu ngày sinh để liệt kê cung.</p>}

            {open === "star" && astrolabe && (
              <div className="rb-stars">
                {astrolabe.palaces.map((p) => {
                  const stars = [...p.majorStars, ...p.minorStars];
                  if (!stars.length) return null;
                  return (
                    <section key={p.earthlyBranch} className="rb-star-group">
                      <h3>{p.name} <span>{p.earthlyBranch}</span></h3>
                      <div className="rb-chips">
                        {stars.map((s) => (
                          <Link key={s.name} href={`${base}/palace/${encodeURIComponent(p.earthlyBranch)}#${starAnchorId(s.name)}`} className="rb-item rb-chip" onClick={onItemClick}>
                            <span>{s.name}</span>
                            {done(hasStarReading(list, f, p.earthlyBranch, s.name), false)}
                          </Link>
                        ))}
                      </div>
                    </section>
                  );
                })}
              </div>
            )}

            {open === "period" && astrolabe && (
              <PeriodPanel base={base} chartId={chartId} astrolabe={astrolabe} refs={list} f={f} done={done} onNavigate={onItemClick} />
            )}
          </div>
        </>
      )}
    </div>
  );

  function labelOf(k: GroupKey) {
    return { domain: "Luận giải chung", palace: "Cung", star: "Sao", period: "Vận hạn" }[k];
  }
}

function PeriodPanel({
  base,
  astrolabe,
  refs,
  f,
  done,
  onNavigate,
}: {
  base: string;
  chartId: string;
  astrolabe: ReturnType<typeof computeAstrolabe>;
  refs: SavedReadingRef[];
  f: { layer: string; frame: string };
  done: (on: boolean, text?: boolean) => ReactNode;
  onNavigate: (e: React.MouseEvent<HTMLElement>) => void;
}) {
  const nowYear = new Date().getFullYear();
  const [year, setYear] = useState(nowYear);
  const birthYear = parseInt(String(astrolabe.solarDate).split("-")[0], 10) || nowYear;
  const decadals = astrolabe.palaces
    .map((p) => ({ name: String(p.name), range: p.decadal?.range as [number, number] | undefined }))
    .filter((d): d is { name: string; range: [number, number] } => !!d.range)
    .sort((a, b) => a.range[0] - b.range[0]);
  const ageLabel = resolvePeriod(astrolabe, "ageYearly", new Date(year, 6, 1)).label;
  const link = (kind: string, y: number) => `${base}/van-han?periodKind=${kind}&refYear=${y}#van-han`;
  const clampYear = (v: number) => setYear(Math.min(2200, Math.max(1900, v || nowYear)));

  return (
    <div className="rb-period">
      <section>
        <h3>Đại hạn</h3>
        <div className="rb-chips">
          {decadals.map((d) => (
            <Link key={d.range[0]} href={link("decadal", birthYear + d.range[0] - 1)} className="rb-item rb-chip" onClick={onNavigate}>
              <span>{d.range[0]}-{d.range[1]} tuổi · {d.name}</span>
              {done(hasPeriodReading(refs, f, `decadal:Đại Hạn ${d.range[0]}-${d.range[1]}`), false)}
            </Link>
          ))}
        </div>
      </section>
      <section>
        <h3>Năm xem</h3>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <button type="button" className="rb-step" aria-label="Năm trước" onClick={() => clampYear(year - 1)}>-</button>
          <input
            type="number"
            aria-label="Năm xem"
            value={year}
            min={1900}
            max={2200}
            onChange={(e) => clampYear(Number(e.target.value))}
            style={{ width: 88, height: 44, boxSizing: "border-box", textAlign: "center", border: "1px solid var(--line)", borderRadius: 8, background: "var(--paper)", color: "var(--ink)", fontFamily: "var(--sans)", fontSize: 15 }}
          />
          <button type="button" className="rb-step" aria-label="Năm sau" onClick={() => clampYear(year + 1)}>+</button>
        </div>
        <div className="rb-chips" style={{ marginTop: 8 }}>
          <Link href={link("yearly", year)} className="rb-item rb-chip" onClick={onNavigate}>
            <span>Lưu niên {year}</span>
            {done(hasPeriodReading(refs, f, `yearly:Lưu Niên ${year}`), false)}
          </Link>
          <Link href={link("ageYearly", year)} className="rb-item rb-chip" onClick={onNavigate}>
            <span>{ageLabel}</span>
            {done(hasPeriodReading(refs, f, `ageYearly:${ageLabel}`), false)}
          </Link>
        </div>
      </section>
    </div>
  );
}

