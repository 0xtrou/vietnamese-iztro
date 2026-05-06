"use client";

/**
 * Full-fidelity chart grid cho print — sao + brightness + Hóa + Triệt/Tuần
 * + adjective + ring stars + decadal range. Match với ChartScreen.
 */

import {
  getPalaceRings,
  resolveTrietTuanPairs,
  mutagenToKey,
  type Astrolabe,
  type Palace,
  type MutagenKey,
} from "@/lib/iztro-service";
import { elementOf } from "@/lib/star-elements";
import type { ChartCenterInfo } from "@/lib/chart-center-info";
import type { BirthInput } from "@/lib/iztro-service";
import { TIME_BRANCHES } from "@/lib/iztro-service";

// Hardcoded hex (CSS vars may not load in print preview)
const ELEMENT_HEX: Record<string, string> = {
  kim:  "#6E7A86",
  moc:  "#2E6B3F",
  thuy: "#1E5E6F",
  hoa:  "#B85432",
  tho:  "#9A7333",
};

const MUTAGEN_HEX: Record<MutagenKey, string> = {
  loc:   "#3B6D11",
  quyen: "#185FA5",
  khoa:  "#BA7517",
  ki:    "#A32D2D",
};

const MUTAGEN_VI: Record<MutagenKey, string> = {
  loc: "Lộc", quyen: "Quyền", khoa: "Khoa", ki: "Kỵ",
};

function starColor(name: string): string {
  const el = elementOf(name);
  return el ? ELEMENT_HEX[el] : "#1A1916";
}

function fadedStarColor(name: string): string {
  const el = elementOf(name);
  if (!el) return "#5A554F";
  // Mix với gray: 60% color + 40% gray
  const hex = ELEMENT_HEX[el];
  return hex + "B3"; // 70% opacity via alpha hex
}

const BRANCH_TO_GRID: Record<string, { row: number; col: number }> = {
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

const TRIET_TUAN_NAMES = new Set(["Triệt Lộ", "Triệt", "Không Vong", "Tuần Không", "Tuần"]);

function PalaceCell({
  palace,
  isMing,
  trietPair,
  tuanPair,
}: {
  palace: Palace;
  isMing: boolean;
  trietPair: [string, string] | null;
  tuanPair: [string, string] | null;
}) {
  const pos = BRANCH_TO_GRID[palace.earthlyBranch];
  if (!pos) return null;

  const inTriet = trietPair?.includes(palace.earthlyBranch);
  const inTuan = tuanPair?.includes(palace.earthlyBranch);

  // Tứ Hóa nội cung
  const natalHoa: { key: MutagenKey; carrier: string }[] = [];
  [...palace.majorStars, ...palace.minorStars].forEach((s) => {
    const m = (s as { mutagen?: string }).mutagen;
    const k = m ? mutagenToKey(m) : null;
    if (k) natalHoa.push({ key: k, carrier: String(s.name) });
  });

  // Adjective filtering
  const rings = getPalaceRings(palace);
  const ringStarSet = new Set([rings.suiqian12, rings.jiangqian12, rings.boshi12, rings.changsheng12].filter(Boolean));
  const filteredAdjective = palace.adjectiveStars
    .filter((s) => !TRIET_TUAN_NAMES.has(s.name))
    .filter((s) => !ringStarSet.has(s.name))
    .slice(0, 5);

  return (
    <div
      className="print-cell"
      style={{
        gridRow: pos.row,
        gridColumn: pos.col,
        background: "#fffef9",
        padding: "3mm",
        position: "relative",
        display: "flex",
        flexDirection: "column",
        outline: isMing ? "1.5px solid #993C1D" : "none",
        outlineOffset: "-2px",
        fontSize: "8.5pt",
        lineHeight: 1.4,
        overflow: "hidden",
      }}
    >
      {/* Header: palace name + can-chi */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "1mm" }}>
        <span style={{ fontFamily: "ui-serif, Georgia, serif", fontWeight: 600, fontSize: "10pt", color: "#1A1916" }}>
          {palace.name}
        </span>
        <span style={{ fontSize: "7.5pt", color: "#5A554F", letterSpacing: 0.3 }}>
          {palace.heavenlyStem} {palace.earthlyBranch}
        </span>
      </div>

      {/* Major stars */}
      <div style={{ display: "flex", flexDirection: "column", gap: 0, flex: 1 }}>
        {palace.majorStars.map((s, i) => {
          const name = String(s.name);
          const brightness = (s as { brightness?: string }).brightness;
          return (
            <div key={i} style={{ color: starColor(name), fontWeight: 600, fontSize: "9.5pt", lineHeight: 1.3 }}>
              {name}
              {brightness && <sub style={{ fontSize: "7pt", color: "#5A554F", marginLeft: "0.5mm", fontWeight: 400 }}>{brightness}</sub>}
            </div>
          );
        })}

        {/* Minor stars */}
        {palace.minorStars.map((s, i) => {
          const name = String(s.name);
          const brightness = (s as { brightness?: string }).brightness;
          return (
            <div key={`m${i}`} style={{ color: starColor(name), fontSize: "8pt", lineHeight: 1.3 }}>
              {name}
              {brightness && <sub style={{ fontSize: "6.5pt", color: "#5A554F", marginLeft: "0.5mm" }}>{brightness}</sub>}
            </div>
          );
        })}

        {/* Hóa nội cung */}
        {natalHoa.map((h, i) => (
          <div key={`h${i}`} style={{ fontSize: "8pt", color: MUTAGEN_HEX[h.key], fontWeight: 600, lineHeight: 1.3, marginTop: "0.3mm" }}>
            Hóa {MUTAGEN_VI[h.key]}
            <span style={{ fontSize: "7pt", color: "#5A554F", fontWeight: 400, marginLeft: "0.5mm" }}>
              · {h.carrier}
            </span>
          </div>
        ))}

        {/* Adjective stars (italic faded) */}
        {filteredAdjective.map((s) => (
          <div
            key={s.name}
            style={{
              fontSize: "7pt",
              color: fadedStarColor(s.name),
              lineHeight: 1.3,
              fontStyle: "italic",
              opacity: 0.85,
            }}
          >
            {s.name}
          </div>
        ))}

        {/* Ring stars (top rings — Tướng/Thái Tuế/Tử) compact line */}
        {(() => {
          const top = [rings.suiqian12, rings.jiangqian12, rings.boshi12].filter(Boolean) as string[];
          if (top.length === 0) return null;
          return (
            <div style={{ fontSize: "6.5pt", color: "#5A554F", marginTop: "0.5mm", lineHeight: 1.3 }}>
              {top.join(" · ")}
            </div>
          );
        })()}
      </div>

      {/* Footer: Triệt/Tuần markers + decadal range */}
      <div style={{ marginTop: "auto", paddingTop: "1mm", display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: "1mm" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.5mm" }}>
          {inTriet && (
            <span
              style={{
                fontSize: "6.5pt",
                fontWeight: 600,
                color: "white",
                background: "#A32D2D",
                padding: "0.3mm 1.2mm",
                borderRadius: "0.5mm",
                letterSpacing: 0.3,
                width: "fit-content",
              }}
            >
              ⊘ Triệt ↔ {trietPair?.find((b) => b !== palace.earthlyBranch) ?? ""}
            </span>
          )}
          {inTuan && (
            <span
              style={{
                fontSize: "6.5pt",
                fontWeight: 600,
                color: "white",
                background: "#185FA5",
                padding: "0.3mm 1.2mm",
                borderRadius: "0.5mm",
                letterSpacing: 0.3,
                width: "fit-content",
              }}
            >
              ⊙ Tuần ↔ {tuanPair?.find((b) => b !== palace.earthlyBranch) ?? ""}
            </span>
          )}
        </div>
        {palace.decadal?.range && (
          <span style={{ fontSize: "6.5pt", color: "#5A554F" }}>
            {(palace.decadal.range as [number, number])[0]}-{(palace.decadal.range as [number, number])[1]}t
          </span>
        )}
      </div>

      {/* Changsheng12 (vòng Trường Sinh) — italic dưới đáy */}
      {rings.changsheng12 && (
        <div
          style={{
            position: "absolute",
            bottom: "1mm",
            left: "50%",
            transform: "translateX(-50%)",
            fontSize: "6pt",
            color: "#5A554F",
            fontStyle: "italic",
            letterSpacing: 0.3,
            background: "#fffef9",
            padding: "0 1mm",
          }}
        >
          {rings.changsheng12}
        </div>
      )}
    </div>
  );
}

export function PrintChartGrid({
  astrolabe,
  center,
  input,
  periodLabel,
  size = "large",
}: {
  astrolabe: Astrolabe;
  center: ChartCenterInfo | null;
  input: BirthInput;
  periodLabel?: string;
  size?: "large" | "small";
}) {
  const trietTuan = resolveTrietTuanPairs(astrolabe);
  const triet = (trietTuan.triet?.branches ?? null) as [string, string] | null;
  const tuan = (trietTuan.tuan?.branches ?? null) as [string, string] | null;
  const mingPalace = astrolabe.palaces.find((p) => p.name === "Mệnh");

  const aspectRatio = size === "large" ? "1.0 / 1" : "1.4 / 1";
  const minHeight = size === "large" ? "180mm" : "110mm";

  return (
    <div
      className="print-chart-12"
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(4, 1fr)",
        gridTemplateRows: "repeat(4, 1fr)",
        gap: "1px",
        width: "100%",
        aspectRatio,
        minHeight,
        border: "1.5px solid #1A1916",
        background: "#1A1916",
        margin: "0 0 4mm",
      }}
    >
      {astrolabe.palaces.map((p) => (
        <PalaceCell
          key={p.earthlyBranch}
          palace={p}
          isMing={mingPalace?.earthlyBranch === p.earthlyBranch}
          trietPair={triet}
          tuanPair={tuan}
        />
      ))}

      {/* Center: chart-level info */}
      {center && (
        <div
          style={{
            gridColumn: "2 / span 2",
            gridRow: "2 / span 2",
            background: "#fffef9",
            padding: "4mm",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            textAlign: "center",
            fontSize: "8.5pt",
            lineHeight: 1.55,
            gap: "1mm",
          }}
        >
          <div style={{ fontFamily: "ui-serif, Georgia, serif", fontSize: "13pt", fontWeight: 600 }}>
            {input.name}
          </div>
          <div style={{ fontSize: "8pt", color: "#5A554F" }}>
            {input.calendar === "solar" ? "DL" : "AL"} {input.date}
            {" · "}{TIME_BRANCHES[input.timeIndex]?.label}
            {" · "}{input.gender === "male" ? "Nam" : "Nữ"}
          </div>

          <div style={{ marginTop: "1.5mm", fontSize: "9pt" }}>
            <div>Năm sinh: <strong>{center.hoaGiapYear}</strong></div>
            <div>{center.amDuongGioiTinh} {center.amDuongNghichLy ? "(nghịch)" : "(thuận)"}</div>
            <div>Mệnh: <strong>{center.menhNapAm}</strong> ({center.menhNapAmElement})</div>
            <div>Cục: <strong>{center.cuc}</strong></div>
            <div style={{ fontSize: "8pt", color: "#5A554F" }}>{center.menhCucRelation}</div>
          </div>

          <div style={{ marginTop: "1.5mm", fontSize: "8.5pt" }}>
            <div>Thân: <strong>{center.thanCuMenh ? "cư Mệnh" : `cư ${center.thanPalaceName}`}</strong></div>
            <div>Mệnh chủ: <strong style={{ color: starColor(center.menhChu) }}>{center.menhChu}</strong></div>
            <div>Thân chủ: <strong style={{ color: starColor(center.thanChu) }}>{center.thanChu}</strong></div>
          </div>

          {periodLabel && (
            <div style={{ marginTop: "1.5mm", fontSize: "8pt", color: "#5A554F", fontStyle: "italic" }}>
              {periodLabel}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
