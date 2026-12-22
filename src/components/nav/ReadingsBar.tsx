"use client";

import Link from "next/link";
/**
 * Nav của hồ sơ (ADR 0013): Tổng quan, một hàng bộ môn (features.tsx) và Cài đặt ở sát phải. Mỗi bộ môn mở một bảng menu con.
 * Lá số Tử Vi: menu con chia nhóm bên trái, danh sách của mục đang chọn (khía cạnh, cung, sao, kỳ vận) bên phải.
 * Điện thoại: bảng trượt từ đáy, chọn mục thì sang danh sách, có nút quay lại.
 * `drawer`: menu con Tử Vi dựng thẳng thành danh sách dọc trong ngăn trái của khung đọc sách.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { AppNavTab } from "./AppNav";
import { computeAstrolabe, resolvePeriod, type BirthInput } from "@/lib/iztro-service";
import { DOMAIN_LABELS, type OverviewDomain } from "@/lib/interpretation/overview";
import { listSavedReadings, type SavedReadingRef } from "@/lib/actions/readings";
import { isChild } from "@/lib/tre-em";
import { useSettings } from "@/lib/settings-context";
import { starAnchorId } from "@/components/detail/anchors";
import { FEATURES, itemsFor, type FeatureKey } from "./features";
import { IconBack, IconBook, IconChevronDown, IconClock, IconClose, IconFrame, IconHome, IconLens, IconMap, IconPen, IconPlug, IconShare, IconSliders, IconStar, IconTuVi, IconUser } from "./icons";
import { FRAME_NAME, LAYER_NAME } from "./lens-labels";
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

type MenuKey = FeatureKey | "caidat";
type GroupKey = "domain" | "palace" | "star" | "period";
const DOMAINS: OverviewDomain[] = ["spiritual", "social", "career-family", "legacy", "menh-tai-quan", "menh-tat-than", "body"];

/** Vị trí 12 cung theo lưới 4×4 truyền thống (hàng trên xuống, "" = ô giữa). */
const GRID: string[] = ["Tỵ", "Ngọ", "Mùi", "Thân", "Thìn", "", "", "Dậu", "Mão", "", "", "Tuất", "Dần", "Sửu", "Tý", "Hợi"];

const LABEL: Record<GroupKey, string> = { domain: "Luận giải chung", palace: "Cung", star: "Sao", period: "Vận hạn" };

export function ReadingsBar({
  chartId, isOwner, input, active, drawer,
}: {
  chartId: string;
  isOwner?: boolean;
  input?: BirthInput;
  /** Trang đang mở → mục tương ứng được đánh dấu. */
  active?: AppNavTab;
  drawer?: boolean;
}) {
  const { layer, frame } = useSettings();
  const [open, setOpen] = useState<MenuKey | null>(null);
  /** Mục người dùng đã chọn trong menu Tử Vi; null = màn rộng hiện mục của trang đang mở, điện thoại hiện menu. */
  const [sub, setSub] = useState<GroupKey | null>(null);
  const [refs, setRefs] = useState<SavedReadingRef[] | null>(null);
  const [starTotal, setStarTotal] = useState<number | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const triggerRefs = useRef<Partial<Record<MenuKey | GroupKey, HTMLButtonElement | null>>>({});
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
    setSub(null);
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
    panelRef.current?.querySelector<HTMLElement>(".rb-menu a, .rb-menu button")?.focus();
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close, refresh]);

  // Nút quay lại chỉ hiện trên điện thoại; màn rộng nó ẩn nên lệnh này không cướp tiêu điểm.
  useEffect(() => { if (sub) backRef.current?.focus(); }, [sub]);

  useEffect(() => {
    if (astrolabe) setStarTotal(astrolabe.palaces.reduce((n, p) => n + p.majorStars.length + p.minorStars.length, 0));
  }, [astrolabe]);

  const base = `/dashboard/chart/${chartId}`;

  // Hàng cuộn ngang (điện thoại, màn vừa): đưa mục đang mở vào tầm nhìn.
  useEffect(() => {
    const row = wrapRef.current?.querySelector<HTMLElement>(".rb-row");
    const cur = row?.querySelector<HTMLElement>('[data-active="1"]');
    if (row && cur && !cur.classList.contains("rb-end")) row.scrollLeft = cur.offsetLeft - 16;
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

  const view: GroupKey = sub ?? (active === "palace" ? "palace" : active === "vanhan" ? "period" : "domain");
  const here: MenuKey | "home" = FEATURES.some((x) => x.path && x.key === active) ? (active as FeatureKey)
    : active === "home" || active === "journal" ? "home"
    : active === "lens" || active === "info" || active === "connect" ? "caidat" : "tuvi";
  const owner = !!isOwner && !!input;

  const link = (tab: AppNavTab | null, href: string, icon: ReactNode, label: string, extra?: ReactNode) => (
    <Link key={label} href={href} className="rb-mi" aria-current={tab && active === tab ? "page" : undefined} onClick={onItemClick}>
      {icon}<span>{label}</span>{extra}
    </Link>
  );
  const deep = (key: GroupKey, icon: ReactNode, count: ReactNode) => (
    <button key={key} type="button" ref={(el) => { triggerRefs.current[key] = el; }} className="rb-mi" aria-controls="rb-detail"
      data-on={!drawer && view === key ? "1" : undefined} onClick={() => { setOpen("tuvi"); setSub(key); }}>
      {icon}<span>{LABEL[key]}</span>{count}<IconChevronDown size={12} />
    </button>
  );
  const group = (title: string, items: ReactNode) => <section key={title}><h3 className="rb-title">{title}</h3>{items}</section>;

  const tuviMenu = (
    <div className="rb-menu">
      {group("Lá số", link("map", base, <IconMap size={18} />, "Xem lá số"))}
      {group("Luận giải", <>
        {link("overview", `${base}/overview?periodKind=natal#khung-la-so`, <IconFrame />, "Khung lá số", done(hasFrameReading(list, f)))}
        {deep("domain", <IconBook />, counter(domainDone, DOMAINS.length))}
        {deep("palace", <IconTuVi />, counter(palaceDone, 12))}
        {input && deep("star", <IconStar />, counter(countStarReadings(list, f), starTotal))}
        {deep("period", <IconClock />, counter(countPeriodReadings(list, f)))}
      </>)}
    </div>
  );
  const settingsMenu = (
    <>
      {owner && group("Hồ sơ", <>
        {link("info", `${base}/thong-tin`, <IconUser />, "Thông tin hồ sơ")}
        {link(null, `${base}/thong-tin#chia-se`, <IconShare />, "Chia sẻ, ẩn, xoá")}
      </>)}
      {group("Lá số Tử Vi", <>
        {owner && link(null, `${base}/thong-tin#cach-an-sao`, <IconTuVi />, "Cách an sao")}
        {link("lens", `${base}/cach-luan`, <IconLens size={18} />, "Cách luận", <small>{LAYER_NAME[layer]} · {FRAME_NAME[frame]}</small>)}
      </>)}
      {owner && group("Kết nối", link("connect", `${base}/ket-noi`, <IconPlug size={18} />, "Kết nối"))}
    </>
  );
  const feature = FEATURES.find((x) => x.key === open);
  const title = feature?.label ?? "Cài đặt";

  return (
    <div ref={wrapRef} className="rb-wrap" data-open={open ? "1" : undefined}>
      {drawer ? (
        <nav aria-label="Hồ sơ">
          <div className="rb-menu">
            {group("Hồ sơ", <>
              {link("home", `${base}/tong-quan`, <IconHome />, "Tổng quan")}
              {owner && link("journal", `${base}/nhat-ky`, <IconPen />, "Nhật ký")}
            </>)}
          </div>
          {tuviMenu}
          <div className="rb-menu">
            {group("Bộ môn khác", FEATURES.filter((x) => x.path).map((x) => link(x.key as AppNavTab, `${base}/${x.path}`, x.icon, x.label)))}
          </div>
          <div className="rb-menu">{settingsMenu}</div>
        </nav>
      ) : (
        <nav className="rb-row" aria-label="Bộ môn">
          <Link href={`${base}/tong-quan`} className="rb-btn" data-active={here === "home" ? "1" : undefined} aria-current={active === "home" ? "page" : undefined}>
            <IconHome /><span>Tổng quan</span>
          </Link>
          {[...FEATURES, { key: "caidat" as const, label: "Cài đặt", icon: <IconSliders /> }].map((x) => (
            <button key={x.key} type="button" ref={(el) => { triggerRefs.current[x.key] = el; }} className={x.key === "caidat" ? "rb-btn rb-end" : "rb-btn"}
              data-active={x.key === here ? "1" : undefined} data-open={open === x.key ? "1" : undefined}
              aria-expanded={open === x.key} aria-controls={open === x.key ? "rb-panel" : undefined}
              onClick={() => { setSub(null); setOpen(open === x.key ? null : x.key); }}>
              {x.icon}<span>{x.label}</span>
              <IconChevronDown size={12} />
            </button>
          ))}
        </nav>
      )}

      {open && (
        <>
          <div className="rb-backdrop" onClick={() => close()} aria-hidden="true" />
          <div ref={panelRef} id="rb-panel" className="rb-panel" data-menu={open} data-vol={feature?.key} data-sub={sub ?? undefined} role="region" aria-label={title}>
            <div className="rb-sheet-head">
              {sub && !drawer && (
                <button ref={backRef} type="button" aria-label={`Quay lại ${title}`} onClick={() => { setSub(null); requestAnimationFrame(() => triggerRefs.current[sub]?.focus()); }}><IconBack /></button>
              )}
              <span>{sub ? LABEL[sub] : title}</span>
              <button type="button" aria-label="Đóng" onClick={() => close(true)}><IconClose /></button>
            </div>

            {open === "caidat" && <div className="rb-menu">{settingsMenu}</div>}

            {feature && <div key={feature.key} className="rb-book">
              {!drawer && <div className="rb-cover">{feature.icon}<b>{feature.label}</b><p>{feature.desc}</p></div>}
              {feature.items && (
                <div className="rb-menu rb-menu-row">
                  {group(`Trên trang ${feature.label}`, itemsFor(feature, !!input && isChild(input)).map(([hash, icon, label]) => link(null, `${base}/${feature.path}#${hash}`, icon, label)))}
                </div>
              )}

            {open === "tuvi" && <div className="rb-cols">
              {!drawer && tuviMenu}
              <div id="rb-detail" className="rb-detail" role="group" aria-label={LABEL[view]}>
            {view === "domain" && (
              <div className="rb-list">
                {DOMAINS.map((d) => (
                  <Link key={d} href={`${base}/overview?periodKind=natal#khia-canh-${d}`} className="rb-item" onClick={onItemClick}>
                    <span>{DOMAIN_LABELS[d]}</span>
                    {done(hasDomainReading(list, f, d))}
                  </Link>
                ))}
              </div>
            )}

            {view === "palace" && astrolabe && (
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
            {view === "palace" && !astrolabe && <p className="rb-note">Cần dữ liệu ngày sinh để liệt kê cung.</p>}

            {view === "star" && astrolabe && (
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

            {view === "period" && astrolabe && (
              <PeriodPanel base={base} chartId={chartId} astrolabe={astrolabe} refs={list} f={f} done={done} onNavigate={onItemClick} />
            )}
              </div>
            </div>}
            </div>}
          </div>
        </>
      )}
    </div>
  );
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

