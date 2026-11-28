"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { buildCacheKey } from "@/lib/llm-cache";
import {
  Astrolabe,
  PeriodKind,
  PeriodInfo,
  PhiHoaLanding,
  resolvePeriod,
  resolvePhiHoa,
  branchIndex,
  MUTAGEN_LABELS,
  MUTAGEN_COLORS,
  PHI_HOA_LABELS,
  TU_HOA_LABELS,
  TU_HOA_MEANINGS,
  BirthInput,
  TIME_BRANCHES,
  getPalaceRings,
  resolveTrietTuanPairs,
  resolveSelfMutagensWithStars,
  resolveOutgoingPhiHoa,
  resolveYearlyExtras,
  mutagenToKey,
  type MutagenKey,
} from "@/lib/iztro-service";
import { elementOf, ELEMENT_VARS } from "@/lib/star-elements";
import { buildChartCenterInfo } from "@/lib/chart-center-info";
import { ChartCenterInfoCard } from "./ChartCenterInfoCard";
import { AppHeader } from "./AppHeader";
import { SYNTHESIS_USER_ERROR } from "@/lib/user-facing-errors";
import { ActiveSettingsBanner } from "./ActiveSettingsBanner";
import { ExportMenu } from "./ExportMenu";
import { ChartView } from "./chart/ChartView";
import { Markdown } from "./Markdown";
import { useSettings } from "@/lib/settings-context";
import type { ChartRow } from "@/lib/actions/chart";
import { ChartSettingsButton, ChartSettingsDrawer } from "./ChartSettingsDrawer";
import { nonDefaultOptionKeys } from "@/lib/iztro-service";

function starColor(name: string): string {
  const el = elementOf(name);
  return el ? ELEMENT_VARS[el] : "var(--ink)";
}

function fadedStarColor(name: string): string {
  const el = elementOf(name);
  return el ? ELEMENT_VARS[el] : "var(--ink-3)";
}

interface ChartProps {
  astrolabe: Astrolabe;
  input: BirthInput;
  chartId: string;
  /** Full chart row — needed by ExportMenu to build PDF without re-fetching. */
  chart?: ChartRow;
  canXuongPreview?: { totalWeight: string };
  onPalaceClick: (branch: string, periodInfo: PeriodInfo, refYear: number) => void;
  onOverview: (periodInfo: PeriodInfo, refYear: number) => void;
  onCanXuong: () => void;
  onBack: () => void;
  /** Chủ lá số — được mở "Cài đặt lá số". */
  isOwner?: boolean;
}

const BRANCH_GRID: Record<string, [number, number]> = {
  "Tỵ": [0, 0], "Ngọ": [0, 1], "Mùi": [0, 2], "Thân": [0, 3],
  "Thìn": [1, 0], "Dậu": [1, 3],
  "Mão": [2, 0], "Tuất": [2, 3],
  "Dần": [3, 0], "Sửu": [3, 1], "Tý": [3, 2], "Hợi": [3, 3],
};

export function ChartScreen({ astrolabe, input, chartId, chart, canXuongPreview, onPalaceClick, onOverview, onCanXuong, onBack, isOwner }: ChartProps) {
  // Synthesize a ChartRow shim if caller didn't pass the full row — this keeps
  // ExportMenu working when the screen is mounted in legacy contexts (homepage
  // session-storage flow). The shim has the fields ExportMenu needs.
  const chartForExport: ChartRow = chart ?? {
    id: chartId,
    user_id: "",
    name: input.name,
    input,
    is_public: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  const [settingsOpen, setSettingsOpen] = useState(false);
  const customOptions = nonDefaultOptionKeys(input).length > 0;
  const [periodKind, setPeriodKind] = useState<PeriodKind>("natal");
  const [refYear, setRefYear] = useState<number>(new Date().getFullYear());

  const refDate = useMemo(() => {
    if (periodKind === "yearly" || periodKind === "ageYearly" || periodKind === "decadal") {
      return new Date(`${refYear}-06-15`);
    }
    return new Date();
  }, [periodKind, refYear]);

  const period = useMemo(
    () => resolvePeriod(astrolabe, periodKind, refDate),
    [astrolabe, periodKind, refDate]
  );

  const phiHoa = useMemo(() => resolvePhiHoa(astrolabe, period), [astrolabe, period]);

  const phiHoaByBranch = useMemo(() => {
    const map: Record<string, PhiHoaLanding[]> = {};
    phiHoa.forEach((ph) => {
      if (!ph.branch) return;
      if (!map[ph.branch]) map[ph.branch] = [];
      map[ph.branch].push(ph);
    });
    return map;
  }, [phiHoa]);

  const natalSoulBranch = astrolabe.earthlyBranchOfSoulPalace;
  const periodMingBranch = period.startBranch;
  const trietTuan = useMemo(() => resolveTrietTuanPairs(astrolabe), [astrolabe]);

  // Lưu stars cho yearly mode (Lưu Thái Tuế ring + Lưu Tướng Tiền ring + 4 Hóa lưu)
  const yearlyExtras = useMemo(
    () =>
      periodKind === "yearly" ? resolveYearlyExtras(astrolabe, refDate) : null,
    [astrolabe, refDate, periodKind],
  );

  return (
    <div style={{ minHeight: "100vh", background: "var(--paper)" }}>
      <AppHeader title="Tử Vi Đẩu Số Việt" />
      {isOwner && (
        <ChartSettingsDrawer open={settingsOpen} onClose={() => setSettingsOpen(false)} chartId={chartId} input={input} />
      )}
      <ActiveSettingsBanner />

      <main className="screen-main" style={{ maxWidth: 1100, paddingBottom: 48 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, flexWrap: "wrap", gap: 12 }}>
          <div className="chart-topbar-left" style={{ display: "flex", alignItems: "center", gap: 16, minWidth: 0, flexWrap: "wrap" }}>
            <button onClick={onBack} className="compact-action" style={{ background: "transparent", border: "none", color: "var(--ink-3)", cursor: "pointer", fontSize: 13, fontFamily: "var(--sans)", padding: "6px 0" }}>← An lá số khác</button>
            <div style={{ fontFamily: "var(--serif)", fontSize: 18, fontWeight: 500, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{input.name}</div>
            {customOptions && (
              <span title="Lá số này dùng cách an sao khác mặc định" style={{ fontSize: 11, color: "var(--ink-3)", border: "1px solid var(--line)", borderRadius: 999, padding: "2px 8px" }}>
                An sao tuỳ chỉnh
              </span>
            )}
          </div>
          <div className="chart-topbar-actions" style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            {isOwner && <ChartSettingsButton onClick={() => setSettingsOpen(true)} />}
            <ExportMenu chart={chartForExport} />
            <PeriodSelector kind={periodKind} year={refYear} onKindChange={setPeriodKind} onYearChange={setRefYear} />
          </div>
        </div>

        <DecadalTimeline
          astrolabe={astrolabe}
          activeKind={periodKind}
          activePeriod={period}
          onSelectDecadal={(branch) => {
            const palace = astrolabe.palaces.find((p) => p.earthlyBranch === branch);
            const range = palace?.decadal?.range as [number, number] | undefined;
            if (!range) return;
            const midAge = Math.floor((range[0] + range[1]) / 2);
            const birthYear = parseInt(input.date.split("-")[0]);
            setRefYear(birthYear + midAge);
            setPeriodKind("decadal");
          }}
        />

        {/* Luận giải cards — consistent layout */}
        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 18 }}>
          <OverviewLinkCard
            label={periodKind === "natal" ? "Bản Mệnh" : period.label}
            onOpen={() => onOverview(period, refYear)}
          />
          <CanXuongLinkCard preview={canXuongPreview} onOpen={onCanXuong} />
          {periodKind !== "natal" && (
            <PeriodSynthesisCard
              chartId={chartId}
              period={period}
              periodKind={periodKind}
              refYear={refYear}
            />
          )}
        </div>

        <ChartView
          astrolabe={astrolabe}
          input={input}
          period={period}
          periodKind={periodKind}
          refYear={refYear}
          onPalaceClick={onPalaceClick}
        />
      </main>
    </div>
  );
}

function PeriodSelector({ kind, year, onKindChange, onYearChange }: {
  kind: PeriodKind; year: number; onKindChange: (k: PeriodKind) => void; onYearChange: (y: number) => void;
}) {
  const options: { kind: PeriodKind; label: string }[] = [
    { kind: "natal", label: "Bản Mệnh" },
    { kind: "decadal", label: "Đại Hạn" },
    { kind: "yearly", label: "Lưu Niên" },
    { kind: "ageYearly", label: "Tiểu Hạn" },
  ];

  return (
    <div className="period-controls">
      <div className="period-button-group">
        {options.map((o) => (
          <button
            key={o.kind}
            onClick={() => onKindChange(o.kind)}
            className="period-button"
            style={{
              fontFamily: "var(--sans)", fontSize: 12, letterSpacing: 0.6, padding: "7px 12px",
              background: kind === o.kind ? "var(--ink)" : "transparent",
              color: kind === o.kind ? "var(--paper)" : "var(--ink-2)",
              border: "none", borderRight: "1px solid var(--line)", cursor: "pointer",
            }}
          >{o.label}</button>
        ))}
      </div>
      {kind !== "natal" && (
        <input
          type="number"
          value={year}
          onChange={(e) => onYearChange(Number(e.target.value))}
          className="period-year-input"
          style={{
            width: 80, fontFamily: "var(--sans)", fontSize: 13,
            background: "var(--paper)", color: "var(--ink)",
            border: "1px solid var(--line)", padding: "6px 8px", outline: "none",
          }}
        />
      )}
    </div>
  );
}

function DecadalTimeline({ astrolabe, activeKind, activePeriod, onSelectDecadal }: {
  astrolabe: Astrolabe; activeKind: PeriodKind; activePeriod: PeriodInfo; onSelectDecadal: (branch: string) => void;
}) {
  const ranges = astrolabe.palaces
    .map((p) => ({ branch: p.earthlyBranch, range: p.decadal?.range as [number, number] | undefined }))
    .filter((r) => r.range)
    .sort((a, b) => (a.range![0] ?? 0) - (b.range![0] ?? 0));

  const activeRange = activeKind === "decadal" ? activePeriod.ageRange : null;

  return (
    <div className="surface" style={{ padding: "10px 14px", marginBottom: 12 }}>
      <div className="label-eyebrow" style={{ marginBottom: 6 }}>Đại hạn · 12 vận, mỗi vận 10 năm</div>
      <div className="decadal-timeline-row">
        {ranges.map((r) => {
          const isActive = activeRange && activeRange[0] === r.range![0] && activeRange[1] === r.range![1];
          return (
            <button
              key={r.branch}
              onClick={() => onSelectDecadal(r.branch)}
              className="decadal-timeline-button"
              style={{
                fontFamily: "var(--sans)", fontSize: 11, padding: "4px 8px",
                background: isActive ? "var(--accent)" : "transparent",
                color: isActive ? "white" : "var(--ink-2)",
                border: "1px solid var(--line)", cursor: "pointer", letterSpacing: 0.3,
              }}
            >{r.range![0]}-{r.range![1]}</button>
          );
        })}
      </div>
    </div>
  );
}

function CenterCard({ astrolabe, input, period, phiHoa }: {
  astrolabe: Astrolabe; input: BirthInput; period: PeriodInfo; phiHoa: PhiHoaLanding[];
}) {
  return (
    <div style={{
      gridRow: "2 / span 2", gridColumn: "2 / span 2", background: "var(--paper)",
      padding: "16px 20px", display: "flex", flexDirection: "column", gap: 10, overflow: "auto",
    }}>
      <div>
        <div style={{ fontFamily: "var(--serif)", fontSize: 17, fontWeight: 500 }}>{input.name}</div>
        <div style={{ fontSize: 12, color: "var(--ink-3)", marginTop: 2 }}>
          {input.calendar === "solar" ? "DL" : "AL"} {input.date}
          {" · "}{TIME_BRANCHES[input.timeIndex]?.label ?? "Chưa rõ giờ sinh"}
          {" · "}{input.gender === "male" ? "Nam" : "Nữ"}
          {input.birthPlace && ` · ${input.birthPlace}`}
        </div>
      </div>

      <div className="divider" />

      <div>
        <div className="label-eyebrow" style={{ marginBottom: 4 }}>Đang xem</div>
        <div style={{ fontFamily: "var(--serif)", fontSize: 16, fontWeight: 500 }}>{period.label}</div>
        {period.heavenlyStem && (
          <div style={{ fontSize: 12, color: "var(--ink-3)", marginTop: 2 }}>Thiên can: {period.heavenlyStem}</div>
        )}
      </div>

      <CenterInfoBlock astrolabe={astrolabe} />

      <div className="divider" />

      <div>
        <div className="label-eyebrow" style={{ marginBottom: 6 }}>
          {period.kind === "natal" ? "Tứ Hóa Bản Mệnh" : "Tứ Hóa Phi Tinh"}
        </div>
        {phiHoa.length === 0 ? (
          <div style={{ fontSize: 12, color: "var(--ink-3)" }}>(Không có hóa tinh ở giai đoạn này)</div>
        ) : (
          <div style={{ display: "grid", gap: 6 }}>
            {phiHoa.map((ph, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, fontFamily: "var(--sans)" }}>
                <span style={{
                  background: MUTAGEN_COLORS[ph.key], color: "white", padding: "2px 6px",
                  fontSize: 10, letterSpacing: 0.5, minWidth: 36, textAlign: "center",
                }}>{MUTAGEN_LABELS[ph.key]}</span>
                <span style={{ color: "var(--ink)" }}>
                  <strong>{ph.starName}</strong>
                  {ph.palaceName && <span style={{ color: "var(--ink-3)" }}> · {ph.palaceName}</span>}
                </span>
              </div>
            ))}
          </div>
        )}

        {period.kind !== "natal" && (
          <div style={{ marginTop: 8, fontSize: 11, fontStyle: "italic", color: "var(--ink-3)", lineHeight: 1.5 }}>
            Bốn hóa từ thiên can {period.heavenlyStem} của giai đoạn này nhập về vị trí các sao tương ứng.
          </div>
        )}
      </div>

      <div style={{ marginTop: "auto", paddingTop: 10, fontSize: 11, color: "var(--ink-3)", fontStyle: "italic", lineHeight: 1.5 }}>
        Chọn một cung để xem phần luận giải riêng.
      </div>
    </div>
  );
}

function CenterInfoBlock({ astrolabe }: { astrolabe: Astrolabe }) {
  const info = buildChartCenterInfo(astrolabe);
  if (!info) {
    return (
      <div style={{ fontSize: 12, color: "var(--ink-2)", lineHeight: 1.6 }}>
        <div>Mệnh cục: <strong style={{ color: "var(--ink)" }}>{astrolabe.fiveElementsClass}</strong></div>
        <div>
          Mệnh tại: <strong style={{ color: "var(--ink)" }}>{astrolabe.earthlyBranchOfSoulPalace}</strong>
          {" · "}Thân tại: <strong style={{ color: "var(--ink)" }}>{astrolabe.earthlyBranchOfBodyPalace}</strong>
        </div>
      </div>
    );
  }
  return <ChartCenterInfoCard info={info} variant="compact" />;
}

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

function OverviewLinkCard({ label, onOpen }: { label: string; onOpen: () => void }) {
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

function CanXuongLinkCard({ preview, onOpen }: { preview?: { totalWeight: string }; onOpen: () => void }) {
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

function PeriodSynthesisCard({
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
        marginBottom: 18,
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

