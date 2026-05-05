"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Astrolabe,
  BirthInput,
  PeriodInfo,
} from "@/lib/iztro-service";
import { useKnowledge } from "@/lib/knowledge-context";
import { buildPalaceKnowledgePack } from "@/lib/interpretation/knowledge-pack";
import PalaceCircuitResponsive from "./PalaceCircuitResponsive";
import { AppHeader } from "./AppHeader";
import type { Frame, Layer } from "@/lib/interpretation/types";
import type { KnowledgeIndex } from "@/lib/interpretation/knowledge-types";
import { buildCacheKey } from "@/lib/llm-cache";

interface PalaceProps {
  astrolabe: Astrolabe;
  input: BirthInput;
  branch: string;
  period: PeriodInfo;
  chartId: string;
  /** Owner thấy nút Phase 2; non-owner chỉ xem Phase 1 (DB knowledge). */
  isOwner: boolean;
  onBack: () => void;
}

export function PalaceScreen({
  astrolabe,
  input,
  branch,
  period,
  chartId,
  isOwner,
  onBack,
}: PalaceProps) {
  const palace = useMemo(
    () => astrolabe.palaces.find((p) => p.earthlyBranch === branch),
    [astrolabe, branch],
  );

  const { status: knowledgeStatus, index, error: knowledgeError } = useKnowledge();

  const [frame, setFrame] = useState<Frame>("nature");
  const [layer, setLayer] = useState<Layer>("tamly");
  const [showSynthesis, setShowSynthesis] = useState(false);

  const pack = useMemo(() => {
    if (!palace || !index) return null;
    return buildPalaceKnowledgePack({ astrolabe, palace, period, index });
  }, [astrolabe, palace, period, index]);

  if (!palace) {
    return (
      <div style={{ padding: 32 }}>
        <AppHeader title={input.name} />
        <p style={{ color: "var(--ink-faint)" }}>Không tìm thấy cung tại chi {branch}.</p>
      </div>
    );
  }

  return (
    <div>
      <AppHeader
        title={input.name}
        rightSlot={
          <button onClick={onBack} className="btn btn-ghost">
            ← Lá số
          </button>
        }
      />
      <main
        className="screen-main palace-screen-grid"
        style={{ maxWidth: 1280 }}
      >
        {/* Left column — content */}
        <div style={{ minWidth: 0 }}>
          {knowledgeStatus === "loading" && <SkeletonCircuit />}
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
              Không tải được dữ liệu kiến thức: {knowledgeError ?? "lỗi không xác định"}.
            </div>
          )}
          {knowledgeStatus === "ready" && pack && (
            <PalaceCircuitResponsive
              pack={pack}
              onAnalyzeClick={isOwner ? () => setShowSynthesis(true) : undefined}
            />
          )}

          {!isOwner && knowledgeStatus === "ready" && (
            <div
              style={{
                marginTop: 16,
                padding: "12px 16px",
                border: "1px solid var(--rule)",
                borderRadius: 8,
                background: "var(--paper-deep)",
                fontSize: 13,
                color: "var(--ink-soft)",
                textAlign: "center",
              }}
            >
              Phân tích cách cục chỉ dành cho chủ lá số. Bạn vẫn xem được toàn bộ
              cấu trúc bên trên.
            </div>
          )}
        </div>

        {/* Right column — sidebar (sticky on desktop, top on tablet/mobile) */}
        {isOwner && index && (
          <aside
            className="palace-screen-sidebar"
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
            <button
              className="palace-screen-analyze-btn btn btn-accent"
              onClick={() => setShowSynthesis(true)}
              style={{ width: "100%", justifyContent: "center", minHeight: 42 }}
            >
              Phân tích cách cục
            </button>
          </aside>
        )}
      </main>

      <style jsx>{`
        :global(.palace-screen-grid) {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 320px;
          gap: 24px;
          align-items: start;
        }
        @media (max-width: 1024px) {
          :global(.palace-screen-grid) {
            grid-template-columns: 1fr !important;
          }
          :global(.palace-screen-sidebar) {
            order: -1;
          }
        }
        @media (max-width: 768px) {
          /* Mobile circuit có bottom sticky CTA riêng — ẩn button trong sidebar */
          :global(.palace-screen-analyze-btn) {
            display: none !important;
          }
        }
      `}</style>

      {showSynthesis && pack && index && (
        <SynthesisDrawer
          pack={pack}
          frame={frame}
          layer={layer}
          chartId={chartId}
          period={period}
          index={index}
          onClose={() => setShowSynthesis(false)}
        />
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Frame / Layer toggles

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
  const layers: Layer[] = ["truyenthong", "tamly", "tamlinh"];
  const frameRow = index.frameByKey.get(frame);
  const layerRow = index.layerFrameByCombo.get(`${frame}|${layer}`);
  return (
    <div
      style={{
        background: "var(--paper-deep)",
        border: "1px solid var(--rule)",
        borderRadius: 10,
        padding: "14px 16px",
        marginBottom: 16,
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
            style={{
              fontSize: 12,
              color: "var(--ink-soft)",
              lineHeight: 1.5,
            }}
          >
            {frameRow.description}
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
          style={{
            fontSize: 12,
            color: "var(--ink-faint)",
            fontStyle: "italic",
            lineHeight: 1.5,
          }}
        >
          {layerRow?.description ?? ""}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Skeleton

function SkeletonCircuit() {
  return (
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
  );
}

// ---------------------------------------------------------------------------
// Phase 2 synthesis drawer

function SynthesisDrawer({
  pack,
  frame,
  layer,
  chartId,
  period,
  index,
  onClose,
}: {
  pack: ReturnType<typeof buildPalaceKnowledgePack>;
  frame: Frame;
  layer: Layer;
  chartId: string;
  period: PeriodInfo;
  index: KnowledgeIndex;
  onClose: () => void;
}) {
  const frameRow = index.frameByKey.get(frame);
  const layerRow = index.layerFrameByCombo.get(`${frame}|${layer}`);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [fromCache, setFromCache] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const cacheKey = buildCacheKey({
    chartId,
    scope: "palace",
    frame,
    layer,
    branch: pack.branch,
    periodKey: `${period.kind}:${period.label}`,
  });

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
            scope: "palace-synthesis",
            chartId,
            branch: pack.branch,
            frame,
            layer,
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
            } catch { /* ignore parse errors */ }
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
    fetchAndStream();
    return () => abortRef.current?.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cacheKey]);

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 50,
        background: "rgba(0,0,0,0.4)",
        display: "flex",
        justifyContent: "flex-end",
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="llm-drawer"
        style={{
          width: "min(560px, 100%)",
          height: "100%",
          background: "var(--paper)",
          borderLeft: "1px solid var(--rule)",
          display: "flex",
          flexDirection: "column",
          boxShadow: "-8px 0 24px var(--shadow)",
        }}
      >
        <div
          style={{
            padding: "16px 20px",
            borderBottom: "1px solid var(--rule)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <div className="label-eyebrow">
              {frameRow?.vi_label ?? frame} · {layerRow?.vi_label ?? layer}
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
            <div style={{ fontFamily: "var(--serif)", fontSize: 17, marginTop: 2 }}>
              {pack.palaceName}
              <span style={{ color: "var(--ink-faint)" }}> · {pack.branch}</span>
            </div>
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            {(done || error) && (
              <button
                onClick={() => fetchAndStream(true)}
                className="btn btn-ghost"
                style={{ padding: "6px 12px", fontSize: 13 }}
                title="Bỏ cache + soạn lại"
              >
                Đọc lại
              </button>
            )}
            <button
              onClick={onClose}
              className="btn btn-ghost"
              style={{ padding: "6px 12px", fontSize: 13 }}
            >
              Đóng
            </button>
          </div>
        </div>

        <div
          style={{
            padding: "12px 20px",
            background: "var(--paper-deep)",
            borderBottom: "1px solid var(--rule)",
            fontSize: 11,
            color: "var(--ink-faint)",
            lineHeight: 1.5,
          }}
        >
          {frame === "nature"
            ? "Phân tích cách cục theo bản chất sẵn có — cấu hình + môi trường phù hợp + hướng phát triển. Không phải tiên đoán."
            : "Phân tích cách cục theo bài học nghiệp — thấy bài học → chấp nhận → chữa lành. Không phải tiên đoán."}
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "20px 22px" }}>
          {error && (
            <div
              style={{
                color: "var(--crimson)",
                fontSize: 13,
                padding: "12px 14px",
                border: "1px solid var(--crimson)",
                borderRadius: 8,
              }}
            >
              Lỗi: {error}
            </div>
          )}
          {!error && (
            <article className="prose-llm">
              <Markdown text={text} />
              {!done && text && <span className="streaming-cursor" />}
              {!done && !text && (
                <div style={{ color: "var(--ink-faint)", fontSize: 13 }}>
                  Đang phân tích cách cục…
                </div>
              )}
            </article>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Minimal markdown renderer (## h3 + **bold** + - bullets)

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
      out.push(
        <li key={`li-${i}`} style={{ marginLeft: 16 }}>
          {renderInline(trimmed.slice(2))}
        </li>,
      );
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
