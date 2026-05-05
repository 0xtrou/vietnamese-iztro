"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Astrolabe,
  BirthInput,
  PeriodInfo,
  MUTAGEN_LABELS,
  MUTAGEN_COLORS,
} from "@/lib/iztro-service";
import type { MutagenKey } from "@/lib/iztro-service";
import { useKnowledge } from "@/lib/knowledge-context";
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
import { Markdown } from "./Markdown";
import { ChartCenterInfoCard } from "./ChartCenterInfoCard";
import { AppHeader } from "./AppHeader";

const DOMAIN_ORDER: OverviewDomain[] = [
  "spiritual",
  "social",
  "career-family",
  "legacy",
];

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
  onBack: () => void;
}

export function OverviewScreen({
  astrolabe,
  input,
  chartId,
  period,
  isOwner,
  onBack,
}: OverviewProps) {
  const [layer, setLayer] = useState<Layer>("tuvi");
  const [frame, setFrame] = useState<Frame>("nature");
  const { status: knowledgeStatus, index, error: knowledgeError } = useKnowledge();

  return (
    <div style={{ minHeight: "100vh", background: "var(--paper)" }}>
      <AppHeader
        title={input.name}
        rightSlot={
          <button onClick={onBack} className="btn btn-ghost">
            ← Lá số
          </button>
        }
      />

      <main
        className="screen-main overview-screen-grid"
        style={{ maxWidth: 1280 }}
      >
        {/* Left column — content */}
        <div style={{ minWidth: 0 }}>
          <div
            style={{
              padding: "16px 20px",
              background: "var(--paper-deep)",
              border: "1px solid var(--rule)",
              borderRadius: 12,
              marginBottom: 18,
            }}
          >
            <div className="label-eyebrow" style={{ marginBottom: 6 }}>
              Luận giải chung · {period.label}
            </div>
            <h1
              className="h2-screen"
              style={{ fontFamily: "var(--serif)", margin: 0 }}
            >
              Bốn khía cạnh —{" "}
              <span style={{ color: "var(--accent)" }}>
                {index?.layerFrameByCombo.get(`${frame}|${layer}`)?.vi_label ?? layer}
              </span>
            </h1>
          </div>

          {/* Chart center info + LLM synthesis Khung lá số (2-col) */}
          <KhungLaSoCard
            astrolabe={astrolabe}
            chartId={chartId}
            layer={layer}
            frame={frame}
            period={period}
            isOwner={isOwner}
          />

          {knowledgeStatus === "loading" && (
            <div
              style={{
                padding: 24,
                background: "var(--paper-deep)",
                borderRadius: 10,
                color: "var(--ink-faint)",
                fontSize: 13,
                textAlign: "center",
              }}
            >
              Đang tải kiến thức Tử Vi…
            </div>
          )}
          {knowledgeStatus === "error" && (
            <div
              style={{
                padding: 16,
                border: "1px solid var(--crimson)",
                borderRadius: 8,
                color: "var(--crimson)",
                fontSize: 13,
              }}
            >
              Không tải được kiến thức: {knowledgeError ?? "lỗi"}
            </div>
          )}

          {knowledgeStatus === "ready" && index && (
            <div style={{ display: "grid", gap: 18 }}>
              {DOMAIN_ORDER.map((domain) => (
                <DomainCard
                  key={`${domain}-${frame}-${layer}`}
                  chartId={chartId}
                  domain={domain}
                  pack={buildDomainKnowledgePack({
                    astrolabe,
                    period,
                    index,
                    domain,
                  })}
                  layer={layer}
                  frame={frame}
                  period={period}
                  isOwner={isOwner}
                  index={index}
                />
              ))}
            </div>
          )}
        </div>

        {/* Right column — sidebar */}
        {index && (
          <aside
            className="overview-screen-sidebar"
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            <FrameLayerControls
              frame={frame}
              onFrame={setFrame}
              layer={layer}
              onLayer={setLayer}
              index={index}
            />
          </aside>
        )}
      </main>

      <style jsx>{`
        :global(.overview-screen-grid) {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 320px;
          gap: 24px;
          align-items: start;
        }
        @media (max-width: 1024px) {
          :global(.overview-screen-grid) {
            grid-template-columns: 1fr !important;
          }
          :global(.overview-screen-sidebar) {
            order: -1;
          }
        }
      `}</style>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Frame + Layer controls (same as PalaceScreen)

function FrameLayerControls({
  frame,
  onFrame,
  layer,
  onLayer,
  index,
}: {
  frame: Frame;
  onFrame: (f: Frame) => void;
  layer: Layer;
  onLayer: (l: Layer) => void;
  index: KnowledgeIndex;
}) {
  const frames: Frame[] = ["nature", "lesson"];
  const layers: Layer[] = ["tuvi", "truyenthong", "tamly", "tamlinh"];
  const frameRow = index.frameByKey.get(frame);
  const layerRow = index.layerFrameByCombo.get(`${frame}|${layer}`);
  return (
    <div
      style={{
        background: "var(--paper-deep)",
        border: "1px solid var(--rule)",
        borderRadius: 10,
        padding: "14px 16px",
        marginBottom: 18,
        display: "flex",
        flexDirection: "column",
        gap: 16,
      }}
    >
      {/* Khung group */}
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <span
          style={{
            fontSize: 10,
            textTransform: "uppercase",
            letterSpacing: 0.8,
            color: "var(--ink-faint)",
            fontWeight: 600,
          }}
        >
          Khung diễn giải
        </span>
        <div
          style={{
            display: "flex",
            background: "var(--paper)",
            border: "1px solid var(--rule)",
            borderRadius: 999,
            padding: 2,
            gap: 2,
          }}
        >
          {frames.map((f) => (
            <button
              key={f}
              onClick={() => onFrame(f)}
              style={{
                flex: 1,
                background: frame === f ? "var(--accent)" : "transparent",
                color: frame === f ? "var(--paper)" : "var(--ink-soft)",
                border: "none",
                borderRadius: 999,
                padding: "6px 10px",
                fontSize: 12,
                fontWeight: frame === f ? 600 : 500,
                cursor: "pointer",
                fontFamily: "inherit",
              }}
            >
              {index.frameByKey.get(f)?.vi_label ?? f}
            </button>
          ))}
        </div>
        {frameRow?.description && (
          <span
            className="md-inline"
            style={{
              fontSize: 12,
              color: "var(--ink-soft)",
              lineHeight: 1.5,
            }}
          >
            <Markdown text={frameRow.description} inline />
          </span>
        )}
      </div>

      {/* Tầng group */}
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <span
          style={{
            fontSize: 10,
            textTransform: "uppercase",
            letterSpacing: 0.8,
            color: "var(--ink-faint)",
            fontWeight: 600,
          }}
        >
          Tầng đọc
        </span>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            background: "var(--paper)",
            border: "1px solid var(--rule)",
            borderRadius: 8,
            padding: 2,
            gap: 2,
          }}
        >
          {layers.map((l) => (
            <button
              key={l}
              onClick={() => onLayer(l)}
              style={{
                background: layer === l ? "var(--ink)" : "transparent",
                color: layer === l ? "var(--paper)" : "var(--ink-soft)",
                border: "none",
                borderRadius: 6,
                padding: "7px 10px",
                fontSize: 12,
                fontWeight: layer === l ? 600 : 500,
                cursor: "pointer",
                fontFamily: "inherit",
                textAlign: "left",
              }}
            >
              {index.layerFrameByCombo.get(`${frame}|${l}`)?.vi_label ?? l}
            </button>
          ))}
        </div>
        <div
          className="md-inline"
          style={{
            fontSize: 12,
            color: "var(--ink-faint)",
            fontStyle: "italic",
            lineHeight: 1.5,
          }}
        >
          {layerRow?.description ? <Markdown text={layerRow.description} inline /> : ""}
        </div>
      </div>
    </div>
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
}: DomainCardProps) {
  const frameLabel = index.frameByKey.get(frame)?.vi_label ?? frame;
  const layerLabel = index.layerFrameByCombo.get(`${frame}|${layer}`)?.vi_label ?? layer;
  return (
    <article
      style={{
        background: "var(--paper)",
        border: "1px solid var(--rule)",
        borderRadius: 12,
        padding: "16px 18px",
      }}
    >
      <header style={{ marginBottom: 12 }}>
        <div className="label-eyebrow" style={{ marginBottom: 4 }}>
          {frameLabel} · {layerLabel}
        </div>
        <h2
          style={{
            fontFamily: "var(--serif)",
            fontSize: 22,
            margin: 0,
            fontWeight: 500,
          }}
        >
          {DOMAIN_LABELS[domain]}
        </h2>
        <p
          style={{
            fontSize: 12,
            color: "var(--ink-faint)",
            margin: "4px 0 0",
            lineHeight: 1.5,
          }}
        >
          {DOMAIN_DESCRIPTIONS[domain]}
        </p>
      </header>

      {/* 2-col: Phase 1 content | Phase 2 synthesis */}
      <div className="domain-card-grid">
        <div style={{ minWidth: 0 }}>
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
          align-items: start;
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
        borderRadius: 8,
        padding: 10,
        background: "var(--paper-deep)",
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
            (không có chính tinh — mượn cung đối)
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
                    ? `→${o.targetPalace.split(" ")[0]}`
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
  chartId,
  domain,
  layer,
  frame,
  period,
  isOwner,
}: {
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

    (async () => {
      let acc = "";
      let firstDelta = true;
      try {
        const res = await fetch("/api/interpret", {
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
          setLoading(false);
          return;
        }
        if (!res.ok || !res.body) {
          const msg = await res.text().catch(() => "");
          throw new Error(`API ${res.status}: ${msg.slice(0, 200)}`);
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
            try {
              const j = JSON.parse(data);
              if (j.error) throw new Error(j.error);
              if (typeof j.delta === "string") {
                acc += j.delta;
                if (firstDelta) { setLoading(false); firstDelta = false; }
                setText(acc);
              }
            } catch { /* ignore parse errors */ }
          }
        }
        setDone(true);
        setLoading(false);
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
        setError((e as Error).message);
        setLoading(false);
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
          border: "1px solid var(--rule)",
          borderRadius: 8,
          background: "var(--paper-deep)",
          fontSize: 12,
          color: "var(--ink-soft)",
          lineHeight: 1.6,
        }}
      >
        Luận giải khía cạnh chỉ dành cho chủ lá số.
      </div>
    );
  }

  const started = text.length > 0 || done || error !== null;

  return (
    <div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 8,
          gap: 8,
          flexWrap: "wrap",
        }}
      >
        <div
          style={{
            fontSize: 10,
            textTransform: "uppercase",
            letterSpacing: 0.8,
            color: "var(--ink-faint)",
            fontWeight: 600,
          }}
        >
          Tổng hợp khía cạnh
          {fromCache && done && (
            <span
              style={{
                marginLeft: 8,
                fontSize: 10,
                color: "var(--ink-faint)",
                textTransform: "none",
                letterSpacing: 0,
              }}
              title="Đã lưu, tải lại nhanh"
            >
              ↩ đã lưu
            </span>
          )}
        </div>
        {!started && !loading && (
          <button
            onClick={() => fetchAndStream()}
            className="btn btn-accent"
            style={{ padding: "6px 14px", fontSize: 12 }}
          >
            Luận giải
          </button>
        )}
        {loading && !started && (
          <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--ink-faint)" }}>
            <span className="synth-spinner" /> Đang luận giải…
          </span>
        )}
        {(done || error) && (
          <button
            onClick={() => fetchAndStream(true)}
            className="btn btn-ghost"
            style={{ padding: "4px 10px", fontSize: 12 }}
          >
            Đọc lại
          </button>
        )}
      </div>
      {loading && !started ? (
        <div className="synth-loading-row">
          <span className="synth-spinner" />
          <span>Đang luận giải khía cạnh… (thường mất 30-60s)</span>
        </div>
      ) : !started ? (
        <div
          style={{
            padding: "16px 14px",
            border: "1px dashed var(--rule)",
            borderRadius: 8,
            background: "var(--paper-deep)",
            fontSize: 12,
            color: "var(--ink-faint)",
            lineHeight: 1.55,
            fontStyle: "italic",
            textAlign: "center",
          }}
        >
          Bấm &quot;Luận giải khía cạnh&quot; để LLM phân tích bức tranh đan xen
          giữa các cung trong khía cạnh này.
        </div>
      ) : error ? (
        <div
          style={{
            color: "var(--crimson)",
            fontSize: 13,
            padding: "10px 12px",
            border: "1px solid var(--crimson)",
            borderRadius: 8,
          }}
        >
          Lỗi: {error}
        </div>
      ) : (
        <div
          className="prose-llm"
          style={{
            borderTop: "1px solid var(--rule-soft)",
            paddingTop: 10,
            maxHeight: 600,
            overflowY: "auto",
          }}
        >
          <Markdown text={text} />
          {!done && text && <span className="streaming-cursor" />}
          {!done && !text && (
            <div style={{ color: "var(--ink-faint)", fontSize: 13 }}>
              Đang phân tích khía cạnh…
            </div>
          )}
        </div>
      )}
    </div>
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
      style={{
        background: "var(--paper-deep)",
        border: "1px solid var(--rule)",
        borderRadius: 10,
        padding: "14px 18px",
        marginBottom: 18,
      }}
    >
      <div className="label-eyebrow" style={{ marginBottom: 10 }}>
        Khung lá số
      </div>
      <div className="khung-grid">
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
          align-items: start;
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
  chartId,
  layer,
  frame,
  period,
  isOwner,
}: {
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
    (async () => {
      let acc = "";
      let firstDelta = true;
      try {
        const res = await fetch("/api/interpret", {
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
          setLoading(false);
          return;
        }
        if (!res.ok || !res.body) {
          const msg = await res.text().catch(() => "");
          throw new Error(`API ${res.status}: ${msg.slice(0, 200)}`);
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
            try {
              const j = JSON.parse(data);
              if (j.error) throw new Error(j.error);
              if (typeof j.delta === "string") {
                acc += j.delta;
                if (firstDelta) { setLoading(false); firstDelta = false; }
                setText(acc);
              }
            } catch {
              /* ignore */
            }
          }
        }
        setDone(true);
        setLoading(false);
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
        setError((e as Error).message);
        setLoading(false);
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
        Luận giải khung lá số chỉ dành cho chủ lá số.
      </div>
    );
  }

  const started = text.length > 0 || done || error !== null;

  return (
    <div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 8,
          gap: 8,
          flexWrap: "wrap",
        }}
      >
        <div className="label-eyebrow">
          Luận giải khung
          {fromCache && done && (
            <span
              style={{
                marginLeft: 8,
                fontSize: 10,
                color: "var(--ink-faint)",
                textTransform: "none",
                letterSpacing: 0,
              }}
            >
              ↩ đã lưu
            </span>
          )}
        </div>
        {!started && !loading && (
          <button
            onClick={() => fetchAndStream()}
            className="btn btn-accent"
            style={{ padding: "6px 14px", fontSize: 12 }}
          >
            Luận giải khung
          </button>
        )}
        {loading && !started && (
          <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--ink-faint)" }}>
            <span className="synth-spinner" /> Đang luận giải…
          </span>
        )}
        {(done || error) && (
          <button
            onClick={() => fetchAndStream(true)}
            className="btn btn-ghost"
            style={{ padding: "4px 10px", fontSize: 12 }}
          >
            Đọc lại
          </button>
        )}
      </div>
      {loading && !started ? (
        <div className="synth-loading-row">
          <span className="synth-spinner" />
          <span>Đang luận giải khung lá số… (thường mất 30-60s)</span>
        </div>
      ) : !started ? (
        <div
          style={{
            padding: "16px 14px",
            border: "1px dashed var(--rule)",
            borderRadius: 8,
            background: "var(--paper)",
            fontSize: 12,
            color: "var(--ink-faint)",
            lineHeight: 1.55,
            fontStyle: "italic",
            textAlign: "center",
          }}
        >
          Bấm &quot;Luận giải khung&quot; để LLM phân tích cốt khung lá số
          (Mệnh × Cục × Thân × Mệnh chủ × Thân chủ).
        </div>
      ) : error ? (
        <div
          style={{
            color: "var(--crimson)",
            fontSize: 13,
            padding: "10px 12px",
            border: "1px solid var(--crimson)",
            borderRadius: 8,
          }}
        >
          Lỗi: {error}
        </div>
      ) : (
        <div
          className="prose-llm"
          style={{ maxHeight: 500, overflowY: "auto" }}
        >
          <Markdown text={text} />
          {!done && text && <span className="streaming-cursor" />}
          {!done && !text && (
            <div style={{ color: "var(--ink-faint)", fontSize: 13 }}>
              Đang luận giải khung lá số…
            </div>
          )}
        </div>
      )}
    </div>
  );
}

