"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Astrolabe,
  BirthInput,
  PeriodInfo,
} from "@/lib/iztro-service";
import { useKnowledge } from "@/lib/knowledge-context";
import { useSettings } from "@/lib/settings-context";
import { buildPalaceKnowledgePack } from "@/lib/interpretation/knowledge-pack";
import PalaceCircuitResponsive from "./PalaceCircuitResponsive";
import { AppHeader } from "./AppHeader";
import { ActiveSettingsBanner } from "./ActiveSettingsBanner";
import { Markdown } from "./Markdown";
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
  const { frame, layer } = useSettings();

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
      <ActiveSettingsBanner />
      <main className="screen-main" style={{ maxWidth: 1024 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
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
              Chưa đọc được dữ liệu Tử Vi: {knowledgeError ?? "không rõ nguyên nhân"}.
            </div>
          )}
          {knowledgeStatus === "ready" && pack && (
            <PalaceCircuitResponsive pack={pack} />
          )}

          {!isOwner && knowledgeStatus === "ready" && (
            <div
              style={{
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

          {isOwner && index && pack && (
            <SynthesisPanel
              pack={pack}
              frame={frame}
              layer={layer}
              chartId={chartId}
              period={period}
              index={index}
            />
          )}
        </div>
      </main>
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
      Đang chuẩn bị kiến thức Tử Vi…
    </div>
  );
}

// ---------------------------------------------------------------------------
// Phase 2 synthesis panel — inline trong sidebar (button-triggered)

function SynthesisPanel({
  pack,
  frame,
  layer,
  chartId,
  period,
  index,
}: {
  pack: ReturnType<typeof buildPalaceKnowledgePack>;
  frame: Frame;
  layer: Layer;
  chartId: string;
  period: PeriodInfo;
  index: KnowledgeIndex;
}) {
  const frameRow = index.frameByKey.get(frame);
  const layerRow = index.layerFrameByCombo.get(`${frame}|${layer}`);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [fromCache, setFromCache] = useState(false);
  const [loading, setLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const cacheKey = buildCacheKey({
    chartId,
    scope: "palace",
    frame,
    layer,
    branch: pack.branch,
    periodKey: `${period.kind}:${period.label}`,
  });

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
            scope: "palace-synthesis",
            chartId,
            branch: pack.branch,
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
            if (data === "[DONE]") { setDone(true); continue; }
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

  // Reset state + auto-probe cache khi cacheKey đổi.
  // Probe miss → silent (button vẫn hiện); probe hit → auto-render text.
  // SynthesisPanel chỉ render khi isOwner ở parent, không cần check ở đây.
  useEffect(() => {
    abortRef.current?.abort();
    setText("");
    setError(null);
    setDone(false);
    setFromCache(false);
    fetchAndStream(false, true);
    return () => abortRef.current?.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cacheKey]);

  const started = text.length > 0 || done || error !== null;

  return (
    <div
      style={{
        background: "var(--paper)",
        border: "1px solid var(--rule)",
        borderRadius: 10,
        padding: "12px 14px",
        display: "flex",
        flexDirection: "column",
        gap: 10,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          justifyContent: "space-between",
          gap: 8,
          flexWrap: "wrap",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <div className="label-eyebrow">
            Cách cục cung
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
          <div style={{ fontSize: 11, color: "var(--ink-faint)" }}>
            {frameRow?.vi_label ?? frame} · {layerRow?.vi_label ?? layer}
          </div>
        </div>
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
          <span>Đang phân tích cách cục… (thường mất 30-60s)</span>
        </div>
      ) : !started ? (
        <>
          <button
            onClick={() => fetchAndStream()}
            className="btn btn-accent"
            style={{ width: "100%", justifyContent: "center", minHeight: 42 }}
          >
            Phân tích cách cục
          </button>
          <div
            style={{
              padding: "12px 14px",
              border: "1px dashed var(--rule)",
              borderRadius: 8,
              background: "var(--paper-deep)",
              fontSize: 12,
              color: "var(--ink-faint)",
              lineHeight: 1.55,
              fontStyle: "italic",
            }}
          >
            {frame === "nature"
              ? "Phân tích cách cục theo bản chất sẵn có — bộ sao + môi trường phù hợp + hướng phát triển. Không phải tiên đoán."
              : "Phân tích cách cục theo bài học nghiệp — thấy bài học → chấp nhận → chữa lành. Không phải tiên đoán."}
          </div>
        </>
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
          Có sự cố: {error}
        </div>
      ) : (
        <article
          className="prose-llm"
          style={{
            maxHeight: 600,
            overflowY: "auto",
            paddingTop: 4,
            borderTop: "1px solid var(--rule-soft)",
          }}
        >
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
  );
}

