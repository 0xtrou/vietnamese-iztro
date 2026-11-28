"use client";

/**
 * Trang lá số chính — "Lá số".
 * Lá số 4×4 tô màu theo nhóm + tam phương tứ chính + Phi Hóa, panel "Luận cung" (cột phải / bottom sheet),
 * "Vận hạn" (kỳ + Đại hạn) và các card luận giải. Logic iztro/LLM giữ nguyên.
 */
import { useEffect, useMemo, useState } from "react";
import {
  Astrolabe,
  PeriodKind,
  PeriodInfo,
  resolvePeriod,
  resolvePhiHoa,
  resolveTrietTuanPairs,
  resolveYearlyExtras,
  BirthInput,
  nonDefaultOptionKeys,
} from "@/lib/iztro-service";
import { AppNav } from "./nav/AppNav";
import { useDrawer } from "./nav/drawer-context";
import { ExportMenu } from "./ExportMenu";
import type { ChartRow } from "@/lib/actions/chart";
import { LifeMap } from "./map/LifeMap";
import { CompassFull } from "./map/ChartCompass";
import { InsightContent } from "./map/InsightPanel";
import { InsightSheet, SHEET_PEEK_PX } from "./map/InsightSheet";
import { TimePath } from "./map/TimePath";
import { CanXuongLinkCard, OverviewLinkCard, PeriodSynthesisCard } from "./map/PeriodCards";
import { buildCells } from "./map/map-data";
import { useLayoutMode } from "./map/use-layout-mode";
import { MIEN_LABEL } from "@/lib/mien";
import { starColor } from "./map/MapCell";
import { listSavedReadings } from "@/lib/actions/readings";
import { useSettings } from "@/lib/settings-context";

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
  /** Giữ để tương thích chỗ gọi cũ; điều hướng "đổi lá số" nay nằm ở AppNav. */
  onBack?: () => void;
  /** Chủ lá số — được mở "Cài đặt lá số" (drawer). */
  isOwner?: boolean;
  initialKind?: PeriodKind;
  initialYear?: number;
}

export function ChartScreen({
  astrolabe, input, chartId, chart, canXuongPreview, onPalaceClick, onOverview, onCanXuong, isOwner, initialKind, initialYear,
}: ChartProps) {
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
  const { openDrawer } = useDrawer();
  const { desktop, phone } = useLayoutMode();
  const customOptions = nonDefaultOptionKeys(input).length > 0;
  const [periodKind, setPeriodKind] = useState<PeriodKind>(initialKind ?? "natal");
  const [refYear, setRefYear] = useState<number>(initialYear ?? new Date().getFullYear());
  const [selected, setSelected] = useState<string>(astrolabe.earthlyBranchOfSoulPalace);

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
  const trietTuan = useMemo(() => resolveTrietTuanPairs(astrolabe), [astrolabe]);

  // Lưu stars cho yearly mode (Lưu Thái Tuế ring + Lưu Tướng Tiền ring + 4 Hóa lưu)
  const yearlyExtras = useMemo(
    () => (periodKind === "yearly" ? resolveYearlyExtras(astrolabe, refDate) : null),
    [astrolabe, refDate, periodKind],
  );

  const cells = useMemo(
    () => buildCells(astrolabe, period, phiHoa, trietTuan, yearlyExtras),
    [astrolabe, period, phiHoa, trietTuan, yearlyExtras],
  );
  const cell = cells[selected] ?? cells[astrolabe.earthlyBranchOfSoulPalace];

  // Ghim "Đã luận": các cung đã có bản luận giải lưu khớp vận hạn + tầng luận + khung luận đang chọn (chỉ chủ lá số).
  const { layer, frame } = useSettings();
  const [saved, setSaved] = useState<Awaited<ReturnType<typeof listSavedReadings>>>(null);
  useEffect(() => {
    if (!isOwner) return;
    let alive = true;
    listSavedReadings(chartId).then((r) => { if (alive) setSaved(r); }).catch(() => {});
    return () => { alive = false; };
  }, [chartId, isOwner]);
  const pinned = useMemo(() => {
    const set = new Set<string>();
    if (!saved) return set;
    const key = `${periodKind}:${period.label}`;
    for (const r of saved) {
      if ((r.scope === "palace-synthesis" || r.scope === "palace") && r.branch && r.periodKey === key && r.layer === layer && r.frame === frame) {
        set.add(r.branch);
      }
    }
    return set;
  }, [saved, periodKind, period.label, layer, frame]);

  // URL có hash (vd #van-han) → cuộn tới sau khi render.
  useEffect(() => {
    const id = typeof window !== "undefined" ? window.location.hash.slice(1) : "";
    if (!id) return;
    const t = setTimeout(() => document.getElementById(decodeURIComponent(id))?.scrollIntoView({ block: "start" }), 150);
    return () => clearTimeout(t);
  }, []);

  const goOverview = () => onOverview(period, refYear);
  const goPalace = (branch: string) => onPalaceClick(branch, period, refYear);

  const subtitle = `${input.gender === "male" ? "Nam" : "Nữ"} · ${input.calendar === "solar" ? "DL" : "AL"} ${input.date}`;

  const insight = cell ? (
    <InsightContent
      astrolabe={astrolabe}
      cell={cell}
      cells={cells}
      period={period}
      onSelect={setSelected}
      onDeepRead={goPalace}
      onOverview={goOverview}
      sheet={!desktop}
    />
  ) : null;

  const peekStars = cell ? (cell.major.length ? cell.major : cell.minor.slice(0, 2)) : [];

  return (
    <div style={{ minHeight: "100vh", background: "var(--paper)", color: "var(--ink)" }}>
      <AppNav chart={{ id: chartId, name: input.name, subtitle }} active="map" isOwner={isOwner} input={input} />

      <main
        style={{
          maxWidth: 1440, margin: "0 auto", boxSizing: "border-box",
          padding: `20px clamp(16px, 3vw, 32px) ${desktop ? 56 : SHEET_PEEK_PX + 96}px`,
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "10px 16px", marginBottom: 14 }}>
          <div style={{ display: "flex", alignItems: "baseline", flexWrap: "wrap", gap: "2px 12px", minWidth: 0 }}>
            <h1 style={{ margin: 0, fontFamily: "var(--serif)", fontSize: phone ? 24 : 28, fontWeight: 500, whiteSpace: "nowrap" }}>
              Lá số
            </h1>
            {customOptions && (
              isOwner ? (
                <button
                  type="button"
                  onClick={() => openDrawer("chart")}
                  title="Lá số này dùng cách an sao khác mặc định. Bấm để mở cài đặt lá số."
                  style={{ minHeight: phone ? 44 : 28, fontSize: 11, color: "var(--ink-soft)", border: "1px solid var(--rule)", borderRadius: 999, padding: "0 10px", background: "transparent", cursor: "pointer", whiteSpace: "nowrap", fontFamily: "var(--sans)" }}
                >
                  An sao tuỳ chỉnh
                </button>
              ) : (
                <span title="Lá số này dùng cách an sao khác mặc định" style={{ fontSize: 11, color: "var(--ink-soft)", border: "1px solid var(--rule)", borderRadius: 999, padding: "2px 10px", whiteSpace: "nowrap" }}>
                  An sao tuỳ chỉnh
                </span>
              )
            )}
          </div>
          <ExportMenu chart={chartForExport} />
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: desktop ? "minmax(0, 1fr) 480px" : "minmax(0, 1fr)",
            gap: desktop ? 28 : 16,
            alignItems: "start",
          }}
        >
          <div style={{ minWidth: 0 }}>
            <LifeMap
              cells={cells}
              astrolabe={astrolabe}
              input={input}
              period={period}
              periodKind={periodKind}
              phiHoa={phiHoa}
              selected={selected}
              onSelect={setSelected}
              onOverview={goOverview}
              compact={phone}
              pinned={pinned}
            />
            {phone && (
              <div style={{ marginTop: 16, border: "1px solid var(--rule)", borderRadius: 12, background: "var(--paper-raised)", padding: "14px 16px" }}>
                <div style={{ fontSize: 11, letterSpacing: 1.3, textTransform: "uppercase", color: "var(--ink-soft)", fontWeight: 600, marginBottom: 10 }}>
                  Khung lá số
                </div>
                <CompassFull astrolabe={astrolabe} input={input} period={period} phiHoa={phiHoa} onOverview={goOverview} />
              </div>
            )}
          </div>

          {desktop && (
            <aside
              aria-label="Luận cung đang chọn"
              style={{
                boxSizing: "border-box",
                border: "1px solid var(--rule)", borderRadius: 14, background: "var(--paper-raised)", padding: "22px 26px",
              }}
            >
              {insight}
            </aside>
          )}
        </div>

        <div style={{ marginTop: 28, borderTop: "1px solid var(--rule)", paddingTop: 18, background: "transparent" }}>
          <TimePath
            astrolabe={astrolabe}
            input={input}
            kind={periodKind}
            year={refYear}
            period={period}
            onKindChange={setPeriodKind}
            onYearChange={setRefYear}
            touch={phone}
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
        </div>

        {/* Luận giải cards — consistent layout */}
        <div id="van-han" style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 24, scrollMarginTop: 72 }}>
          <OverviewLinkCard
            label={periodKind === "natal" ? "Bản Mệnh" : period.label}
            onOpen={goOverview}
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
      </main>

      {!desktop && cell && (
        <InsightSheet
          peek={
            <>
              <span style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: 8, minWidth: 0 }}>
                <span style={{ fontFamily: "var(--serif)", fontSize: 21, fontWeight: 500, overflowWrap: "anywhere", minWidth: 0 }}>
                  {cell.periodName}
                </span>
                <span style={{ fontSize: 12, color: "var(--ink-soft)", whiteSpace: "nowrap", flexShrink: 0 }}>
                  {cell.mien ? `${MIEN_LABEL[cell.mien]} · ` : ""}{cell.stem} {cell.branch}
                </span>
              </span>
              <span style={{ display: "block", fontSize: 13, color: "var(--ink-soft)", overflowWrap: "anywhere" }}>
                {peekStars.map((s, i) => (
                  <span key={s.name}>
                    {i > 0 && " · "}
                    <strong style={{ color: starColor(s.name) }}>{s.name}</strong>
                    {s.brightness ? ` ${s.brightness}` : ""}
                  </span>
                ))}
                {peekStars.length === 0 && "Cung không có chính tinh"}
              </span>
              <span style={{ display: "block", fontSize: 12, color: "var(--accent)", fontWeight: 500, marginTop: 2 }}>
                Kéo lên để xem chi tiết cung
              </span>
            </>
          }
        >
          {insight}
        </InsightSheet>
      )}
    </div>
  );
}
