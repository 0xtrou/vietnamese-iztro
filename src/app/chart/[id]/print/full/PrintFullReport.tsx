"use client";

import { useEffect, useMemo, useState } from "react";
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

  useEffect(() => {
    if (!index || palacePacks.length === 0) return;
    const chartId = chart.id;
    const tasks: Promise<{ kind: string; key: string; text: string | null }>[] = [];

    // 12 palace synthesis
    palacePacks.forEach((p) => {
      tasks.push(
        probeCacheText(chartId, {
          scope: "palace-synthesis",
          frame, layer,
          branch: p.branch,
          periodKind: "natal",
          refYear: new Date().getFullYear(),
        }).then((t) => ({ kind: "palace", key: p.branch, text: t })),
      );
    });

    // 4 overview-synthesis
    DOMAIN_ORDER.forEach((domain) => {
      tasks.push(
        probeCacheText(chartId, {
          scope: "overview-synthesis",
          frame, layer,
          domain,
          periodKind: "natal",
          refYear: new Date().getFullYear(),
        }).then((t) => ({ kind: "domain", key: domain, text: t })),
      );
    });

    // chart-frame-synthesis
    tasks.push(
      probeCacheText(chartId, {
        scope: "chart-frame-synthesis",
        frame, layer,
        periodKind: "natal",
        refYear: new Date().getFullYear(),
      }).then((t) => ({ kind: "chartFrame", key: "_", text: t })),
    );

    // period-synthesis decadal
    decadalPeriods.forEach((d) => {
      tasks.push(
        probeCacheText(chartId, {
          scope: "period-synthesis",
          frame, layer,
          periodKind: "decadal",
          refYear: d.refYear,
        }).then((t) => ({ kind: "decadal", key: String(d.refYear), text: t })),
      );
    });

    // period-synthesis yearly
    yearlyPeriods.forEach((y) => {
      tasks.push(
        probeCacheText(chartId, {
          scope: "period-synthesis",
          frame, layer,
          periodKind: "yearly",
          refYear: y.refYear,
        }).then((t) => ({ kind: "yearly", key: String(y.refYear), text: t })),
      );
    });

    setCacheStatus({ done: false, hit: 0, total: tasks.length });

    Promise.all(tasks).then((results) => {
      const c = { palaceSynth: {} as Record<string, string | null>,
                  domainSynth: {} as Record<string, string | null>,
                  chartFrame: null as string | null,
                  decadalSynth: {} as Record<number, string | null>,
                  yearlySynth: {} as Record<number, string | null> };
      let hit = 0;
      for (const r of results) {
        if (r.text) hit++;
        if (r.kind === "palace") c.palaceSynth[r.key] = r.text;
        else if (r.kind === "domain") c.domainSynth[r.key] = r.text;
        else if (r.kind === "chartFrame") c.chartFrame = r.text;
        else if (r.kind === "decadal") c.decadalSynth[Number(r.key)] = r.text;
        else if (r.kind === "yearly") c.yearlySynth[Number(r.key)] = r.text;
      }
      setCache(c);
      setCacheStatus({ done: true, hit, total: tasks.length });
    });
  }, [chart.id, palacePacks, decadalPeriods, yearlyPeriods, frame, layer, index]);

  if (knStatus !== "ready" || !index) {
    return (
      <>
        <PrintToolbar title={`Lá số ${chart.input.name} — Báo cáo đầy đủ`} onClose={() => router.push(`/chart/${chart.id}`)} />
        <div className="print-page" style={{ textAlign: "center", padding: "40mm 0" }}>
          <p style={{ fontSize: "12pt", color: "#5A554F" }}>Đang tải kiến thức Tử Vi…</p>
        </div>
      </>
    );
  }

  // Estimated pages: cover 1 + foreword 1 + frame 1 + 12 palace × 6 + domain 4 × 4 + chart-frame 2 + decadal × 3 + yearly × 2 + glossary 8
  const estimatedPages =
    1 + 1 + 1 +
    palacePacks.length * 6 +
    domainPacks.length * 4 +
    2 +
    periodPacks.decadal.length * 3 +
    periodPacks.yearly.length * 2 +
    8;

  return (
    <>
      <PrintToolbar
        title={`Lá số ${chart.input.name} — Báo cáo đầy đủ`}
        estimatedPages={estimatedPages}
        cacheStatus={cacheStatus.done ? { hit: cacheStatus.hit, total: cacheStatus.total } : undefined}
        onClose={() => router.push(`/chart/${chart.id}`)}
      />
      <div className="print-page">
        <PrintCover input={chart.input} center={center} />
        <PrintForeword />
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

        <PrintGlossary index={index} />
      </div>
    </>
  );
}
