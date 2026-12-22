/**
 * Bộ xuất dữ liệu lá số (JSON + markdown) cho MCP chỉ đọc và bản LLM/GEO của trang public.
 *
 * Chỉ GỌI LẠI các builder sẵn có (iztro-service, composer, overview, knowledge-pack, period-pack,
 * cach-cuc-matcher, chart-center-info) — không đổi logic an sao hay payload gửi LLM. Dữ liệu cấu trúc
 * đủ như payload LLM: sao + độ sáng + ngũ hành + Hóa natal + tự hoá + 4 vòng + Tuần/Triệt + tuổi Đại hạn
 * + cụm sao / trục / tam hợp / special patterns / cách cục + phi hoá giai đoạn.
 *
 * Hai mức:
 *  - "overview": toàn bộ dữ liệu cấu trúc (không có văn xuôi kiến thức) — rẻ, dùng cho HTML crawler + get_chart.
 *  - "full": overview + văn xuôi kiến thức (bản chất cung, mô tả sao, ý nghĩa phi hoá…) — dùng cho llm.md + get_palace.
 * KHÔNG kèm luận giải LLM đã lưu (chỉ chủ lá số đọc qua tool riêng).
 */

import {
  branchIndex,
  getPalaceRings,
  mutagenToKey,
  nonDefaultOptionKeys,
  resolveChartOptions,
  resolveOutgoingPhiHoa,
  resolvePhiHoa,
  resolveSelfMutagens,
  resolveTrietTuanPairs,
  resolveYearlyExtras,
  MUTAGEN_LABELS,
  RING_LABELS,
  TIME_BRANCHES,
  type Astrolabe,
  type MutagenKey,
  type PeriodInfo,
  type PeriodKind,
} from "@/lib/iztro-service";
import { deriveAstrolabeAndPeriod, type ValidatedParams } from "@/lib/server/build-payload";
import { buildChartCenterInfo, type ChartCenterInfo } from "@/lib/chart-center-info";
import { compose } from "@/lib/interpretation/composer";
import { DOMAIN_LABELS, gatherChartHighlights, gatherDomainContext, type OverviewDomain } from "@/lib/interpretation/overview";
import { buildPalaceKnowledgePack, type PalaceKnowledgePack } from "@/lib/interpretation/knowledge-pack";
import { buildPeriodKnowledgePack, type PeriodKnowledgePack } from "@/lib/interpretation/period-pack";
import { TONE_LABEL, type PeriodLayers } from "@/lib/interpretation/period-layers";
import { buildKnowledgeIndex, type KnowledgeIndex } from "@/lib/interpretation/knowledge-types";
import { buildBodyPack, BODY_GUIDE, type BodyPack } from "@/lib/interpretation/than-pack";
import { buildChartTrangSinhTriads, type ChartTrangSinhTriad } from "@/lib/interpretation/trang-sinh-pack";
import { PALACE_GROUPS, TRANG_SINH_TRIADS, trangSinhAt } from "@/lib/trang-sinh";
import { loadKnowledgeDump, KNOWLEDGE_VERSION } from "@/lib/server/knowledge-db";
import { findCachCucAndSpecials, type CachCucHit } from "@/lib/server/cach-cuc-matcher";
import { dimensionsOf, originOf } from "@/lib/palace-meanings";
import { ELEMENT_LABELS, elementOf } from "@/lib/star-elements";
import { PROMPT_VERSION } from "@/lib/llm-cache";
import type { ChartRow } from "@/lib/actions/chart";
import { decadeOfAge, timelineAge } from "@/lib/server/timeline-export";
import { laiNhanCung } from "@/lib/lai-nhan";
import { buildLaiNhanPack, type LaiNhanPack } from "@/lib/interpretation/lai-nhan-pack";

export type ExportLevel = "overview" | "full";

export interface ExportOptions {
  periodKind: PeriodKind;
  refYear: number;
  level?: ExportLevel;
}

export { PERIOD_KINDS } from "@/lib/period-kinds";
export const BRANCHES = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"] as const;

export const PERIOD_KIND_LABEL: Record<PeriodKind, string> = {
  natal: "Bản Mệnh",
  decadal: "Đại Hạn",
  yearly: "Lưu Niên",
  ageYearly: "Tiểu Hạn",
};

export const FRAME_STATEMENT =
  "Khung đọc: phản chiếu, không phải bói. Lá số là bản đồ các khuôn mẫu hành vi để tự quan sát — không dự đoán sự kiện, không khẳng định bản chất con người; được nói xu hướng phía trước theo nhân quả và nhiều nhánh khả năng (có mốc vận hạn), không phán sự kiện; kết bằng một quan sát trần thuật, không kết bằng câu hỏi.";

// ─────────────────────────────────────────────────────────────────────────────
// Kiểu dữ liệu xuất
// ─────────────────────────────────────────────────────────────────────────────
export interface ExportStar {
  name: string;
  brightness?: string;
  element?: string;
  /** Hóa natal gắn trên sao (Lộc/Quyền/Khoa/Kỵ). */
  mutagen?: string;
}

export interface ExportPalace {
  branch: string;
  stem: string;
  /** Tên cung theo giai đoạn đang xem (= tên natal khi Bản Mệnh). */
  name: string;
  natalName: string;
  isBody: boolean;
  isSoul: boolean;
  /** Lai Nhân cung: can cung trùng can năm sinh (src/lib/lai-nhan.ts). */
  isLaiNhan?: boolean;
  decadal: { range: [number, number]; stem: string; branch: string } | null;
  /** Các tuổi tiểu hạn rơi vào cung này. */
  tieuHanAges: number[];
  dimensions: { name: string; note: string; modern?: boolean }[];
  stars: { major: ExportStar[]; minor: ExportStar[]; adjective: ExportStar[] };
  rings: { label: string; star: string }[];
  /** Vòng Tràng Sinh tại cung (theo cung Bản Mệnh): sao + bộ tam hợp + nhóm cung + 3 cung–sao của bộ. */
  trangSinh: { stage: string; triad: string; triadLabel: string; group: string; groupLabel: string; members: { palace: string; branch: string; stage: string }[] } | null;
  selfMutagens: string[];
  /** 4 mũi tên phi hoá từ can cung (Lộc/Quyền/Khoa/Kỵ) — tự hoá nếu sao nằm trong chính cung. */
  phiHoaOut: { key: string; star: string; isSelf: boolean; targetBranch?: string; targetPalace?: string }[];
  /** Hóa của giai đoạn đang xem đáp xuống cung này (Bản Mệnh = Hóa natal). */
  phiHoaIn: { key: string; star: string }[];
  trietTuan: { triet: boolean; tuan: boolean };
  tamPhuongTuChinh: { role: string; branch: string; palace: string }[];
  clusters: { id: string; name: string; stars: string[]; layers: unknown; questions: string[] }[];
  axis: { id: string; name: string; selfPalace: string; oppositePalace: string; layers: unknown; questions: string[] } | null;
  triangle: { id: string; name: string; palaces: string[]; layers: unknown; questions: string[] } | null;
  specialPatterns: { id: string; name: string; scope: string; evidence: string; evidenceLines?: string[]; lyDoLoai?: string; layers: unknown; tier?: "kinh_dien" | "phu"; cachType?: "ky_cach" | "phan_vi_ky_cach" | "pha_cach" | "dac_cach_bi_pha" | "dac_biet" | "cach"; /** Tên các cách trùng đã gộp vào mẫu này. */ merged?: string[] }[];
  cachCuc: { name: string; label: string; category: string; tier: "kinh_dien" | "phu"; cachType: "ky_cach" | "phan_vi_ky_cach" | "pha_cach" | "dac_cach_bi_pha" | "dac_biet" | "cach"; /** Dữ kiện cụ thể theo lá số vì sao thành cách (cung, sao tọa thủ / chiếu từ cung nào, độ sáng…). */ evidence: string[]; /** Một câu vì sao thuộc loại này (đắc cách / phản vi kỳ cách / phá cách / cách). */ lyDoLoai: string | null; description: string; outcomeSummary: string | null; lightSide: string | null; shadowSide: string | null; /** Tên các cách trùng đã gộp vào cách này (cach-cuc-dedup.ts). */ merged?: string[]; /** true: mục phái sinh (đắc cách bị Tuần/Triệt án ngữ). */ derived?: boolean }[];
  /** Tổng hợp cách cục của cung theo loại, mọi tier, gồm cả mẫu đặc biệt (khớp các badge ×N trên lá số). */
  cachSummary: CachSummary;
  questions: string[];
  /** Lưu sao của năm (chỉ khi Lưu Niên). */
  yearly?: { yearlyMutagens: { key: string; star: string }[]; luuSao: string[] };
  /** Văn xuôi kiến thức (chỉ mức full). */
  knowledge?: PalaceKnowledgePack;
}

export interface ExportPeriod {
  kind: PeriodKind;
  kindLabel: string;
  label: string;
  refYear: number;
  ageRange: [number, number] | null;
  /** Tuổi âm trong năm tham chiếu (Lưu niên / Tiểu hạn). */
  age?: number;
  /** Đại hạn chứa năm tham chiếu (Lưu niên / Tiểu hạn). */
  decade?: { branch: string; natalPalace: string; ageRange: [number, number] } | null;
  stem: string | null;
  startBranch: string | null;
  soulPalaceName: string | null;
  /** Hóa giai đoạn (Bản Mệnh = Hóa natal) và nơi đáp. */
  phiHoa: { key: string; star: string; branch: string | null; palace: string | null }[];
  shiftedPalaces: { branch: string; natalName: string; periodName: string; shifted: boolean }[];
  /** Sao lưu của năm và chỗ các lớp vận gặp nhau (rỗng với Bản Mệnh). Tên cung là tên gốc. */
  layers: PeriodLayers;
}

export type CachTypeKey = "ky_cach" | "phan_vi_ky_cach" | "pha_cach" | "dac_cach_bi_pha" | "dac_biet" | "cach";

export const CACH_TYPE_LABEL: Record<CachTypeKey, string> = {
  ky_cach: "Đắc cách",
  phan_vi_ky_cach: "Phản vi kỳ cách",
  pha_cach: "Phá cách",
  dac_cach_bi_pha: "Đắc cách hạn chế",
  dac_biet: "Cách đặc biệt",
  cach: "Cách",
};
export const CACH_TIER_LABEL: Record<"kinh_dien" | "phu", string> = { kinh_dien: "kinh điển", phu: "phối hợp phụ" };

export interface CachSummary {
  /** Tên cách theo loại (mọi tier). */
  dacCach: string[];
  phanViKyCach: string[];
  phaCach: string[];
  dacCachBiPha: string[];
  /** Cách đặc biệt (trường phái ẩn danh, vd Tuần Triệt đồng cung). */
  dacBiet: string[];
  cach: string[];
}

export interface ChartCachSummary {
  /** Số cách theo loại (mọi tier) — đúng số trên các badge ×N của lá số. */
  totals: { dacCach: number; phanViKyCach: number; phaCach: number; dacCachBiPha: number; dacBiet: number; cach: number };
  byPalace: ({ branch: string; palace: string } & CachSummary)[];
}

const SUMMARY_KEY: Record<CachTypeKey, "dacCach" | "phanViKyCach" | "phaCach" | "dacCachBiPha" | "dacBiet" | "cach"> = {
  ky_cach: "dacCach",
  phan_vi_ky_cach: "phanViKyCach",
  pha_cach: "phaCach",
  dac_cach_bi_pha: "dacCachBiPha",
  dac_biet: "dacBiet",
  cach: "cach",
};

function summarizeCach(specials: ExportPalace["specialPatterns"], rules: ExportPalace["cachCuc"]): CachSummary {
  const out: CachSummary = { dacCach: [], phanViKyCach: [], phaCach: [], dacCachBiPha: [], dacBiet: [], cach: [] };
  for (const sp of specials) out[SUMMARY_KEY[sp.cachType ?? "cach"]].push(sp.name);
  for (const c of rules) out[SUMMARY_KEY[c.cachType]].push(c.label || c.name);
  return out;
}

function summarizeChartCach(palaces: ExportPalace[]): ChartCachSummary {
  const totals = { dacCach: 0, phanViKyCach: 0, phaCach: 0, dacCachBiPha: 0, dacBiet: 0, cach: 0 };
  const byPalace = palaces.map((p) => {
    const s = p.cachSummary;
    totals.dacCach += s.dacCach.length;
    totals.phanViKyCach += s.phanViKyCach.length;
    totals.phaCach += s.phaCach.length;
    totals.dacCachBiPha += s.dacCachBiPha.length;
    totals.dacBiet += s.dacBiet.length;
    totals.cach += s.cach.length;
    return { branch: p.branch, palace: p.name, ...s };
  });
  return { totals, byPalace };
}

export interface DomainCach {
  name: string;
  type: string;
  /** Các cung (trong khía cạnh) có cách này. */
  palaces: string[];
}

const SUMMARY_ORDER: { key: keyof CachSummary; label: string }[] = [
  { key: "dacCach", label: CACH_TYPE_LABEL.ky_cach },
  { key: "phanViKyCach", label: CACH_TYPE_LABEL.phan_vi_ky_cach },
  { key: "phaCach", label: CACH_TYPE_LABEL.pha_cach },
  { key: "dacCachBiPha", label: CACH_TYPE_LABEL.dac_cach_bi_pha },
  { key: "dacBiet", label: CACH_TYPE_LABEL.dac_biet },
  { key: "cach", label: CACH_TYPE_LABEL.cach },
];

/** Cách cục của một khía cạnh luận giải chung: lấy từ cachSummary từng cung (đã gộp trùng, nhãn cuối), mỗi cách một dòng kèm các cung có nó. */
function domainCach(palaceNames: string[], palaces: ExportPalace[]): DomainCach[] {
  const out = new Map<string, DomainCach>();
  for (const name of palaceNames) {
    const p = palaces.find((x) => x.name === name);
    if (!p) continue;
    for (const { key, label } of SUMMARY_ORDER) {
      for (const cn of p.cachSummary[key]) {
        const k = `${label}|${cn}`;
        const e = out.get(k) ?? { name: cn, type: label, palaces: [] };
        if (!e.palaces.includes(name)) e.palaces.push(name);
        out.set(k, e);
      }
    }
  }
  const rank = new Map(SUMMARY_ORDER.map((o, i) => [o.label, i]));
  return [...out.values()].sort((a, b) => (rank.get(a.type) ?? 9) - (rank.get(b.type) ?? 9));
}

/** "[Đắc cách · kinh điển]". */
function cachTag(type: CachTypeKey | undefined, tier: "kinh_dien" | "phu" | undefined): string {
  return `[${CACH_TYPE_LABEL[type ?? "cach"]} · ${CACH_TIER_LABEL[tier ?? "kinh_dien"]}]`;
}

function summaryLine(s: { dacCach: number; phanViKyCach: number; phaCach: number; dacCachBiPha: number; dacBiet: number; cach: number }): string {
  return `Đắc cách ${s.dacCach} · Phản vi kỳ cách ${s.phanViKyCach} · Phá cách ${s.phaCach} · Đắc cách hạn chế ${s.dacCachBiPha} · Cách đặc biệt ${s.dacBiet} · Cách ${s.cach}`;
}

export interface ChartExportJson {
  generatedFor: "mcp" | "llm";
  promptVersion: string;
  knowledgeVersion: string;
  frameStatement: string;
  birth: {
    name: string;
    gender: string;
    calendar: string;
    inputDate: string;
    time: string;
    timeRange: string;
    birthPlace?: string;
    isLeapMonth?: boolean;
    solarDate: string;
    lunarDate: string;
    chineseDate: string;
    zodiac: string;
    sign: string;
    nonDefaultOptions: string[];
  };
  frame: (ChartCenterInfo & {
    fiveElementsClass: string; soulStar: string; bodyStar: string;
    /** Lai Nhân cung (tên cung natal, chi, can năm sinh) — cùng ô trung tâm với cân xương trên web. */
    laiNhan: LaiNhanPack | null;
  }) | null;
  period: ExportPeriod;
  trietTuan: { triet: string[]; tuan: string[] };
  highlights: ReturnType<typeof gatherChartHighlights>;
  /** Tổng hợp cách cục toàn lá số: đếm theo loại, tổ hợp kinh điển, danh sách theo cung. */
  cachCucSummary: ChartCachSummary;
  /** 4 bộ tam hợp Tràng Sinh ↔ 4 nhóm cung (reading = văn xuôi theo nhóm cung, chỉ mức full). */
  trangSinhTriads: ChartTrangSinhTriad[];
  /** Cung Thân: Thân cư cung nào, sao tại cung, tam phương tứ chính, Tràng Sinh; reading = văn xuôi than_cu (chỉ mức full). */
  than: BodyPack | null;
  /** 7 mục luận giải chung: 4 khía cạnh + 3 bài (Cung Thân, Mệnh–Tài–Quan, Mệnh–Tật Ách–Thân). */
  /** cachCuc: cách cục ĐÃ xử lý (gộp trùng, Tuần/Triệt, nhãn trạng thái cuối) của các cung trong khía cạnh — khớp "Danh sách theo cung". */
  domains: { key: OverviewDomain; label: string; palaces: string[]; cachCuc: DomainCach[]; phiHoaInScope: { key: string; star: string; palace: string | null }[] }[];
  palaces: ExportPalace[];
}

export interface ChartExport {
  json: ChartExportJson;
  markdown: string;
}

export interface PalaceExport {
  json: ExportPalace & { chart: { name: string }; period: ExportPeriod };
  markdown: string;
}

export interface PeriodExport {
  json: { period: ExportPeriod; frame: ChartExportJson["frame"]; knowledge: PeriodKnowledgePack };
  markdown: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Cache LRU trong isolate (key gồm input nên sửa lá số là key mới)
// ─────────────────────────────────────────────────────────────────────────────
const EXPORT_CACHE_MAX = 24;
const EXPORT_CACHE_TTL_MS = 5 * 60_000; // cùng nhịp với cache knowledge/cách cục
const exportCache = new Map<string, { at: number; value: Promise<unknown> }>();

function memo<T>(key: string, make: () => Promise<T>): Promise<T> {
  const hit = exportCache.get(key);
  if (hit && Date.now() - hit.at < EXPORT_CACHE_TTL_MS) {
    exportCache.delete(key);
    exportCache.set(key, hit); // LRU: đẩy lên cuối
    return hit.value as Promise<T>;
  }
  const value = make();
  exportCache.set(key, { at: Date.now(), value });
  value.catch(() => exportCache.delete(key)); // không nhớ lỗi
  if (exportCache.size > EXPORT_CACHE_MAX) exportCache.delete(exportCache.keys().next().value as string);
  return value;
}

export function clearChartExportCache() {
  exportCache.clear();
}

function cacheKey(chart: ChartRow, opts: ExportOptions, extra: string): string {
  return [
    chart.id, JSON.stringify(chart.input), opts.periodKind, opts.periodKind === "natal" ? "" : opts.refYear,
    opts.level ?? "overview", KNOWLEDGE_VERSION, PROMPT_VERSION, extra,
  ].join("|");
}

// ─────────────────────────────────────────────────────────────────────────────
// Xây dữ liệu
// ─────────────────────────────────────────────────────────────────────────────
function derive(chart: ChartRow, opts: ExportOptions) {
  return deriveAstrolabeAndPeriod(chart, { periodKind: opts.periodKind, refYear: opts.refYear } as ValidatedParams);
}

function star(s: { name: string; brightness?: string; mutagen?: string }, withBrightness: boolean): ExportStar {
  const key = s.mutagen ? mutagenToKey(s.mutagen) : null;
  const el = elementOf(s.name);
  return {
    name: s.name,
    ...(withBrightness && s.brightness ? { brightness: s.brightness } : {}),
    ...(el ? { element: ELEMENT_LABELS[el] } : {}),
    ...(key ? { mutagen: `Hóa ${MUTAGEN_LABELS[key]}` } : {}),
  };
}

function mutagenLabel(key: string): string {
  return MUTAGEN_LABELS[key as MutagenKey] ?? key;
}

const CACH_TYPES = ["ky_cach", "phan_vi_ky_cach", "pha_cach", "dac_cach_bi_pha", "dac_biet", "cach"] as const;

function toCachCuc(m: CachCucHit): ExportPalace["cachCuc"][number] {
  // tier / cach_type là field tuỳ chọn (kho chưa gắn thì mặc định phu / cach).
  const raw = m as unknown as { tier?: unknown; cach_type?: unknown };
  return {
    name: m.name,
    label: m.vi_label,
    category: m.category,
    tier: raw.tier === "kinh_dien" ? "kinh_dien" : "phu",
    cachType: (CACH_TYPES as readonly unknown[]).includes(raw.cach_type) ? (raw.cach_type as (typeof CACH_TYPES)[number]) : "cach",
    evidence: m.evidence ?? [],
    lyDoLoai: m.ly_do_loai ?? null,
    description: m.description,
    outcomeSummary: m.outcome_summary,
    lightSide: m.light_side,
    shadowSide: m.shadow_side,
    ...(m.merged?.length ? { merged: m.merged } : {}),
    ...(m.derived ? { derived: true } : {}),
  };
}

function buildPeriodExport(astrolabe: Astrolabe, period: PeriodInfo): ExportPeriod {
  const pk = buildPeriodKnowledgePack({ astrolabe, period });
  const phi = resolvePhiHoa(astrolabe, period);
  const yearScoped = period.kind === "yearly" || period.kind === "ageYearly";
  const age = yearScoped ? timelineAge(astrolabe, period.refYear) : undefined;
  return {
    kind: period.kind,
    kindLabel: PERIOD_KIND_LABEL[period.kind],
    label: period.label,
    refYear: period.refYear,
    ageRange: period.ageRange ?? null,
    ...(age !== undefined ? { age, decade: decadeOfAge(astrolabe, age) } : {}),
    stem: period.heavenlyStem,
    startBranch: period.startBranch,
    soulPalaceName: pk.periodMingPalaceName,
    phiHoa: phi.map((p) => ({ key: p.key, star: p.starName, branch: p.branch, palace: p.palaceName })),
    shiftedPalaces: pk.shiftedPalaces,
    layers: pk.layers,
  };
}

async function buildPalaces(
  astrolabe: Astrolabe,
  period: PeriodInfo,
  refDate: Date,
  index: KnowledgeIndex | null,
): Promise<ExportPalace[]> {
  const phiHoa = resolvePhiHoa(astrolabe, period);
  const tt = resolveTrietTuanPairs(astrolabe);
  const trietSet = new Set(tt.triet?.branches ?? []);
  const tuanSet = new Set(tt.tuan?.branches ?? []);
  const yearly = period.kind === "yearly" ? resolveYearlyExtras(astrolabe, refDate) : null;
  const soulBranch = astrolabe.earthlyBranchOfSoulPalace;
  const laiNhan = laiNhanCung(astrolabe);

  const palaceNameAt = (branch: string) =>
    period.palaceNamesByBranchIndex[branchIndex(branch)] ||
    astrolabe.palaces.find((p) => p.earthlyBranch === branch)?.name ||
    branch;

  const out: ExportPalace[] = [];
  for (const branch of BRANCHES) {
    const palace = astrolabe.palaces.find((p) => p.earthlyBranch === branch);
    if (!palace) continue;
    const idx = astrolabe.palaces.indexOf(palace);
    const name = palaceNameAt(branch);
    const narrative = compose({ astrolabe, palaceBranch: branch, period, phiHoa });
    const cc = await findCachCucAndSpecials(astrolabe, branch, narrative?.specialPatterns);
    const cachCuc = cc.rules;
    const specialsOut: ExportPalace["specialPatterns"] = cc.specials.map((s) => ({ id: s.id, name: s.name, scope: s.scope, evidence: s.evidence, evidenceLines: s.evidenceLines, lyDoLoai: s.lyDoLoai, layers: s.layers, tier: s.tier, cachType: s.cachType, ...(s.merged?.length ? { merged: s.merged } : {}) }));
    const cachCucOut = cachCuc.map(toCachCuc);
    const rings = getPalaceRings(palace);
    const ringEntries = (Object.keys(rings) as (keyof typeof rings)[])
      .filter((k) => rings[k])
      .map((k) => ({ label: RING_LABELS[k], star: rings[k] }));
    const dec = (palace as unknown as { decadal?: { range: [number, number]; heavenlyStem: string; earthlyBranch: string } }).decadal;
    const ages = (palace as unknown as { ages?: number[] }).ages ?? [];
    const y = yearly?.get(branch);
    const srcIdx = idx;
    const rel = (off: number, role: string) => {
      const p = astrolabe.palaces[(srcIdx + off) % 12];
      return { role, branch: p.earthlyBranch, palace: palaceNameAt(p.earthlyBranch) };
    };

    out.push({
      branch,
      stem: palace.heavenlyStem,
      name,
      natalName: palace.name,
      isBody: palace.isBodyPalace ?? false,
      isSoul: branch === soulBranch,
      ...(laiNhan?.branch === branch ? { isLaiNhan: true } : {}),
      decadal: dec ? { range: dec.range, stem: dec.heavenlyStem, branch: dec.earthlyBranch } : null,
      tieuHanAges: ages,
      dimensions: dimensionsOf(name),
      stars: {
        major: palace.majorStars.map((s) => star(s, true)),
        minor: palace.minorStars.map((s) => star(s, true)),
        adjective: palace.adjectiveStars.map((s: { name: string }) => star(s, false)),
      },
      rings: ringEntries,
      trangSinh: (() => {
        const t = trangSinhAt(astrolabe, branch);
        return t
          ? {
              stage: t.stage,
              triad: t.triad,
              triadLabel: TRANG_SINH_TRIADS[t.triad].label,
              group: t.group,
              groupLabel: PALACE_GROUPS[t.group].label,
              members: t.members.map((m) => ({ palace: m.palaceName, branch: m.branch, stage: m.stage })),
            }
          : null;
      })(),
      selfMutagens: resolveSelfMutagens(palace).map(mutagenLabel),
      phiHoaOut: resolveOutgoingPhiHoa(astrolabe, palace, period.palaceNamesByBranchIndex).map((o) => ({
        key: mutagenLabel(o.key),
        star: o.starName,
        isSelf: o.isSelf,
        ...(o.targetBranch ? { targetBranch: o.targetBranch } : {}),
        ...(o.targetPalace ? { targetPalace: o.targetPalace } : {}),
      })),
      phiHoaIn: phiHoa.filter((p) => p.branch === branch).map((p) => ({ key: mutagenLabel(p.key), star: p.starName })),
      trietTuan: { triet: trietSet.has(branch), tuan: tuanSet.has(branch) },
      tamPhuongTuChinh: [rel(6, "Xung chiếu"), rel(4, "Tam hợp"), rel(8, "Tam hợp")],
      clusters: (narrative?.detectedClusters ?? []).map((c) => ({ id: c.id, name: c.name, stars: c.stars, layers: c.layers, questions: c.questions })),
      axis: narrative?.axisContext
        ? { id: narrative.axisContext.id, name: narrative.axisContext.name, selfPalace: narrative.axisContext.selfPalace, oppositePalace: narrative.axisContext.oppositePalace, layers: narrative.axisContext.layers, questions: narrative.axisContext.questions }
        : null,
      triangle: narrative?.triangleContext
        ? { id: narrative.triangleContext.id, name: narrative.triangleContext.name, palaces: [...narrative.triangleContext.palaces], layers: narrative.triangleContext.layers, questions: narrative.triangleContext.questions }
        : null,
      specialPatterns: specialsOut,
      cachCuc: cachCucOut,
      cachSummary: summarizeCach(specialsOut, cachCucOut),
      questions: narrative?.questions ?? [],
      ...(y
        ? {
            yearly: {
              yearlyMutagens: y.yearlyMutagens.map((m) => ({ key: mutagenLabel(m.key), star: m.starName })),
              luuSao: y.luuSao,
            },
          }
        : {}),
      ...(index ? { knowledge: buildPalaceKnowledgePack({ astrolabe, palace, period, index }) } : {}),
    });
  }
  return out;
}

function refDateOf(opts: ExportOptions): Date {
  return opts.periodKind === "natal" ? new Date() : new Date(`${opts.refYear}-06-15`);
}

function buildBirth(chart: ChartRow, astrolabe: Astrolabe): ChartExportJson["birth"] {
  const input = chart.input;
  const a = astrolabe as unknown as {
    rawDates?: { lunarDate?: { lunarYear: number; lunarMonth: number; lunarDay: number; isLeap: boolean } };
    timeRange?: string; zodiac?: string; sign?: string; chineseDate?: unknown; solarDate?: unknown;
  };
  const l = a.rawDates?.lunarDate;
  return {
    name: input.name || chart.name,
    gender: input.gender === "male" ? "Nam" : "Nữ",
    calendar: input.calendar === "solar" ? "Dương lịch" : "Âm lịch",
    inputDate: input.date,
    time: TIME_BRANCHES[input.timeIndex]?.label ?? "",
    timeRange: String(a.timeRange ?? ""),
    ...(input.birthPlace ? { birthPlace: input.birthPlace } : {}),
    ...(input.calendar === "lunar" ? { isLeapMonth: !!input.isLeapMonth } : {}),
    solarDate: String(a.solarDate ?? ""),
    lunarDate: l ? `${l.lunarDay}/${l.lunarMonth}/${l.lunarYear}${l.isLeap ? " (tháng nhuận)" : ""}` : "",
    chineseDate: String(a.chineseDate ?? ""),
    zodiac: String(a.zodiac ?? ""),
    sign: String(a.sign ?? ""),
    nonDefaultOptions: nonDefaultOptionKeys(input).map((k) => `${k}=${resolveChartOptions(input)[k]}`),
  };
}

function buildFrame(astrolabe: Astrolabe, index: KnowledgeIndex | null): ChartExportJson["frame"] {
  const info = buildChartCenterInfo(astrolabe);
  if (!info) return null;
  const a = astrolabe as unknown as { fiveElementsClass?: string; soul?: string; body?: string };
  return { ...info, fiveElementsClass: String(a.fiveElementsClass ?? ""), soulStar: String(a.soul ?? ""), bodyStar: String(a.body ?? ""), laiNhan: buildLaiNhanPack(astrolabe, index) };
}

// ─────────────────────────────────────────────────────────────────────────────
// Public API
// ─────────────────────────────────────────────────────────────────────────────
export function exportChart(chart: ChartRow, opts: ExportOptions): Promise<ChartExport> {
  const level = opts.level ?? "overview";
  return memo(cacheKey(chart, { ...opts, level }, "chart"), async () => {
    const { astrolabe, period } = derive(chart, opts);
    const refDate = refDateOf(opts);
    const index = level === "full" ? buildKnowledgeIndex(await loadKnowledgeDump()) : null;
    const palaces = await buildPalaces(astrolabe, period, refDate, index);
    const phiHoa = resolvePhiHoa(astrolabe, period);
    const tt = resolveTrietTuanPairs(astrolabe);
    const domains = (Object.keys(DOMAIN_LABELS) as OverviewDomain[]).map((key) => {
      const ctx = gatherDomainContext(astrolabe, period, phiHoa, key);
      return {
        key,
        label: DOMAIN_LABELS[key],
        palaces: ctx.palaces.map((p) => p.name),
        cachCuc: domainCach(ctx.palaces.map((p) => p.name), palaces),
        phiHoaInScope: ctx.phiHoaInScope.map((p) => ({ key: mutagenLabel(p.key), star: p.starName, palace: p.palaceName })),
      };
    });
    const json: ChartExportJson = {
      generatedFor: level === "full" ? "llm" : "mcp",
      promptVersion: PROMPT_VERSION,
      knowledgeVersion: KNOWLEDGE_VERSION,
      frameStatement: FRAME_STATEMENT,
      birth: buildBirth(chart, astrolabe),
      frame: buildFrame(astrolabe, index),
      period: buildPeriodExport(astrolabe, period),
      trietTuan: { triet: tt.triet?.branches ?? [], tuan: tt.tuan?.branches ?? [] },
      highlights: gatherChartHighlights(astrolabe, period),
      cachCucSummary: summarizeChartCach(palaces),
      trangSinhTriads: buildChartTrangSinhTriads(astrolabe, index),
      than: buildBodyPack(astrolabe, index, period),
      domains,
      palaces,
    };
    return { json, markdown: renderChartMarkdown(json, level) };
  });
}

/** `branchOrName`: chi ("Dần") hoặc tên cung theo giai đoạn ("Tài Bạch"). null nếu không khớp. */
/** `layers`: tầng văn xuôi in ra markdown (mặc định cả ba). JSON luôn giữ đủ. */
export async function exportPalace(chart: ChartRow, branchOrName: string, opts: ExportOptions, layers: LayerKey[] = ALL_LAYERS): Promise<PalaceExport | null> {
  // Dùng lại bản full của cả lá số (đã cache) để hỏi từng cung không phải tính lại.
  const full = (await exportChart(chart, { ...opts, level: "full" })).json;
  const q = branchOrName.trim().toLowerCase();
  const palace =
    full.palaces.find((p) => p.branch.toLowerCase() === q) ??
    full.palaces.find((p) => p.name.toLowerCase() === q) ??
    full.palaces.find((p) => p.natalName.toLowerCase() === q);
  if (!palace) return null;
  return {
    json: { ...palace, chart: { name: chart.name }, period: full.period },
    markdown: [`# ${chart.name} — cung ${palace.name} (${palace.branch})`, `Giai đoạn: ${full.period.label}`, "", renderPalace(palace, "full", 2, { layers })].join("\n"),
  };
}

export function exportPeriod(chart: ChartRow, opts: ExportOptions): Promise<PeriodExport> {
  return memo(cacheKey(chart, { ...opts, level: "full" }, "period"), async () => {
    const { astrolabe, period } = derive(chart, opts);
    const pk = buildPeriodKnowledgePack({ astrolabe, period });
    const periodJson = buildPeriodExport(astrolabe, period);
    const frame = buildFrame(astrolabe, null);
    const palaces = (await exportChart(chart, { ...opts, level: "overview" })).json.palaces;
    const lines: string[] = [`# ${chart.name} — ${periodJson.label}`, "", renderPeriod(periodJson), ""];
    lines.push("## Các cung trong giai đoạn", "");
    for (const p of palaces) {
      const ins = p.phiHoaIn.map((h) => `${h.key} (${h.star})`).join(", ");
      lines.push(`- ${p.branch} · ${p.name}${p.name !== p.natalName ? ` (gốc: ${p.natalName})` : ""}${ins ? ` · Hóa rơi vào: ${ins}` : ""}`);
    }
    return { json: { period: periodJson, frame, knowledge: pk }, markdown: lines.join("\n") };
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// Markdown
// ─────────────────────────────────────────────────────────────────────────────
function fmtStar(s: ExportStar): string {
  const bits = [s.brightness, s.element ? `hành ${s.element}` : null].filter(Boolean).join(", ");
  return `${s.name}${bits ? ` (${bits})` : ""}${s.mutagen ? ` [${s.mutagen}]` : ""}`;
}

export type LayerKey = "truyenthong" | "tamly" | "tamlinh";
const ALL_LAYERS: LayerKey[] = ["truyenthong", "tamly", "tamlinh"];

interface ProseOpts {
  /** Tầng đọc đưa vào văn xuôi. */
  layers: LayerKey[];
  /** Mục đã in văn xuôi ở cung trước → chỉ nhắc tên (cùng cụm/cách cục xuất hiện ở nhiều cung). */
  seen?: Set<string>;
}

function layersMd(layers: unknown, h: string, only: LayerKey[] = ALL_LAYERS): string[] {
  const out: string[] = [];
  const l = (layers ?? {}) as Record<string, { title: string; body: string } | undefined>;
  const names: Record<string, string> = { truyenthong: "Truyền thống", tamly: "Tâm lý", tamlinh: "Tâm linh" };
  for (const k of only) {
    if (l[k]) out.push(`${h} ${names[k]} — ${l[k]!.title}`, "", l[k]!.body, "");
  }
  return out;
}

function renderPeriod(p: ExportPeriod): string {
  const lines = [
    `- Giai đoạn: ${p.label.includes(p.kindLabel) ? p.label : `${p.kindLabel} — ${p.label}`} (năm tham chiếu ${p.refYear})`,
    ...(p.ageRange ? [`- Tuổi: ${p.ageRange[0]}–${p.ageRange[1]}`] : []),
    ...(p.age !== undefined ? [`- Tuổi âm: ${p.age}`] : []),
    ...(p.decade ? [`- Thuộc Đại hạn: ${p.decade.ageRange[0]}–${p.decade.ageRange[1]} tuổi, cung ${p.decade.natalPalace} (${p.decade.branch})`] : []),
    ...(p.stem ? [`- Thiên can giai đoạn: ${p.stem}`] : []),
    ...(p.soulPalaceName && p.startBranch ? [`- Mệnh giai đoạn: ${p.soulPalaceName} tại ${p.startBranch}`] : []),
  ];
  if (p.phiHoa.length) {
    lines.push(`- ${p.kind === "natal" ? "Tứ Hóa natal" : "Phi hóa giai đoạn"}:`);
    for (const h of p.phiHoa) lines.push(`  - Hóa ${mutagenLabel(h.key)}: ${h.star} → cung ${h.palace ?? "?"}${h.branch ? ` (${h.branch})` : ""}`);
  }
  const shifted = p.shiftedPalaces.filter((s) => s.shifted);
  if (shifted.length) lines.push(`- Cung đổi tên theo giai đoạn: ${shifted.map((s) => `${s.branch}: ${s.natalName} → ${s.periodName}`).join("; ")}`);
  if (p.layers.luuSao.length) lines.push(`- Sao lưu của năm (cung gốc): ${p.layers.luuSao.map((s) => `Lưu ${s.name} ở ${s.palace} (${s.branch})`).join("; ")}`);
  if (p.layers.meetings.length) {
    lines.push("- Các lớp vận gặp nhau (cung gốc):");
    for (const m of p.layers.meetings) lines.push(`  - ${m.palace} (${m.branch}), ${TONE_LABEL[m.tone].toLowerCase()}: ${m.title}. ${m.detail}`);
  }
  return lines.join("\n");
}

export function palaceToMarkdown(p: ExportPalace, level: ExportLevel, depth: number): string {
  return renderPalace(p, level, depth, { layers: ALL_LAYERS });
}

function renderPalace(p: ExportPalace, level: ExportLevel, depth: number, prose: ProseOpts = { layers: ALL_LAYERS }): string {
  // Trả true nếu mục này CHƯA in văn xuôi (và đánh dấu đã in).
  const first = (key: string) => {
    if (!prose.seen) return true;
    if (prose.seen.has(key)) return false;
    prose.seen.add(key);
    return true;
  };
  const h = "#".repeat(depth);
  const h2 = "#".repeat(depth + 1);
  const L: string[] = [];
  L.push(
    `${h} ${p.name} — ${p.branch} (can ${p.stem})${p.name !== p.natalName ? ` · cung gốc: ${p.natalName}` : ""}${p.isSoul ? " · cung Mệnh gốc" : ""}${p.isBody ? " · cung Thân" : ""}${p.isLaiNhan ? " · Lai Nhân cung" : ""}`,
    "",
  );
  if (p.decadal) L.push(`- Đại hạn: ${p.decadal.range[0]}–${p.decadal.range[1]} tuổi (can ${p.decadal.stem})`);
  if (p.tieuHanAges.length) L.push(`- Tiểu hạn các tuổi: ${p.tieuHanAges.join(", ")}`);
  L.push(`- Chính tinh: ${p.stars.major.length ? p.stars.major.map(fmtStar).join("; ") : "không có"}`);
  L.push(`- Phụ tinh: ${p.stars.minor.length ? p.stars.minor.map(fmtStar).join("; ") : "không có"}`);
  if (p.stars.adjective.length) L.push(`- Sao lẻ / tạp diệu: ${p.stars.adjective.map(fmtStar).join("; ")}`);
  if (p.rings.length) L.push(`- Bốn vòng: ${p.rings.map((r) => `${r.label}: ${r.star}`).join("; ")}`);
  if (p.trangSinh) L.push(`- Vòng Tràng Sinh: ${p.trangSinh.stage} · bộ ${p.trangSinh.triadLabel} · nhóm cung ${p.trangSinh.groupLabel} (${p.trangSinh.members.map((m) => `${m.palace}=${m.stage}`).join(", ")})`);
  if (p.trietTuan.triet || p.trietTuan.tuan) L.push(`- Án ngữ: ${[p.trietTuan.triet ? "Triệt" : "", p.trietTuan.tuan ? "Tuần" : ""].filter(Boolean).join(" + ")}`);
  if (p.selfMutagens.length) L.push(`- Tự hóa: ${p.selfMutagens.map((m) => `Tự Hóa ${m}`).join(", ")}`);
  L.push(
    `- Phi hóa đi ra (can ${p.stem}): ${p.phiHoaOut.map((o) => `Hóa ${o.key} ${o.star} → ${o.isSelf ? "tự hóa (trong cung)" : `${o.targetPalace ?? "?"}${o.targetBranch ? ` (${o.targetBranch})` : ""}`}`).join("; ")}`,
  );
  if (p.phiHoaIn.length) L.push(`- Hóa giai đoạn đáp vào cung này: ${p.phiHoaIn.map((i) => `Hóa ${i.key} (${i.star})`).join(", ")}`);
  if (p.yearly?.yearlyMutagens.length) L.push(`- Hóa lưu: ${p.yearly.yearlyMutagens.map((m) => `Hóa ${m.key} (${m.star})`).join(", ")}`);
  if (p.yearly?.luuSao.length) L.push(`- Sao lưu: ${p.yearly.luuSao.map((n) => `Lưu ${n}`).join(", ")}`);
  L.push(`- Tam phương tứ chính: ${p.tamPhuongTuChinh.map((t) => `${t.role} ${t.palace} (${t.branch})`).join("; ")}`);
  const origin = originOf(p.name);
  // Nghĩa gốc + chiều đời sống là kiến thức chung của cung (như nhau ở mọi lá số): chỉ in ở mức full (get_palace, llm.md).
  if (level === "full" && origin) L.push(`- Nghĩa gốc: ${origin}`);
  if (level === "full" && p.dimensions.length) L.push(`- Chiều đời sống (mục [cách đọc hiện đại] là phần mở rộng ngoài nghĩa gốc): ${p.dimensions.map((d) => `${d.name}${d.modern ? " [cách đọc hiện đại]" : ""}${d.note ? ` (${d.note})` : ""}`).join("; ")}`);
  if (p.clusters.length) L.push(`- Cụm sao: ${p.clusters.map((c) => `${c.name} [${c.stars.join(" + ")}]`).join("; ")}`);
  if (p.axis) L.push(`- Trục đối: ${p.axis.name} (${p.axis.selfPalace} ⇄ ${p.axis.oppositePalace})`);
  if (p.triangle) L.push(`- Vòng tam hợp: ${p.triangle.name} (${p.triangle.palaces.join(" – ")})`);
  if (p.specialPatterns.length || p.cachCuc.length) L.push(`- Tổng hợp cách cục (tóm tắt, mỗi cách một trạng thái cuối): ${summaryLine({ dacCach: p.cachSummary.dacCach.length, phanViKyCach: p.cachSummary.phanViKyCach.length, phaCach: p.cachSummary.phaCach.length, dacCachBiPha: p.cachSummary.dacCachBiPha.length, dacBiet: p.cachSummary.dacBiet.length, cach: p.cachSummary.cach.length })}`);
  if (level !== "full" && (p.specialPatterns.length || p.cachCuc.length)) {
    // get_chart: chỉ tên + loại (đủ 12 cung không vượt giới hạn của agent); căn cứ "vì sao thành cách" + lý do xếp loại ở get_palace.
    const all = [
      ...p.specialPatterns.map((s) => `${s.name} ${cachTag(s.cachType, s.tier)}${s.merged?.length ? ` (gồm cả: ${s.merged.join("; ")})` : ""}`),
      ...p.cachCuc.map((c) => `${c.label || c.name} ${cachTag(c.cachType, c.tier)}${c.merged?.length ? ` (gồm cả: ${c.merged.join("; ")})` : ""}`),
    ];
    L.push(`- Cách cục (căn cứ chi tiết: get_palace): ${all.join("; ")}`);
  }
  if (level === "full" && p.specialPatterns.length) L.push(`- Cách cục đặc biệt: ${p.specialPatterns.map((s) => `${s.name} ${cachTag(s.cachType, s.tier)}${s.merged?.length ? ` (gồm cả: ${s.merged.join("; ")})` : ""} — vì sao thành cách: ${(s.evidenceLines ?? [s.evidence]).join("; ")}${s.lyDoLoai ? `. Lý do xếp loại: ${s.lyDoLoai}` : ""}`).join(" | ")}`);
  if (level === "full" && p.cachCuc.length) L.push(`- Cách cục khớp: ${p.cachCuc.map((c) => `${c.label || c.name} ${cachTag(c.cachType, c.tier)}${c.merged?.length ? ` (gồm cả: ${c.merged.join("; ")})` : ""}${c.evidence.length ? ` — vì sao thành cách: ${c.evidence.join("; ")}` : ""}${c.lyDoLoai ? `. Lý do xếp loại: ${c.lyDoLoai}` : ""}${c.outcomeSummary ? `. ${c.outcomeSummary}` : ""}`).join(" | ")}`);
  L.push("");

  if (level === "full") {
    const k = p.knowledge;
    if (k?.palaceInfo) {
      L.push(`${h2} Cung ${p.name} là gì`, "", `- Bản chất: ${k.palaceInfo.essence}`, `- Đời thường: ${k.palaceInfo.domain}`, `- Tâm lý: ${k.palaceInfo.psychological}`, `- Nghiệp duyên: ${k.palaceInfo.spiritual}`, "");
    }
    if (k?.branchInfo) {
      L.push(`${h2} Chi ${p.branch}`, "", `${k.branchInfo.archetype} — ${k.branchInfo.tendencies}`, "");
    }
    const ts = k?.trangSinh;
    if (ts && (ts.star || ts.triadReading.general || ts.triadReading.byGroup)) {
      L.push(`${h2} Vòng Tràng Sinh: ${ts.stage}${ts.isBody ? " (cung Thân)" : ""}`, "");
      if (ts.star) {
        L.push(`- **${ts.star.title}** — ${ts.star.essence}`, `- Mô tả: ${ts.star.description}`);
        for (const n of ts.star.palaceNotes) L.push(`- Khi ở cung ${n.palace}: ${n.note}`);
      }
      L.push(`- Bộ tam hợp ${ts.triadLabel} trong lá số này: ${ts.members.map((m) => `${m.palaceName} (${m.branch}) = ${m.stage}`).join("; ")}`);
      const g = ts.triadReading.general;
      if (g && first(`ts:${ts.triad}|chung`)) L.push(`- Bộ ${g.title} (bản chung): ${g.essence} ${g.description}`);
      const b = ts.triadReading.byGroup;
      if (b && first(`ts:${ts.triad}|${ts.group}`)) {
        L.push(`- ${b.title} (nhóm cung ${ts.groupLabel}): ${b.essence} ${b.description}${b.lightSide ? ` Thuận: ${b.lightSide}` : ""}${b.shadowSide ? ` Nghịch: ${b.shadowSide}` : ""}`);
      }
      L.push("");
    }
    if (p.isBody && k?.than) {
      const th = k.than;
      L.push(`${h2} Cung này chứa Thân${th.thanCuMenh ? " (Thân cư Mệnh)" : ""}`, "");
      if (th.reading && first(`than:${th.palaceName}`)) {
        L.push(`- **${th.reading.title}** — ${th.reading.essence}`, `- Mô tả: ${th.reading.description}`);
        if (th.reading.lightSide) L.push(`- Thuận: ${th.reading.lightSide}`);
        if (th.reading.shadowSide) L.push(`- Nghịch: ${th.reading.shadowSide}`);
      } else L.push(`- Xét thêm phần Thân bên cạnh vai trò vốn có của cung (xem mục Cung Thân của lá số).`);
      L.push("");
    }
    if (p.isLaiNhan && k?.laiNhan?.reading && first(`lai-nhan:${k.laiNhan.name}`)) {
      const r = k.laiNhan.reading;
      L.push(`${h2} Cung này là Lai Nhân cung`, "", `- ${r.essence}`, `- Mô tả: ${r.description}`, `- Thuận: ${r.light_side}`, `- Nghịch: ${r.shadow_side}`, "");
    }
    const starInfo = [...(k?.stars.major ?? []), ...(k?.stars.minor ?? []), ...(k?.stars.adjective ?? [])].filter((s) => s.info);
    if (starInfo.length) {
      L.push(`${h2} Sao trong cung`, "");
      for (const s of starInfo) {
        const i = s.info!;
        L.push(`- **${s.name}** (${i.archetype}): ${i.description}${i.light_side ? ` Thuận: ${i.light_side}` : ""}${i.shadow_side ? ` Nghịch: ${i.shadow_side}` : ""}${s.brightness ? ` Độ sáng ${s.brightnessLabel ?? ""}: ${s.brightness.description}` : ""}`);
      }
      L.push("");
    }
    if (k?.phiHoaOut.some((o) => o.emitMeaning || o.selfMeaning)) {
      L.push(`${h2} Ý nghĩa phi hóa đi ra`, "");
      for (const o of k.phiHoaOut) {
        const m = o.isSelf ? o.selfMeaning : o.emitMeaning;
        if (m) L.push(`- Hóa ${mutagenLabel(o.key)} (${o.starName}): ${m}`);
      }
      L.push("");
    }
    if (k?.phiHoaIn.some((i) => i.receiveMeaning)) {
      L.push(`${h2} Ý nghĩa Hóa đáp vào`, "");
      for (const i of k.phiHoaIn) if (i.receiveMeaning) L.push(`- Hóa ${mutagenLabel(i.key)} (${i.starName}${i.sourcePalaceName ? `, từ ${i.sourcePalaceName}` : ""}): ${i.receiveMeaning}`);
      L.push("");
    }
    const L3 = "#".repeat(depth + 2);
    for (const c of p.clusters) {
      if (!first(`cl:${c.id}`)) { L.push(`${h2} Cụm sao: ${c.name} (văn xuôi ở cung đã nêu trước)`, ""); continue; }
      L.push(`${h2} Cụm sao: ${c.name}`, "", ...layersMd(c.layers, L3, prose.layers));
      if (c.questions.length) L.push(...c.questions.map((q) => `- Câu hỏi: ${q}`), "");
    }
    if (p.axis && first(`ax:${p.axis.id}`)) L.push(`${h2} Trục đối: ${p.axis.name}`, "", ...layersMd(p.axis.layers, L3, prose.layers));
    if (p.triangle && first(`tr:${p.triangle.id}`)) L.push(`${h2} Vòng tam hợp: ${p.triangle.name}`, "", ...layersMd(p.triangle.layers, L3, prose.layers));
    for (const s of p.specialPatterns) {
      const proof = [`Vì sao thành cách: ${(s.evidenceLines ?? [s.evidence]).join("; ")}`, ...(s.lyDoLoai ? [`Lý do xếp loại: ${s.lyDoLoai}`] : [])];
      const spHead = `${h2} Cách cục đặc biệt: ${s.name} ${cachTag(s.cachType, s.tier)}`;
      if (!first(`sp:${s.id}`)) { L.push(spHead, "", ...proof, ""); continue; }
      L.push(spHead, "", ...proof, "", ...layersMd(s.layers, L3, prose.layers));
    }
    for (const c of p.cachCuc) {
      if (!first(`cc:${c.name}`)) continue; // đã mô tả ở cung trước; tên vẫn nằm trong danh sách "Cách cục khớp" phía trên
      L.push(`${h2} Cách cục: ${c.label || c.name} ${cachTag(c.cachType, c.tier)}`, "");
      if (c.merged?.length) L.push(`Gồm cả: ${c.merged.join("; ")}`, "");
      if (c.evidence.length) L.push(`Vì sao thành cách: ${c.evidence.join("; ")}`, "");
      if (c.lyDoLoai) L.push(`Lý do xếp loại: ${c.lyDoLoai}`, "");
      L.push(c.description, "");
      if (c.lightSide) L.push(`- Thuận: ${c.lightSide}`);
      if (c.shadowSide) L.push(`- Nghịch: ${c.shadowSide}`);
      if (c.lightSide || c.shadowSide) L.push("");
    }
    if (p.questions.length) L.push(`${h2} Câu hỏi để tự quan sát`, "", ...p.questions.map((q) => `- ${q}`), "");
  }
  return L.join("\n");
}

function renderChartMarkdown(j: ChartExportJson, level: ExportLevel): string {
  const L: string[] = [];
  const b = j.birth;
  L.push(`# Lá số Tử Vi Đẩu Số — ${b.name}`, "", `> ${j.frameStatement}`, "");
  L.push("## Thông tin sinh", "");
  L.push(`- Họ tên / biệt danh: ${b.name}`, `- Giới tính: ${b.gender}`);
  L.push(`- Ngày sinh nhập (${b.calendar}): ${b.inputDate}${b.isLeapMonth ? " (tháng nhuận)" : ""}`);
  L.push(`- Giờ sinh: ${b.time}${b.timeRange ? ` (${b.timeRange})` : ""}`);
  if (b.birthPlace) L.push(`- Nơi sinh: ${b.birthPlace}`);
  L.push(`- Dương lịch: ${b.solarDate} · Âm lịch: ${b.lunarDate}`, `- Can chi: ${b.chineseDate}`, `- Con giáp: ${b.zodiac} · Cung hoàng đạo: ${b.sign}`);
  if (b.nonDefaultOptions.length) L.push(`- Tuỳ chọn an sao khác mặc định: ${b.nonDefaultOptions.join(", ")}`);
  L.push("");

  if (j.frame) {
    const f = j.frame;
    L.push("## Khung lá số", "");
    L.push(`- Năm Hoa Giáp: ${f.hoaGiapYear} · ${f.amDuongGioiTinh} (${f.amDuongNghichLy ? "nghịch lý" : "thuận lý"})`);
    L.push(`- Mệnh nạp âm: ${f.menhNapAm} (hành ${f.menhNapAmElement}) · Cục: ${f.cuc} · ${f.menhCucRelation}`);
    L.push(`- Cung Mệnh: ${f.soulBranch} · cung Thân: ${f.bodyBranch} (${f.thanCuMenh ? "Thân cư Mệnh" : `Thân cư ${f.thanPalaceName ?? "?"}`})`);
    L.push(`- Mệnh chủ: ${f.menhChu} · Thân chủ: ${f.thanChu}`);
    L.push(`- Sao Mệnh: ${f.soulStar} · Sao Thân: ${f.bodyStar}`);
    if (f.laiNhan) L.push(`- Lai Nhân cung: ${f.laiNhan.name} (${f.laiNhan.branch}) — can ${f.laiNhan.stem} trùng can năm sinh. Phái Phi tinh đọc đây là \"vì đâu mà đến\": chủ đề đời này hay xoay quanh (tham chiếu, không phải lời phán)`);
    if (f.laiNhan?.reading) L.push(`  - ${f.laiNhan.reading.essence} ${f.laiNhan.reading.description}`, `  - Thuận: ${f.laiNhan.reading.light_side}`, `  - Nghịch: ${f.laiNhan.reading.shadow_side}`);
    L.push("");
  }
  if (j.trietTuan.triet.length || j.trietTuan.tuan.length) {
    L.push(`- Triệt án ngữ: ${j.trietTuan.triet.join(" + ") || "không"} · Tuần án ngữ: ${j.trietTuan.tuan.join(" + ") || "không"}`, "");
  }

  L.push(`## Giai đoạn đang xem`, "", renderPeriod(j.period), "");

  const hl = j.highlights;
  L.push("## Điểm nhấn toàn lá số", "");
  L.push(`- Thái Tuế tại: ${hl.thaiTueBranch ?? "—"} · La Võng: ${hl.laVongBranches.join(", ") || "—"} · Triệt: ${hl.trietBranches.join(", ") || "—"} · Tuần: ${hl.tuanBranches.join(", ") || "—"}`);
  if (hl.topPatterns.length) L.push(`- Cách cục nổi bật: ${hl.topPatterns.map((p) => `${p.name} — ${p.evidence}`).join("; ")}`);
  L.push("");

  const cs = j.cachCucSummary;
  L.push("## Cách cục toàn lá số", "");
  L.push("Loại (mỗi cách chỉ ghi một lần, theo trạng thái cuối): Đắc cách (kỳ cách) · Phản vi kỳ cách (xấu hóa tốt) · Phá cách (cách bị phá) · Đắc cách hạn chế (đắc cách gặp Tuần/Triệt án ngữ: nền đẹp vẫn còn, phần tốt ra chậm hoặc kín hơn) · Cách (chiều thuận nghịch tùy sao hội). Tier: kinh điển (cổ thư nêu, hiện trên lá số) · phối hợp phụ (chỉ ở trang cung).", "");
  L.push("### Tóm tắt", "", `- Tổng (đúng số trên các badge ×N của lá số): ${summaryLine(cs.totals)}`, "", "### Danh sách theo cung", "");
  for (const b of cs.byPalace) {
    const groups = (
      [
        ["Đắc cách", b.dacCach],
        ["Phản vi kỳ cách", b.phanViKyCach],
        ["Phá cách", b.phaCach],
        ["Đắc cách hạn chế", b.dacCachBiPha],
        ["Cách đặc biệt", b.dacBiet],
        ["Cách", b.cach],
      ] as const
    ).filter(([, names]) => names.length);
    if (!groups.length) continue;
    L.push(`- ${b.palace} (${b.branch}): ${groups.map(([label, names]) => `${label}: ${names.join(", ")}`).join(" · ")}`);
  }
  L.push("");

  if (j.trangSinhTriads.length) {
    L.push("## Vòng Tràng Sinh — bốn bộ tam hợp", "", "12 sao Tràng Sinh an theo Cục, chia 4 bộ tam hợp; mỗi bộ rơi vào một nhóm cung. Đọc như thế lên xuống (khởi, thịnh, thu, ẩn) của vùng đời sống, không phải tuổi thọ hay tiên đoán.", "");
    for (const t of j.trangSinhTriads) {
      L.push(`- Nhóm cung ${t.groupLabel} ← bộ ${t.triadLabel}: ${t.members.map((m) => `${m.palaceName} (${m.branch}) = ${m.stage}`).join("; ")}${t.reading ? ` — ${t.reading.title}: ${t.reading.essence}` : ""}`);
    }
    L.push("");
  }

  if (j.than) {
    const th = j.than;
    L.push("## Cung Thân", "", BODY_GUIDE, "");
    L.push(`- ${th.thanCuMenh ? "Thân cư Mệnh — Mệnh Thân đồng cung, tiền vận và hậu vận cùng một gốc" : `Thân cư ${th.palaceName} (chi ${th.branch})`}${th.periodPalaceName && th.periodPalaceName !== th.palaceName ? ` · trong giai đoạn đang xem mang tên ${th.periodPalaceName}` : ""}`);
    const sl = (a: BodyPack["major"]) => (a.length ? a.map((s) => `${s.name}${s.brightness ? ` (${s.brightness})` : ""}${s.mutagen ? ` [Hóa ${s.mutagen}]` : ""}`).join("; ") : "không có chính tinh");
    L.push(`- Sao tại cung Thân: ${sl(th.major)}${th.minor.length ? ` · phụ tinh: ${th.minor.join(", ")}` : ""}`);
    for (const r of th.related) L.push(`- ${r.role[0].toUpperCase()}${r.role.slice(1)} ${r.palaceName} (${r.branch}): ${sl(r.major)}`);
    if (th.trangSinhStage) L.push(`- Tràng Sinh tại cung Thân: ${th.trangSinhStage}`);
    if (th.reading) L.push(`- **${th.reading.title}** — ${th.reading.essence}`, `- Mô tả: ${th.reading.description}`, ...(th.reading.lightSide ? [`- Thuận: ${th.reading.lightSide}`] : []), ...(th.reading.shadowSide ? [`- Nghịch: ${th.reading.shadowSide}`] : []));
    L.push("");
  }

  L.push("## Luận giải chung — 4 khía cạnh và 3 bài (Cung Thân, Mệnh – Tài – Quan, Mệnh – Tật Ách – Thân)", "");
  for (const d of j.domains) {
    L.push(`- ${d.label}: cung ${d.palaces.join(" · ")}${d.phiHoaInScope.length ? ` · Hóa rơi vào: ${d.phiHoaInScope.map((p) => `Hóa ${p.key} ${p.star}→${p.palace ?? "?"}`).join(", ")}` : ""}`);
    if (d.cachCuc.length) {
      // Gọn: các loại có chiều (đắc / phản vi / phá / hạn chế / đặc biệt) ghi tên + cung; "Cách" trung tính chỉ ghi tên (cung xem Danh sách theo cung).
      const byType = SUMMARY_ORDER.map((o) => ({ label: o.label, items: d.cachCuc.filter((c) => c.type === o.label) })).filter((g) => g.items.length);
      L.push(`  - Cách cục: ${byType.map((g) => `${g.label}: ${g.items.map((c) => (g.label === CACH_TYPE_LABEL.cach ? c.name : `${c.name} (${c.palaces.join(", ")})`)).join("; ")}`).join(" · ")}`);
    }
  }
  L.push("");

  L.push("## Mười hai cung", "");
  if (level === "full") L.push("Văn xuôi diễn giải chọn tầng Truyền thống (mặc định); cụm sao / cách cục lặp ở nhiều cung chỉ mô tả ở lần đầu. Dùng tool get_palace (MCP) để lấy đủ ba tầng cho từng cung.", "");
  const prose: ProseOpts = { layers: ["truyenthong"], seen: new Set() };
  for (const p of j.palaces) L.push(renderPalace(p, level, 3, prose));

  L.push("---", "", "Nguồn: Tử Vi Đẩu Số Việt (iztro + kiến thức biên soạn). Dữ liệu tính tự động; phần diễn giải là gợi ý quan sát, không phải tiên đoán.");
  return L.join("\n");
}
