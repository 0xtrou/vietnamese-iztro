"use client";

/**
 * Các card luận giải dưới bản đồ: Tổng quan (Luận giải chung), Cân xương, Luận giải giai đoạn (LLM).
 * Chuyển nguyên từ ChartScreen cũ — KHÔNG đổi logic gọi /api/interpret, cache key, prompt.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { buildCacheKey } from "@/lib/llm-cache";
import type { PeriodInfo, PeriodKind } from "@/lib/iztro-service";
import { SYNTHESIS_USER_ERROR } from "@/lib/user-facing-errors";
import { Markdown } from "@/components/Markdown";
import { useSettings } from "@/lib/settings-context";

// ---------------------------------------------------------------------------
// Overview link card — navigate sang /chart/[id]/overview
// Cùng layout với PeriodSynthesisCard cho consistency UX.

function NavigationLinkCard({
  eyebrow,
  title,
  description,
  actionLabel,
  onOpen,
}: {
  eyebrow: string;
  title: React.ReactNode;
  description: React.ReactNode;
  actionLabel: string;
  onOpen: () => void;
}) {
  return (
    <div
      style={{
        background: "var(--paper-deep)",
        border: "1px solid var(--rule)",
        borderRadius: 12,
        padding: "14px 18px",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
          marginBottom: 8,
        }}
      >
        <div>
          <div className="label-eyebrow">{eyebrow}</div>
          <div style={{ fontFamily: "var(--serif)", fontSize: 17, marginTop: 2 }}>
            {title}
          </div>
        </div>
        <button
          onClick={onOpen}
          className="btn btn-accent"
          style={{ padding: "8px 16px", fontSize: 13 }}
        >
          {actionLabel}
        </button>
      </div>
      <div
        style={{
          padding: "12px 14px",
          border: "1px dashed var(--rule)",
          borderRadius: 8,
          background: "var(--paper)",
          fontSize: 12,
          color: "var(--ink-3)",
          lineHeight: 1.55,
          fontStyle: "italic",
        }}
      >
        {description}
      </div>
    </div>
  );
}

export function OverviewLinkCard({ label, onOpen }: { label: string; onOpen: () => void }) {
  return (
    <NavigationLinkCard
      eyebrow="Tổng quan lá số"
      title={<>Bốn khía cạnh · {label}</>}
      actionLabel="Xem tổng quan →"
      onOpen={onOpen}
      description={
        <>
          Bốn khía cạnh: Nội tâm · Xã hội · Sự nghiệp - Gia đình · Di sản, cùng khung lá số: nạp âm × Cục × Thân × Mệnh chủ × Thân chủ.
        </>
      }
    />
  );
}

export function CanXuongLinkCard({ preview, onOpen }: { preview?: { totalWeight: string }; onOpen: () => void }) {
  return (
    <NavigationLinkCard
      eyebrow="Cân xương"
      title={
        <>
          Lăng kính dân gian
          {preview && (
            <span style={{ color: "var(--accent)", marginLeft: 8, whiteSpace: "nowrap" }}>
              · {preview.totalWeight}
            </span>
          )}
        </>
      }
      actionLabel="Mở Cân xương →"
      onOpen={onOpen}
      description="Một lối xem dân gian để tham khảo thêm khí vận và biểu tượng đời sống, không dùng để kết luận số phận."
    />
  );
}

// ---------------------------------------------------------------------------
// Period synthesis card — đại hạn / lưu niên / tiểu hạn
// Button-trigger LLM stream, không auto-fetch.

const PERIOD_KIND_LABEL: Record<string, string> = {
  decadal: "Đại Hạn",
  yearly: "Lưu Niên",
  ageYearly: "Tiểu Hạn",
};

export function PeriodSynthesisCard({
  chartId,
  period,
  periodKind,
  refYear,
}: {
  chartId: string;
  period: PeriodInfo;
  periodKind: PeriodKind;
  refYear: number;
}) {
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [fromCache, setFromCache] = useState(false);
  const [loading, setLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const { frame, layer } = useSettings();

  const cacheKey = useMemo(
    () =>
      buildCacheKey({
        chartId,
        scope: "overview",
        frame,
        layer,
        domain: "period",
        periodKey: `${periodKind}:${period.label}`,
      }),
    [chartId, frame, layer, periodKind, period.label],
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
            scope: "period-synthesis",
            chartId,
            frame,
            layer,
            periodKind,
            refYear,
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
          await res.text().catch(() => "");
          throw new Error(SYNTHESIS_USER_ERROR);
        }
        if (res.headers.get("x-cache")?.startsWith("HIT")) setFromCache(true);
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
              if (firstDelta) { setLoading(false); firstDelta = false; }
              setText(acc);
            }
          }
        }
        setDone(true);
        setLoading(false);
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
        setError(SYNTHESIS_USER_ERROR);
        setLoading(false);
      }
    })();
  }

  // Reset + auto-probe cache khi cacheKey đổi (period change).
  // Probe miss → silent (button hiện); probe hit → auto-render.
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
  const label = PERIOD_KIND_LABEL[periodKind] ?? periodKind;

  return (
    <div
      style={{
        background: "var(--paper-deep)",
        border: "1px solid var(--rule)",
        borderRadius: 12,
        padding: "14px 18px",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
          marginBottom: started ? 12 : 8,
        }}
      >
        <div>
          <div className="label-eyebrow">
            Luận giải
            {fromCache && done && (
              <span
                style={{
                  marginLeft: 8,
                  fontSize: 10,
                  color: "var(--ink-3)",
                  textTransform: "none",
                  letterSpacing: 0,
                }}
              >
                ↩ đã lưu
              </span>
            )}
          </div>
          <div style={{ fontFamily: "var(--serif)", fontSize: 17, marginTop: 2 }}>
            {period.label}
          </div>
        </div>
        {!started && !loading && (
          <button
            onClick={() => fetchAndStream()}
            className="btn btn-accent"
            style={{ padding: "8px 16px", fontSize: 13 }}
          >
            Đọc luận giải giai đoạn
          </button>
        )}
        {loading && !started && (
          <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--ink-3)" }}>
            <span className="synth-spinner" /> Đang đọc luận giải giai đoạn…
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
          <span>Đang đọc luận giải {label.toLowerCase()}… (thường mất 30-60 giây)</span>
        </div>
      ) : !started ? (
        <div
          style={{
            padding: "12px 14px",
            border: "1px dashed var(--rule)",
            borderRadius: 8,
            background: "var(--paper)",
            fontSize: 12,
            color: "var(--ink-3)",
            lineHeight: 1.55,
            fontStyle: "italic",
          }}
        >
          Chọn để mở luận giải giai đoạn {label.toLowerCase()}: Mệnh giai đoạn an tại đâu, bốn Hóa của giai đoạn nhập về cung nào, và giai đoạn này tương tác với Bản Mệnh ra sao.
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
          {error}
        </div>
      ) : (
        <article
          className="prose-llm"
          style={{
            maxHeight: 500,
            overflowY: "auto",
            paddingTop: 4,
            borderTop: "1px solid var(--rule-soft)",
          }}
        >
          <Markdown text={text} />
          {!done && text && <span className="streaming-cursor" />}
          {!done && !text && (
            <div style={{ color: "var(--ink-3)", fontSize: 13 }}>
              Đang đọc luận giải {label.toLowerCase()}…
            </div>
          )}
        </article>
      )}
    </div>
  );
}
