"use client";

/**
 * ChartView — shared 12-palace chart grid + center card.
 * Dùng cho cả ChartScreen (interactive) và print pages (static).
 *
 * Props:
 *   astrolabe, input, period, periodKind, refYear (data)
 *   onPalaceClick? (interactive — undefined cho print)
 *   size: "default" | "compact" — compact giảm font, padding, gap cho print
 *
 * Tự compute: phiHoa, phiHoaByBranch, trietTuan, yearlyExtras
 */

import { useMemo } from "react";
import { viDate } from "@/components/detail/DetailBar";
import {
  resolvePhiHoa,
  resolveOutgoingPhiHoa,
  resolveTrietTuanPairs,
  resolveYearlyExtras,
  branchIndex,
  getPalaceRings,
  mutagenToKey,
  MUTAGEN_COLORS,
  MUTAGEN_LABELS,
  PHI_HOA_LABELS,
  TIME_BRANCHES,
  type Astrolabe,
  type BirthInput,
  type PeriodInfo,
  type PeriodKind,
  type PhiHoaLanding,
  type MutagenKey,
} from "@/lib/iztro-service";
import { elementOf, ELEMENT_VARS } from "@/lib/star-elements";
import { buildChartCenterInfo } from "@/lib/chart-center-info";
import { ChartCenterInfoCard } from "@/components/ChartCenterInfoCard";
import { normalizeBrightness } from "@/lib/interpretation/annotations";

const BRANCH_GRID: Record<string, [number, number]> = {
  "Tỵ": [0, 0], "Ngọ": [0, 1], "Mùi": [0, 2], "Thân": [0, 3],
  "Thìn": [1, 0], "Dậu": [1, 3],
  "Mão": [2, 0], "Tuất": [2, 3],
  "Dần": [3, 0], "Sửu": [3, 1], "Tý": [3, 2], "Hợi": [3, 3],
};

function starColor(name: string): string {
  const el = elementOf(name);
  return el ? ELEMENT_VARS[el] : "var(--ink-2)";
}

function fadedStarColor(name: string): string {
  const el = elementOf(name);
  return el ? ELEMENT_VARS[el] : "var(--ink-3)";
}

interface ChartViewProps {
  astrolabe: Astrolabe;
  input: BirthInput;
  period: PeriodInfo;
  periodKind: PeriodKind;
  refYear: number;
  onPalaceClick?: (branch: string, period: PeriodInfo, refYear: number) => void;
  size?: "default" | "compact";
}

export function ChartView({
  astrolabe,
  input,
  period,
  periodKind,
  refYear,
  onPalaceClick,
  size = "default",
}: ChartViewProps) {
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

  const trietTuan = useMemo(() => resolveTrietTuanPairs(astrolabe), [astrolabe]);
  const natalSoulBranch = astrolabe.earthlyBranchOfSoulPalace;
  const periodMingBranch = period.startBranch;

  const yearlyExtras = useMemo(() => {
    if (periodKind !== "yearly") return null;
    const refDate = new Date(`${refYear}-06-15`);
    return resolveYearlyExtras(astrolabe, refDate);
  }, [astrolabe, refYear, periodKind]);

  const isCompact = size === "compact";
  const f = isCompact ? compactFonts : defaultFonts;

  return (
    <div className={`chart-grid-scroll ${isCompact ? "chart-compact" : ""}`}>
      <div className="chart-grid">
        {Object.entries(BRANCH_GRID).map(([branch, [row, col]]) => {
          const palace = astrolabe.palaces.find((p) => p.earthlyBranch === branch);
          if (!palace) return null;
          const idx = branchIndex(branch);
          const periodPalaceName = period.palaceNamesByBranchIndex[idx] || palace.name;
          const isMing = branch === periodMingBranch;
          const isNatalMing = branch === natalSoulBranch;
          const phiHoaHere = phiHoaByBranch[branch] || [];

          return (
            <div
              key={branch}
              onClick={onPalaceClick ? () => onPalaceClick(branch, period, refYear) : undefined}
              style={{
                gridRow: row + 1,
                gridColumn: col + 1,
                background: "var(--paper-2)",
                padding: isCompact ? "5px 7px" : "10px 12px",
                cursor: onPalaceClick ? "pointer" : "default",
                position: "relative",
                display: "flex",
                flexDirection: "column",
                outline: isMing
                  ? "2px solid var(--accent)"
                  : isNatalMing && periodKind !== "natal"
                    ? "2px dashed var(--indigo)"
                    : "none",
                outlineOffset: -2,
                fontSize: f.cell,
                lineHeight: 1.4,
              }}
            >
              {/* Header — palace name + can-chi */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <span style={{ fontFamily: "var(--serif)", fontWeight: 500, fontSize: f.palaceName }}>
                  {periodPalaceName}
                  {(palace.isBodyPalace || branch === astrolabe.earthlyBranchOfBodyPalace) && (
                    <span role="img" aria-label="Cung Thân" style={{ marginLeft: 6, fontSize: f.canChi, fontWeight: 700, padding: "0 6px", borderRadius: 999, background: "var(--accent)", color: "var(--paper)", whiteSpace: "nowrap" }}>Thân</span>
                  )}
                </span>
                <span style={{ fontSize: f.canChi, color: "var(--ink-3)", letterSpacing: 0.4 }}>
                  {palace.heavenlyStem} {branch}
                </span>
              </div>

              {/* Star body */}
              <div style={{ marginTop: isCompact ? 4 : 8, flex: 1, display: "flex", flexDirection: "column", gap: 1 }}>
                {palace.majorStars.map((s) => {
                  const name = String(s.name);
                  const brightness = normalizeBrightness((s as { brightness?: string }).brightness);
                  return (
                    <div key={name} style={{ color: starColor(name), fontWeight: 600, fontSize: f.major, lineHeight: 1.35 }}>
                      {name}
                      {brightness && (
                        <sub style={{ fontSize: f.bright, color: "var(--ink-3)", marginLeft: 3, fontWeight: 400 }}>
                          {brightness}
                        </sub>
                      )}
                    </div>
                  );
                })}
                {palace.minorStars.map((s) => {
                  const name = String(s.name);
                  const brightness = normalizeBrightness((s as { brightness?: string }).brightness);
                  return (
                    <div key={name} style={{ fontSize: f.minor, color: starColor(name), lineHeight: 1.35 }}>
                      {name}
                      {brightness && (
                        <sub style={{ fontSize: f.bright, color: "var(--ink-3)", marginLeft: 3 }}>
                          {brightness}
                        </sub>
                      )}
                    </div>
                  );
                })}

                {/* Tứ Hóa nội cung */}
                {(() => {
                  const natalHoa: { key: MutagenKey; carrier: string }[] = [];
                  [...palace.majorStars, ...palace.minorStars].forEach((s) => {
                    const m = (s as { mutagen?: string }).mutagen;
                    const k = m ? mutagenToKey(m) : null;
                    if (k) natalHoa.push({ key: k, carrier: String(s.name) });
                  });
                  return natalHoa.map((h, i) => (
                    <div
                      key={`hoa-${i}`}
                      style={{
                        fontSize: f.minor,
                        color: MUTAGEN_COLORS[h.key],
                        fontWeight: 600,
                        lineHeight: 1.35,
                      }}
                    >
                      Hóa {MUTAGEN_LABELS[h.key]}
                      <span style={{ fontSize: f.adj, color: "var(--ink-3)", fontWeight: 400, marginLeft: 4 }}>
                        · {h.carrier}
                      </span>
                    </div>
                  ));
                })()}

                {/* Adjective + ring stars */}
                {(() => {
                  const rings = getPalaceRings(palace);
                  const ringStarSet = new Set([
                    rings.suiqian12, rings.jiangqian12, rings.boshi12, rings.changsheng12,
                  ].filter(Boolean));
                  const filteredAdjective = palace.adjectiveStars
                    .filter((s) => !["Triệt Lộ", "Triệt", "Không Vong", "Tuần Không", "Tuần"].includes(s.name))
                    .filter((s) => !ringStarSet.has(s.name))
                    .slice(0, 6);
                  const topRings = [rings.suiqian12, rings.jiangqian12, rings.boshi12].filter(Boolean) as string[];
                  return (
                    <>
                      {filteredAdjective.map((s) => (
                        <div
                          key={s.name}
                          style={{
                            fontSize: f.adj,
                            color: fadedStarColor(s.name),
                            lineHeight: 1.35,
                            fontStyle: "italic",
                            opacity: 0.85,
                          }}
                        >
                          {s.name}
                        </div>
                      ))}
                      {topRings.length > 0 && (
                        <div
                          style={{
                            fontSize: f.ring,
                            color: "var(--ink-3)",
                            lineHeight: 1.4,
                            marginTop: 2,
                            opacity: 0.8,
                            fontFamily: "var(--sans)",
                          }}
                        >
                          {topRings.map((name, i) => (
                            <span key={i}>
                              {i > 0 && <span> · </span>}
                              <span style={{ color: fadedStarColor(name) }}>{name}</span>
                            </span>
                          ))}
                        </div>
                      )}
                    </>
                  );
                })()}

                {/* Lưu stars (yearly mode) */}
                {yearlyExtras &&
                  (() => {
                    const extras = yearlyExtras.get(branch);
                    if (!extras) return null;
                    const hasContent =
                      extras.suiqianStar ||
                      extras.jiangqianStar ||
                      extras.yearlyMutagens.length > 0;
                    if (!hasContent) return null;
                    return (
                      <div
                        style={{
                          marginTop: 4,
                          paddingTop: 4,
                          borderTop: "1px dashed var(--rule)",
                          fontSize: f.ring,
                          color: "var(--ink-3)",
                          lineHeight: 1.4,
                          fontFamily: "var(--sans)",
                        }}
                      >
                        {extras.yearlyMutagens.length > 0 && (
                          <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginBottom: 2 }}>
                            {extras.yearlyMutagens.map((m, i) => (
                              <span
                                key={i}
                                style={{
                                  fontSize: f.ring,
                                  fontWeight: 600,
                                  padding: "1px 5px",
                                  background: MUTAGEN_COLORS[m.key],
                                  color: "white",
                                  borderRadius: 2,
                                  letterSpacing: 0.3,
                                }}
                                title={`Lưu Hóa ${MUTAGEN_LABELS[m.key]} năm này gắn vào ${m.starName}`}
                              >
                                Lưu Hóa {MUTAGEN_LABELS[m.key]}
                              </span>
                            ))}
                          </div>
                        )}
                        {extras.extraStars.length > 0 && (
                          <div style={{ marginBottom: 2, lineHeight: 1.5 }}>
                            {extras.extraStars.map((s, i) => (
                              <span key={i}>
                                {i > 0 && <span style={{ color: "var(--ink-3)" }}> · </span>}
                                <span style={{ color: fadedStarColor(s.name), fontWeight: 500 }}>
                                  {s.name}
                                </span>
                              </span>
                            ))}
                          </div>
                        )}
                        {extras.suiqianStar && (
                          <span style={{ marginRight: 6 }}>
                            Lưu <span style={{ color: fadedStarColor(extras.suiqianStar) }}>{extras.suiqianStar}</span>
                          </span>
                        )}
                        {extras.jiangqianStar && (
                          <span>
                            Lưu <span style={{ color: fadedStarColor(extras.jiangqianStar) }}>{extras.jiangqianStar}</span>
                          </span>
                        )}
                      </div>
                    );
                  })()}
              </div>

              {/* Footer: Triệt/Tuần markers + outgoing phi hóa + landings + decadal range + changsheng12 */}
              <div style={{ marginTop: "auto", paddingTop: 6 }}>
                {/* Triệt/Tuần markers */}
                {(() => {
                  const inTriet = trietTuan.triet?.branches.includes(branch);
                  const inTuan = trietTuan.tuan?.branches.includes(branch);
                  if (!inTriet && !inTuan) return null;
                  const trietPartner = inTriet ? trietTuan.triet!.branches.find((b) => b !== branch) : null;
                  const tuanPartner = inTuan ? trietTuan.tuan!.branches.find((b) => b !== branch) : null;
                  return (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginBottom: 4 }}>
                      {inTriet && (
                        <span
                          style={{
                            fontFamily: "var(--sans)", fontSize: f.pill, letterSpacing: 0.4,
                            padding: "2px 6px", background: "var(--crimson)",
                            color: "white", borderRadius: 2,
                          }}
                          title={`Triệt — cặp với cung ${trietPartner}`}
                        >Triệt ↔ {trietPartner}</span>
                      )}
                      {inTuan && (
                        <span
                          style={{
                            fontFamily: "var(--sans)", fontSize: f.pill, letterSpacing: 0.4,
                            padding: "2px 6px", background: "var(--indigo)",
                            color: "white", borderRadius: 2,
                          }}
                          title={`Tuần — cặp với cung ${tuanPartner}`}
                        >Tuần ↔ {tuanPartner}</span>
                      )}
                    </div>
                  );
                })()}

                {/* Outgoing phi hóa (4 mũi tên từ stem cung) */}
                {(() => {
                  const outgoing = resolveOutgoingPhiHoa(astrolabe, palace, period.palaceNamesByBranchIndex);
                  if (outgoing.length === 0) return null;
                  return (
                    <div style={{ marginBottom: 4, fontFamily: "var(--sans)", fontSize: f.outgoing, lineHeight: 1.4 }}>
                      {outgoing.map((m) => {
                        const label = m.isSelf
                          ? "tự hóa"
                          : m.targetPalace
                            ? `→ ${m.targetPalace}`
                            : "(không hiện)";
                        const tooltip = m.isSelf
                          ? `Tự hóa ${MUTAGEN_LABELS[m.key]} — ${m.starName} (theo can ${palace.heavenlyStem})`
                          : m.targetPalace
                            ? `Hóa ${MUTAGEN_LABELS[m.key]} → ${m.starName} tại cung ${m.targetPalace} (${m.targetBranch})`
                            : `Sao ${m.starName} không hiện trên lá số`;
                        return (
                          <div
                            key={m.key}
                            title={tooltip}
                            style={{ color: MUTAGEN_COLORS[m.key], whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}
                          >
                            <strong>{MUTAGEN_LABELS[m.key]}</strong>
                            <span
                              style={{
                                color: m.isSelf ? MUTAGEN_COLORS[m.key] : "var(--ink-3)",
                                fontStyle: m.isSelf ? "italic" : "normal",
                                fontWeight: m.isSelf ? 600 : 400,
                                opacity: !m.targetPalace && !m.isSelf ? 0.5 : 1,
                              }}
                            >
                              {" "}{label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}

                {/* Phi hóa landings (badges với mũi tên ↓) */}
                {phiHoaHere.length > 0 && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 3, marginBottom: 4 }}>
                    {phiHoaHere.map((ph, i) => (
                      <span
                        key={i}
                        style={{
                          fontFamily: "var(--sans)", fontSize: f.landing, letterSpacing: 0.3,
                          padding: "1px 4px", background: MUTAGEN_COLORS[ph.key],
                          color: "white", borderRadius: 2,
                        }}
                        title={`Phi hóa giai đoạn: ${PHI_HOA_LABELS[ph.key]} → ${ph.starName} (nhập về cung này)`}
                      >
                        ↓Hóa {MUTAGEN_LABELS[ph.key]} {ph.starName}
                      </span>
                    ))}
                  </div>
                )}

                {/* Decadal range */}
                {palace.decadal?.range && (
                  <div style={{ fontSize: f.decadal, color: "var(--ink-3)", fontFamily: "var(--sans)" }}>
                    {(palace.decadal.range as [number, number])[0]}-{(palace.decadal.range as [number, number])[1]}t
                  </div>
                )}

                {/* Changsheng12 italic */}
                {(() => {
                  const rings = getPalaceRings(palace);
                  if (!rings.changsheng12) return null;
                  return (
                    <div
                      style={{
                        marginTop: 6,
                        textAlign: "center",
                        fontSize: f.decadal,
                        fontFamily: "var(--sans)",
                        color: "var(--ink-3)",
                        letterSpacing: 0.5,
                        fontStyle: "italic",
                      }}
                    >
                      {rings.changsheng12}
                    </div>
                  );
                })()}
              </div>
            </div>
          );
        })}

        <CenterCard astrolabe={astrolabe} input={input} period={period} phiHoa={phiHoa} compact={isCompact} />
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────────────────────────────────
// Center card

function CenterCard({
  astrolabe,
  input,
  period,
  phiHoa,
  compact,
}: {
  astrolabe: Astrolabe;
  input: BirthInput;
  period: PeriodInfo;
  phiHoa: PhiHoaLanding[];
  compact: boolean;
}) {
  return (
    <div
      style={{
        gridRow: "2 / span 2",
        gridColumn: "2 / span 2",
        background: "var(--paper)",
        padding: compact ? "10px 14px" : "16px 20px",
        display: "flex",
        flexDirection: "column",
        gap: compact ? 8 : 10,
        overflow: "auto",
        fontSize: compact ? 11 : 12,
      }}
    >
      <div>
        <div style={{ fontFamily: "var(--serif)", fontSize: compact ? 14 : 17, fontWeight: 500 }}>
          {input.name}
        </div>
        <div style={{ fontSize: compact ? 10 : 12, color: "var(--ink-3)", marginTop: 2 }}>
          {input.calendar === "solar" ? "DL" : "AL"} {viDate(input.date)}
          {" · "}{TIME_BRANCHES[input.timeIndex]?.label ?? "Chưa rõ giờ sinh"}
          {" · "}{input.gender === "male" ? "Nam" : "Nữ"}
          {input.birthPlace && ` · ${input.birthPlace}`}
        </div>
      </div>

      <div className="divider" />

      <div>
        <div className="label-eyebrow" style={{ marginBottom: 4 }}>Đang xem</div>
        <div style={{ fontFamily: "var(--serif)", fontSize: compact ? 13 : 16, fontWeight: 500 }}>
          {period.label}
        </div>
        {period.heavenlyStem && (
          <div style={{ fontSize: compact ? 10 : 12, color: "var(--ink-3)", marginTop: 2 }}>
            Thiên can: {period.heavenlyStem}
          </div>
        )}
      </div>

      <CenterInfoBlock astrolabe={astrolabe} />

      <div className="divider" />

      <div>
        <div className="label-eyebrow" style={{ marginBottom: 6 }}>
          {period.kind === "natal" ? "Tứ Hóa Bản Mệnh" : "Tứ Hóa Phi Tinh"}
        </div>
        {phiHoa.length === 0 ? (
          <div style={{ fontSize: compact ? 10 : 12, color: "var(--ink-3)" }}>
            (Không có hóa tinh ở giai đoạn này)
          </div>
        ) : (
          <div style={{ display: "grid", gap: compact ? 4 : 6 }}>
            {phiHoa.map((ph, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: compact ? 6 : 8,
                  fontSize: compact ? 10 : 12,
                  fontFamily: "var(--sans)",
                }}
              >
                <span
                  style={{
                    background: MUTAGEN_COLORS[ph.key],
                    color: "white",
                    padding: "2px 6px",
                    fontSize: compact ? 8 : 10,
                    letterSpacing: 0.5,
                    minWidth: compact ? 28 : 36,
                    textAlign: "center",
                  }}
                >
                  {MUTAGEN_LABELS[ph.key]}
                </span>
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

// ──────────────────────────────────────────────────────────────────────────
// Font sizing variants

const defaultFonts = {
  cell: 12, palaceName: 14, canChi: 10, major: 13, minor: 11, bright: 9,
  adj: 10, ring: 9, pill: 9, outgoing: 10, landing: 8, decadal: 10,
};

const compactFonts = {
  cell: 10, palaceName: 11, canChi: 8.5, major: 10.5, minor: 9, bright: 7.5,
  adj: 8.5, ring: 7.5, pill: 7.5, outgoing: 8.5, landing: 7, decadal: 8.5,
};
