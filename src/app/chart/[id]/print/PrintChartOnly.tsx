"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  computeAstrolabe,
  resolvePeriod,
  TIME_BRANCHES,
  resolveTrietTuanPairs,
  mutagenToKey,
  type Palace,
  type MutagenKey,
} from "@/lib/iztro-service";
import { buildChartCenterInfo } from "@/lib/chart-center-info";
import type { ChartRow } from "@/lib/actions/chart";
import { PrintToolbar } from "@/components/print/PrintToolbar";

const BRIGHTNESS_SHORT: Record<string, string> = {
  "Miếu": "M", "Vượng": "V", "Đắc": "Đ", "Lợi": "L",
  "Bình": "B", "Hãm": "H", "Bất": "H", "Hạn": "Hạ",
};
const MUTAGEN_VI: Record<MutagenKey, string> = {
  loc: "Lộc", quyen: "Quyền", khoa: "Khoa", ki: "Kỵ",
};

const BRANCH_TO_GRID: Record<string, { row: number; col: number }> = {
  // 4×4 grid: chi map theo cách Tử Vi truyền thống
  // top row L→R: Tỵ Ngọ Mùi Thân
  // right L→R top→bottom: Thân Dậu Tuất Hợi
  // bottom L→R: Hợi Tý Sửu Dần (reversed)
  // left L→R top→bottom: Dần Sửu Tý Hợi… để mạch chi đi quanh viền
  "Tỵ":   { row: 1, col: 1 },
  "Ngọ":  { row: 1, col: 2 },
  "Mùi":  { row: 1, col: 3 },
  "Thân": { row: 1, col: 4 },
  "Dậu":  { row: 2, col: 4 },
  "Tuất": { row: 3, col: 4 },
  "Hợi":  { row: 4, col: 4 },
  "Tý":   { row: 4, col: 3 },
  "Sửu":  { row: 4, col: 2 },
  "Dần":  { row: 4, col: 1 },
  "Mão":  { row: 3, col: 1 },
  "Thìn": { row: 2, col: 1 },
};

function fmtStarLine(s: { name: string; brightness?: string; mutagen?: string }): string {
  const parts = [s.name];
  if (s.brightness) parts.push(`(${BRIGHTNESS_SHORT[s.brightness] ?? s.brightness})`);
  if (s.mutagen) {
    const k = mutagenToKey(s.mutagen);
    if (k) parts.push(`+${MUTAGEN_VI[k]}`);
  }
  return parts.join("");
}

function PalaceCell({ palace, trietTuan }: { palace: Palace; trietTuan: string | null }) {
  const pos = BRANCH_TO_GRID[palace.earthlyBranch];
  if (!pos) return null;
  const major = palace.majorStars.map((s) => fmtStarLine({
    name: String(s.name),
    brightness: (s as { brightness?: string }).brightness,
    mutagen: (s as { mutagen?: string }).mutagen,
  }));
  const minor = palace.minorStars.slice(0, 6).map((s) => fmtStarLine({
    name: String(s.name),
    brightness: (s as { brightness?: string }).brightness,
    mutagen: (s as { mutagen?: string }).mutagen,
  }));
  return (
    <div className="print-palace-cell" style={{ gridColumn: pos.col, gridRow: pos.row }}>
      <div className="branch-label">{palace.earthlyBranch} · {palace.heavenlyStem}</div>
      <div className="palace-name">{palace.name}</div>
      {major.length > 0 && <div className="star-line"><strong>{major.join(" · ")}</strong></div>}
      {minor.length > 0 && <div className="star-line" style={{ color: "#5A554F" }}>{minor.join(" · ")}</div>}
      {trietTuan && <div className="star-line" style={{ color: "#993C1D", marginTop: 4 }}>{trietTuan}</div>}
      {palace.decadal?.range && (
        <div className="star-line" style={{ marginTop: "auto", color: "#5A554F", fontSize: "7.5pt" }}>
          {(palace.decadal.range as [number, number])[0]}-{(palace.decadal.range as [number, number])[1]}t
        </div>
      )}
    </div>
  );
}

export function PrintChartOnly({ chart }: { chart: ChartRow }) {
  const router = useRouter();
  const astrolabe = useMemo(() => computeAstrolabe(chart.input), [chart.input]);
  const period = useMemo(() => resolvePeriod(astrolabe, "natal", new Date()), [astrolabe]);
  const center = useMemo(() => buildChartCenterInfo(astrolabe), [astrolabe]);
  const trietTuan = useMemo(() => resolveTrietTuanPairs(astrolabe), [astrolabe]);

  // Force landscape page when this component mounts
  useEffect(() => {
    document.body.classList.add("print-landscape");
    return () => {
      document.body.classList.remove("print-landscape");
    };
  }, []);

  const triet = trietTuan.triet?.branches ?? null;
  const tuan = trietTuan.tuan?.branches ?? null;
  function trietTuanLabel(branch: string): string | null {
    const tags: string[] = [];
    if (triet && triet.includes(branch)) tags.push(`⊘Triệt`);
    if (tuan && tuan.includes(branch)) tags.push(`⊙Tuần`);
    return tags.length > 0 ? tags.join(" · ") : null;
  }

  const input = chart.input;
  const timeLabel = TIME_BRANCHES[input.timeIndex]?.label ?? "";

  return (
    <>
      <PrintToolbar
        title={`Lá số ${input.name} — In PDF`}
        estimatedPages={1}
        onClose={() => router.push(`/chart/${chart.id}`)}
      />
      <div className="print-page print-page-landscape">
        {/* Header — birth info compact */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "0.6em", paddingBottom: "0.5em", borderBottom: "1px solid #C8B996" }}>
          <div>
            <h1 style={{ fontSize: "20pt", margin: 0 }}>{input.name}</h1>
            <div style={{ fontSize: "10.5pt", color: "#5A554F", marginTop: "0.2em" }}>
              {input.calendar === "solar" ? "DL" : "AL"} {input.date}
              {" · "}{timeLabel}
              {" · "}{input.gender === "male" ? "Nam" : "Nữ"}
              {input.birthPlace && ` · ${input.birthPlace}`}
            </div>
          </div>
          <div style={{ fontSize: "9pt", color: "#5A554F", textAlign: "right" }}>
            {center && (
              <>
                <div>{center.hoaGiapYear} · {center.amDuongGioiTinh}</div>
                <div>{center.menhNapAm} ({center.menhNapAmElement}) · {center.cuc}</div>
              </>
            )}
          </div>
        </div>

        {/* 4×4 chart grid */}
        <div className="print-chart-grid">
          {astrolabe.palaces.map((p) => (
            <PalaceCell key={p.earthlyBranch} palace={p} trietTuan={trietTuanLabel(p.earthlyBranch)} />
          ))}
          {center && (
            <div className="print-chart-center">
              <div className="name">{input.name}</div>
              <div>Mệnh-Cục: <strong>{center.menhCucRelation}</strong></div>
              <div>Thân: {center.thanCuMenh ? "cư Mệnh" : `cư ${center.thanPalaceName}`}</div>
              <div style={{ marginTop: "0.3em" }}>
                Mệnh chủ: <strong>{center.menhChu}</strong>
              </div>
              <div>Thân chủ: <strong>{center.thanChu}</strong></div>
              <div style={{ marginTop: "0.4em", fontSize: "8pt", color: "#5A554F" }}>
                {period.label}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{ marginTop: "0.6em", fontSize: "8.5pt", color: "#5A554F", textAlign: "center", display: "flex", justifyContent: "space-between" }}>
          <span>iztro.solo.engineer</span>
          <span>In: {new Date().toISOString().slice(0, 10)}</span>
        </div>
      </div>
    </>
  );
}
