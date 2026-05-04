"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Astrolabe,
  BirthInput,
  PeriodInfo,
  branchIndex,
  resolvePhiHoa,
  resolveTrietTuanPairs,
  resolveSelfMutagens,
  filterHighWeightAdjectives,
  TIME_BRANCHES,
  getPalaceRings,
  RING_LABELS,
} from "@/lib/iztro-service";
import { compose } from "@/lib/interpretation/composer";
import type { Layer, Frame, NarrativeBlock } from "@/lib/interpretation/types";
import {
  LAYER_LABELS_BY_FRAME,
  LAYER_DESCRIPTIONS_BY_FRAME,
  FRAME_LABELS,
  FRAME_DESCRIPTIONS,
} from "@/lib/interpretation/types";
import type { LLMRequestPayload, StarLLMPayload } from "@/lib/interpretation/llm-prompt";
import { elementOf, ELEMENT_LABELS, ELEMENT_VARS } from "@/lib/star-elements";
import { descriptionOf } from "@/lib/star-descriptions";
import { resolveBranchRelations } from "@/lib/branch-relations";
import { meaningOf, dimensionsOf } from "@/lib/palace-meanings";
import { explain } from "@/lib/concept-glossary";
import { buildCacheKey } from "@/lib/llm-cache";
import { AppHeader } from "./AppHeader";

interface PalaceProps {
  astrolabe: Astrolabe;
  input: BirthInput;
  branch: string;
  period: PeriodInfo;
  chartId: string;
  /** Only owner sees LLM detail buttons + can hit /api/interpret. Non-owners get general view only. */
  isOwner: boolean;
  onBack: () => void;
}

function tamPhuongTuChinh(astrolabe: Astrolabe, srcBranch: string) {
  const srcIdx = astrolabe.palaces.findIndex((p) => p.earthlyBranch === srcBranch);
  if (srcIdx < 0) return null;
  const opp = astrolabe.palaces[(srcIdx + 6) % 12];
  const trine1 = astrolabe.palaces[(srcIdx + 4) % 12];
  const trine2 = astrolabe.palaces[(srcIdx + 8) % 12];
  return { opp, trine1, trine2 };
}

function starColor(name: string): string {
  const el = elementOf(name);
  return el ? ELEMENT_VARS[el] : "var(--ink)";
}

function starMeta(name: string, brightness?: string) {
  const element = elementOf(name);
  return {
    element,
    elementLabel: element ? ELEMENT_LABELS[element] : "—",
    brightnessLabel: brightness || "—",
  };
}

function PartnerStars({ label, major, minor }: { label: string; major: string[]; minor: string[] }) {
  if (major.length === 0 && minor.length === 0) return null;
  return (
    <div style={{ marginTop: 6, fontSize: 12, color: "var(--ink-3)", lineHeight: 1.55, fontFamily: "var(--sans)" }}>
      <span style={{ color: "var(--ink-3)" }}>{label}: </span>
      {major.length > 0 && (
        <span>
          {major.map((s, i) => {
            const name = s.split(" ")[0];
            return (
              <span key={i}>
                {i > 0 && <span>, </span>}
                <span style={{ color: starColor(name), fontWeight: 500 }}>{s}</span>
              </span>
            );
          })}
        </span>
      )}
      {minor.length > 0 && (
        <span>
          {major.length > 0 && <span style={{ color: "var(--ink-3)" }}> · </span>}
          {minor.map((s, i) => {
            const name = s.split(" ")[0];
            return (
              <span key={i}>
                {i > 0 && <span>, </span>}
                <span style={{ color: starColor(name) }}>{s}</span>
              </span>
            );
          })}
        </span>
      )}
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

function ConceptInfo({ conceptKey }: { conceptKey: string }) {
  const [open, setOpen] = useState(false);
  const def = explain(conceptKey);
  if (!def) return null;
  return (
    <span style={{ display: "inline-block", position: "relative" }}>
      <button
        onClick={(e) => { e.stopPropagation(); setOpen((o) => !o); }}
        style={{
          background: "transparent", border: "1px solid var(--ink-3)",
          color: "var(--ink-3)", borderRadius: "50%",
          width: 14, height: 14, fontSize: 9, lineHeight: 1,
          cursor: "pointer", padding: 0, marginLeft: 6,
          fontFamily: "var(--sans)", verticalAlign: "middle",
        }}
        title={def.short}
        aria-label={`Giải thích ${def.term}`}
      >ⓘ</button>
      {open && (
        <div style={{
          position: "absolute", top: "100%", left: 0, marginTop: 4, zIndex: 10,
          background: "var(--paper)", border: "1px solid var(--rule)", borderRadius: 6,
          padding: "10px 12px", boxShadow: "0 4px 12px var(--shadow)",
          width: 320, maxWidth: "90vw",
          fontFamily: "var(--sans)", fontSize: 12, lineHeight: 1.55, color: "var(--ink-2)",
        }}>
          <div style={{ fontWeight: 600, color: "var(--ink)", marginBottom: 4, fontSize: 13 }}>{def.term}</div>
          <div style={{ fontStyle: "italic", color: "var(--ink-3)", marginBottom: 6 }}>{def.short}</div>
          <div>{def.detail}</div>
        </div>
      )}
    </span>
  );
}

function TrietTuanCard({
  kind,
  partner,
  partnerPalace,
  trailingNote,
}: {
  kind: "TRIỆT" | "TUẦN";
  partner: string;
  partnerPalace: string;
  trailingNote?: string;
}) {
  const [open, setOpen] = useState(false);
  const desc = descriptionOf(kind === "TRIỆT" ? "Triệt Lộ" : "Tuần Không");
  const accent = kind === "TRIỆT" ? "var(--crimson)" : "var(--indigo)";
  const bg = kind === "TRIỆT" ? "rgba(163, 45, 45, 0.08)" : "rgba(83, 74, 183, 0.08)";

  return (
    <div style={{ background: bg, borderLeft: `3px solid ${accent}`, borderRadius: 2 }}>
      <div
        onClick={() => desc && setOpen((o) => !o)}
        style={{
          display: "flex", alignItems: "center", gap: 8, padding: "8px 10px",
          cursor: desc ? "pointer" : "default",
        }}
      >
        <span style={{ color: "var(--ink-3)", fontSize: 11, fontFamily: "var(--sans)", userSelect: "none", width: 12 }}>
          {desc ? (open ? "▾" : "▸") : ""}
        </span>
        <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: 0.5, color: accent, fontFamily: "var(--sans)" }}>{kind}</span>
        <span style={{ fontSize: 12, color: "var(--ink-2)" }}>
          cặp với cung <strong style={{ color: "var(--ink)" }}>{partner}</strong> ({partnerPalace})
          {trailingNote && <em style={{ color: "var(--ink-3)" }}> {trailingNote}</em>}
        </span>
      </div>
      {open && desc && (
        <div style={{ padding: "0 14px 12px 32px", display: "grid", gap: 8 }}>
          <div style={{ fontSize: 13, color: "var(--ink)", fontStyle: "italic", lineHeight: 1.55 }}>
            {desc.essence}
          </div>
          <div style={{ fontSize: 13, color: "var(--ink-2)", lineHeight: 1.6 }}>
            {desc.tendencies}
          </div>
          {desc.brightnessNote && (
            <div style={{ fontSize: 12, color: "var(--ink-3)", lineHeight: 1.55, paddingTop: 6, borderTop: "1px solid rgba(120, 98, 54, 0.12)" }}>
              {desc.brightnessNote}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function RingStarLine({
  star,
  ringLabel,
  context,
}: {
  star: string;
  ringLabel: string;
  context: StarContext;
}) {
  const desc = descriptionOf(star);
  const [open, setOpen] = useState(false);

  const payload = useMemo(() => buildStarPayload({
    star: {
      name: star,
      type: "ring",
      element: elementOf(star) ?? undefined,
      ringName: ringLabel,
    },
    ...context,
  }), [star, ringLabel, context]);

  const cacheKey = useMemo(() => buildCacheKey({
    chartId: context.chartId,
    scope: "palace",
    frame: context.frame,
    layer: `star:ring`,
    branch: context.branch,
    domain: `${ringLabel}:${star}`,
    periodKey: `${context.period.kind}:${context.period.label}`,
  }), [context, star, ringLabel]);

  const interactive = context.isOwner;
  return (
    <div style={{ borderBottom: "1px solid rgba(120, 98, 54, 0.12)" }}>
      <div
        onClick={() => interactive && setOpen((o) => !o)}
        style={{
          display: "grid", gridTemplateColumns: "20px minmax(120px, 1fr) auto",
          gap: 10, alignItems: "baseline", padding: "4px 0", fontSize: 13,
          cursor: interactive ? "pointer" : "default",
          opacity: interactive ? 1 : 0.92,
        }}
      >
        <span style={{ color: "var(--ink-3)", fontSize: 11, fontFamily: "var(--sans)", userSelect: "none" }}>
          {interactive ? (open ? "▾" : "▸") : "·"}
        </span>
        <span style={{ color: starColor(star) }}>{star}</span>
        <span style={{ color: "var(--ink-3)", fontSize: 11, fontFamily: "var(--sans)" }}>{ringLabel}</span>
      </div>
      {open && interactive && (
        <StarReportPanel
          starPayload={payload}
          cacheKey={cacheKey}
          periodKind={context.period.kind}
          refYear={context.period.refYear}
          fallbackEssence={desc?.essence}
          fallbackTendencies={desc?.tendencies}
        />
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Star LLM payload builder + report panel

interface StarContext {
  chartId: string;
  astrolabe: Astrolabe;
  branch: string;
  period: PeriodInfo;
  input: BirthInput;
  frame: Frame;
  isOwner: boolean;
}

function buildStarPayload(opts: {
  star: StarLLMPayload["star"];
} & StarContext): StarLLMPayload {
  const { star, astrolabe, branch, period, input, frame } = opts;
  const palace = astrolabe.palaces.find((p) => p.earthlyBranch === branch);
  const idx = branchIndex(branch);
  const periodPalaceName = palace ? (period.palaceNamesByBranchIndex[idx] || palace.name) : "";
  const rel = resolveBranchRelations(branch);

  // Co-stars: same palace, exclude the focal star itself
  const coStars = {
    major: (palace?.majorStars ?? [])
      .filter((s) => s.name !== star.name)
      .map((s) => ({ name: s.name, brightness: s.brightness || undefined, mutagen: s.mutagen || undefined })),
    minor: (palace?.minorStars ?? [])
      .filter((s) => s.name !== star.name)
      .map((s) => ({ name: s.name, brightness: s.brightness || undefined })),
  };

  return {
    chartId: opts.chartId,
    frame,
    star,
    palace: {
      name: periodPalaceName,
      branch,
      heavenlyStem: palace?.heavenlyStem ?? "",
      chiArchetype: rel?.character.archetype ?? "",
      chiTendency: rel?.character.tendencies ?? "",
      chiElement: rel?.character.element ?? "tho",
      dimensions: dimensionsOf(periodPalaceName),
      selfMutagens: palace ? resolveSelfMutagens(palace) : [],
    },
    coStars,
    natalAnchor: {
      soulBranch: astrolabe.earthlyBranchOfSoulPalace ?? "",
      bodyBranch: astrolabe.earthlyBranchOfBodyPalace ?? "",
      fiveElements: String(astrolabe.fiveElementsClass ?? ""),
    },
    periodLabel: period.label,
    birth: {
      name: input.name,
      gender: input.gender === "male" ? "Nam" : "Nữ",
      dateLabel: `${input.calendar === "solar" ? "DL" : "AL"} ${input.date}`,
      timeLabel: TIME_BRANCHES[input.timeIndex]?.label ?? "",
    },
  };
}

function StarReportPanel({
  starPayload,
  cacheKey,
  periodKind,
  refYear,
  fallbackEssence,
  fallbackTendencies,
}: {
  starPayload: StarLLMPayload;
  cacheKey: string;
  periodKind: string;
  refYear: number;
  fallbackEssence?: string;
  fallbackTendencies?: string;
}) {
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [fromCache, setFromCache] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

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
            scope: "star",
            chartId: starPayload.chartId,
            branch: starPayload.palace.branch,
            starName: starPayload.star.name,
            starType: starPayload.star.type,
            ringName: starPayload.star.ringName,
            frame: starPayload.frame,
            layer: "tamly", // star ignores layer; server derives star:type
            periodKind,
            refYear,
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
              if (typeof j.delta === "string") { acc += j.delta; setText(acc); }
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
    fetchAndStream();
    return () => abortRef.current?.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cacheKey]);

  function refresh() {
    fetchAndStream(true);
  }

  return (
    <div style={{ padding: "0 0 16px 30px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8, fontSize: 11, color: "var(--ink-3)", fontFamily: "var(--sans)" }}>
        <span>
          {!done && !error && "đang soạn báo cáo bài học…"}
          {fromCache && done && <span title="Đã lưu, tải lại nhanh">↩ đã lưu</span>}
          {!fromCache && done && !error && "✓ hoàn tất"}
        </span>
        {(done || error) && (
          <button
            onClick={refresh}
            className="btn btn-ghost"
            style={{ padding: "2px 8px", fontSize: 11 }}
          >Đọc lại</button>
        )}
      </div>
      {error && (
        <div style={{ color: "var(--crimson)", fontSize: 12, padding: "8px 10px", border: "1px solid var(--crimson)", borderRadius: 6 }}>
          Lỗi: {error}
          {fallbackEssence && (
            <div style={{ marginTop: 8, fontStyle: "italic", color: "var(--ink-2)" }}>
              {fallbackEssence}
              {fallbackTendencies && <div style={{ marginTop: 4 }}>{fallbackTendencies}</div>}
            </div>
          )}
        </div>
      )}
      {!error && !text && (
        <div style={{ fontSize: 13, color: "var(--ink-2)", lineHeight: 1.6, fontStyle: "italic" }}>
          {fallbackEssence ?? "Đang soạn..."}
          {fallbackTendencies && (
            <div style={{ marginTop: 6, fontStyle: "normal", color: "var(--ink-3)", fontSize: 12 }}>{fallbackTendencies}</div>
          )}
        </div>
      )}
      {!error && text && (
        <article className="prose-llm" style={{ fontSize: 13 }}>
          <Markdown text={text} />
          {!done && <span className="streaming-cursor" />}
        </article>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------

function StarLine({
  star,
  type,
  context,
  showBrightness = true,
}: {
  star: { name: string; brightness?: string; mutagen?: string };
  type: "major" | "minor" | "adjective";
  context: StarContext;
  showBrightness?: boolean;
}) {
  const meta = starMeta(star.name, star.brightness);
  const desc = descriptionOf(star.name);
  const [open, setOpen] = useState(false);

  const payload = useMemo(() => buildStarPayload({
    star: {
      name: star.name,
      type,
      brightness: star.brightness,
      mutagen: star.mutagen,
      element: elementOf(star.name) ?? undefined,
    },
    ...context,
  }), [star, type, context]);

  const cacheKey = useMemo(() => buildCacheKey({
    chartId: context.chartId,
    scope: "palace",
    frame: context.frame,
    layer: `star:${type}`,
    branch: context.branch,
    domain: star.name,
    periodKey: `${context.period.kind}:${context.period.label}`,
  }), [context, star.name, type]);

  const interactive = context.isOwner;
  return (
    <div style={{ borderBottom: "1px solid rgba(120, 98, 54, 0.18)" }}>
      <div
        onClick={() => interactive && setOpen((o) => !o)}
        style={{
          display: "grid", gridTemplateColumns: "20px minmax(120px, 1fr) 64px 64px",
          gap: 10, alignItems: "baseline", padding: "6px 0",
          cursor: interactive ? "pointer" : "default",
        }}
      >
        <span style={{ color: "var(--ink-3)", fontSize: 11, fontFamily: "var(--sans)", userSelect: "none" }}>
          {interactive ? (open ? "▾" : "▸") : "·"}
        </span>
        <span style={{ color: starColor(star.name), fontWeight: 500 }}>{star.name}</span>
        <span style={{ color: "var(--ink-3)", fontSize: 12 }}>{meta.elementLabel}</span>
        <span style={{ color: "var(--ink-3)", fontSize: 12 }}>{showBrightness ? meta.brightnessLabel : "—"}</span>
      </div>
      {open && interactive && (
        <StarReportPanel
          starPayload={payload}
          cacheKey={cacheKey}
          periodKind={context.period.kind}
          refYear={context.period.refYear}
          fallbackEssence={desc?.essence}
          fallbackTendencies={desc?.tendencies}
        />
      )}
    </div>
  );
}

export function PalaceScreen({ astrolabe, input, branch, period, chartId, isOwner, onBack }: PalaceProps) {
  const palace = astrolabe.palaces.find((p) => p.earthlyBranch === branch);
  const idx = branchIndex(branch);
  const periodPalaceName = palace ? (period.palaceNamesByBranchIndex[idx] || palace.name) : "";

  const phiHoa = useMemo(() => resolvePhiHoa(astrolabe, period), [astrolabe, period]);

  const narrative = useMemo(() => {
    if (!palace) return null;
    return compose({ astrolabe, palaceBranch: branch, period, phiHoa });
  }, [astrolabe, branch, period, phiHoa, palace]);

  const tptc = useMemo(() => palace ? tamPhuongTuChinh(astrolabe, branch) : null, [astrolabe, branch, palace]);

  const [layer, setLayer] = useState<Layer>("tamly");
  const [frame, setFrame] = useState<Frame>("nature");

  const starContext: StarContext = useMemo(
    () => ({ chartId, astrolabe, branch, period, input, frame, isOwner }),
    [chartId, astrolabe, branch, period, input, frame, isOwner],
  );

  const [showLLM, setShowLLM] = useState(false);

  if (!palace || !narrative) return null;

  // Build LLM payload (used when drawer opens)
  const llmPayload: LLMRequestPayload = {
    chartId,
    layer,
    frame,
    palaceName: narrative.palace.name,
    palaceBranch: narrative.palace.branch,
    heavenlyStem: narrative.palace.heavenlyStem,
    palaceDimensions: dimensionsOf(periodPalaceName),
    majorStars: palace.majorStars.map((s) => ({
      name: s.name,
      brightness: s.brightness || undefined,
      mutagen: s.mutagen || undefined,
      element: elementOf(s.name) || undefined,
    })),
    minorStars: palace.minorStars.map((s) => ({
      name: s.name,
      brightness: s.brightness || undefined,
      element: elementOf(s.name) || undefined,
    })),
    adjectiveStars: (() => {
      const r = getPalaceRings(palace);
      const ringSet = new Set([r.suiqian12, r.jiangqian12, r.boshi12, r.changsheng12].filter(Boolean));
      return filterHighWeightAdjectives(palace.adjectiveStars, ringSet).map((s) => ({
        name: s.name,
        element: elementOf(s.name) || undefined,
      }));
    })(),
    rings: getPalaceRings(palace),
    branchContext: (() => {
      const rel = resolveBranchRelations(branch);
      if (!rel) return undefined;
      const palaceAt = (b: string) => {
        const idx = branchIndex(b);
        return period.palaceNamesByBranchIndex[idx] || astrolabe.palaces.find((p) => p.earthlyBranch === b)?.name || b;
      };
      const starsAt = (b: string) => {
        const p = astrolabe.palaces.find((x) => x.earthlyBranch === b);
        if (!p) return undefined;
        return {
          major: p.majorStars.map((s) => ({ name: s.name, brightness: s.brightness || undefined, mutagen: s.mutagen || undefined })),
          minor: p.minorStars.map((s) => ({ name: s.name, brightness: s.brightness || undefined })),
        };
      };
      return {
        archetype: rel.character.archetype,
        tendencies: rel.character.tendencies,
        nhiHop: rel.nhiHop ? { partner: rel.nhiHop.partner, partnerPalace: palaceAt(rel.nhiHop.partner), meaning: rel.nhiHop.meaning, partnerStars: starsAt(rel.nhiHop.partner) } : null,
        lucXung: rel.lucXung ? { partner: rel.lucXung.partner, partnerPalace: palaceAt(rel.lucXung.partner), meaning: rel.lucXung.meaning, partnerStars: starsAt(rel.lucXung.partner) } : null,
        lucHai: rel.lucHai ? { partner: rel.lucHai.partner, partnerPalace: palaceAt(rel.lucHai.partner), meaning: rel.lucHai.meaning, partnerStars: starsAt(rel.lucHai.partner) } : null,
      };
    })(),
    tamPhuongTuChinh: (() => {
      if (!tptc) return undefined;
      const palaceAt = (b: string) => {
        const idx = branchIndex(b);
        return period.palaceNamesByBranchIndex[idx] || astrolabe.palaces.find((p) => p.earthlyBranch === b)?.name || b;
      };
      const tptcInfo = (p: typeof tptc.trine1) => ({
        branch: p.earthlyBranch,
        palace: palaceAt(p.earthlyBranch),
        majorStars: p.majorStars.map((s) => ({ name: s.name, brightness: s.brightness || undefined, mutagen: s.mutagen || undefined })),
        minorStars: p.minorStars.map((s) => ({ name: s.name, brightness: s.brightness || undefined })),
        selfMutagens: resolveSelfMutagens(p),
      });
      return {
        trine1: tptcInfo(tptc.trine1),
        trine2: tptcInfo(tptc.trine2),
        opposition: tptcInfo(tptc.opp),
      };
    })(),
    selfMutagens: resolveSelfMutagens(palace),
    detectedPatterns: [
      ...narrative.detectedClusters.map((c) => ({ name: c.name, stars: c.stars })),
      ...narrative.specialPatterns.map((s) => ({ name: s.name, evidence: s.evidence })),
    ],
    axisName: narrative.axisContext?.name ?? null,
    triangleName: narrative.triangleContext?.name ?? null,
    periodLabel: period.label,
    phiHoaSummary: phiHoa.map((ph) => `${ph.key.toUpperCase()} → ${ph.starName} tại cung ${ph.palaceName ?? "?"}`),
    natalAnchor: {
      soulBranch: astrolabe.earthlyBranchOfSoulPalace ?? "",
      bodyBranch: astrolabe.earthlyBranchOfBodyPalace ?? "",
      fiveElements: String(astrolabe.fiveElementsClass ?? ""),
    },
    birth: {
      name: input.name,
      gender: input.gender === "male" ? "Nam" : "Nữ",
      dateLabel: `${input.calendar === "solar" ? "DL" : "AL"} ${input.date}`,
      timeLabel: TIME_BRANCHES[input.timeIndex]?.label ?? "",
    },
  };

  const primaryStar = palace.majorStars[0];

  return (
    <div style={{ minHeight: "100vh", background: "var(--paper)" }}>
      <AppHeader title="Tra Cứu Tử Vi AI" />

      <main className="screen-main" style={{ maxWidth: 760 }}>
        <button
          onClick={onBack}
          style={{
            background: "transparent", border: "none", color: "var(--ink-3)",
            cursor: "pointer", fontSize: 13, fontFamily: "var(--sans)", marginBottom: 24, padding: 0,
          }}
        >← Lá số</button>

        {/* Header */}
        <div style={{ marginBottom: 24 }}>
          <div className="label-eyebrow" style={{ marginBottom: 6 }}>
            Cung {periodPalaceName} · {palace.heavenlyStem} {branch} · {period.label}
          </div>
          <h1 className="h1-screen" style={{ fontFamily: "var(--serif)" }}>
            {primaryStar ? (
              <>
                <span style={{ color: starColor(primaryStar.name) }}>{primaryStar.name}</span>
                <span style={{ color: "var(--ink-3)", fontSize: "clamp(16px, 3.5vw, 22px)", marginLeft: 12 }}>ở {periodPalaceName}</span>
              </>
            ) : (
              <span style={{ color: "var(--ink-3)" }}>Cung không có chính tinh</span>
            )}
          </h1>
        </div>

        {/* Star summary */}
        <section style={{ marginBottom: 28, border: "1px solid var(--line)", background: "var(--paper-2)", padding: 16 }}>
          <div className="label-eyebrow" style={{ marginBottom: 10 }}>Sao trong cung</div>
          <div style={{ display: "grid", gridTemplateColumns: "minmax(120px, 1fr) 64px 64px", gap: 10, color: "var(--ink-3)", fontSize: 11, textTransform: "uppercase", letterSpacing: 0.8, paddingBottom: 6, borderBottom: "1px solid var(--line)" }}>
            <span>Tên sao</span>
            <span>Ngũ hành</span>
            <span>Độ sáng</span>
          </div>

          {palace.majorStars.length > 0 ? (
            <div style={{ marginTop: 10 }}>
              <div style={{ color: "var(--ink-3)", fontSize: 12, marginBottom: 4 }}>Chính tinh</div>
              {palace.majorStars.map((s) => <StarLine key={`major-${s.name}`} star={s} type="major" context={starContext} />)}
            </div>
          ) : (
            <div style={{ marginTop: 10, color: "var(--ink-3)", fontSize: 13 }}>Không có chính tinh — vô chính diệu.</div>
          )}

          {palace.minorStars.length > 0 && (
            <div style={{ marginTop: 14 }}>
              <div style={{ color: "var(--ink-3)", fontSize: 12, marginBottom: 4 }}>Phụ tinh</div>
              {palace.minorStars.map((s) => <StarLine key={`minor-${s.name}`} star={s} type="minor" context={starContext} />)}
            </div>
          )}

          {(() => {
            const pairs = resolveTrietTuanPairs(astrolabe);
            const inTriet = pairs.triet?.branches.includes(branch);
            const inTuan = pairs.tuan?.branches.includes(branch);
            const trietPartner = inTriet ? pairs.triet!.branches.find((b) => b !== branch)! : null;
            const tuanPartner = inTuan ? pairs.tuan!.branches.find((b) => b !== branch)! : null;
            if (!inTriet && !inTuan) return null;
            const palaceAt = (b: string) => {
              const idx = branchIndex(b);
              return period.palaceNamesByBranchIndex[idx] || astrolabe.palaces.find((p) => p.earthlyBranch === b)?.name || b;
            };
            return (
              <div style={{ marginTop: 14 }}>
                <div style={{ color: "var(--ink-3)", fontSize: 12, marginBottom: 6 }}>Triệt / Tuần tại cung này</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {inTriet && trietPartner && (
                    <TrietTuanCard
                      kind="TRIỆT"
                      partner={trietPartner}
                      partnerPalace={palaceAt(trietPartner)}
                    />
                  )}
                  {inTuan && tuanPartner && (
                    <TrietTuanCard
                      kind="TUẦN"
                      partner={tuanPartner}
                      partnerPalace={palaceAt(tuanPartner)}
                      trailingNote="(theo phái Việt 2 cung)"
                    />
                  )}
                </div>
              </div>
            );
          })()}

          {(() => {
            const rings = getPalaceRings(palace);
            const ringStarSet = new Set([rings.suiqian12, rings.jiangqian12, rings.boshi12, rings.changsheng12].filter(Boolean));
            const filtered = palace.adjectiveStars.filter(
              (s) => !["Triệt Lộ", "Triệt", "Không Vong", "Tuần Không", "Tuần"].includes(s.name)
                && !ringStarSet.has(s.name),
            );
            if (filtered.length === 0) return null;
            return (
              <div style={{ marginTop: 14 }}>
                <div style={{ color: "var(--ink-3)", fontSize: 12, marginBottom: 4 }}>Thần sát / tạp diệu</div>
                {filtered.map((s) => <StarLine key={`adjective-${s.name}`} star={s} type="adjective" context={starContext} showBrightness={false} />)}
              </div>
            );
          })()}

          {(() => {
            const rings = getPalaceRings(palace);
            const entries = (Object.keys(rings) as (keyof typeof rings)[])
              .map((k) => ({ key: k, label: RING_LABELS[k], star: rings[k] }))
              .filter((e) => e.star);
            if (entries.length === 0) return null;
            return (
              <div style={{ marginTop: 14 }}>
                <div style={{ color: "var(--ink-3)", fontSize: 12, marginBottom: 4 }}>Bốn vòng 12 sao</div>
                <div style={{ display: "grid", gap: 0 }}>
                  {entries.map((e) => (
                    <RingStarLine key={e.key} star={e.star} ringLabel={e.label} context={starContext} />
                  ))}
                </div>
              </div>
            );
          })()}

          <p style={{ fontSize: 11, color: "var(--ink-3)", lineHeight: 1.6, margin: "14px 0 0", fontStyle: "italic" }}>
            Brightness (miếu/vượng/đắc/hãm) = mức độ active của trường + độ ẩn của bài học. Miếu/Vượng = bài học rõ. Hãm = bài học ẩn sâu, đòi nhiều công phu thấy + chữa. Bảng theo phái Trung; phái Việt đọc khác — bấm sao để LLM luận theo phái Việt.
          </p>
        </section>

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
        <p style={{ fontSize: 12, color: "var(--ink-3)", margin: "8px 0 24px", fontStyle: "italic" }}>
          {LAYER_DESCRIPTIONS_BY_FRAME[frame][layer]}
        </p>

        {/* Detected clusters */}
        {narrative.detectedClusters.length > 0 && (
          <section style={{ marginBottom: 32 }}>
            <div className="label-eyebrow" style={{ marginBottom: 12 }}>Tổ hợp sao trong cung</div>
            <div style={{ display: "grid", gap: 14 }}>
              {narrative.detectedClusters.map((c) => (
                <NarrativeCard
                  key={c.id}
                  badge={c.stars.join(" + ")}
                  block={c.layers[layer]}
                />
              ))}
            </div>
          </section>
        )}

        {/* Special patterns */}
        {narrative.specialPatterns.length > 0 && (
          <section style={{ marginBottom: 32 }}>
            <div className="label-eyebrow" style={{ marginBottom: 12 }}>Cách cục đặc biệt</div>
            <div style={{ display: "grid", gap: 14 }}>
              {narrative.specialPatterns.map((s, i) => (
                <NarrativeCard
                  key={`${s.id}-${i}`}
                  badge={s.name}
                  evidence={s.evidence}
                  block={s.layers[layer]}
                />
              ))}
            </div>
          </section>
        )}

        {/* Axis context */}
        {narrative.axisContext && (
          <section style={{ marginBottom: 32 }}>
            <div className="label-eyebrow" style={{ marginBottom: 12 }}>
              Trục đối: {narrative.axisContext.name}
            </div>
            <NarrativeCard
              badge={`${narrative.axisContext.selfPalace} ↔ ${narrative.axisContext.oppositePalace}`}
              block={narrative.axisContext.layers[layer]}
            />
          </section>
        )}

        {/* Triangle context */}
        {narrative.triangleContext && (
          <section style={{ marginBottom: 32 }}>
            <div className="label-eyebrow" style={{ marginBottom: 12 }}>
              Vòng tam hợp
            </div>
            <NarrativeCard
              badge={narrative.triangleContext.palaces.join(" – ")}
              block={narrative.triangleContext.layers[layer]}
            />
          </section>
        )}

        {/* Tam phương tứ chính (compact) */}
        {tptc && (
          <section style={{ marginBottom: 32 }}>
            <div className="label-eyebrow" style={{ marginBottom: 8 }}>
              Tam phương tứ chính (cung tương ảnh hưởng)
              <ConceptInfo conceptKey="tam-phuong-tu-chinh" />
            </div>
            <div className="surface" style={{ padding: "12px 14px", fontSize: 12, lineHeight: 1.7, color: "var(--ink-2)" }}>
              <div>
                <strong style={{ color: "var(--ink)" }}>Đối:</strong>{" "}
                {tptc.opp.name}
                {tptc.opp.majorStars.length > 0 && ` — ${tptc.opp.majorStars.map((s) => s.name).join(", ")}`}
              </div>
              <div>
                <strong style={{ color: "var(--ink)" }}>Tam hợp:</strong>{" "}
                {tptc.trine1.name}
                {tptc.trine1.majorStars.length > 0 && ` (${tptc.trine1.majorStars.map((s) => s.name).join(", ")})`}
                {" + "}
                {tptc.trine2.name}
                {tptc.trine2.majorStars.length > 0 && ` (${tptc.trine2.majorStars.map((s) => s.name).join(", ")})`}
              </div>
            </div>
          </section>
        )}

        {/* Cung tại chi + nhị hợp / lục xung / lục hại */}
        {(() => {
          const rel = resolveBranchRelations(branch);
          if (!rel) return null;
          const findPalaceByBranch = (b: string) => {
            const idx = branchIndex(b);
            return period.palaceNamesByBranchIndex[idx] || astrolabe.palaces.find((p) => p.earthlyBranch === b)?.name || b;
          };
          const starsAt = (b: string): { major: string[]; minor: string[] } => {
            const p = astrolabe.palaces.find((x) => x.earthlyBranch === b);
            if (!p) return { major: [], minor: [] };
            return {
              major: p.majorStars.map((s) => `${s.name}${s.brightness ? ` ${s.brightness}` : ""}`),
              minor: p.minorStars.map((s) => `${s.name}${s.brightness ? ` ${s.brightness}` : ""}`),
            };
          };
          const palaceMeaning = meaningOf(periodPalaceName);
          return (
            <section style={{ marginBottom: 32 }}>
              <div className="label-eyebrow" style={{ marginBottom: 8 }}>
                Cung {periodPalaceName} tại {branch}
              </div>
              <div className="surface" style={{ padding: "14px 16px", fontSize: 13, lineHeight: 1.65 }}>
                {palaceMeaning && (
                  <div style={{ marginBottom: 12, paddingBottom: 12, borderBottom: "1px solid var(--line)" }}>
                    <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: 0.5, color: "var(--accent)", fontFamily: "var(--sans)", marginBottom: 4 }}>
                      CUNG {periodPalaceName.toUpperCase()} LÀ GÌ
                    </div>
                    <div style={{ fontStyle: "italic", color: "var(--ink)", marginBottom: 6 }}>
                      {palaceMeaning.essence}
                    </div>
                    <div style={{ color: "var(--ink-2)" }}>{palaceMeaning.domain}</div>

                    {palaceMeaning.dimensions.length > 0 && (
                      <div style={{ marginTop: 14, paddingTop: 12, borderTop: "1px dashed var(--line)" }}>
                        <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: 0.5, color: "var(--ink-3)", fontFamily: "var(--sans)", marginBottom: 8 }}>
                          CUNG NÀY PHỦ ĐA NGHĨA — KHÔNG CHỈ MỘT
                        </div>
                        <div style={{ display: "grid", gap: 6, fontSize: 12.5, lineHeight: 1.55 }}>
                          {palaceMeaning.dimensions.map((d, i) => (
                            <div key={i} style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: 8, alignItems: "baseline" }}>
                              <span style={{ color: "var(--ink-3)", fontFamily: "var(--sans)", fontSize: 10, marginTop: 2 }}>●</span>
                              <div>
                                <span style={{ fontWeight: 500, color: "var(--ink)" }}>{d.name}</span>
                                <span style={{ color: "var(--ink-3)" }}> — {d.note}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                        <div style={{ marginTop: 8, fontSize: 11, color: "var(--ink-3)", fontStyle: "italic", lineHeight: 1.5 }}>
                          Khi đọc cung này, bài học có thể manifest ở bất kỳ dimension nào trên — không thu hẹp vào 1 nghĩa duy nhất.
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div style={{ marginBottom: 10 }}>
                  <div style={{ fontFamily: "var(--serif)", fontWeight: 500, color: "var(--ink)", marginBottom: 4 }}>
                    {rel.character.archetype}
                  </div>
                  <div style={{ fontSize: 12, color: "var(--ink-3)", fontFamily: "var(--sans)", marginBottom: 6 }}>
                    {ELEMENT_LABELS[rel.character.element]} · {rel.character.yangYin} · mùa {rel.character.season} · {rel.character.dayPhase} ({rel.character.hourRange}) · tháng {rel.character.monthLunar} ÂL
                  </div>
                  <div style={{ color: "var(--ink-2)" }}>{rel.character.tendencies}</div>
                </div>

                {rel.nhiHop && (() => {
                  const ps = starsAt(rel.nhiHop.partner);
                  return (
                    <div style={{ paddingTop: 10, borderTop: "1px solid var(--line)", marginTop: 10 }}>
                      <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: 0.5, color: "var(--teal)", fontFamily: "var(--sans)", marginBottom: 4 }}>
                        NHỊ HỢP — Cộng hưởng
                        <ConceptInfo conceptKey="nhi-hop" />
                      </div>
                      <div style={{ fontSize: 13, color: "var(--ink-2)" }}>
                        {branch} ↔ <strong style={{ color: "var(--ink)" }}>{rel.nhiHop.partner}</strong> ({findPalaceByBranch(rel.nhiHop.partner)}) — {rel.nhiHop.meaning}
                      </div>
                      <PartnerStars label="Sao tại cung này" major={ps.major} minor={ps.minor} />
                    </div>
                  );
                })()}

                {rel.lucXung && (() => {
                  const ps = starsAt(rel.lucXung.partner);
                  return (
                    <div style={{ paddingTop: 10, borderTop: "1px solid var(--line)", marginTop: 10 }}>
                      <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: 0.5, color: "var(--crimson)", fontFamily: "var(--sans)", marginBottom: 4 }}>
                        LỤC XUNG — Đối pha
                        <ConceptInfo conceptKey="luc-xung" />
                      </div>
                      <div style={{ fontSize: 13, color: "var(--ink-2)" }}>
                        {branch} ↔ <strong style={{ color: "var(--ink)" }}>{rel.lucXung.partner}</strong> ({findPalaceByBranch(rel.lucXung.partner)}) — {rel.lucXung.meaning}
                      </div>
                      <PartnerStars label="Sao tại cung này" major={ps.major} minor={ps.minor} />
                    </div>
                  );
                })()}

                {rel.lucHai && (() => {
                  const ps = starsAt(rel.lucHai.partner);
                  return (
                    <div style={{ paddingTop: 10, borderTop: "1px solid var(--line)", marginTop: 10 }}>
                      <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: 0.5, color: "var(--gold)", fontFamily: "var(--sans)", marginBottom: 4 }}>
                        LỤC HẠI — Trở ngại tinh tế
                        <ConceptInfo conceptKey="luc-hai" />
                      </div>
                      <div style={{ fontSize: 13, color: "var(--ink-2)" }}>
                        {branch} ↔ <strong style={{ color: "var(--ink)" }}>{rel.lucHai.partner}</strong> ({findPalaceByBranch(rel.lucHai.partner)}) — {rel.lucHai.meaning}
                      </div>
                      <PartnerStars label="Sao tại cung này" major={ps.major} minor={ps.minor} />
                    </div>
                  );
                })()}
              </div>
            </section>
          );
        })()}


        <section style={{ marginTop: 32 }}>
          <div className="label-eyebrow" style={{ marginBottom: 10 }}>Luận giải AI</div>
          {isOwner ? (
            <>
              <button
                onClick={() => setShowLLM(true)}
                className="btn btn-accent"
                style={{ width: "100%", justifyContent: "center", padding: "14px 20px", fontSize: 14, fontWeight: 500 }}
              >
                Đọc cung này — góc "{FRAME_LABELS[frame]}", tầng "{LAYER_LABELS_BY_FRAME[frame][layer]}"
              </button>
              <p style={{ fontSize: 11, color: "var(--ink-3)", marginTop: 8, lineHeight: 1.5, textAlign: "center" }}>
                Sẽ gửi đầy đủ chính tinh, phụ tinh, tạp diệu, ngũ hành, độ sáng, cung và giai đoạn lên LLM. Cache localStorage — lần sau mở instant.
              </p>
            </>
          ) : (
            <div style={{ padding: "16px 20px", border: "1px solid var(--line)", borderRadius: 8, background: "var(--paper-2)", textAlign: "center" }}>
              <div style={{ fontSize: 13, color: "var(--ink-2)", lineHeight: 1.6 }}>
                🔒 Luận giải chi tiết chỉ dành cho <strong style={{ color: "var(--ink)" }}>chủ lá số</strong>.
              </div>
              <div style={{ fontSize: 11, color: "var(--ink-3)", marginTop: 6, lineHeight: 1.5 }}>
                Bạn đang xem qua đường dẫn chia sẻ — vẫn thấy đầy đủ lá số, sao, độ sáng, phi hóa và cách cục.
              </div>
            </div>
          )}
        </section>
      </main>

      {showLLM && (
        <LLMDrawer
          payload={llmPayload}
          cacheKey={buildCacheKey({
            chartId,
            scope: "palace",
            frame,
            layer,
            branch,
            periodKey: `${period.kind}:${period.label}`,
          })}
          periodKind={period.kind}
          refYear={period.refYear}
          onClose={() => setShowLLM(false)}
        />
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------

function NarrativeCard({
  badge,
  evidence,
  block,
}: {
  badge: string;
  evidence?: string;
  block: NarrativeBlock;
}) {
  return (
    <div className="surface" style={{ padding: "14px 16px", borderLeft: "3px solid var(--accent)" }}>
      <div style={{ fontSize: 11, color: "var(--ink-3)", fontFamily: "var(--sans)", letterSpacing: 0.4, marginBottom: 4 }}>
        {badge}
      </div>
      <div style={{ fontFamily: "var(--serif)", fontWeight: 500, fontSize: 15, color: "var(--ink)" }}>
        {block.title}
      </div>
      {evidence && (
        <div style={{ fontSize: 11, color: "var(--ink-3)", marginTop: 4, fontStyle: "italic" }}>
          {evidence}
        </div>
      )}
      <div style={{ marginTop: 8, fontSize: 14, color: "var(--ink-2)", lineHeight: 1.6 }}>
        {block.body}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------

function LLMDrawer({
  payload,
  cacheKey,
  onClose,
  periodKind,
  refYear,
}: {
  payload: LLMRequestPayload;
  cacheKey: string;
  periodKind: string;
  refYear: number;
  onClose: () => void;
}) {
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [fromCache, setFromCache] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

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
            scope: "palace",
            chartId: payload.chartId,
            branch: payload.palaceBranch,
            frame: payload.frame,
            layer: payload.layer,
            periodKind,
            refYear,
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
    fetchAndStream();
    return () => abortRef.current?.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cacheKey]);

  function refresh() {
    fetchAndStream(true);
  }

  return (
    <div
      style={{
        position: "fixed", inset: 0, zIndex: 50,
        background: "rgba(0,0,0,0.4)", display: "flex", justifyContent: "flex-end",
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "min(540px, 100%)", height: "100%",
          background: "var(--paper)", borderLeft: "1px solid var(--line)",
          display: "flex", flexDirection: "column",
          boxShadow: "-8px 0 24px var(--shadow)",
        }}
      >
        <div style={{ padding: "16px 20px", borderBottom: "1px solid var(--line)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div className="label-eyebrow">
              {FRAME_LABELS[payload.frame]} — {LAYER_LABELS_BY_FRAME[payload.frame][payload.layer]}
              {fromCache && done && <span style={{ marginLeft: 8, fontSize: 10, color: "var(--ink-3)", textTransform: "none", letterSpacing: 0 }} title="Đã lưu, tải lại nhanh">↩ đã lưu</span>}
            </div>
            <div style={{ fontFamily: "var(--serif)", fontSize: 17, marginTop: 2 }}>
              {payload.palaceName} <span style={{ color: "var(--ink-3)" }}>· {payload.palaceBranch}</span>
            </div>
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            {(done || error) && (
              <button
                onClick={refresh}
                className="btn btn-ghost"
                style={{ padding: "6px 12px", fontSize: 13 }}
                title="Bỏ cache + soạn lại"
              >Đọc lại</button>
            )}
            <button
              onClick={onClose}
              className="btn btn-ghost"
              style={{ padding: "6px 12px", fontSize: 13 }}
            >Đóng</button>
          </div>
        </div>

        <div style={{ padding: "12px 20px", background: "var(--paper-2)", borderBottom: "1px solid var(--line)", fontSize: 11, color: "var(--ink-3)", lineHeight: 1.5 }}>
          {payload.frame === "nature"
            ? "Bản chất sẵn có dựa trên cụm sao + tương tác tam phương tứ chính / nhị hợp / lục xung. Frame: cấu hình + môi trường phù hợp + hướng phát triển. Không phải tiên đoán."
            : "Bài học karmic dựa trên cụm sao + tương tác tam phương tứ chính / nhị hợp / lục xung. Frame: thấy bài học → chấp nhận → chữa lành. Không phải tiên đoán."}
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "20px 22px" }}>
          {error && (
            <div style={{ color: "var(--crimson)", fontSize: 13, padding: "12px 14px", border: "1px solid var(--crimson)", borderRadius: 8 }}>
              Lỗi: {error}
            </div>
          )}
          {!error && (
            <article className="prose-llm">
              <Markdown text={text} />
              {!done && text && <span className="streaming-cursor" />}
              {!done && !text && <div style={{ color: "var(--ink-3)", fontSize: 13 }}>Đang soạn diễn giải…</div>}
            </article>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Minimal markdown renderer — handles ## h3 + **bold** + paragraphs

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
