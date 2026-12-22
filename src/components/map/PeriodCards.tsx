"use client";

/**
 * Card luận giải vận hạn (LLM) ở trang Vận hạn.
 * Chuyển nguyên từ ChartScreen cũ — KHÔNG đổi logic gọi /api/interpret, cache key, prompt.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { buildCacheKey } from "@/lib/llm-cache";
import type { PeriodInfo, PeriodKind } from "@/lib/iztro-service";
import { SYNTHESIS_USER_ERROR } from "@/lib/user-facing-errors";
import { BookReader } from "@/components/book";
import { useSettings } from "@/lib/settings-context";
import { LlmBlockSkeleton } from "@/components/skeleton/LlmBlockSkeleton";
import { withBase } from "@/lib/base-path";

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
  const [probing, setProbing] = useState(true); // đang dò bản đã lưu (chưa biết có sẵn hay không)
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
    if (probe) setProbing(true);
    (async () => {
      let acc = "";
      let firstDelta = true;
      try {
        const res = await fetch(withBase("/api/interpret"), {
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
          setLoading(false); setProbing(false);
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

  if (started && !error) {
    return (
      <BookReader
        eyebrow={`Luận giải ${label.toLowerCase()}${fromCache && done ? " · đã lưu" : ""}`}
        title={period.label}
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
    <div className="pg-panel" style={{ padding: "clamp(20px, 3vw, 32px)" }}>
      {probing || loading ? (
        <>
          <h2>{period.label}</h2>
          <LlmBlockSkeleton lines={4} label={loading ? "Đang luận giải" : "Đang kiểm tra bản luận đã lưu"} />
          {loading && (
            <p className="pg-dim" style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span className="spinner" aria-hidden="true" /> Đang luận giải {label.toLowerCase()}… (thường mất 30-60 giây)
            </p>
          )}
        </>
      ) : (
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "20px 40px" }}>
          <div style={{ display: "grid", gap: 8, flex: "1 1 320px", maxWidth: "62ch" }}>
            <h2>{error ? "Chưa mở được luận giải" : `Đọc luận giải ${label.toLowerCase()}`}</h2>
            {error ? <p role="alert" className="pg-err">{error}</p> : (
              <p style={{ color: "var(--ink-soft)" }}>Mệnh vận hạn an tại đâu, bốn Hóa của vận hạn nhập về cung nào, và vận hạn này tương tác với Bản Mệnh ra sao.</p>
            )}
          </div>
          <button type="button" onClick={() => fetchAndStream(!!error)} className="btn btn-accent">{error ? "Luận lại" : "Luận giải vận hạn"}</button>
        </div>
      )}
    </div>
  );
}
