"use client";

import { SignInHint } from "./SignInHint";
import { useEffect, useMemo, useRef, useState } from "react";
import { KNOWLEDGE_USER_ERROR, SYNTHESIS_USER_ERROR } from "@/lib/user-facing-errors";
import {
  Astrolabe,
  BirthInput,
  PeriodInfo,
} from "@/lib/iztro-service";
import { useKnowledge } from "@/lib/knowledge-context";
import { Skel, SkelRegion } from "@/components/skeleton/Skel";
import { LlmBlockSkeleton } from "@/components/skeleton/LlmBlockSkeleton";
import { useSettings } from "@/lib/settings-context";
import { buildPalaceKnowledgePack } from "@/lib/interpretation/knowledge-pack";
import PalaceCircuitResponsive from "./PalaceCircuitResponsive";
import { AppNav } from "./nav/AppNav";
import { BRANCH_RING, Crumb, DetailBar, StepButton, chartNavInfo, periodQuery } from "./detail/DetailBar";
import { MIEN_LABEL, MIEN_VAR, mienOf } from "@/lib/mien";
import { Markdown } from "./Markdown";
import { useScrollToHash } from "./detail/anchors";
import type { Frame, Layer } from "@/lib/interpretation/types";
import type { KnowledgeIndex } from "@/lib/interpretation/knowledge-types";
import { buildCacheKey } from "@/lib/llm-cache";
import { TrangSinhBlock } from "./trang-sinh";
import { CachCucBlock } from "./cach-cuc";
import { ThanCuBlock, thanCuLabel } from "./than";
import { bodyPalaceOf } from "@/lib/than-cung";
import { BookAppendix, BookAppendixSection, BookReader, BookShell, useReadingTab } from "./book";

interface PalaceProps {
  astrolabe: Astrolabe;
  input: BirthInput;
  branch: string;
  period: PeriodInfo;
  chartId: string;
  /** Owner thấy nút Phase 2; non-owner chỉ xem Phase 1 (DB knowledge). */
  isOwner: boolean;
}

export function PalaceScreen({
  astrolabe,
  input,
  branch,
  period,
  chartId,
  isOwner,
}: PalaceProps) {
  const palace = useMemo(
    () => astrolabe.palaces.find((p) => p.earthlyBranch === branch),
    [astrolabe, branch],
  );

  const { status: knowledgeStatus, index } = useKnowledge();
  const { frame, layer } = useSettings();

  const pack = useMemo(() => {
    if (!palace || !index) return null;
    return buildPalaceKnowledgePack({ astrolabe, palace, period, index });
  }, [astrolabe, palace, period, index]);

  const [tab, setTab] = useReadingTab(isOwner ? "doc" : "du-kien", ["cach-cuc", "trang-sinh", "than-cu"]);
  useScrollToHash(knowledgeStatus === "ready" && !!pack && tab === "du-kien");

  const navChart = chartNavInfo(chartId, input);
  const q = periodQuery(period);

  if (!palace) {
    return (
      <div style={{ minHeight: "100vh", background: "var(--paper)" }}>
        <AppNav chart={navChart} active="palace" isOwner={isOwner} input={input} />
        <main className="screen-main" style={{ maxWidth: 1120 }}>
          <p style={{ color: "var(--ink-faint)" }}>Không tìm thấy cung tại chi {branch}.</p>
        </main>
      </div>
    );
  }

  const mien = mienOf(palace.name);
  const bodyInfo = bodyPalaceOf(astrolabe);
  const isBodyPalace = !!bodyInfo && bodyInfo.branch === branch;
  const bi = BRANCH_RING.indexOf(branch);
  const prevBranch = bi >= 0 ? BRANCH_RING[(bi + 11) % 12] : null;
  const nextBranch = bi >= 0 ? BRANCH_RING[(bi + 1) % 12] : null;
  const palaceHref = (b: string) => `/chart/${chartId}/palace/${encodeURIComponent(b)}${q}`;
  const nameAt = (b: string) => astrolabe.palaces.find((p) => p.earthlyBranch === b)?.name ?? b;

  return (
    <div style={{ minHeight: "100vh", background: "var(--paper)" }}>
      <AppNav
        chart={navChart}
        active="palace"
        isOwner={isOwner}
        input={input}
        subBar={
          <DetailBar
            backHref={`/chart/${chartId}${q}`}
            period={period}
            trail={[
              mien ? <Crumb key="m">Nhóm {MIEN_LABEL[mien]}</Crumb> : null,
              <Crumb key="p" strong>
                {palace.name}
                {" · "}
                {palace.heavenlyStem} {palace.earthlyBranch}
              </Crumb>,
            ].filter(Boolean)}
            right={
              prevBranch && nextBranch ? (
                <span style={{ display: "inline-flex", gap: 6, flexShrink: 0 }}>
                  <StepButton dir="prev" href={palaceHref(prevBranch)} label={`Cung trước: ${nameAt(prevBranch)}`} />
                  <StepButton dir="next" href={palaceHref(nextBranch)} label={`Cung sau: ${nameAt(nextBranch)}`} />
                </span>
              ) : undefined
            }
          />
        }
      />
      <main className="screen-main" style={{ maxWidth: 1120 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <header
            style={{
              background: mien ? MIEN_VAR[mien] : "var(--paper-deep)",
              border: "1px solid var(--rule-soft)",
              borderRadius: 14,
              padding: "16px 20px",
              minWidth: 0,
            }}
          >
            <div className="label-eyebrow" style={{ marginBottom: 6 }}>
              {mien ? `Nhóm ${MIEN_LABEL[mien]}` : "Cung"} · {period.label}
            </div>
            <h1
              className="h1-screen"
              style={{ fontFamily: "var(--serif)", fontWeight: 500, overflowWrap: "anywhere" }}
            >
              Cung {palace.name}
              {isBodyPalace && (
                <span
                  role="img"
                  aria-label="Cung Thân"
                  style={{ marginLeft: 12, verticalAlign: "middle", fontFamily: "var(--sans)", fontSize: 13, fontWeight: 700, padding: "2px 10px", borderRadius: 999, background: "var(--accent)", color: "var(--paper)", whiteSpace: "nowrap" }}
                >
                  {thanCuLabel(palace.name)}
                </span>
              )}
            </h1>
            <p style={{ margin: "6px 0 0", fontSize: 13, color: "var(--ink-soft)" }}>
              {palace.heavenlyStem} {palace.earthlyBranch}
              {palace.decadal?.range ? ` · Đại hạn ${palace.decadal.range[0]}–${palace.decadal.range[1]}` : ""}
            </p>
          </header>
          <BookShell tab={tab} onTab={setTab}>
          {tab === "du-kien" && (
            <>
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
                  {KNOWLEDGE_USER_ERROR}
                </div>
              )}
              <BookAppendix eyebrow={`Phụ lục · ${period.label}`} title={`Dữ kiện cung ${palace.name}`}>
                <BookAppendixSection id="bo-sao" title="Bộ sao và tam phương tứ chính">
                  {(knowledgeStatus === "loading" || knowledgeStatus === "idle") && <SkeletonCircuit />}
                  {knowledgeStatus === "ready" && pack && <PalaceCircuitResponsive pack={pack} />}
                </BookAppendixSection>
                {knowledgeStatus !== "error" && isBodyPalace ? (
                  <BookAppendixSection id="cung-than" title="Cung Thân">
                    <ThanCuBlock astrolabe={astrolabe} branch={branch} />
                  </BookAppendixSection>
                ) : null}
                <BookAppendixSection id="cach-cuc-phu-luc" title="Cách cục">
                  <CachCucBlock branch={branch} period={period} chartId={chartId} astrolabe={astrolabe} />
                </BookAppendixSection>
                {knowledgeStatus !== "error" ? (
                  <BookAppendixSection id="trang-sinh-phu-luc" title="Vòng Tràng Sinh">
                    <TrangSinhBlock astrolabe={astrolabe} branch={branch} period={period} chartId={chartId} />
                  </BookAppendixSection>
                ) : null}
              </BookAppendix>
            </>
          )}

          {tab === "doc" && (
            <>
              {!isOwner && (
                <div
                  id="luan-giai-cung"
                  style={{
                    padding: "12px 16px",
                    border: "1px solid var(--rule-soft)",
                    borderRadius: 14,
                    background: "var(--paper-raised)",
                    fontSize: 13,
                    color: "var(--ink-soft)",
                    textAlign: "center",
                  }}
                >
                  Luận giải cung chỉ dành cho chủ lá số. Bạn vẫn xem được toàn bộ dữ kiện ở tab Dữ kiện.
                  <SignInHint />
                </div>
              )}
              {knowledgeStatus === "error" && isOwner && (
                <div style={{ padding: 16, border: "1px solid var(--crimson)", borderRadius: 8, color: "var(--crimson)", fontSize: 13 }}>
                  {KNOWLEDGE_USER_ERROR}
                </div>
              )}
              {isOwner && !pack && (knowledgeStatus === "loading" || knowledgeStatus === "idle") && (
                <SkelRegion label="Đang tải khối luận giải cung">
                  <Skel h={170} r={14} />
                </SkelRegion>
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
            </>
          )}
          </BookShell>
        </div>
      </main>
    </div>
  );
}


// ---------------------------------------------------------------------------
// Skeleton

function SkeletonCircuit() {
  return (
    <SkelRegion label="Đang tải kiến thức Tử Vi">
      <Skel h={360} r={14} />
    </SkelRegion>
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
  const [probing, setProbing] = useState(true); // đang dò bản đã lưu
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
    if (probe) setProbing(true);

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
            if (data === "[DONE]") { setDone(true); continue; }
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

  if (started && !error) {
    return (
      <div id="luan-giai-cung">
        <BookReader
          eyebrow={`Luận giải cung · ${frameRow?.vi_label ?? frame} · ${layerRow?.vi_label ?? layer}${fromCache && done ? " · đã lưu" : ""}`}
          title={`Cung ${pack.palaceName}`}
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
      </div>
    );
  }

  return (
    <div
      id="luan-giai-cung"
      style={{
        background: "var(--paper-raised)",
        border: "1px solid var(--rule-soft)",
        borderRadius: 14,
        padding: "14px 16px",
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
            Luận giải cung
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
            Luận lại
          </button>
        )}
        {started && !done && !error && (
          <button type="button" disabled className="btn btn-ghost" style={{ padding: "4px 10px", fontSize: 12 }}>
            <span className="spinner" /> Đang luận…
          </button>
        )}
      </div>

      {probing && !started ? (
        <LlmBlockSkeleton lines={4} label="Đang kiểm tra bản luận đã lưu" />
      ) : loading && !started ? (
        <>
          <button type="button" disabled className="btn btn-accent" style={{ width: "100%", justifyContent: "center", minHeight: 42 }}>
            <span className="spinner" /> Luận chi tiết cung này
          </button>
          <>
            <LlmBlockSkeleton lines={4} label="Đang luận giải" />
            <div className="synth-loading-row">
            <span className="synth-spinner" />
            <span>Đang luận giải cung… (thường mất 30-60 giây)</span>
            </div>
          </>
        </>
      ) : !started ? (
        <>
          <button
            onClick={() => fetchAndStream()}
            className="btn btn-accent"
            style={{ width: "100%", justifyContent: "center", minHeight: 42 }}
          >
            Luận chi tiết cung này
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
              ? "Luận giải cung theo bản chất sẵn có — bộ sao, môi trường phù hợp và hướng phát triển. Đây là gợi ý quan sát, không phải tiên đoán."
              : "Luận giải cung theo khung bài học nghiệp — nhận diện bài học, nhịp lệch và hướng tự quan sát. Đây là gợi ý quan sát, không phải tiên đoán."}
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
          {error}
        </div>
      ) : null}
    </div>
  );
}

