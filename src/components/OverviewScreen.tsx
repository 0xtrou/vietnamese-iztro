"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Astrolabe,
  BirthInput,
  PeriodInfo,
  TIME_BRANCHES,
  resolvePhiHoa,
} from "@/lib/iztro-service";
import {
  type OverviewDomain,
  DOMAIN_LABELS,
  DOMAIN_DESCRIPTIONS,
  gatherDomainContext,
  gatherChartHighlights,
} from "@/lib/interpretation/overview";
import type { Layer, Frame } from "@/lib/interpretation/types";
import {
  LAYER_LABELS_BY_FRAME,
  LAYER_DESCRIPTIONS_BY_FRAME,
  FRAME_LABELS,
  FRAME_DESCRIPTIONS,
} from "@/lib/interpretation/types";
import type { OverviewLLMPayload } from "@/lib/interpretation/llm-prompt";
import { buildCacheKey } from "@/lib/llm-cache";
import { AppHeader } from "./AppHeader";

interface OverviewProps {
  astrolabe: Astrolabe;
  input: BirthInput;
  chartId: string;
  period: PeriodInfo;
  isOwner: boolean;
  onBack: () => void;
}

const DOMAIN_ORDER: OverviewDomain[] = ["spiritual", "social", "career-family", "legacy"];

export function OverviewScreen({ astrolabe, input, chartId, period, isOwner, onBack }: OverviewProps) {
  const [layer, setLayer] = useState<Layer>("tamly");
  const [frame, setFrame] = useState<Frame>("nature");
  const phiHoa = useMemo(() => resolvePhiHoa(astrolabe, period), [astrolabe, period]);
  const highlights = useMemo(() => gatherChartHighlights(astrolabe, period), [astrolabe, period]);

  return (
    <div style={{ minHeight: "100vh", background: "var(--paper)" }}>
      <AppHeader title="Tra Cứu Tử Vi AI" />

      <main className="screen-main" style={{ maxWidth: 920 }}>
        <button
          onClick={onBack}
          style={{
            background: "transparent", border: "none", color: "var(--ink-3)",
            cursor: "pointer", fontSize: 13, fontFamily: "var(--sans)", marginBottom: 24, padding: 0,
          }}
        >← Lá số</button>

        <div style={{ marginBottom: 24 }}>
          <div className="label-eyebrow" style={{ marginBottom: 6 }}>
            Luận giải chung · {input.name} · {period.label}
          </div>
          <h1 className="h2-screen" style={{ fontFamily: "var(--serif)" }}>
            Bốn khía cạnh — đọc theo tầng <span style={{ color: "var(--accent)" }}>{LAYER_LABELS_BY_FRAME[frame][layer]}</span>
          </h1>
        </div>

        {/* Frame wheel — góc nhìn diễn giải */}
        <FrameWheel frame={frame} onChange={setFrame} />

        {/* Layer toggle (labels swap by frame) */}
        <div style={{ marginBottom: 8, display: "flex", gap: 6, borderBottom: "1px solid var(--line)" }}>
          {(["truyenthong", "tamly", "tamlinh"] as Layer[]).map((l) => (
            <button
              key={l}
              onClick={() => setLayer(l)}
              style={{
                background: "transparent",
                border: "none",
                borderBottom: layer === l ? "2px solid var(--accent)" : "2px solid transparent",
                color: layer === l ? "var(--ink)" : "var(--ink-3)",
                padding: "10px 12px",
                fontSize: 13,
                fontWeight: layer === l ? 600 : 400,
                cursor: "pointer",
                fontFamily: "var(--sans)",
              }}
            >
              {LAYER_LABELS_BY_FRAME[frame][l]}
            </button>
          ))}
        </div>
        <p style={{ fontSize: 12, color: "var(--ink-3)", margin: "8px 0 28px", fontStyle: "italic" }}>
          {LAYER_DESCRIPTIONS_BY_FRAME[frame][layer]}
        </p>

        {/* Highlights panel */}
        <section style={{ marginBottom: 28 }}>
          <div className="label-eyebrow" style={{ marginBottom: 8 }}>Nét chính của lá số</div>
          <div className="surface" style={{ padding: "14px 16px", fontSize: 13, lineHeight: 1.7, color: "var(--ink-2)" }}>
            <div><strong style={{ color: "var(--ink)" }}>Mệnh cục:</strong> {highlights.fiveElements || "—"}</div>
            <div><strong style={{ color: "var(--ink)" }}>Mệnh natal:</strong> {highlights.natalSoul ?? "—"}{highlights.natalBody ? ` · Thân: ${highlights.natalBody}` : ""}</div>
            {highlights.thaiTueBranch && (
              <div><strong style={{ color: "var(--ink)" }}>Thái Tuế:</strong> {highlights.thaiTueBranch}</div>
            )}
            {highlights.laVongBranches.length > 0 && (
              <div><strong style={{ color: "var(--ink)" }}>La Võng:</strong> {highlights.laVongBranches.join(" — ")}</div>
            )}
            {highlights.trietBranches.length > 0 && (
              <div><strong style={{ color: "var(--ink)" }}>Triệt:</strong> {highlights.trietBranches.join(", ")}</div>
            )}
            {highlights.tuanBranches.length > 0 && (
              <div><strong style={{ color: "var(--ink)" }}>Tuần:</strong> {highlights.tuanBranches.join(", ")}</div>
            )}
            {highlights.topPatterns.length > 0 && (
              <div style={{ marginTop: 6 }}>
                <strong style={{ color: "var(--ink)" }}>Cách cục đặc biệt:</strong>
                <ul style={{ margin: "4px 0 0 20px", padding: 0, listStyle: "disc" }}>
                  {highlights.topPatterns.map((p, i) => (
                    <li key={i} style={{ fontSize: 12 }}>
                      <strong style={{ color: "var(--ink)" }}>{p.name}</strong>
                      <span style={{ color: "var(--ink-3)" }}> — {p.evidence}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>

        {/* Domain cards — parallel streaming */}
        <div style={{ display: "grid", gap: 22 }}>
          {DOMAIN_ORDER.map((domain) => (
            <DomainCard
              key={`${domain}-${layer}-${frame}`}
              chartId={chartId}
              domain={domain}
              layer={layer}
              frame={frame}
              astrolabe={astrolabe}
              input={input}
              period={period}
              isOwner={isOwner}
              highlights={highlights}
              phiHoa={phiHoa}
            />
          ))}
        </div>
      </main>
    </div>
  );
}

function FrameWheel({ frame, onChange }: { frame: Frame; onChange: (f: Frame) => void }) {
  const frames: Frame[] = ["nature", "lesson"];
  return (
    <div style={{
      border: "1px solid var(--line)",
      background: "var(--paper-2)",
      borderRadius: 10,
      padding: "12px 14px",
      marginBottom: 18,
    }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 8 }}>
        <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 1.2, color: "var(--ink-3)", fontFamily: "var(--sans)", textTransform: "uppercase" }}>
          Góc nhìn diễn giải
        </div>
        <div style={{
          display: "inline-flex",
          alignItems: "center",
          background: "var(--paper)",
          border: "1px solid var(--line)",
          borderRadius: 999,
          padding: 3,
          gap: 2,
        }}>
          {frames.map((f, i) => (
            <button
              key={f}
              onClick={() => onChange(f)}
              style={{
                background: frame === f ? "var(--accent)" : "transparent",
                color: frame === f ? "var(--paper)" : "var(--ink-2)",
                border: "none",
                borderRadius: 999,
                padding: "5px 14px",
                fontSize: 12,
                fontWeight: frame === f ? 600 : 500,
                cursor: "pointer",
                fontFamily: "var(--sans)",
                transition: "all 0.18s ease",
                position: "relative",
              }}
            >
              {FRAME_LABELS[f]}
              {i === 0 && (
                <span style={{
                  position: "absolute",
                  right: -10,
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "var(--ink-3)",
                  fontSize: 9,
                  pointerEvents: "none",
                }}>⟷</span>
              )}
            </button>
          ))}
        </div>
      </div>
      <div style={{ fontSize: 12, lineHeight: 1.55, color: "var(--ink-2)", fontStyle: "italic" }}>
        {FRAME_DESCRIPTIONS[frame]}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------

interface DomainCardProps {
  chartId: string;
  domain: OverviewDomain;
  layer: Layer;
  frame: Frame;
  astrolabe: Astrolabe;
  input: BirthInput;
  period: PeriodInfo;
  isOwner: boolean;
  highlights: ReturnType<typeof gatherChartHighlights>;
  phiHoa: ReturnType<typeof resolvePhiHoa>;
}

function DomainCard({ chartId, domain, layer, frame, astrolabe, input, period, isOwner, highlights, phiHoa }: DomainCardProps) {
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [fromCache, setFromCache] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const context = useMemo(
    () => gatherDomainContext(astrolabe, period, phiHoa, domain),
    [astrolabe, period, phiHoa, domain],
  );

  const payload: OverviewLLMPayload = useMemo(() => ({
    chartId,
    layer,
    frame,
    domain,
    context,
    highlights,
    periodLabel: period.label,
    phiHoaSummary: phiHoa.map((ph) => `${ph.key.toUpperCase()} → ${ph.starName} tại cung ${ph.palaceName ?? "?"}`),
    birth: {
      name: input.name,
      gender: input.gender === "male" ? "Nam" : "Nữ",
      dateLabel: `${input.calendar === "solar" ? "DL" : "AL"} ${input.date}`,
      timeLabel: TIME_BRANCHES[input.timeIndex]?.label ?? "",
    },
  }), [layer, frame, domain, context, highlights, period, phiHoa, input]);

  const cacheKey = useMemo(() => buildCacheKey({
    chartId,
    scope: "overview",
    frame,
    layer,
    domain,
    periodKey: `${period.kind}:${period.label}`,
  }), [chartId, frame, layer, domain, period]);

  function fetchAndStream(force = false) {
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setText("");
    setError(null);
    setDone(false);
    setFromCache(false);

    (async () => {
      let acc = "";
      try {
        const res = await fetch("/api/interpret", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            scope: "overview",
            chartId: payload.chartId,
            domain: payload.domain,
            frame: payload.frame,
            layer: payload.layer,
            periodKind: period.kind,
            refYear: period.refYear,
            force,
          }),
          signal: ctrl.signal,
        });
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
            if (data === "[DONE]") { setDone(true); continue; }
            try {
              const j = JSON.parse(data);
              if (j.error) throw new Error(j.error);
              if (typeof j.delta === "string") {
                acc += j.delta;
                setText(acc);
              }
            } catch {/* ignore */}
          }
        }
        setDone(true);
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
        setError((e as Error).message);
      }
    })();
  }

  useEffect(() => {
    abortRef.current?.abort();
    if (!isOwner) {
      // Non-owner — never auto-fetch LLM. Gate UI handles display.
      return;
    }
    fetchAndStream();
    return () => abortRef.current?.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cacheKey, isOwner]);

  function refresh() {
    fetchAndStream(true);
  }

  return (
    <article className="surface" style={{ padding: "18px 20px", borderLeft: "3px solid var(--accent)" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, marginBottom: 8 }}>
        <div>
          <div className="label-eyebrow" style={{ marginBottom: 4 }}>
            {FRAME_LABELS[frame]} · {LAYER_LABELS_BY_FRAME[frame][layer]}
            {fromCache && done && <span style={{ marginLeft: 8, fontSize: 10, color: "var(--ink-3)" }} title="Đã lưu, tải lại nhanh">↩ đã lưu</span>}
          </div>
          <h2 style={{ fontFamily: "var(--serif)", fontSize: 20, margin: 0, fontWeight: 500 }}>
            {DOMAIN_LABELS[domain]}
          </h2>
        </div>
        {(done || error) && (
          <button
            onClick={refresh}
            className="btn btn-ghost"
            style={{ padding: "4px 10px", fontSize: 12 }}
          >Đọc lại</button>
        )}
      </header>
      <p style={{ fontSize: 12, color: "var(--ink-3)", margin: "0 0 12px", lineHeight: 1.5 }}>
        {DOMAIN_DESCRIPTIONS[domain]}
      </p>
      {!isOwner ? (
        <div style={{ padding: "12px 14px", border: "1px solid var(--line)", borderRadius: 8, background: "var(--paper-2)", fontSize: 13, color: "var(--ink-2)", lineHeight: 1.6 }}>
          🔒 Luận giải chi tiết khía cạnh này chỉ dành cho <strong style={{ color: "var(--ink)" }}>chủ lá số</strong>. Bạn vẫn xem được tất cả cung, sao, độ sáng, phi hóa qua đường dẫn chia sẻ.
        </div>
      ) : error ? (
        <div style={{ color: "var(--crimson)", fontSize: 13, padding: "10px 12px", border: "1px solid var(--crimson)", borderRadius: 8 }}>
          Lỗi: {error}
        </div>
      ) : (
        <div className="prose-llm">
          <Markdown text={text} />
          {!done && text && <span className="streaming-cursor" />}
          {!done && !text && <div style={{ color: "var(--ink-3)", fontSize: 13 }}>Đang soạn diễn giải…</div>}
        </div>
      )}
    </article>
  );
}

// ---------------------------------------------------------------------------
// Minimal markdown renderer (same as PalaceScreen drawer)

function Markdown({ text }: { text: string }) {
  const lines = text.split("\n");
  const out: React.ReactNode[] = [];
  let buf: string[] = [];

  function flushParagraph(key: number) {
    if (buf.length === 0) return;
    const joined = buf.join(" ").trim();
    buf = [];
    if (!joined) return;
    out.push(<p key={`p-${key}`}>{renderInline(joined)}</p>);
  }

  lines.forEach((line, i) => {
    const trimmed = line.trim();
    if (trimmed.startsWith("## ")) {
      flushParagraph(i);
      out.push(<h3 key={`h3-${i}`}>{renderInline(trimmed.slice(3))}</h3>);
    } else if (trimmed.startsWith("# ")) {
      flushParagraph(i);
      out.push(<h2 key={`h2-${i}`}>{renderInline(trimmed.slice(2))}</h2>);
    } else if (trimmed.startsWith("- ")) {
      flushParagraph(i);
      out.push(<li key={`li-${i}`} style={{ marginLeft: 16 }}>{renderInline(trimmed.slice(2))}</li>);
    } else if (trimmed === "") {
      flushParagraph(i);
    } else {
      buf.push(trimmed);
    }
  });
  flushParagraph(lines.length);

  return <>{out}</>;
}

function renderInline(s: string): React.ReactNode {
  const parts = s.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((p, i) => {
    if (p.startsWith("**") && p.endsWith("**")) {
      return <strong key={i}>{p.slice(2, -2)}</strong>;
    }
    if (p.startsWith("*") && p.endsWith("*") && p.length > 2) {
      return <em key={i}>{p.slice(1, -1)}</em>;
    }
    return <span key={i}>{p}</span>;
  });
}
