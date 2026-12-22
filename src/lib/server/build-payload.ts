/**
 * Server-side payload + cacheKey derivation.
 *
 * Why: previously client constructed full LLM payload (stars, brightness,
 * tam phương tứ chính, dimensions, etc.) and server trusted it. Attacker could
 * tweak fields → prompt injection persisted into cache. NOW: client sends only
 * thin params + chartId; server reads chart from DB, runs iztro, builds payload.
 * Single source of truth = chart row in DB.
 */

import {
  computeAstrolabe,
  resolvePeriod,
  resolvePhiHoa,
  resolveSelfMutagens,
  getPalaceRings,
  branchIndex,
  TIME_BRANCHES,
  type PeriodKind,
  type PeriodInfo,
  type Astrolabe,
} from "@/lib/iztro-service";
import { resolveBranchRelations } from "@/lib/branch-relations";
import { compose } from "@/lib/interpretation/composer";
import {
  gatherDomainContext,
  gatherChartHighlights,
  type OverviewDomain,
} from "@/lib/interpretation/overview";
import { dimensionsOf } from "@/lib/palace-meanings";
import { elementOf } from "@/lib/star-elements";
import type {
  LLMRequestPayload,
  OverviewLLMPayload,
  StarLLMPayload,
  PartnerRelation,
  TptcPalaceInfo,
} from "@/lib/interpretation/llm-prompt";
import type { Frame, Layer } from "@/lib/interpretation/types";
import type { ChartRow } from "@/lib/actions/chart";
import { mutagenToKey } from "@/lib/iztro-service";
import { PALACE_GROUPS, TRANG_SINH_TRIADS, trangSinhAt, trangSinhTriadsOfChart } from "@/lib/trang-sinh";

const tsMembers = (m: { palaceName: string; branch: string; stage: string }[]) => m.map((x) => `${x.palaceName}(${x.branch})=${x.stage}`);

const VALID_FRAMES: Frame[] = ["lesson", "nature"];
const VALID_LAYERS: Layer[] = ["truyenthong", "tamly", "tamlinh"];
const VALID_PERIOD_KINDS: PeriodKind[] = ["natal", "decadal", "yearly", "ageYearly"];
const VALID_SCOPES = [
  "palace",
  "palace-synthesis",
  "overview",
  "overview-synthesis",
  "chart-frame-synthesis",
  "period-synthesis",
  "star",
] as const;
const VALID_STAR_TYPES = ["major", "minor", "adjective", "ring"] as const;

export type ScopeKind = typeof VALID_SCOPES[number];
export type StarType = typeof VALID_STAR_TYPES[number];

export interface ThinClientParams {
  scope: string;
  layer: string;
  frame: string;
  periodKind?: string;
  refYear?: number;
  // palace + star
  branch?: string;
  // overview
  domain?: string;
  // star
  starName?: string;
  starType?: string;
  ringName?: string;
}

export interface ValidatedParams {
  scope: ScopeKind;
  layer: Layer;
  frame: Frame;
  periodKind: PeriodKind;
  refYear: number;
  branch?: string;
  domain?: OverviewDomain;
  starName?: string;
  starType?: StarType;
  ringName?: string;
}

const VALID_BRANCHES = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];
const VALID_DOMAINS: OverviewDomain[] = ["spiritual", "social", "career-family", "legacy", "body", "menh-tai-quan", "menh-tat-than"];

export function validateParams(p: ThinClientParams): { ok: true; params: ValidatedParams } | { ok: false; error: string } {
  if (!VALID_SCOPES.includes(p.scope as ScopeKind)) return { ok: false, error: "Invalid scope" };
  if (!VALID_LAYERS.includes(p.layer as Layer)) return { ok: false, error: "Invalid layer" };
  if (!VALID_FRAMES.includes(p.frame as Frame)) return { ok: false, error: "Invalid frame" };

  const periodKind = (p.periodKind ?? "natal") as PeriodKind;
  if (!VALID_PERIOD_KINDS.includes(periodKind)) return { ok: false, error: "Invalid periodKind" };
  const refYear = p.refYear ?? new Date().getFullYear();
  if (!Number.isInteger(refYear) || refYear < 1900 || refYear > 2200) {
    return { ok: false, error: "Invalid refYear" };
  }

  const scope = p.scope as ScopeKind;
  const validated: ValidatedParams = {
    scope, layer: p.layer as Layer, frame: p.frame as Frame, periodKind, refYear,
  };

  if (scope === "palace" || scope === "palace-synthesis" || scope === "star") {
    if (!p.branch || !VALID_BRANCHES.includes(p.branch)) return { ok: false, error: "Invalid branch" };
    validated.branch = p.branch;
  }
  if (scope === "overview" || scope === "overview-synthesis") {
    if (!p.domain || !VALID_DOMAINS.includes(p.domain as OverviewDomain)) return { ok: false, error: "Invalid domain" };
    validated.domain = p.domain as OverviewDomain;
  }
  if (scope === "star") {
    if (!p.starName || typeof p.starName !== "string" || p.starName.length > 50) return { ok: false, error: "Invalid starName" };
    if (!p.starType || !VALID_STAR_TYPES.includes(p.starType as StarType)) return { ok: false, error: "Invalid starType" };
    validated.starName = p.starName;
    validated.starType = p.starType as StarType;
    validated.ringName = p.ringName && p.ringName.length <= 50 ? p.ringName : undefined;
  }

  return { ok: true, params: validated };
}

function refDateForPeriod(periodKind: PeriodKind, refYear: number): Date {
  if (periodKind === "natal") return new Date();
  return new Date(`${refYear}-06-15`);
}

function tamPhuongTuChinh(astrolabe: Astrolabe, srcBranch: string) {
  const srcIdx = astrolabe.palaces.findIndex((p) => p.earthlyBranch === srcBranch);
  if (srcIdx < 0) return null;
  return {
    opp: astrolabe.palaces[(srcIdx + 6) % 12],
    trine1: astrolabe.palaces[(srcIdx + 4) % 12],
    trine2: astrolabe.palaces[(srcIdx + 8) % 12],
  };
}

function birthDescriptor(chart: ChartRow) {
  const input = chart.input;
  return {
    name: input.name,
    gender: input.gender === "male" ? "Nam" : "Nữ",
    dateLabel: `${input.calendar === "solar" ? "DL" : "AL"} ${input.date}`,
    timeLabel: TIME_BRANCHES[input.timeIndex]?.label ?? "",
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Cache key — deterministic, server-derived (NOT trusting client)
// ─────────────────────────────────────────────────────────────────────────────
import { PROMPT_VERSION } from "@/lib/llm-cache";

/** Tăng riêng khi chỉ bài Vận hạn đổi dữ liệu, để bài cung / khía cạnh đã lưu của người dùng vẫn mở được. v2: sao lưu + các lớp vận gặp nhau. */
const PERIOD_PROMPT_VERSION = `${PROMPT_VERSION}+van-han-2`;

export function buildCacheKey(params: ValidatedParams, chartId: string, periodLabel: string): string {
  const periodKey = `${params.periodKind}:${periodLabel}`;
  if (params.scope === "palace") {
    return [PROMPT_VERSION, chartId, "palace", params.frame, params.layer, params.branch ?? "", "", periodKey].join("|");
  }
  if (params.scope === "palace-synthesis") {
    return [PROMPT_VERSION, chartId, "palace-synthesis", params.frame, params.layer, params.branch ?? "", "", periodKey].join("|");
  }
  if (params.scope === "overview-synthesis") {
    return [PROMPT_VERSION, chartId, "overview-synthesis", params.frame, params.layer, "", params.domain ?? "", periodKey].join("|");
  }
  if (params.scope === "chart-frame-synthesis") {
    return [PROMPT_VERSION, chartId, "chart-frame-synthesis", params.frame, params.layer, "", "", periodKey].join("|");
  }
  if (params.scope === "period-synthesis") {
    return [PERIOD_PROMPT_VERSION, chartId, "period-synthesis", params.frame, params.layer, "", "", periodKey].join("|");
  }
  if (params.scope === "overview") {
    return [PROMPT_VERSION, chartId, "overview", params.frame, params.layer, "", params.domain ?? "", periodKey].join("|");
  }
  // star — emulate client's previous keying
  const starLayer = params.starType === "ring" ? "star:ring" : `star:${params.starType}`;
  const starDomain = params.starType === "ring" && params.ringName
    ? `${params.ringName}:${params.starName}`
    : (params.starName ?? "");
  return [PROMPT_VERSION, chartId, "palace", params.frame, starLayer, params.branch ?? "", starDomain, periodKey].join("|");
}

// ─────────────────────────────────────────────────────────────────────────────
// Palace payload
// ─────────────────────────────────────────────────────────────────────────────
export function buildPalacePayload(
  chart: ChartRow,
  params: ValidatedParams,
  astrolabe: Astrolabe,
  period: PeriodInfo,
): LLMRequestPayload | null {
  if (!params.branch) return null;
  const palace = astrolabe.palaces.find((p) => p.earthlyBranch === params.branch);
  if (!palace) return null;

  const phiHoa = resolvePhiHoa(astrolabe, period);
  const idx = branchIndex(palace.earthlyBranch);
  const periodPalaceName = period.palaceNamesByBranchIndex[idx] || palace.name;
  const narrative = compose({ astrolabe, palaceBranch: params.branch, period, phiHoa });
  if (!narrative) return null;

  const tptc = tamPhuongTuChinh(astrolabe, params.branch);
  const rel = resolveBranchRelations(params.branch);

  const palaceAt = (b: string) => {
    const i = branchIndex(b);
    return period.palaceNamesByBranchIndex[i] || astrolabe.palaces.find((p) => p.earthlyBranch === b)?.name || b;
  };
  const starsAt = (b: string) => {
    const p = astrolabe.palaces.find((x) => x.earthlyBranch === b);
    if (!p) return undefined;
    return {
      major: p.majorStars.map((s) => ({ name: s.name, brightness: s.brightness || undefined, mutagen: s.mutagen || undefined })),
      minor: p.minorStars.map((s) => ({ name: s.name, brightness: s.brightness || undefined })),
    };
  };
  const tptcInfo = (p: typeof astrolabe.palaces[number]): TptcPalaceInfo => ({
    branch: p.earthlyBranch,
    palace: palaceAt(p.earthlyBranch),
    majorStars: p.majorStars.map((s) => ({ name: s.name, brightness: s.brightness || undefined, mutagen: s.mutagen || undefined })),
    minorStars: p.minorStars.map((s) => ({ name: s.name, brightness: s.brightness || undefined })),
    selfMutagens: resolveSelfMutagens(p),
  });

  const branchContext: LLMRequestPayload["branchContext"] = rel ? {
    archetype: rel.character.archetype,
    tendencies: rel.character.tendencies,
    nhiHop: rel.nhiHop ? {
      partner: rel.nhiHop.partner,
      partnerPalace: palaceAt(rel.nhiHop.partner),
      meaning: rel.nhiHop.meaning,
      partnerStars: starsAt(rel.nhiHop.partner),
    } as PartnerRelation : null,
    lucXung: rel.lucXung ? {
      partner: rel.lucXung.partner,
      partnerPalace: palaceAt(rel.lucXung.partner),
      meaning: rel.lucXung.meaning,
      partnerStars: starsAt(rel.lucXung.partner),
    } as PartnerRelation : null,
    lucHai: rel.lucHai ? {
      partner: rel.lucHai.partner,
      partnerPalace: palaceAt(rel.lucHai.partner),
      meaning: rel.lucHai.meaning,
      partnerStars: starsAt(rel.lucHai.partner),
    } as PartnerRelation : null,
  } : undefined;

  return {
    chartId: chart.id,
    layer: params.layer,
    frame: params.frame,
    palaceName: periodPalaceName,
    palaceBranch: params.branch,
    heavenlyStem: palace.heavenlyStem,
    palaceDimensions: dimensionsOf(periodPalaceName),
    majorStars: palace.majorStars.map((s) => ({
      name: s.name,
      brightness: s.brightness || undefined,
      mutagen: s.mutagen ? mutagenToKey(s.mutagen) ?? undefined : undefined,
      element: elementOf(s.name) ?? undefined,
    })),
    minorStars: palace.minorStars.map((s) => ({
      name: s.name,
      brightness: s.brightness || undefined,
      element: elementOf(s.name) ?? undefined,
    })),
    adjectiveStars: palace.adjectiveStars.map((s: { name: string }) => ({
      name: s.name,
      element: elementOf(s.name) ?? undefined,
    })),
    rings: getPalaceRings(palace),
    trangSinh: (() => {
      const t = trangSinhAt(astrolabe, palace.earthlyBranch);
      return t ? { stage: t.stage, triadLabel: TRANG_SINH_TRIADS[t.triad].label, groupLabel: PALACE_GROUPS[t.group].label, members: tsMembers(t.members) } : null;
    })(),
    branchContext,
    tamPhuongTuChinh: tptc ? {
      trine1: tptcInfo(tptc.trine1),
      trine2: tptcInfo(tptc.trine2),
      opposition: tptcInfo(tptc.opp),
    } : undefined,
    selfMutagens: resolveSelfMutagens(palace),
    detectedPatterns: [
      ...narrative.detectedClusters.map((c) => ({ name: c.name, stars: c.stars })),
      ...narrative.specialPatterns.map((s) => ({ name: s.name, evidence: s.evidence, lyDoLoai: s.lyDoLoai, tier: s.tier, cachType: s.cachType })),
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
    birth: birthDescriptor(chart),
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Overview payload
// ─────────────────────────────────────────────────────────────────────────────
export function buildOverviewPayload(
  chart: ChartRow,
  params: ValidatedParams,
  astrolabe: Astrolabe,
  period: PeriodInfo,
): OverviewLLMPayload | null {
  if (!params.domain) return null;
  const phiHoa = resolvePhiHoa(astrolabe, period);
  const context = gatherDomainContext(astrolabe, period, phiHoa, params.domain);
  const highlights = gatherChartHighlights(astrolabe, period);

  return {
    chartId: chart.id,
    layer: params.layer,
    frame: params.frame,
    domain: params.domain,
    context,
    highlights,
    trangSinhTriads: trangSinhTriadsOfChart(astrolabe).map((t) => ({
      triadLabel: TRANG_SINH_TRIADS[t.triad].label,
      groupLabel: PALACE_GROUPS[t.group].label,
      members: tsMembers(t.members),
    })),
    periodLabel: period.label,
    phiHoaSummary: phiHoa.map((ph) => `${ph.key.toUpperCase()} → ${ph.starName} tại cung ${ph.palaceName ?? "?"}`),
    birth: birthDescriptor(chart),
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Star payload
// ─────────────────────────────────────────────────────────────────────────────
export function buildStarPayload(
  chart: ChartRow,
  params: ValidatedParams,
  astrolabe: Astrolabe,
  period: PeriodInfo,
): StarLLMPayload | null {
  if (!params.branch || !params.starName || !params.starType) return null;
  const palace = astrolabe.palaces.find((p) => p.earthlyBranch === params.branch);
  if (!palace) return null;

  const idx = branchIndex(palace.earthlyBranch);
  const periodPalaceName = period.palaceNamesByBranchIndex[idx] || palace.name;
  const rel = resolveBranchRelations(params.branch);

  // Find the actual star in the chart to validate it exists at this position
  const allStarNames = new Set([
    ...palace.majorStars.map((s) => s.name),
    ...palace.minorStars.map((s) => s.name),
    ...palace.adjectiveStars.map((s: { name: string }) => s.name),
  ]);
  // Ring stars come from getPalaceRings
  const rings = getPalaceRings(palace);
  const ringStarNames = new Set([rings.suiqian12, rings.jiangqian12, rings.boshi12, rings.changsheng12].filter(Boolean));
  const starExistsHere = allStarNames.has(params.starName) || ringStarNames.has(params.starName);
  if (!starExistsHere) return null; // star not at this branch — reject

  // Find star metadata if non-ring
  let brightness: string | undefined;
  let mutagen: string | undefined;
  if (params.starType === "major") {
    const s = palace.majorStars.find((s) => s.name === params.starName);
    brightness = s?.brightness || undefined;
    mutagen = s?.mutagen ? (mutagenToKey(s.mutagen) ?? undefined) : undefined;
  } else if (params.starType === "minor") {
    const s = palace.minorStars.find((s) => s.name === params.starName);
    brightness = s?.brightness || undefined;
  }

  // Co-stars: same palace, exclude focal
  const coStars = {
    major: palace.majorStars
      .filter((s) => s.name !== params.starName)
      .map((s) => ({ name: s.name, brightness: s.brightness || undefined, mutagen: s.mutagen ? mutagenToKey(s.mutagen) ?? undefined : undefined })),
    minor: palace.minorStars
      .filter((s) => s.name !== params.starName)
      .map((s) => ({ name: s.name, brightness: s.brightness || undefined })),
  };

  return {
    chartId: chart.id,
    frame: params.frame,
    layer: params.layer,
    star: {
      name: params.starName,
      type: params.starType,
      brightness,
      mutagen,
      element: elementOf(params.starName) ?? undefined,
      ringName: params.starType === "ring" ? params.ringName : undefined,
    },
    palace: {
      name: periodPalaceName,
      branch: params.branch,
      heavenlyStem: palace.heavenlyStem,
      chiArchetype: rel?.character.archetype ?? "",
      chiTendency: rel?.character.tendencies ?? "",
      chiElement: rel?.character.element ?? "tho",
      dimensions: dimensionsOf(periodPalaceName),
    },
    coStars,
    natalAnchor: {
      soulBranch: astrolabe.earthlyBranchOfSoulPalace ?? "",
      bodyBranch: astrolabe.earthlyBranchOfBodyPalace ?? "",
      fiveElements: String(astrolabe.fiveElementsClass ?? ""),
    },
    periodLabel: period.label,
    birth: birthDescriptor(chart),
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Top-level orchestrator
// ─────────────────────────────────────────────────────────────────────────────
// An sao + tính vận hạn tốn vài chục ms CPU; một trang lá số gửi nhiều request (probe cache từng mục)
// cho cùng lá số + giai đoạn → nhớ kết quả trong isolate. Key gồm cả input nên sửa lá số là key mới.
const DERIVE_CACHE_MAX = 32;
const deriveCache = new Map<string, { astrolabe: ReturnType<typeof computeAstrolabe>; period: ReturnType<typeof resolvePeriod> }>();

export function deriveAstrolabeAndPeriod(chart: ChartRow, params: ValidatedParams) {
  const key = `${JSON.stringify(chart.input)}|${params.periodKind}|${params.refYear ?? ""}`;
  const hit = deriveCache.get(key);
  if (hit) {
    deriveCache.delete(key);
    deriveCache.set(key, hit); // LRU: đẩy lên cuối
    return hit;
  }
  const astrolabe = computeAstrolabe(chart.input);
  const period = resolvePeriod(astrolabe, params.periodKind, refDateForPeriod(params.periodKind, params.refYear));
  const value = { astrolabe, period };
  deriveCache.set(key, value);
  if (deriveCache.size > DERIVE_CACHE_MAX) deriveCache.delete(deriveCache.keys().next().value as string);
  return value;
}
