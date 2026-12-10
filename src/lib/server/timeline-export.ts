/**
 * Dòng vận hạn cho agent (MCP get_timeline): 12 Đại hạn + từng năm trong một khoảng
 * (tuổi âm, can chi, Đại hạn chứa năm đó, Mệnh Lưu niên + phi hóa Lưu niên, Mệnh Tiểu hạn).
 * Giống thanh thời gian ở trang Vận hạn. Chỉ tính toán, không luận giải; cố tình không có lưu nguyệt / lưu nhật.
 */

import { MUTAGEN_LABELS, resolvePeriod, resolvePhiHoa, type Astrolabe, type MutagenKey, type PeriodKind } from "@/lib/iztro-service";
import { deriveAstrolabeAndPeriod, type ValidatedParams } from "@/lib/server/build-payload";
import type { ChartRow } from "@/lib/actions/chart";

export const TIMELINE_MAX_SPAN = 40;

export interface TimelinePhiHoa {
  key: MutagenKey;
  label: string;
  star: string;
  branch: string | null;
  /** Tên cung theo kỳ đó (vd Mệnh Lưu niên) — có thể khác tên gốc. */
  palace: string | null;
  natalPalace: string | null;
}

export interface TimelineDecade {
  branch: string;
  natalPalace: string;
  ageRange: [number, number];
  yearRange: [number, number];
  stem: string | null;
  phiHoa: TimelinePhiHoa[];
  current: boolean;
}

export interface TimelineYear {
  year: number;
  canChi: string;
  /** Tuổi âm (tuổi mụ) trong năm đó. */
  age: number;
  decade: { branch: string; natalPalace: string; ageRange: [number, number] } | null;
  yearly: { stem: string | null; menhBranch: string | null; menhNatalPalace: string | null; phiHoa: TimelinePhiHoa[] };
  ageYearly: { menhBranch: string | null; menhNatalPalace: string | null };
}

export interface TimelineExport {
  json: { thisYear: number; fromYear: number; toYear: number; decades: TimelineDecade[]; years: TimelineYear[] };
  markdown: string;
}

const refDate = (year: number) => new Date(`${year}-06-15`);

function natalNameAt(astrolabe: Astrolabe, branch: string | null): string | null {
  if (!branch) return null;
  return astrolabe.palaces.find((p) => p.earthlyBranch === branch)?.name ?? null;
}

function phiHoaOf(astrolabe: Astrolabe, kind: PeriodKind, year: number): TimelinePhiHoa[] {
  const period = resolvePeriod(astrolabe, kind, refDate(year));
  return resolvePhiHoa(astrolabe, period).map((h) => ({
    key: h.key,
    label: MUTAGEN_LABELS[h.key] ?? h.key,
    star: h.starName,
    branch: h.branch,
    palace: h.palaceName,
    natalPalace: natalNameAt(astrolabe, h.branch),
  }));
}

/** Tuổi âm của năm dương `year` (iztro tính theo năm âm lịch, giữa năm nên không lệch Tết). */
function nominalAge(astrolabe: Astrolabe, year: number): number {
  return Number(astrolabe.horoscope(refDate(year)).age.nominalAge);
}

export function timelineAge(astrolabe: Astrolabe, year: number): number {
  return nominalAge(astrolabe, year);
}

export function decadeOfAge(astrolabe: Astrolabe, age: number): { branch: string; natalPalace: string; ageRange: [number, number] } | null {
  for (const p of astrolabe.palaces) {
    const r = p.decadal?.range as [number, number] | undefined;
    if (r && age >= r[0] && age <= r[1]) return { branch: String(p.earthlyBranch), natalPalace: String(p.name), ageRange: [r[0], r[1]] };
  }
  return null;
}

export function exportTimeline(chart: ChartRow, opts: { fromYear: number; toYear: number; thisYear?: number }): TimelineExport {
  const thisYear = opts.thisYear ?? new Date().getFullYear();
  const { astrolabe } = deriveAstrolabeAndPeriod(chart, { periodKind: "natal", refYear: thisYear } as ValidatedParams);
  // Năm dương ứng với tuổi âm 1 (= năm âm lịch sinh).
  const birthLunarYear = thisYear - nominalAge(astrolabe, thisYear) + 1;
  const thisAge = thisYear - birthLunarYear + 1;

  const decades: TimelineDecade[] = astrolabe.palaces
    .flatMap((p) => {
      const r = p.decadal?.range as [number, number] | undefined;
      if (!r) return [];
      const yearRange: [number, number] = [birthLunarYear + r[0] - 1, birthLunarYear + r[1] - 1];
      return [{
        branch: String(p.earthlyBranch),
        natalPalace: String(p.name),
        ageRange: [r[0], r[1]] as [number, number],
        yearRange,
        stem: (p.decadal?.heavenlyStem as string | undefined) ?? null,
        phiHoa: phiHoaOf(astrolabe, "decadal", yearRange[0]),
        current: thisAge >= r[0] && thisAge <= r[1],
      }];
    })
    .sort((a, b) => a.ageRange[0] - b.ageRange[0]);

  const years: TimelineYear[] = [];
  for (let y = opts.fromYear; y <= opts.toYear; y++) {
    const h = astrolabe.horoscope(refDate(y));
    const age = Number(h.age.nominalAge);
    const yb = h.yearly.earthlyBranch as string | undefined;
    const ab = h.age.earthlyBranch as string | undefined;
    years.push({
      year: y,
      canChi: `${h.yearly.heavenlyStem} ${h.yearly.earthlyBranch}`,
      age,
      decade: decadeOfAge(astrolabe, age),
      yearly: {
        stem: (h.yearly.heavenlyStem as string | undefined) ?? null,
        menhBranch: yb ?? null,
        menhNatalPalace: natalNameAt(astrolabe, yb ?? null),
        phiHoa: phiHoaOf(astrolabe, "yearly", y),
      },
      ageYearly: { menhBranch: ab ?? null, menhNatalPalace: natalNameAt(astrolabe, ab ?? null) },
    });
  }

  const fmtHoa = (list: TimelinePhiHoa[]) =>
    list
      .map((h) => `Hóa ${h.label} ${h.star} → ${h.palace ?? "?"}${h.branch ? ` (${h.branch}${h.natalPalace && h.natalPalace !== h.palace ? `, gốc ${h.natalPalace}` : ""})` : ""}`)
      .join("; ");

  const md: string[] = [
    `# ${chart.name} — Dòng vận hạn`,
    "",
    "> Mốc thời gian để đọc xu hướng theo nhân quả, không phải lịch sự kiện. Chi tiết một kỳ: get_period (decadal / yearly / ageYearly + refYear).",
    "",
    `- Năm hiện tại: ${thisYear} · tuổi âm ${thisAge} · năm âm lịch sinh ${birthLunarYear}`,
    "",
    "## 12 Đại hạn",
    "",
  ];
  for (const d of decades) {
    md.push(
      `- ${d.ageRange[0]}–${d.ageRange[1]} tuổi (${d.yearRange[0]}–${d.yearRange[1]}) · cung ${d.natalPalace} (${d.branch})${d.stem ? ` · can ${d.stem}` : ""}${d.current ? " · ĐANG CHẠY" : ""}`,
      `  - Phi hóa Đại hạn: ${fmtHoa(d.phiHoa) || "—"}`,
    );
  }
  md.push("", `## Từng năm ${opts.fromYear}–${opts.toYear}`, "");
  for (const y of years) {
    md.push(
      `- ${y.year} (${y.canChi}) · tuổi âm ${y.age}${y.year === thisYear ? " · NĂM NAY" : ""}`,
      `  - Đại hạn: ${y.decade ? `${y.decade.ageRange[0]}–${y.decade.ageRange[1]}, cung ${y.decade.natalPalace} (${y.decade.branch})` : "chưa vào Đại hạn"}`,
      `  - Lưu niên: Mệnh tại ${y.yearly.menhBranch ?? "?"}${y.yearly.menhNatalPalace ? ` (gốc ${y.yearly.menhNatalPalace})` : ""} · phi hóa: ${fmtHoa(y.yearly.phiHoa) || "—"}`,
      `  - Tiểu hạn: Mệnh tại ${y.ageYearly.menhBranch ?? "?"}${y.ageYearly.menhNatalPalace ? ` (gốc ${y.ageYearly.menhNatalPalace})` : ""}`,
    );
  }

  return { json: { thisYear, fromYear: opts.fromYear, toYear: opts.toYear, decades, years }, markdown: md.join("\n") };
}
