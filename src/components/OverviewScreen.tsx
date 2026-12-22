"use client";

import { SignInHint } from "./SignInHint";
import { Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  Astrolabe,
  BirthInput,
  PeriodInfo,
  MUTAGEN_LABELS,
  MUTAGEN_COLORS,
} from "@/lib/iztro-service";
import type { MutagenKey } from "@/lib/iztro-service";
import { useKnowledge } from "@/lib/knowledge-context";
import { Skel, SkelRegion } from "@/components/skeleton/Skel";
import { useSettings } from "@/lib/settings-context";
import {
  buildDomainKnowledgePack,
  type DomainKnowledgePack,
  type OverviewDomain,
  DOMAIN_LABELS,
  DOMAIN_DESCRIPTIONS,
} from "@/lib/interpretation/domain-pack";
import type { PalaceKnowledgePack } from "@/lib/interpretation/knowledge-pack";
import type { Frame, Layer } from "@/lib/interpretation/types";
import type { KnowledgeIndex } from "@/lib/interpretation/knowledge-types";
import { elementOf, ELEMENT_VARS } from "@/lib/star-elements";
import { buildCacheKey } from "@/lib/llm-cache";
import { buildChartCenterInfo } from "@/lib/chart-center-info";
import { BookReader, BookPages, BookStack, BookAppendix, BookAppendixSection, BookOpening, BookShell, BookTocItem, BookSlotActive, BOOK_NARROW, useReadingTab } from "./book";
import { useMedia } from "./map/use-layout-mode";
import { ChartCenterInfoCard } from "./ChartCenterInfoCard";
import { AppNav } from "./nav/AppNav";
import { Crumb, DetailBar, chartNavInfo, periodQuery } from "./detail/DetailBar";
import { onHash, scrollAndHold, useScrollToHash } from "./detail/anchors";
import { TrangSinhChart } from "./trang-sinh";
import { laiNhanCung } from "@/lib/lai-nhan";
import { LaiNhanBlock, ThanCuSummary } from "./than";
import { MIEN_VAR, type Mien } from "@/lib/mien";
import { KNOWLEDGE_USER_ERROR, SYNTHESIS_USER_ERROR } from "@/lib/user-facing-errors";
import { withBase } from "@/lib/base-path";

const DOMAIN_ORDER: OverviewDomain[] = [
  "spiritual",
  "social",
  "career-family",
  "legacy",
  "menh-tai-quan",
  "menh-tat-than",
  "body",
];

/** 4 khía cạnh hiển thị như 4 miền của bản đồ. */
const DOMAIN_MIEN: Record<OverviewDomain, Mien> = {
  spiritual: "noitam",
  social: "xahoi",
  "career-family": "giadinh",
  legacy: "disan",
  "menh-tai-quan": "xahoi",
  "menh-tat-than": "noitam",
  body: "noitam",
};

const PILL_CLASS: Record<MutagenKey, string> = {
  loc: "pill-loc",
  quyen: "pill-quyen",
  khoa: "pill-khoa",
  ki: "pill-ki",
};

function starColor(name: string): string {
  const el = elementOf(name);
  return el ? ELEMENT_VARS[el] : "var(--ink)";
}

function MutagenPill({ k }: { k: MutagenKey }) {
  return (
    <span
      className={PILL_CLASS[k]}
      style={{
        display: "inline-block",
        padding: "1px 7px",
        borderRadius: 999,
        fontSize: 10,
        fontWeight: 600,
        letterSpacing: 0.3,
      }}
    >
      {MUTAGEN_LABELS[k]}
    </span>
  );
}

// ---------------------------------------------------------------------------

interface OverviewProps {
  astrolabe: Astrolabe;
  input: BirthInput;
  chartId: string;
  period: PeriodInfo;
  isOwner: boolean;
}

export function OverviewScreen({
  astrolabe,
  input,
  chartId,
  period,
  isOwner,
}: OverviewProps) {
  const { frame, layer } = useSettings();
  const { status: knowledgeStatus, index } = useKnowledge();

  const narrow = useMedia(BOOK_NARROW); // màn hẹp: đọc toàn màn hình, menu của web nằm trong ngăn trái
  const nav = (
    <AppNav
      chart={chartNavInfo(chartId, input)}
      active="overview"
      isOwner={isOwner}
      input={input}
      drawer={narrow}
      subBar={narrow ? undefined :
        <DetailBar
          backHref={`/dashboard/chart/${chartId}${periodQuery(period)}`}
          period={period}
          trail={[<Crumb key="o" strong>Luận giải chung</Crumb>]}
        />
      }
    />
  );

  return (
    <div className="book-screen" style={{ minHeight: "100vh", background: "var(--paper)" }}>
      {narrow ? null : nav}

      <main className="screen-main" style={{ maxWidth: 1440 }}>
        <OverviewBook
          nav={narrow ? nav : undefined}
          astrolabe={astrolabe}
          chartId={chartId}
          layer={layer}
          frame={frame}
          period={period}
          isOwner={isOwner}
          knowledgeStatus={knowledgeStatus}
          index={index}
        />
      </main>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Luận giải chung: tab Đọc (mỗi bài một chương) + tab Dữ kiện (phụ lục).
// Màn rộng: các chương nối tiếp nhau trên một trang cuộn. Màn hẹp: mở từng chương; mọi chương đều được mount
// (chương khác chỉ ẩn) để bài đang viết không bị ngắt khi đổi chương.

type ChapterKey = "khung" | OverviewDomain;

const chapterId = (k: ChapterKey) => (k === "khung" ? "khung-la-so" : `khia-canh-${k}`);

function chapterFromHash(h: string): ChapterKey | null {
  if (h === "khung-la-so") return "khung";
  const m = /^khia-canh-(.+)$/.exec(h);
  return m && (DOMAIN_ORDER as readonly string[]).includes(m[1]) ? (m[1] as OverviewDomain) : null;
}

function OverviewBook({
  nav,
  astrolabe,
  chartId,
  layer,
  frame,
  period,
  isOwner,
  knowledgeStatus,
  index,
}: {
  /** Menu của web, có khi màn hẹp (đọc toàn màn hình). */
  nav?: ReactNode;
  astrolabe: Astrolabe;
  chartId: string;
  layer: Layer;
  frame: Frame;
  period: PeriodInfo;
  isOwner: boolean;
  knowledgeStatus: string;
  index: KnowledgeIndex | null;
}) {
  const [tab, setTab] = useReadingTab(isOwner ? "doc" : "du-kien", ["phu-luc", "trang-sinh"]);
  const [chapter, setChapter] = useState<ChapterKey>("khung"); // màn hẹp: chương đang mở; màn rộng: chương đang đọc khi cuộn
  const narrow = !!nav;
  useEffect(() => {
    let timer = 0;
    let release: (() => void) | undefined;
    const open = (h: string) => {
      const c = chapterFromHash(h);
      if (!c) return;
      setTab("doc");
      if (narrow) { setChapter(c); return; }
      window.clearTimeout(timer);
      release?.();
      // Đợi tab Đọc hiện ra rồi mới có chương để cuộn tới.
      timer = window.setTimeout(() => {
        const el = document.getElementById(chapterId(c));
        if (el) release = scrollAndHold(el);
      }, 60);
    };
    open(decodeURIComponent(window.location.hash.slice(1)));
    const off = onHash(open);
    return () => { off(); window.clearTimeout(timer); release?.(); };
  }, [setTab, narrow]);
  useScrollToHash(knowledgeStatus === "ready" && tab === "du-kien");

  const chapters: { key: ChapterKey; label: string }[] = [
    { key: "khung", label: "Khung lá số" },
    ...DOMAIN_ORDER.map((d) => ({ key: d as ChapterKey, label: DOMAIN_LABELS[d] })),
  ];
  const ci = chapters.findIndex((c) => c.key === chapter);
  const goChapter = (k: ChapterKey) => {
    if (narrow) setChapter(k);
    else document.getElementById(chapterId(k))?.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const centerInfo = buildChartCenterInfo(astrolabe);
  const lens = index?.layerFrameByCombo.get(`${frame}|${layer}`)?.vi_label ?? layer;

  // Mục lục nhiều chương: danh sách chương; chương đang mở hiện các mục con ngay bên dưới.
  const chapterToc = (slot: ReactNode) => (
    <div className="book-toc-list">
      {chapters.map((c, i) => (
        <Fragment key={c.key}>
          <BookTocItem active={c.key === chapter} onClick={() => goChapter(c.key)}>
            <span className="book-toc-num">{i + 1}</span>
            {c.label}
          </BookTocItem>
          {c.key === chapter ? <div className="book-toc-nested">{slot}</div> : null}
        </Fragment>
      ))}
    </div>
  );

  const chapterBody = (k: ChapterKey) =>
    k === "khung" ? (
      <ChartFrameSynthesis lens={lens} chartId={chartId} layer={layer} frame={frame} period={period} isOwner={isOwner} />
    ) : (
      <DomainPhase2 lens={lens} chartId={chartId} domain={k} layer={layer} frame={frame} period={period} isOwner={isOwner} />
    );

  return (
    <BookShell
      tab={tab}
      onTab={setTab}
      toc={tab === "doc" ? chapterToc : undefined}
      chapter={tab === "du-kien" ? undefined : {
        prev: ci > 0 ? () => goChapter(chapters[ci - 1].key) : undefined,
        next: ci < chapters.length - 1 ? () => goChapter(chapters[ci + 1].key) : undefined,
      }}
      screen={nav ? { heading: tab === "doc" ? chapters[ci].label : "Phụ lục dữ kiện", nav } : undefined}
    >
      {tab === "doc" && (
        <>
          {!isOwner ? (
            <div style={{ padding: "14px 16px", border: "1px solid var(--rule-soft)", borderRadius: 14, background: "var(--paper-raised)", fontSize: 13, color: "var(--ink-soft)", textAlign: "center" }}>
              Luận giải chỉ dành cho chủ hồ sơ. Bạn vẫn xem được toàn bộ dữ kiện ở mục Dữ kiện.
              <SignInHint />
            </div>
          ) : narrow ? (
            chapters.map((c) => (
              <div key={`${c.key}-${frame}-${layer}`} id={chapterId(c.key)} hidden={c.key !== chapter}>
                <BookSlotActive active={c.key === chapter}>{chapterBody(c.key)}</BookSlotActive>
              </div>
            ))
          ) : (
            <BookPages eyebrow={`Luận giải · ${period.label}`} title="Luận giải chung" meta={lens} onChapter={(k) => setChapter(k as ChapterKey)}>
              <BookStack>
                {chapters.map((c) => (
                  <section key={`${c.key}-${frame}-${layer}`} id={chapterId(c.key)} data-chapter={c.key} className="book-stack-chapter">
                    {chapterBody(c.key)}
                  </section>
                ))}
              </BookStack>
            </BookPages>
          )}
        </>
      )}

      {tab === "du-kien" && (
        <>
          {knowledgeStatus === "error" && (
            <div style={{ padding: 16, border: "1px solid var(--crimson)", borderRadius: 8, color: "var(--crimson)", fontSize: 13, marginBottom: 12 }}>
              {KNOWLEDGE_USER_ERROR}
            </div>
          )}
          <BookAppendix eyebrow={`Phụ lục · ${period.label}`} title="Dữ kiện luận giải chung">
            {centerInfo ? (
              <BookAppendixSection id="phu-luc-khung" title="Khung lá số">
                <ChartCenterInfoCard info={centerInfo} variant="wide" />
              </BookAppendixSection>
            ) : null}
            {knowledgeStatus !== "error" && laiNhanCung(astrolabe) ? (
              <BookAppendixSection id="phu-luc-lai-nhan" title="Lai Nhân cung">
                <LaiNhanBlock astrolabe={astrolabe} />
              </BookAppendixSection>
            ) : null}
            <BookAppendixSection id="phu-luc-trang-sinh" title="Vòng Tràng Sinh toàn lá số">
              <TrangSinhChart astrolabe={astrolabe} />
            </BookAppendixSection>
            {DOMAIN_ORDER.map((d) => (
              <BookAppendixSection key={d} id={`phu-luc-${d}`} title={DOMAIN_LABELS[d]}>
                <p style={{ margin: "0 0 10px", fontSize: 13, color: "var(--ink-soft)", lineHeight: 1.55 }}>{DOMAIN_DESCRIPTIONS[d]}</p>
                {knowledgeStatus === "ready" && index ? (
                  <>
                    {d === "body" && <ThanCuSummary astrolabe={astrolabe} />}
                    <DomainPhase1 pack={buildDomainKnowledgePack({ astrolabe, period, index, domain: d })} />
                  </>
                ) : knowledgeStatus === "error" ? null : (
                  <Skel h={200} r={12} />
                )}
              </BookAppendixSection>
            ))}
          </BookAppendix>
        </>
      )}
    </BookShell>
  );
}

// ---------------------------------------------------------------------------
// Domain card — Phase 1 (terminal layout) + Phase 2 (auto-stream LLM)

interface DomainCardProps {
  chartId: string;
  domain: OverviewDomain;
  pack: DomainKnowledgePack;
  layer: Layer;
  frame: Frame;
  period: PeriodInfo;
  isOwner: boolean;
  index: KnowledgeIndex;
  astrolabe: Astrolabe;
}

function DomainCard({
  chartId,
  domain,
  pack,
  layer,
  frame,
  period,
  isOwner,
  index,
  astrolabe,
}: DomainCardProps) {
  const frameLabel = index.frameByKey.get(frame)?.vi_label ?? frame;
  const layerLabel = index.layerFrameByCombo.get(`${frame}|${layer}`)?.vi_label ?? layer;
  return (
    <article
      id={`khia-canh-${domain}`}
      style={{
        background: "var(--paper-raised)",
        border: "1px solid var(--rule-soft)",
        borderRadius: 14,
        minWidth: 0,
        scrollMarginTop: 16,
      }}
    >
      <header
        style={{
          background: MIEN_VAR[DOMAIN_MIEN[domain]],
          borderBottom: "1px solid var(--rule-soft)",
          borderRadius: "14px 14px 0 0",
          padding: "14px 18px",
        }}
      >
        <div className="label-eyebrow" style={{ marginBottom: 4 }}>
          {frameLabel} · {layerLabel}
        </div>
        <h2
          style={{
            fontFamily: "var(--serif)",
            fontSize: 24,
            margin: 0,
            fontWeight: 500,
            overflowWrap: "anywhere",
          }}
        >
          {DOMAIN_LABELS[domain]}
        </h2>
        <p
          style={{
            fontSize: 12,
            color: "var(--ink-soft)",
            margin: "4px 0 0",
            lineHeight: 1.5,
          }}
        >
          {DOMAIN_DESCRIPTIONS[domain]}
        </p>
      </header>

      {/* 2-col: Phase 1 content | Phase 2 synthesis */}
      <div className="domain-card-grid eq-row" style={{ padding: "14px 18px 18px" }}>
        <div style={{ minWidth: 0 }}>
          {domain === "body" && <ThanCuSummary astrolabe={astrolabe} />}
          <DomainPhase1 pack={pack} />
        </div>
        <div style={{ minWidth: 0 }}>
          <DomainPhase2
            chartId={chartId}
            domain={domain}
            layer={layer}
            frame={frame}
            period={period}
            isOwner={isOwner}
          />
        </div>
      </div>
      <style jsx>{`
        :global(.domain-card-grid) {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
          gap: 18px;
        }
        @media (max-width: 900px) {
          :global(.domain-card-grid) {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </article>
  );
}

// ---------------------------------------------------------------------------
// Phase 1 visual: list cung trong domain + internal flows

function DomainPhase1({ pack }: { pack: DomainKnowledgePack }) {
  return (
    <div style={{ marginTop: 8 }}>
      <div
        style={{
          fontSize: 10,
          textTransform: "uppercase",
          letterSpacing: 0.8,
          color: "var(--ink-faint)",
          fontWeight: 600,
          marginBottom: 8,
        }}
      >
        Cấu trúc khía cạnh ({pack.palaces.length} cung)
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
          gap: 8,
        }}
      >
        {pack.palaces.map((p) => (
          <PalaceMini key={p.branch} pack={p} />
        ))}
      </div>

      {pack.internalFlows.length > 0 && (
        <div style={{ marginTop: 12 }}>
          <div
            style={{
              fontSize: 10,
              textTransform: "uppercase",
              letterSpacing: 0.8,
              color: "var(--ink-faint)",
              fontWeight: 600,
              marginBottom: 6,
            }}
          >
            Phi hóa nội bộ ({pack.internalFlows.length})
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {pack.internalFlows.map((f, i) => (
              <div
                key={i}
                style={{
                  fontSize: 12,
                  color: "var(--ink-soft)",
                  display: "flex",
                  alignItems: "baseline",
                  gap: 6,
                  flexWrap: "wrap",
                }}
              >
                <span style={{ color: "var(--ink)" }}>{f.fromPalace}</span>
                <span
                  style={{
                    color: MUTAGEN_COLORS[f.key as MutagenKey],
                    fontWeight: 600,
                  }}
                >
                  →
                </span>
                <MutagenPill k={f.key as MutagenKey} />
                <span style={{ color: starColor(f.starName), fontWeight: 500 }}>
                  {f.starName}
                </span>
                <span style={{ color: "var(--ink-faint)" }}>→</span>
                <span style={{ color: "var(--ink)" }}>{f.toPalace}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function PalaceMini({ pack }: { pack: PalaceKnowledgePack }) {
  return (
    <div
      style={{
        border: "1px solid var(--rule-soft)",
        borderRadius: 10,
        padding: 10,
        background: "var(--paper)",
        minWidth: 0,
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginBottom: 6 }}>
        <span
          style={{
            fontFamily: "var(--serif)",
            fontWeight: 600,
            fontSize: 14,
            color: "var(--ink)",
          }}
        >
          {pack.palaceName}
        </span>
        <span style={{ fontSize: 10, color: "var(--ink-faint)" }}>
          {pack.stem} · {pack.branch}
        </span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
        {pack.stars.major.length > 0 ? (
          pack.stars.major.map((s, i) => (
            <div
              key={i}
              style={{
                fontSize: 12,
                display: "flex",
                alignItems: "baseline",
                gap: 5,
              }}
            >
              <span style={{ color: starColor(s.name), fontWeight: 500 }}>
                {s.name}
              </span>
              {s.brightness && (
                <span style={{ fontSize: 10, color: "var(--ink-faint)" }}>
                  {s.brightness.vi_label}
                </span>
              )}
              {s.natalMutagen && <MutagenPill k={s.natalMutagen} />}
            </div>
          ))
        ) : (
          <div style={{ fontSize: 11, color: "var(--ink-faint)", fontStyle: "italic" }}>
            (không có chính tinh — mượn từ cung xung chiếu)
          </div>
        )}
        {/* Phi hóa OUT compact */}
        {pack.phiHoaOut.length > 0 && (
          <div
            style={{
              marginTop: 4,
              paddingTop: 4,
              borderTop: "1px dashed var(--rule-soft)",
              display: "flex",
              flexWrap: "wrap",
              gap: 4,
              fontSize: 10,
            }}
          >
            {pack.phiHoaOut.map((o, i) => (
              <span
                key={i}
                style={{
                  color: o.isSelf ? MUTAGEN_COLORS[o.key] : "var(--ink-soft)",
                  fontStyle: o.isSelf ? "italic" : "normal",
                }}
              >
                {MUTAGEN_LABELS[o.key]}
                {o.isSelf
                  ? " tự"
                  : o.targetPalace
                    ? `→${o.targetPalace}`
                    : "·"}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Phase 2 — LLM synthesis stream

function DomainPhase2({
  lens,
  chartId,
  domain,
  layer,
  frame,
  period,
  isOwner,
}: {
  /** Tên cách luận đang chọn, vd "Truyền thống". */
  lens?: string;
  chartId: string;
  domain: OverviewDomain;
  layer: Layer;
  frame: Frame;
  period: PeriodInfo;
  isOwner: boolean;
}) {
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [fromCache, setFromCache] = useState(false);
  const [loading, setLoading] = useState(false);
  const [probing, setProbing] = useState(true); // đang dò bản đã lưu (chưa biết có sẵn hay không)
  const abortRef = useRef<AbortController | null>(null);

  const cacheKey = useMemo(
    () =>
      buildCacheKey({
        chartId,
        scope: "overview",
        frame,
        layer,
        domain,
        periodKey: `${period.kind}:${period.label}`,
      }),
    [chartId, frame, layer, domain, period],
  );

  function fetchAndStream(force = false, probe = false) {
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setText("");
    setError(null);
    setDone(false);
    setFromCache(false);
    if (!probe) setLoading(true);
    if (probe) setProbing(true);

    (async () => {
      let acc = "";
      let firstDelta = true;
      try {
        const res = await fetch(withBase("/api/interpret"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            scope: "overview-synthesis",
            chartId,
            domain,
            frame,
            layer,
            periodKind: period.kind,
            refYear: period.refYear,
            force,
            probe,
          }),
          signal: ctrl.signal,
        });
        if (res.status === 204) {
          setLoading(false); setProbing(false);
          return;
        }
        if (!res.ok || !res.body) {
          await res.text().catch(() => "");
          throw new Error(SYNTHESIS_USER_ERROR);
        }
        if (res.headers.get("x-cache") === "HIT") setFromCache(true);
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buf = "";
        while (true) {
          const { done: rdone, value } = await reader.read();
          if (rdone) break;
          buf += decoder.decode(value, { stream: true });
          const lines = buf.split("\n");
          buf = lines.pop() ?? "";
          for (const raw of lines) {
            const line = raw.trim();
            if (!line.startsWith("data:")) continue;
            const data = line.slice(5).trim();
            if (data === "[DONE]") {
              setDone(true);
              continue;
            }
            let j: { error?: unknown; delta?: unknown };
            try {
              j = JSON.parse(data);
            } catch {
              continue;
            }
            if (j.error) throw new Error(SYNTHESIS_USER_ERROR);
            if (typeof j.delta === "string") {
              acc += j.delta;
              if (firstDelta) { setLoading(false); setProbing(false); firstDelta = false; }
              setText(acc);
            }
          }
        }
        setDone(true);
        setLoading(false); setProbing(false);
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
        setError(SYNTHESIS_USER_ERROR);
        setLoading(false); setProbing(false);
      }
    })();
  }

  // Reset state + auto-probe cache khi cacheKey đổi (frame/layer thay đổi)
  useEffect(() => {
    if (!isOwner) {
      abortRef.current?.abort();
      setText("");
      setError(null);
      setDone(false);
      setFromCache(false);
      return;
    }
    abortRef.current?.abort();
    setText("");
    setError(null);
    setDone(false);
    setFromCache(false);
    fetchAndStream(false, true); // probe cache; cache miss = silent (button shows)
    return () => abortRef.current?.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cacheKey, isOwner]);

  if (!isOwner) {
    return (
      <div
        style={{
          padding: "12px 14px",
          border: "1px solid var(--rule-soft)",
          borderRadius: 10,
          background: "var(--paper-deep)",
          fontSize: 12,
          color: "var(--ink-soft)",
          lineHeight: 1.6,
        }}
      >
        Luận giải khía cạnh chỉ dành cho chủ hồ sơ.
        <SignInHint />
      </div>
    );
  }

  const started = text.length > 0 || done || error !== null;

  if (started && !error) {
    return (
      <BookReader
        eyebrow={`Luận giải khía cạnh · ${lens}${fromCache && done ? " · đã lưu" : ""}`}
        title={DOMAIN_LABELS[domain]}
        text={text}
        done={done}
        actions={
          done ? (
            <button onClick={() => fetchAndStream(true)} className="btn btn-ghost" style={{ padding: "5px 12px", fontSize: 12 }}>
              Luận lại
            </button>
          ) : (
            <button type="button" disabled className="btn btn-ghost" style={{ padding: "5px 12px", fontSize: 12 }}>
              <span className="spinner" /> Đang luận…
            </button>
          )
        }
      />
    );
  }

  return (
    <BookOpening
      eyebrow={`Luận giải khía cạnh · ${lens}`}
      title={DOMAIN_LABELS[domain]}
      note={`${DOMAIN_DESCRIPTIONS[domain]} Đây là gợi ý quan sát, không phải tiên đoán.`}
      action="Luận giải khía cạnh"
      probing={probing}
      loading={loading}
      error={error}
      onStart={() => fetchAndStream(error !== null)}
    />
  );
}

// ---------------------------------------------------------------------------
// Minimal markdown renderer

// ---------------------------------------------------------------------------
// Chart frame synthesis — LLM call riêng cho khung lá số

function KhungLaSoCard({
  astrolabe,
  chartId,
  layer,
  frame,
  period,
  isOwner,
}: {
  astrolabe: Astrolabe;
  chartId: string;
  layer: Layer;
  frame: Frame;
  period: PeriodInfo;
  isOwner: boolean;
}) {
  const centerInfo = buildChartCenterInfo(astrolabe);
  if (!centerInfo) return null;
  return (
    <div
      id="khung-la-so"
      style={{
        background: "var(--paper-raised)",
        border: "1px solid var(--rule-soft)",
        borderRadius: 14,
        padding: "14px 18px",
        marginBottom: 18,
        scrollMarginTop: 16,
      }}
    >
      <div className="label-eyebrow" style={{ marginBottom: 10 }}>
        Khung lá số
      </div>
      <div className="khung-grid eq-row">
        <div style={{ minWidth: 0 }}>
          <ChartCenterInfoCard info={centerInfo} variant="wide" />
        </div>
        <div style={{ minWidth: 0 }}>
          <ChartFrameSynthesis
            chartId={chartId}
            layer={layer}
            frame={frame}
            period={period}
            isOwner={isOwner}
          />
        </div>
      </div>
      <style jsx>{`
        :global(.khung-grid) {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
          gap: 18px;
        }
        @media (max-width: 900px) {
          :global(.khung-grid) {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}

function ChartFrameSynthesis({
  lens,
  chartId,
  layer,
  frame,
  period,
  isOwner,
}: {
  /** Tên cách luận đang chọn, vd "Truyền thống". */
  lens?: string;
  chartId: string;
  layer: Layer;
  frame: Frame;
  period: PeriodInfo;
  isOwner: boolean;
}) {
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [fromCache, setFromCache] = useState(false);
  const [loading, setLoading] = useState(false);
  const [probing, setProbing] = useState(true); // đang dò bản đã lưu (chưa biết có sẵn hay không)
  const abortRef = useRef<AbortController | null>(null);

  const cacheKey = useMemo(
    () =>
      buildCacheKey({
        chartId,
        scope: "overview",
        frame,
        layer,
        domain: "chart-frame",
        periodKey: `${period.kind}:${period.label}`,
      }),
    [chartId, frame, layer, period],
  );

  function fetchAndStream(force = false, probe = false) {
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setText("");
    setError(null);
    setDone(false);
    setFromCache(false);
    if (!probe) setLoading(true);
    if (probe) setProbing(true);
    (async () => {
      let acc = "";
      let firstDelta = true;
      try {
        const res = await fetch(withBase("/api/interpret"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            scope: "chart-frame-synthesis",
            chartId,
            frame,
            layer,
            periodKind: period.kind,
            refYear: period.refYear,
            force,
            probe,
          }),
          signal: ctrl.signal,
        });
        if (res.status === 204) {
          setLoading(false); setProbing(false);
          return;
        }
        if (!res.ok || !res.body) {
          await res.text().catch(() => "");
          throw new Error(SYNTHESIS_USER_ERROR);
        }
        if (res.headers.get("x-cache") === "HIT") setFromCache(true);
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buf = "";
        while (true) {
          const { done: rdone, value } = await reader.read();
          if (rdone) break;
          buf += decoder.decode(value, { stream: true });
          const lines = buf.split("\n");
          buf = lines.pop() ?? "";
          for (const raw of lines) {
            const line = raw.trim();
            if (!line.startsWith("data:")) continue;
            const data = line.slice(5).trim();
            if (data === "[DONE]") {
              setDone(true);
              continue;
            }
            let j: { error?: unknown; delta?: unknown };
            try {
              j = JSON.parse(data);
            } catch {
              continue;
            }
            if (j.error) throw new Error(SYNTHESIS_USER_ERROR);
            if (typeof j.delta === "string") {
              acc += j.delta;
              if (firstDelta) { setLoading(false); setProbing(false); firstDelta = false; }
              setText(acc);
            }
          }
        }
        setDone(true);
        setLoading(false); setProbing(false);
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
        setError(SYNTHESIS_USER_ERROR);
        setLoading(false); setProbing(false);
      }
    })();
  }

  useEffect(() => {
    if (!isOwner) return;
    abortRef.current?.abort();
    setText("");
    setError(null);
    setDone(false);
    setFromCache(false);
    fetchAndStream(false, true); // probe cache on mount/key change
    return () => abortRef.current?.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cacheKey, isOwner]);

  if (!isOwner) {
    return (
      <div
        style={{
          fontSize: 12,
          color: "var(--ink-soft)",
          fontStyle: "italic",
        }}
      >
        Luận giải khung lá số chỉ dành cho chủ hồ sơ.
        <SignInHint />
      </div>
    );
  }

  const started = text.length > 0 || done || error !== null;

  if (started && !error) {
    return (
      <BookReader
        eyebrow={`Luận giải khung lá số · ${lens}${fromCache && done ? " · đã lưu" : ""}`}
        title={"Khung lá số"}
        text={text}
        done={done}
        actions={
          done ? (
            <button onClick={() => fetchAndStream(true)} className="btn btn-ghost" style={{ padding: "5px 12px", fontSize: 12 }}>
              Luận lại
            </button>
          ) : (
            <button type="button" disabled className="btn btn-ghost" style={{ padding: "5px 12px", fontSize: 12 }}>
              <span className="spinner" /> Đang luận…
            </button>
          )
        }
      />
    );
  }

  return (
    <BookOpening
      eyebrow={`Luận giải khung lá số · ${lens}`}
      title="Khung lá số"
      note="Cấu trúc lá số: Mệnh, Cục, Thân, Mệnh chủ và Thân chủ. Đây là gợi ý quan sát, không phải tiên đoán."
      action="Luận giải khung lá số"
      probing={probing}
      loading={loading}
      error={error}
      onStart={() => fetchAndStream(error !== null)}
    />
  );
}


