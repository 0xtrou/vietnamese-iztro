"use client";

/**
 * Orchestrator — build the entire `TDocumentDefinitions` for a chart's
 * "Đầy đủ luận giải" PDF (or a 1-page chart-only PDF).
 *
 * Pipeline:
 *  1. Compute astrolabe + center + natal period.
 *  2. Build all packs in memory (12 palace, 4 domain, all decadal periods,
 *     current ± 1 yearly).
 *  3. Probe LLM cache for ALL synthesis text (parallelized, concurrency 6).
 *  4. Rasterize chart via Agent C's `rasterizeChart()`.
 *  5. Concatenate builder output into a single doc definition.
 *
 * Cache misses do NOT block PDF generation — builders render a graceful
 * "Chưa có luận giải LLM cho ..." line for missing sections.
 */

import {
  computeAstrolabe,
  resolvePeriod,
  type PeriodInfo,
} from "@/lib/iztro-service";
import { buildChartCenterInfo } from "@/lib/chart-center-info";
import {
  buildPalaceKnowledgePack,
  type PalaceKnowledgePack,
} from "@/lib/interpretation/knowledge-pack";
import {
  buildDomainKnowledgePack,
  type OverviewDomain,
} from "@/lib/interpretation/domain-pack";
import { buildPeriodKnowledgePack } from "@/lib/interpretation/period-pack";
import { probeCacheText } from "@/lib/pdf-cache";
import type { KnowledgeIndex } from "@/lib/interpretation/knowledge-types";
import type { ChartRow } from "@/lib/actions/chart";
import type { TDocumentDefinitions } from "pdfmake/interfaces";

import {
  buildCoverPage,
  buildForeword,
  buildChartFrame,
  buildPalaceSection,
  buildDomainSection,
  buildPeriodSection,
  buildGlossary,
  buildMarkdownContent,
} from "./builders";
import { rasterizeChart, chartImageNode } from "./chart-image";
import type { PdfContent } from "./types";

const DOMAIN_ORDER: OverviewDomain[] = [
  "spiritual",
  "social",
  "career-family",
  "legacy",
];

// 12 palace order — standard Tử Vi ordering used in the old PrintFullReport.
const PALACE_ORDER = [
  "Mệnh",
  "Phụ Mẫu",
  "Phúc Đức",
  "Điền Trạch",
  "Quan Lộc",
  "Nô Bộc",
  "Thiên Di",
  "Tật Ách",
  "Tài Bạch",
  "Tử Nữ",
  "Phu Thê",
  "Huynh Đệ",
];

const CONCURRENCY = 6;

export interface BuildFullReportOptions {
  chart: ChartRow;
  /** "full" (default): cover + foreword + chart frame + chart + palaces + domains + periods + glossary.
   *  "chart-only": dừng sau chart (landscape, không cần frame/layer/index/cache probe). */
  mode?: "full" | "chart-only";
  /** Required when mode === "full" (dùng cho cache probe). Ignored khi chart-only. */
  frame?: string;
  layer?: string;
  index?: KnowledgeIndex;
  onProgress?: (step: { phase: string; done: number; total: number }) => void;
}

interface ProbeTask {
  kind: "palace" | "domain" | "chartFrame" | "decadal" | "yearly";
  key: string;
  label: string;
  run: () => Promise<string | null>;
}

interface CacheBundle {
  palaceSynth: Record<string, string | null>;
  domainSynth: Record<string, string | null>;
  chartFrame: string | null;
  decadalSynth: Record<number, string | null>;
  yearlySynth: Record<number, string | null>;
}

/**
 * Run a list of cache probes with bounded concurrency.
 * Reports progress via callback as each promise resolves.
 */
async function runProbes(
  tasks: ProbeTask[],
  onProgress?: (done: number, total: number) => void,
): Promise<{ kind: ProbeTask["kind"]; key: string; text: string | null }[]> {
  const results: { kind: ProbeTask["kind"]; key: string; text: string | null }[] = [];
  let cursor = 0;
  let completed = 0;
  const total = tasks.length;

  async function worker() {
    while (cursor < total) {
      const i = cursor++;
      if (i >= total) break;
      const t = tasks[i];
      const text = await t.run();
      results.push({ kind: t.kind, key: t.key, text });
      completed++;
      onProgress?.(completed, total);
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(CONCURRENCY, total) }, () => worker()),
  );
  return results;
}

/** Build the entire full-report doc definition (or chart-only when mode === "chart-only"). */
export async function buildFullReportDocDefinition(
  opts: BuildFullReportOptions,
): Promise<TDocumentDefinitions> {
  const { chart, frame, layer, index, onProgress, mode = "full" } = opts;
  const chartId = chart.id;
  const isChartOnly = mode === "chart-only";

  if (!isChartOnly && (!frame || !layer || !index)) {
    throw new Error(
      "[pdf/build-full-report] mode='full' yêu cầu frame + layer + index (cho cache probe)",
    );
  }

  // ── 1. Astrolabe + natal period + center ──────────────────────────────
  onProgress?.({ phase: "Đang chuẩn bị dữ liệu", done: 0, total: 1 });
  const astrolabe = computeAstrolabe(chart.input);
  const period = resolvePeriod(astrolabe, "natal", new Date());
  const center = buildChartCenterInfo(astrolabe);
  const refYearNow = new Date().getFullYear();

  // ── 2. Build packs ────────────────────────────────────────────────────
  // Skip pack builds + cache probe khi chart-only (chỉ cần astrolabe + center).
  // 12 palaces in canonical order
  const palacePacks: PalaceKnowledgePack[] = isChartOnly
    ? []
    : PALACE_ORDER.map((name) => {
        const palace = astrolabe.palaces.find((p) => p.name === name);
        if (!palace) return null;
        return buildPalaceKnowledgePack({ astrolabe, palace, period, index: index! });
      }).filter((p): p is PalaceKnowledgePack => p !== null);

  // 4 domains
  const domainPacks = isChartOnly
    ? []
    : DOMAIN_ORDER.map((domain) => ({
        domain,
        pack: buildDomainKnowledgePack({ astrolabe, period, index: index!, domain }),
      }));

  // Decadal periods — one per palace
  const birthYear = parseInt(chart.input.date.split("-")[0], 10);
  const decadalSlots: {
    period: PeriodInfo;
    refYear: number;
    ageRange: [number, number];
  }[] = [];
  if (!isChartOnly)
  astrolabe.palaces.forEach((p) => {
    const range = p.decadal?.range as [number, number] | undefined;
    if (!range) return;
    const midAge = Math.floor((range[0] + range[1]) / 2);
    const refYear = birthYear + midAge;
    try {
      const pInfo = resolvePeriod(
        astrolabe,
        "decadal",
        new Date(`${refYear}-06-15`),
      );
      decadalSlots.push({ period: pInfo, refYear, ageRange: range });
    } catch {
      /* skip — iztro can throw on edge ages */
    }
  });
  decadalSlots.sort((a, b) => a.ageRange[0] - b.ageRange[0]);

  // Yearly: prev / current / next
  const yearlySlots: { period: PeriodInfo; refYear: number }[] = [];
  if (!isChartOnly)
    [refYearNow - 1, refYearNow, refYearNow + 1].forEach((y) => {
      try {
        const pInfo = resolvePeriod(
          astrolabe,
          "yearly",
          new Date(`${y}-06-15`),
        );
        yearlySlots.push({ period: pInfo, refYear: y });
      } catch {
        /* skip */
      }
    });

  const decadalPacks = decadalSlots.map((d) => ({
    refYear: d.refYear,
    ageRange: d.ageRange,
    pack: buildPeriodKnowledgePack({ astrolabe, period: d.period }),
  }));
  const yearlyPacks = yearlySlots.map((y) => ({
    refYear: y.refYear,
    pack: buildPeriodKnowledgePack({ astrolabe, period: y.period }),
  }));

  // ── 3. Probe LLM cache (parallel, concurrency 6) — skip khi chart-only ──
  const cache: CacheBundle = {
    palaceSynth: {},
    domainSynth: {},
    chartFrame: null,
    decadalSynth: {},
    yearlySynth: {},
  };

  if (!isChartOnly) {
  // Đã guarded ở đầu hàm — frame/layer/index khi chart-only=false là defined.
  const frameStr = frame!;
  const layerStr = layer!;
  const tasks: ProbeTask[] = [];

  palacePacks.forEach((p) => {
    tasks.push({
      kind: "palace",
      key: p.branch,
      label: `Cung ${p.palaceName}`,
      run: () =>
        probeCacheText(chartId, {
          scope: "palace-synthesis",
          frame: frameStr,
          layer: layerStr,
          branch: p.branch,
          periodKind: "natal",
          refYear: refYearNow,
        }),
    });
  });

  DOMAIN_ORDER.forEach((domain) => {
    tasks.push({
      kind: "domain",
      key: domain,
      label: `Khía cạnh ${domain}`,
      run: () =>
        probeCacheText(chartId, {
          scope: "overview-synthesis",
          frame: frameStr,
          layer: layerStr,
          domain,
          periodKind: "natal",
          refYear: refYearNow,
        }),
    });
  });

  tasks.push({
    kind: "chartFrame",
    key: "_",
    label: "Khung lá số",
    run: () =>
      probeCacheText(chartId, {
        scope: "chart-frame-synthesis",
        frame: frameStr,
        layer: layerStr,
        periodKind: "natal",
        refYear: refYearNow,
      }),
  });

  decadalSlots.forEach((d) => {
    tasks.push({
      kind: "decadal",
      key: String(d.refYear),
      label: `Đại Hạn ${d.ageRange[0]}-${d.ageRange[1]}`,
      run: () =>
        probeCacheText(chartId, {
          scope: "period-synthesis",
          frame: frameStr,
          layer: layerStr,
          periodKind: "decadal",
          refYear: d.refYear,
        }),
    });
  });

  yearlySlots.forEach((y) => {
    tasks.push({
      kind: "yearly",
      key: String(y.refYear),
      label: `Lưu Niên ${y.refYear}`,
      run: () =>
        probeCacheText(chartId, {
          scope: "period-synthesis",
          frame: frameStr,
          layer: layerStr,
          periodKind: "yearly",
          refYear: y.refYear,
        }),
    });
  });

  onProgress?.({
    phase: "Đang quét cache LLM",
    done: 0,
    total: tasks.length,
  });
  const probeResults = await runProbes(tasks, (done, total) =>
    onProgress?.({ phase: "Đang quét cache LLM", done, total }),
  );
  for (const r of probeResults) {
    if (r.kind === "palace") cache.palaceSynth[r.key] = r.text;
    else if (r.kind === "domain") cache.domainSynth[r.key] = r.text;
    else if (r.kind === "chartFrame") cache.chartFrame = r.text;
    else if (r.kind === "decadal") cache.decadalSynth[Number(r.key)] = r.text;
    else if (r.kind === "yearly") cache.yearlySynth[Number(r.key)] = r.text;
  }
  } // end if (!isChartOnly)

  // ── 4. Rasterize chart ────────────────────────────────────────────────
  onProgress?.({ phase: "Đang vẽ lá số", done: 0, total: 1 });
  let chartImg: { dataUrl: string; widthPx: number; heightPx: number } | null = null;
  try {
    chartImg = await rasterizeChart({
      astrolabe,
      input: chart.input,
      period,
      periodKind: "natal",
      refYear: refYearNow,
      widthPx: isChartOnly ? 1100 : 720,   // landscape needs wider source
    });
  } catch (e) {
    console.error("[pdf/build-full-report] chart rasterize failed", e);
    chartImg = null;
  }
  onProgress?.({ phase: "Đang vẽ lá số", done: 1, total: 1 });

  // ── Chart-only branch: stop after chart, return landscape doc ─────────
  if (isChartOnly) {
    return buildChartOnlyShell(chart, center, chartImg);
  }

  // ── 5. Concatenate builder output ─────────────────────────────────────
  onProgress?.({ phase: "Đang dựng PDF", done: 0, total: 1 });
  const content: PdfContent[] = [];

  // Cover (last node has pageBreak: "after")
  content.push(...buildCoverPage(chart.input, center));

  // Foreword
  content.push(...buildForeword());

  // Chart frame (text-based info)
  content.push(...buildChartFrame(chart.input, center));

  // Chart image (after frame, on its own page or end of frame page)
  if (chartImg) {
    content.push({
      text: "Lá số 12 cung",
      style: "h2",
      pageBreak: "before",
      margin: [0, 0, 0, 6],
    });
    content.push(chartImageNode(chartImg.dataUrl, 180));
  }

  // 12 palace deep-dives
  palacePacks.forEach((p) => {
    content.push(
      ...buildPalaceSection(p, cache.palaceSynth[p.branch] ?? null),
    );
  });

  // Chart-frame LLM synthesis (single-block paragraph)
  content.push({
    text: "Luận giải khung lá số",
    style: "h1",
    pageBreak: "before",
  });
  if (cache.chartFrame) {
    content.push(...buildMarkdownContent(cache.chartFrame));
  } else {
    content.push({
      text:
        'Chưa có luận giải LLM cho Khung lá số. Vào màn hình "Luận giải chung" → bấm "Luận giải khung" để tạo + lưu cache.',
      style: "mutedItalic",
      margin: [0, 6, 0, 0],
    });
  }

  // 4 domains
  domainPacks.forEach(({ domain, pack }) => {
    content.push(
      ...buildDomainSection(domain, pack, cache.domainSynth[domain] ?? null),
    );
  });

  // Decadal periods
  if (decadalPacks.length > 0) {
    content.push({
      text: "Đại Hạn — chu kỳ 10 năm",
      style: "h1",
      pageBreak: "before",
    });
    content.push({
      text: `Mỗi đại hạn 10 năm có Mệnh giai đoạn dịch về 1 chi khác, tạo ra 4 Hóa phi tinh đặc thù cho thập kỷ. Báo cáo này liệt kê toàn bộ ${decadalPacks.length} đại hạn theo thứ tự tuổi.`,
      style: "mutedItalic",
      margin: [0, 0, 0, 8],
    });
    decadalPacks.forEach((d) => {
      content.push(
        ...buildPeriodSection(
          d.pack,
          "decadal",
          d.refYear,
          d.ageRange,
          cache.decadalSynth[d.refYear] ?? null,
        ),
      );
    });
  }

  // Yearly periods
  if (yearlyPacks.length > 0) {
    content.push({
      text: "Lưu Niên — vận năm",
      style: "h1",
      pageBreak: "before",
    });
    content.push({
      text: "Lưu niên đọc theo thiên can năm cụ thể; 4 Hóa năm bay vào sao tương ứng trên lá số.",
      style: "mutedItalic",
      margin: [0, 0, 0, 8],
    });
    yearlyPacks.forEach((y) => {
      content.push(
        ...buildPeriodSection(
          y.pack,
          "yearly",
          y.refYear,
          undefined,
          cache.yearlySynth[y.refYear] ?? null,
        ),
      );
    });
  }

  // Glossary appendix (index! — guaranteed defined ở mode full per opening guard)
  content.push(...buildGlossary(index!));

  onProgress?.({ phase: "Đang dựng PDF", done: 1, total: 1 });

  // ── 6. Document shell ─────────────────────────────────────────────────
  const docName = chart.input.name?.trim() || "Lá số";
  return {
    info: {
      title: `Tử Vi — ${docName} — Báo cáo đầy đủ`,
      author: "tuvi.solo.engineer",
      subject: `Lá số Tử Vi Đẩu Số — báo cáo phản chiếu — ${docName}`,
    },
    pageSize: "A4",
    pageMargins: [28, 38, 28, 36],   // L T R B (pt) — gọn hơn để dành space cho content
    defaultStyle: {
      font: "BeVietnamPro",
      fontSize: 9.5,
      lineHeight: 1.35,
    },
    header: (currentPage: number) => {
      // Skip header on cover page (page 1)
      if (currentPage <= 1) return { text: "" };
      return {
        text: `Tử Vi · ${docName}`,
        alignment: "center",
        style: "footer",
        margin: [40, 24, 40, 0],
      };
    },
    footer: (currentPage: number, pageCount: number) => {
      // Skip footer on cover page (page 1)
      if (currentPage <= 1) return { text: "" };
      return {
        text: `Trang ${currentPage} / ${pageCount}`,
        alignment: "center",
        style: "footer",
        margin: [40, 16, 40, 0],
      };
    },
    content,
  };
}

/**
 * Build the chart-only landscape doc shell (frame info + chart image).
 * Internal helper — called from buildFullReportDocDefinition khi mode === "chart-only".
 */
function buildChartOnlyShell(
  chart: ChartRow,
  center: ReturnType<typeof buildChartCenterInfo>,
  chartImg: { dataUrl: string; widthPx: number; heightPx: number } | null,
): TDocumentDefinitions {
  const docName = chart.input.name?.trim() || "Lá số";

  const content: PdfContent[] = [
    {
      text: docName,
      style: "h1",
      fontSize: 18,
      margin: [0, 0, 0, 4],
    },
  ];
  if (center) {
    content.push({
      text: [
        { text: "Năm Hoa Giáp: ", style: "kvKey" },
        { text: `${center.hoaGiapYear}    `, style: "kvValue" },
        { text: "Cục: ", style: "kvKey" },
        { text: `${center.cuc}    `, style: "kvValue" },
        { text: "Nạp âm: ", style: "kvKey" },
        { text: `${center.menhNapAm} (${center.menhNapAmElement})`, style: "kvValue" },
      ],
      margin: [0, 0, 0, 8],
    });
  }
  if (chartImg) {
    // Landscape A4 content area ≈ 760 pt wide (842 - 56 margins). 250mm fits.
    content.push(chartImageNode(chartImg.dataUrl, 250));
  } else {
    content.push({
      text: "Không vẽ được lá số — kiểm tra lại dữ liệu sinh.",
      style: "mutedItalic",
    });
  }

  return {
    info: {
      title: `Tử Vi — ${docName} — Lá số`,
      author: "tuvi.solo.engineer",
      subject: `Lá số Tử Vi Đẩu Số — ${docName}`,
    },
    pageSize: "A4",
    pageOrientation: "landscape",
    pageMargins: [28, 24, 28, 24],
    defaultStyle: {
      font: "BeVietnamPro",
      fontSize: 9.5,
      lineHeight: 1.35,
    },
    content,
  };
}
