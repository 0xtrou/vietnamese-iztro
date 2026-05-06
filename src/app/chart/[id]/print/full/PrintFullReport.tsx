"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  computeAstrolabe,
  resolvePeriod,
  type PeriodInfo,
  type PeriodKind,
} from "@/lib/iztro-service";
import { buildChartCenterInfo } from "@/lib/chart-center-info";
import { useKnowledge } from "@/lib/knowledge-context";
import { useSettings } from "@/lib/settings-context";
import { buildPalaceKnowledgePack } from "@/lib/interpretation/knowledge-pack";
import {
  buildDomainKnowledgePack,
  type OverviewDomain,
} from "@/lib/interpretation/domain-pack";
import { buildPeriodKnowledgePack } from "@/lib/interpretation/period-pack";
import type { ChartRow } from "@/lib/actions/chart";
import { PrintToolbar } from "@/components/print/PrintToolbar";
import {
  PrintCover,
  PrintForeword,
  PrintChartFrame,
  PrintPalaceDeepDive,
  PrintDomainSection,
  PrintPeriodSection,
  PrintGlossary,
} from "@/components/print/PrintSections";
import { Markdown } from "@/components/Markdown";
import { PrintLoadingOverlay } from "@/components/print/PrintLoadingOverlay";
import { ChartView } from "@/components/chart/ChartView";
import { PrintLegend } from "@/components/print/PrintLegend";
import { PDFEmbedView } from "@/components/print/PDFEmbedView";

const DOMAIN_ORDER: OverviewDomain[] = ["spiritual", "social", "career-family", "legacy"];

// 12 palace order theo standard Tử Vi
const PALACE_ORDER = [
  "Mệnh", "Phụ Mẫu", "Phúc Đức", "Điền Trạch",
  "Quan Lộc", "Nô Bộc", "Thiên Di", "Tật Ách",
  "Tài Bạch", "Tử Nữ", "Phu Thê", "Huynh Đệ",
];

interface CachePayload {
  scope: string;
  frame: string;
  layer: string;
  branch?: string;
  domain?: string;
  periodKind: PeriodKind;
  refYear: number;
}

async function probeCacheText(chartId: string, payload: CachePayload): Promise<string | null> {
  try {
    const res = await fetch("/api/interpret", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chartId, ...payload, probe: true }),
    });
    if (res.status === 204) return null;
    if (!res.ok || !res.body) return null;
    if (res.headers.get("x-cache") !== "HIT" && res.headers.get("x-cache")?.indexOf("HIT") !== 0) {
      // not a cache hit (probe returned MISS only when 204; defensive)
      return null;
    }
    // Parse SSE stream as text
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buf = "";
    let acc = "";
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += decoder.decode(value, { stream: true });
      const lines = buf.split("\n");
      buf = lines.pop() ?? "";
      for (const raw of lines) {
        const line = raw.trim();
        if (!line.startsWith("data:")) continue;
        const data = line.slice(5).trim();
        if (data === "[DONE]") continue;
        try {
          const j = JSON.parse(data);
          if (typeof j.delta === "string") acc += j.delta;
        } catch { /* ignore */ }
      }
    }
    return acc.length > 0 ? acc : null;
  } catch {
    return null;
  }
}

export function PrintFullReport({ chart }: { chart: ChartRow }) {
  const router = useRouter();
  const { frame, layer } = useSettings();
  const { status: knStatus, index } = useKnowledge();

  // Force light theme cho print
  useEffect(() => {
    const html = document.documentElement;
    const prevClass = html.className;
    html.className = "theme-light";
    return () => { html.className = prevClass; };
  }, []);

  const astrolabe = useMemo(() => computeAstrolabe(chart.input), [chart.input]);
  const period = useMemo(() => resolvePeriod(astrolabe, "natal", new Date()), [astrolabe]);
  const center = useMemo(() => buildChartCenterInfo(astrolabe), [astrolabe]);

  // Build packs
  const palacePacks = useMemo(() => {
    if (!index) return [];
    return PALACE_ORDER.map((name) => {
      const palace = astrolabe.palaces.find((p) => p.name === name);
      if (!palace) return null;
      return buildPalaceKnowledgePack({ astrolabe, palace, period, index });
    }).filter((p): p is NonNullable<typeof p> => p !== null);
  }, [astrolabe, period, index]);

  const domainPacks = useMemo(() => {
    if (!index) return [];
    return DOMAIN_ORDER.map((domain) => ({
      domain,
      pack: buildDomainKnowledgePack({ astrolabe, period, index, domain }),
    }));
  }, [astrolabe, period, index]);

  // Đại hạn — tất cả 12 palace × decadal
  const decadalPeriods = useMemo(() => {
    const list: { period: PeriodInfo; refYear: number; ageRange: [number, number] }[] = [];
    const birthYear = parseInt(chart.input.date.split("-")[0], 10);
    astrolabe.palaces.forEach((p) => {
      const range = p.decadal?.range as [number, number] | undefined;
      if (!range) return;
      const midAge = Math.floor((range[0] + range[1]) / 2);
      const refYear = birthYear + midAge;
      try {
        const pInfo = resolvePeriod(astrolabe, "decadal", new Date(`${refYear}-06-15`));
        list.push({ period: pInfo, refYear, ageRange: range });
      } catch { /* skip */ }
    });
    return list.sort((a, b) => a.ageRange[0] - b.ageRange[0]);
  }, [astrolabe, chart.input.date]);

  // Lưu niên — current year + 1 year ahead
  const yearlyPeriods = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const years = [currentYear - 1, currentYear, currentYear + 1];
    return years.map((y) => {
      try {
        return { period: resolvePeriod(astrolabe, "yearly", new Date(`${y}-06-15`)), refYear: y };
      } catch {
        return null;
      }
    }).filter((x): x is NonNullable<typeof x> => x !== null);
  }, [astrolabe]);

  // Build period packs
  const periodPacks = useMemo(() => {
    if (!index) return { decadal: [], yearly: [] };
    const decadal = decadalPeriods.map((d) => ({
      ageRange: d.ageRange,
      refYear: d.refYear,
      pack: buildPeriodKnowledgePack({ astrolabe, period: d.period }),
    }));
    const yearly = yearlyPeriods.map((y) => ({
      refYear: y.refYear,
      pack: buildPeriodKnowledgePack({ astrolabe, period: y.period }),
    }));
    return { decadal, yearly };
  }, [astrolabe, decadalPeriods, yearlyPeriods, index]);

  // ── Cache lookup ──────────────────────────────────────────────────────
  const [cache, setCache] = useState<{
    palaceSynth: Record<string, string | null>;
    domainSynth: Record<string, string | null>;
    chartFrame: string | null;
    decadalSynth: Record<number, string | null>; // by refYear
    yearlySynth: Record<number, string | null>;
  }>({ palaceSynth: {}, domainSynth: {}, chartFrame: null, decadalSynth: {}, yearlySynth: {} });
  const [cacheStatus, setCacheStatus] = useState({ done: false, hit: 0, total: 0 });
  const [probeItems, setProbeItems] = useState<{ label: string; status: "pending" | "hit" | "miss" }[]>([]);
  const targetRef = useRef<HTMLDivElement>(null);
  const [pdfTrigger, setPdfTrigger] = useState(0);

  useEffect(() => {
    if (!index || palacePacks.length === 0) return;
    const chartId = chart.id;
    type Task = { kind: string; key: string; label: string; promise: () => Promise<string | null> };
    const taskDefs: Task[] = [];

    // 12 palace synthesis
    palacePacks.forEach((p) => {
      taskDefs.push({
        kind: "palace", key: p.branch,
        label: `Cung ${p.palaceName} (chi ${p.branch})`,
        promise: () => probeCacheText(chartId, {
          scope: "palace-synthesis",
          frame, layer,
          branch: p.branch,
          periodKind: "natal",
          refYear: new Date().getFullYear(),
        }),
      });
    });

    // 4 overview-synthesis
    DOMAIN_ORDER.forEach((domain) => {
      taskDefs.push({
        kind: "domain", key: domain,
        label: `Khía cạnh ${domain}`,
        promise: () => probeCacheText(chartId, {
          scope: "overview-synthesis",
          frame, layer,
          domain,
          periodKind: "natal",
          refYear: new Date().getFullYear(),
        }),
      });
    });

    // chart-frame-synthesis
    taskDefs.push({
      kind: "chartFrame", key: "_",
      label: "Khung lá số (Mệnh × Cục × Thân)",
      promise: () => probeCacheText(chartId, {
        scope: "chart-frame-synthesis",
        frame, layer,
        periodKind: "natal",
        refYear: new Date().getFullYear(),
      }),
    });

    // period-synthesis decadal
    decadalPeriods.forEach((d) => {
      taskDefs.push({
        kind: "decadal", key: String(d.refYear),
        label: `Đại Hạn ${d.ageRange[0]}-${d.ageRange[1]} tuổi`,
        promise: () => probeCacheText(chartId, {
          scope: "period-synthesis",
          frame, layer,
          periodKind: "decadal",
          refYear: d.refYear,
        }),
      });
    });

    // period-synthesis yearly
    yearlyPeriods.forEach((y) => {
      taskDefs.push({
        kind: "yearly", key: String(y.refYear),
        label: `Lưu Niên năm ${y.refYear}`,
        promise: () => probeCacheText(chartId, {
          scope: "period-synthesis",
          frame, layer,
          periodKind: "yearly",
          refYear: y.refYear,
        }),
      });
    });

    setCacheStatus({ done: false, hit: 0, total: taskDefs.length });
    setProbeItems(taskDefs.map((t) => ({ label: t.label, status: "pending" })));

    // Run với throttled concurrency để banner update mượt — but kept reasonable parallelism.
    const CONCURRENCY = 6;
    const results: { kind: string; key: string; text: string | null }[] = [];
    let cursor = 0;
    let completed = 0;
    let hit = 0;

    async function worker() {
      while (cursor < taskDefs.length) {
        const myIdx = cursor++;
        if (myIdx >= taskDefs.length) break;
        const t = taskDefs[myIdx];
        const text = await t.promise();
        results.push({ kind: t.kind, key: t.key, text });
        completed++;
        if (text) hit++;
        setProbeItems((prev) => {
          const next = prev.slice();
          next[myIdx] = { label: t.label, status: text ? "hit" : "miss" };
          return next;
        });
        setCacheStatus({ done: false, hit, total: taskDefs.length });
      }
    }

    Promise.all(Array.from({ length: CONCURRENCY }, () => worker())).then(() => {
      const c = { palaceSynth: {} as Record<string, string | null>,
                  domainSynth: {} as Record<string, string | null>,
                  chartFrame: null as string | null,
                  decadalSynth: {} as Record<number, string | null>,
                  yearlySynth: {} as Record<number, string | null> };
      for (const r of results) {
        if (r.kind === "palace") c.palaceSynth[r.key] = r.text;
        else if (r.kind === "domain") c.domainSynth[r.key] = r.text;
        else if (r.kind === "chartFrame") c.chartFrame = r.text;
        else if (r.kind === "decadal") c.decadalSynth[Number(r.key)] = r.text;
        else if (r.kind === "yearly") c.yearlySynth[Number(r.key)] = r.text;
      }
      setCache(c);
      setCacheStatus({ done: true, hit, total: taskDefs.length });
    });
  }, [chart.id, palacePacks, decadalPeriods, yearlyPeriods, frame, layer, index]);

  // Estimated pages: cover 1 + foreword 1 + frame 1 + 12 palace × 6 + domain 4 × 4 + chart-frame 2 + decadal × 3 + yearly × 2 + glossary 8
  const estimatedPages =
    1 + 1 + 1 +
    palacePacks.length * 6 +
    domainPacks.length * 4 +
    2 +
    periodPacks.decadal.length * 3 +
    periodPacks.yearly.length * 2 +
    8;

  // Stage state cho loading overlay
  const stage: "loading-knowledge" | "probing" | "rendering" | "done" =
    knStatus !== "ready" || !index
      ? "loading-knowledge"
      : !cacheStatus.done
        ? (cacheStatus.total === 0 ? "loading-knowledge" : "probing")
        : "done";

  const showOverlay = stage !== "done";

  if (knStatus !== "ready" || !index) {
    return (
      <>
        <PrintToolbar title={`Lá số ${chart.input.name} — Báo cáo đầy đủ`} onClose={() => router.push(`/chart/${chart.id}`)} />
        <PrintLoadingOverlay
          stage="loading-knowledge"
          progress={{ done: 0, total: 0 }}
        />
      </>
    );
  }

  return (
    <>
      {showOverlay && (
        <PrintLoadingOverlay
          stage={stage}
          progress={{ done: cacheStatus.hit + (probeItems.filter((i) => i.status === "miss").length), total: cacheStatus.total }}
          items={probeItems}
          estimatedPages={undefined}
        />
      )}
      <PrintToolbar
        title={`Lá số ${chart.input.name} — Báo cáo đầy đủ`}
        estimatedPages={estimatedPages}
        cacheStatus={cacheStatus.done ? { hit: cacheStatus.hit, total: cacheStatus.total } : undefined}
        onClose={() => router.push(`/chart/${chart.id}`)}
        onGeneratePDF={() => setPdfTrigger((v) => v + 1)}
        pdfReady={cacheStatus.done}
      />
      <PDFEmbedView
        targetRef={targetRef}
        filename={`la-so-${chart.input.name.replace(/\s+/g, "-")}-bao-cao-day-du.pdf`}
        orientation="portrait"
        triggerKey={pdfTrigger}
      />
      {/* In-doc status banner — chỉ hiện trên screen, ẩn khi in */}
      {cacheStatus.done && (
        <div
          className="no-print"
          style={{
            background: cacheStatus.hit === cacheStatus.total ? "#E8F0DC" : cacheStatus.hit > 0 ? "#FBF1D6" : "#F5DDD9",
            borderBottom: "1px solid var(--rule)",
            padding: "10px 24px",
            fontSize: 13,
            color: "var(--ink-2)",
            textAlign: "center",
          }}
        >
          {cacheStatus.hit === cacheStatus.total && (
            <>✓ Đã có luận giải LLM cho tất cả {cacheStatus.total} mục — báo cáo đầy đủ.</>
          )}
          {cacheStatus.hit > 0 && cacheStatus.hit < cacheStatus.total && (
            <>
              ⚠ Đã có {cacheStatus.hit}/{cacheStatus.total} luận giải LLM. {cacheStatus.total - cacheStatus.hit} mục
              chưa được tạo (sẽ hiện placeholder trong báo cáo).{" "}
              <strong>
                Để có nội dung đầy đủ: vào màn hình tương ứng (cung, khía cạnh, đại hạn, v.v.), bấm
                &quot;Luận giải&quot; → quay lại tab này → reload.
              </strong>
            </>
          )}
          {cacheStatus.hit === 0 && (
            <>
              ⚠ Chưa có luận giải LLM nào. Báo cáo chỉ hiển thị dữ liệu sao + phi hóa từ kho dữ liệu Tử Vi.
              Vào các màn hình &quot;Luận giải&quot; trước để tạo nội dung sâu hơn.
            </>
          )}
        </div>
      )}
      <div ref={targetRef} className="print-page">
        <PrintCover input={chart.input} center={center} />
        <PrintForeword />

        {/* Chart map full-fidelity — dùng cùng ChartView như trang lá số,
            size="compact" để fit 1 trang A4 portrait */}
        <section className="print-page-break">
          <h1>Lá số 12 cung</h1>
          <ChartView
            astrolabe={astrolabe}
            input={chart.input}
            period={period}
            periodKind="natal"
            refYear={new Date().getFullYear()}
            size="compact"
          />
          <PrintLegend compact />
        </section>

        <PrintChartFrame input={chart.input} center={center} />

        {/* 12 cung detail */}
        {palacePacks.map((p) => (
          <PrintPalaceDeepDive
            key={p.branch}
            pack={p}
            llmText={cache.palaceSynth[p.branch] ?? null}
          />
        ))}

        {/* Khung lá số LLM synthesis */}
        <section className="print-page-break">
          <h1>Luận giải khung lá số (LLM)</h1>
          {cache.chartFrame ? (
            <div style={{ fontSize: "11pt", lineHeight: 1.6 }}>
              <Markdown text={cache.chartFrame} />
            </div>
          ) : (
            <p style={{ fontStyle: "italic", color: "#5A554F" }}>
              Chưa có luận giải LLM cho Khung lá số. Vào màn hình &quot;Luận giải chung&quot;,
              bấm &quot;Luận giải khung&quot; để tạo + lưu cache.
            </p>
          )}
        </section>

        {/* 4 domain */}
        {domainPacks.map(({ domain, pack }) => (
          <PrintDomainSection
            key={domain}
            domain={domain}
            pack={pack}
            llmText={cache.domainSynth[domain] ?? null}
          />
        ))}

        {/* Đại hạn */}
        <section className="print-page-break">
          <h1>Đại Hạn — chu kỳ 10 năm</h1>
          <p style={{ fontStyle: "italic", color: "#5A554F" }}>
            Mỗi đại hạn 10 năm có Mệnh giai đoạn dịch về 1 chi khác, tạo ra 4 Hóa phi tinh đặc thù
            cho thập kỷ. Báo cáo này liệt kê toàn bộ {periodPacks.decadal.length} đại hạn.
          </p>
        </section>
        {periodPacks.decadal.map((d) => (
          <PrintPeriodSection
            key={d.refYear}
            pack={d.pack}
            title="Đại Hạn"
            llmText={cache.decadalSynth[d.refYear] ?? null}
          />
        ))}

        {/* Lưu niên */}
        <section className="print-page-break">
          <h1>Lưu Niên — vận năm</h1>
          <p style={{ fontStyle: "italic", color: "#5A554F" }}>
            Lưu niên đọc theo thiên can năm cụ thể; 4 Hóa năm bay vào sao tương ứng trên lá số.
          </p>
        </section>
        {periodPacks.yearly.map((y) => (
          <PrintPeriodSection
            key={y.refYear}
            pack={y.pack}
            title="Lưu Niên"
            llmText={cache.yearlySynth[y.refYear] ?? null}
          />
        ))}

        <PrintLegend />
        <PrintGlossary index={index} />
      </div>
    </>
  );
}
