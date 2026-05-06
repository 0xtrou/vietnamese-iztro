"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { buildCacheKey } from "@/lib/llm-cache";
import {
  Astrolabe,
  PeriodKind,
  PeriodInfo,
  PhiHoaLanding,
  resolvePeriod,
  resolvePhiHoa,
  branchIndex,
  MUTAGEN_LABELS,
  MUTAGEN_COLORS,
  PHI_HOA_LABELS,
  TU_HOA_LABELS,
  TU_HOA_MEANINGS,
  BirthInput,
  TIME_BRANCHES,
  getPalaceRings,
  resolveTrietTuanPairs,
  resolveSelfMutagensWithStars,
  resolveOutgoingPhiHoa,
  resolveYearlyExtras,
  mutagenToKey,
  type MutagenKey,
} from "@/lib/iztro-service";
import { elementOf, ELEMENT_VARS } from "@/lib/star-elements";
import { buildChartCenterInfo } from "@/lib/chart-center-info";
import { ChartCenterInfoCard } from "./ChartCenterInfoCard";
import { AppHeader } from "./AppHeader";
import { ActiveSettingsBanner } from "./ActiveSettingsBanner";
import { ExportMenu } from "./ExportMenu";
import { Markdown } from "./Markdown";
import { useSettings } from "@/lib/settings-context";

function starColor(name: string): string {
  const el = elementOf(name);
  return el ? ELEMENT_VARS[el] : "var(--ink)";
}

function fadedStarColor(name: string): string {
  const el = elementOf(name);
  return el ? ELEMENT_VARS[el] : "var(--ink-3)";
}

interface ChartProps {
  astrolabe: Astrolabe;
  input: BirthInput;
  chartId: string;
  onPalaceClick: (branch: string, periodInfo: PeriodInfo, refYear: number) => void;
  onOverview: (periodInfo: PeriodInfo, refYear: number) => void;
  onBack: () => void;
}

const BRANCH_GRID: Record<string, [number, number]> = {
  "Tỵ": [0, 0], "Ngọ": [0, 1], "Mùi": [0, 2], "Thân": [0, 3],
  "Thìn": [1, 0], "Dậu": [1, 3],
  "Mão": [2, 0], "Tuất": [2, 3],
  "Dần": [3, 0], "Sửu": [3, 1], "Tý": [3, 2], "Hợi": [3, 3],
};

export function ChartScreen({ astrolabe, input, chartId, onPalaceClick, onOverview, onBack }: ChartProps) {
  const [periodKind, setPeriodKind] = useState<PeriodKind>("natal");
  const [refYear, setRefYear] = useState<number>(new Date().getFullYear());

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

  const phiHoaByBranch = useMemo(() => {
    const map: Record<string, PhiHoaLanding[]> = {};
    phiHoa.forEach((ph) => {
      if (!ph.branch) return;
      if (!map[ph.branch]) map[ph.branch] = [];
      map[ph.branch].push(ph);
    });
    return map;
  }, [phiHoa]);

  const natalSoulBranch = astrolabe.earthlyBranchOfSoulPalace;
  const periodMingBranch = period.startBranch;
  const trietTuan = useMemo(() => resolveTrietTuanPairs(astrolabe), [astrolabe]);

  // Lưu stars cho yearly mode (Lưu Thái Tuế ring + Lưu Tướng Tiền ring + 4 Hóa lưu)
  const yearlyExtras = useMemo(
    () =>
      periodKind === "yearly" ? resolveYearlyExtras(astrolabe, refDate) : null,
    [astrolabe, refDate, periodKind],
  );

  return (
    <div style={{ minHeight: "100vh", background: "var(--paper)" }}>
      <AppHeader title="Tra Cứu Tử Vi AI" />
      <ActiveSettingsBanner />

      <main className="screen-main" style={{ maxWidth: 1100, paddingBottom: 48 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, flexWrap: "wrap", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <button onClick={onBack} style={{ background: "transparent", border: "none", color: "var(--ink-3)", cursor: "pointer", fontSize: 13, fontFamily: "var(--sans)" }}>← Lá số khác</button>
            <div style={{ fontFamily: "var(--serif)", fontSize: 18, fontWeight: 500 }}>{input.name}</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <ExportMenu chartId={chartId} />
            <PeriodSelector kind={periodKind} year={refYear} onKindChange={setPeriodKind} onYearChange={setRefYear} />
          </div>
        </div>

        <DecadalTimeline
          astrolabe={astrolabe}
          activeKind={periodKind}
          activePeriod={period}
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

        {/* Luận giải cards — consistent layout */}
        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 18 }}>
          <OverviewLinkCard
            label={periodKind === "natal" ? "Bản Mệnh" : period.label}
            onOpen={() => onOverview(period, refYear)}
          />
          {periodKind !== "natal" && (
            <PeriodSynthesisCard
              chartId={chartId}
              period={period}
              periodKind={periodKind}
              refYear={refYear}
            />
          )}
        </div>

        <div className="chart-grid-scroll">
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
                onClick={() => onPalaceClick(branch, period, refYear)}
                style={{
                  gridRow: row + 1, gridColumn: col + 1, background: "var(--paper-2)",
                  padding: "10px 12px", cursor: "pointer", position: "relative",
                  display: "flex", flexDirection: "column",
                  outline: isMing ? "2px solid var(--accent)" : isNatalMing && periodKind !== "natal" ? "2px dashed var(--indigo)" : "none",
                  outlineOffset: -2, fontSize: 12, lineHeight: 1.4,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                  <span style={{ fontFamily: "var(--serif)", fontWeight: 500, fontSize: 14 }}>{periodPalaceName}</span>
                  <span style={{ fontSize: 10, color: "var(--ink-3)", letterSpacing: 0.4 }}>{palace.heavenlyStem} {branch}</span>
                </div>

                <div style={{ marginTop: 8, flex: 1, display: "flex", flexDirection: "column", gap: 1 }}>
                  {palace.majorStars.map((s) => (
                    <div key={s.name} style={{ color: starColor(s.name), fontWeight: 600, fontSize: 13, lineHeight: 1.35 }}>
                      {s.name}
                      {s.brightness && (
                        <sub style={{ fontSize: 9, color: "var(--ink-3)", marginLeft: 3, fontWeight: 400 }}>{s.brightness}</sub>
                      )}
                    </div>
                  ))}
                  {palace.minorStars.map((s) => (
                    <div key={s.name} style={{ fontSize: 11, color: starColor(s.name), lineHeight: 1.35 }}>
                      {s.name}
                      {s.brightness && (
                        <sub style={{ fontSize: 9, color: "var(--ink-3)", marginLeft: 3 }}>{s.brightness}</sub>
                      )}
                    </div>
                  ))}
                  {/* Tứ Hóa nội cung — Hóa Lộc/Quyền/Khoa/Kỵ như sao riêng biệt */}
                  {(() => {
                    const natalHoa: Array<{ key: MutagenKey; carrier: string }> = [];
                    [...palace.majorStars, ...palace.minorStars].forEach((s) => {
                      const m = (s as { mutagen?: string }).mutagen;
                      const key = m ? mutagenToKey(m) : null;
                      if (key) natalHoa.push({ key, carrier: String(s.name) });
                    });
                    return natalHoa.map((h, i) => (
                      <div
                        key={`hoa-${i}`}
                        style={{
                          fontSize: 11,
                          color: MUTAGEN_COLORS[h.key],
                          fontWeight: 600,
                          lineHeight: 1.35,
                        }}
                      >
                        Hóa {MUTAGEN_LABELS[h.key]}
                        <span style={{ fontSize: 10, color: "var(--ink-3)", fontWeight: 400, marginLeft: 4 }}>
                          · {h.carrier}
                        </span>
                      </div>
                    ));
                  })()}
                  {(() => {
                    const rings = getPalaceRings(palace);
                    const ringStarSet = new Set([rings.suiqian12, rings.jiangqian12, rings.boshi12, rings.changsheng12].filter(Boolean));
                    const filteredAdjective = palace.adjectiveStars
                      .filter((s) => !["Triệt Lộ", "Triệt", "Không Vong", "Tuần Không", "Tuần"].includes(s.name))
                      .filter((s) => !ringStarSet.has(s.name))
                      .slice(0, 6);
                    return (
                      <>
                        {filteredAdjective.map((s) => (
                          <div key={s.name} style={{ fontSize: 10, color: fadedStarColor(s.name), lineHeight: 1.35, fontStyle: "italic", opacity: 0.85 }}>
                            {s.name}
                          </div>
                        ))}
                        {(() => {
                          const topRings = [rings.suiqian12, rings.jiangqian12, rings.boshi12].filter(Boolean);
                          if (topRings.length === 0) return null;
                          return (
                            <div style={{ fontSize: 9, color: "var(--ink-3)", lineHeight: 1.4, marginTop: 2, opacity: 0.8, fontFamily: "var(--sans)" }}>
                              {topRings.map((name, i) => (
                                <span key={i}>
                                  {i > 0 && <span> · </span>}
                                  <span style={{ color: fadedStarColor(name) }}>{name}</span>
                                </span>
                              ))}
                            </div>
                          );
                        })()}
                      </>
                    );
                  })()}
                  {/* Lưu stars (yearly mode) — Lưu Thái Tuế ring + Lưu Tướng Tiền ring + Lưu Hóa */}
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
                            fontSize: 9,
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
                                    fontSize: 9,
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

                <div style={{ marginTop: "auto", paddingTop: 6 }}>
                  {(() => {
                    const inTriet = trietTuan.triet?.branches.includes(branch);
                    const inTuan = trietTuan.tuan?.branches.includes(branch);
                    if (!inTriet && !inTuan) return null;
                    const trietPartner = inTriet
                      ? trietTuan.triet!.branches.find((b) => b !== branch)
                      : null;
                    const tuanPartner = inTuan
                      ? trietTuan.tuan!.branches.find((b) => b !== branch)
                      : null;
                    return (
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginBottom: 4 }}>
                        {inTriet && (
                          <span
                            style={{
                              fontFamily: "var(--sans)", fontSize: 9, letterSpacing: 0.4,
                              padding: "2px 6px", background: "var(--crimson)",
                              color: "white", borderRadius: 2,
                            }}
                            title={`Triệt — cặp với cung ${trietPartner}`}
                          >Triệt ↔ {trietPartner}</span>
                        )}
                        {inTuan && (
                          <span
                            style={{
                              fontFamily: "var(--sans)", fontSize: 9, letterSpacing: 0.4,
                              padding: "2px 6px", background: "var(--indigo)",
                              color: "white", borderRadius: 2,
                            }}
                            title={`Tuần — cặp với cung ${tuanPartner} (theo phái Việt 2 cung)`}
                          >Tuần ↔ {tuanPartner}</span>
                        )}
                      </div>
                    );
                  })()}
                  {(() => {
                    const outgoing = resolveOutgoingPhiHoa(astrolabe, palace, period.palaceNamesByBranchIndex);
                    if (outgoing.length === 0) return null;
                    return (
                      <div style={{ marginBottom: 4, fontFamily: "var(--sans)", fontSize: 10, lineHeight: 1.4 }}>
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
                              <span style={{
                                color: m.isSelf ? MUTAGEN_COLORS[m.key] : "var(--ink-3)",
                                fontStyle: m.isSelf ? "italic" : "normal",
                                fontWeight: m.isSelf ? 600 : 400,
                                opacity: !m.targetPalace && !m.isSelf ? 0.5 : 1,
                              }}>
                                {" "}{label}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}
                  {phiHoaHere.length > 0 && (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 3, marginBottom: 4 }}>
                      {phiHoaHere.map((ph, i) => (
                        <span
                          key={i}
                          style={{
                            fontFamily: "var(--sans)", fontSize: 8, letterSpacing: 0.3,
                            padding: "1px 4px", background: MUTAGEN_COLORS[ph.key],
                            color: "white", borderRadius: 2,
                          }}
                          title={`Phi hóa giai đoạn: ${PHI_HOA_LABELS[ph.key]} → ${ph.starName} (đáp xuống cung này)`}
                        >
                          ↓Hóa {MUTAGEN_LABELS[ph.key]} {ph.starName}
                        </span>
                      ))}
                    </div>
                  )}
                  {palace.decadal?.range && (
                    <div style={{ fontSize: 10, color: "var(--ink-3)", fontFamily: "var(--sans)" }}>
                      {(palace.decadal.range as [number, number])[0]}-{(palace.decadal.range as [number, number])[1]}t
                    </div>
                  )}
                  {(() => {
                    const rings = getPalaceRings(palace);
                    if (!rings.changsheng12) return null;
                    return (
                      <div style={{ marginTop: 6, textAlign: "center", fontSize: 10, fontFamily: "var(--sans)", color: "var(--ink-3)", letterSpacing: 0.5, fontStyle: "italic" }}>
                        {rings.changsheng12}
                      </div>
                    );
                  })()}
                </div>
              </div>
            );
          })}

          <CenterCard astrolabe={astrolabe} input={input} period={period} phiHoa={phiHoa} />
        </div>
        </div>
      </main>
    </div>
  );
}

function PeriodSelector({ kind, year, onKindChange, onYearChange }: {
  kind: PeriodKind; year: number; onKindChange: (k: PeriodKind) => void; onYearChange: (y: number) => void;
}) {
  const options: { kind: PeriodKind; label: string }[] = [
    { kind: "natal", label: "Bản Mệnh" },
    { kind: "decadal", label: "Đại Hạn" },
    { kind: "yearly", label: "Lưu Niên" },
    { kind: "ageYearly", label: "Tiểu Hạn" },
  ];

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <div style={{ display: "flex", border: "1px solid var(--line)" }}>
        {options.map((o) => (
          <button
            key={o.kind}
            onClick={() => onKindChange(o.kind)}
            style={{
              fontFamily: "var(--sans)", fontSize: 12, letterSpacing: 0.6, padding: "7px 12px",
              background: kind === o.kind ? "var(--ink)" : "transparent",
              color: kind === o.kind ? "var(--paper)" : "var(--ink-2)",
              border: "none", borderRight: "1px solid var(--line)", cursor: "pointer",
            }}
          >{o.label}</button>
        ))}
      </div>
      {kind !== "natal" && (
        <input
          type="number"
          value={year}
          onChange={(e) => onYearChange(Number(e.target.value))}
          style={{
            width: 80, fontFamily: "var(--sans)", fontSize: 13,
            background: "var(--paper)", color: "var(--ink)",
            border: "1px solid var(--line)", padding: "6px 8px", outline: "none",
          }}
        />
      )}
    </div>
  );
}

function DecadalTimeline({ astrolabe, activeKind, activePeriod, onSelectDecadal }: {
  astrolabe: Astrolabe; activeKind: PeriodKind; activePeriod: PeriodInfo; onSelectDecadal: (branch: string) => void;
}) {
  const ranges = astrolabe.palaces
    .map((p) => ({ branch: p.earthlyBranch, range: p.decadal?.range as [number, number] | undefined }))
    .filter((r) => r.range)
    .sort((a, b) => (a.range![0] ?? 0) - (b.range![0] ?? 0));

  const activeRange = activeKind === "decadal" ? activePeriod.ageRange : null;

  return (
    <div className="surface" style={{ padding: "10px 14px", marginBottom: 12 }}>
      <div className="label-eyebrow" style={{ marginBottom: 6 }}>Đại Hạn (12 vận mỗi 10 năm)</div>
      <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
        {ranges.map((r) => {
          const isActive = activeRange && activeRange[0] === r.range![0] && activeRange[1] === r.range![1];
          return (
            <button
              key={r.branch}
              onClick={() => onSelectDecadal(r.branch)}
              style={{
                fontFamily: "var(--sans)", fontSize: 11, padding: "4px 8px",
                background: isActive ? "var(--accent)" : "transparent",
                color: isActive ? "white" : "var(--ink-2)",
                border: "1px solid var(--line)", cursor: "pointer", letterSpacing: 0.3,
              }}
            >{r.range![0]}-{r.range![1]}</button>
          );
        })}
      </div>
    </div>
  );
}

function CenterCard({ astrolabe, input, period, phiHoa }: {
  astrolabe: Astrolabe; input: BirthInput; period: PeriodInfo; phiHoa: PhiHoaLanding[];
}) {
  return (
    <div style={{
      gridRow: "2 / span 2", gridColumn: "2 / span 2", background: "var(--paper)",
      padding: "16px 20px", display: "flex", flexDirection: "column", gap: 10, overflow: "auto",
    }}>
      <div>
        <div style={{ fontFamily: "var(--serif)", fontSize: 17, fontWeight: 500 }}>{input.name}</div>
        <div style={{ fontSize: 12, color: "var(--ink-3)", marginTop: 2 }}>
          {input.calendar === "solar" ? "DL" : "AL"} {input.date}
          {" · "}{TIME_BRANCHES[input.timeIndex]?.label ?? "Chưa rõ giờ sinh"}
          {" · "}{input.gender === "male" ? "Nam" : "Nữ"}
          {input.birthPlace && ` · ${input.birthPlace}`}
        </div>
      </div>

      <div className="divider" />

      <div>
        <div className="label-eyebrow" style={{ marginBottom: 4 }}>Đang xem</div>
        <div style={{ fontFamily: "var(--serif)", fontSize: 16, fontWeight: 500 }}>{period.label}</div>
        {period.heavenlyStem && (
          <div style={{ fontSize: 12, color: "var(--ink-3)", marginTop: 2 }}>Thiên can: {period.heavenlyStem}</div>
        )}
      </div>

      <CenterInfoBlock astrolabe={astrolabe} />

      <div className="divider" />

      <div>
        <div className="label-eyebrow" style={{ marginBottom: 6 }}>
          {period.kind === "natal" ? "Tứ Hóa Bản Mệnh" : "Tứ Hóa Phi Tinh"}
        </div>
        {phiHoa.length === 0 ? (
          <div style={{ fontSize: 12, color: "var(--ink-3)" }}>(Không có hóa tinh ở giai đoạn này)</div>
        ) : (
          <div style={{ display: "grid", gap: 6 }}>
            {phiHoa.map((ph, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, fontFamily: "var(--sans)" }}>
                <span style={{
                  background: MUTAGEN_COLORS[ph.key], color: "white", padding: "2px 6px",
                  fontSize: 10, letterSpacing: 0.5, minWidth: 36, textAlign: "center",
                }}>{MUTAGEN_LABELS[ph.key]}</span>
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
            4 hóa &quot;bay&quot; từ thiên can {period.heavenlyStem} của giai đoạn này đến vị trí các sao tương ứng.
          </div>
        )}
      </div>

      <div style={{ marginTop: "auto", paddingTop: 10, fontSize: 11, color: "var(--ink-3)", fontStyle: "italic", lineHeight: 1.5 }}>
        Bấm vào một cung để đọc khung phản chiếu.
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

// ---------------------------------------------------------------------------
// Overview link card — navigate sang /chart/[id]/overview
// Cùng layout với PeriodSynthesisCard cho consistency UX.

function OverviewLinkCard({ label, onOpen }: { label: string; onOpen: () => void }) {
  return (
    <div
      style={{
        background: "var(--paper-deep)",
        border: "1px solid var(--rule)",
        borderRadius: 12,
        padding: "14px 18px",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
          marginBottom: 8,
        }}
      >
        <div>
          <div className="label-eyebrow">Luận giải chung</div>
          <div style={{ fontFamily: "var(--serif)", fontSize: 17, marginTop: 2 }}>
            Bốn khía cạnh · {label}
          </div>
        </div>
        <button
          onClick={onOpen}
          className="btn btn-accent"
          style={{ padding: "8px 16px", fontSize: 13 }}
        >
          Mở luận giải chung →
        </button>
      </div>
      <div
        style={{
          padding: "12px 14px",
          border: "1px dashed var(--rule)",
          borderRadius: 8,
          background: "var(--paper)",
          fontSize: 12,
          color: "var(--ink-3)",
          lineHeight: 1.55,
          fontStyle: "italic",
        }}
      >
        4 khía cạnh: Linh hồn · Xã hội · Sự nghiệp - Gia đình · Di sản —
        cùng Khung lá số (nạp âm × Cục × Thân × Mệnh chủ × Thân chủ).
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Period synthesis card — đại hạn / lưu niên / tiểu hạn
// Button-trigger LLM stream, không auto-fetch.

const PERIOD_KIND_LABEL: Record<string, string> = {
  decadal: "Đại Hạn",
  yearly: "Lưu Niên",
  ageYearly: "Tiểu Hạn",
};

function PeriodSynthesisCard({
  chartId,
  period,
  periodKind,
  refYear,
}: {
  chartId: string;
  period: PeriodInfo;
  periodKind: PeriodKind;
  refYear: number;
}) {
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [fromCache, setFromCache] = useState(false);
  const [loading, setLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const { frame, layer } = useSettings();

  const cacheKey = useMemo(
    () =>
      buildCacheKey({
        chartId,
        scope: "overview",
        frame,
        layer,
        domain: "period",
        periodKey: `${periodKind}:${period.label}`,
      }),
    [chartId, frame, layer, periodKind, period.label],
  );

  function fetchAndStream(force = false, probe = false) {
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setText("");
    setError(null);
    setDone(false);
    setFromCache(false);
    if (!probe) setLoading(true);
    (async () => {
      let acc = "";
      let firstDelta = true;
      try {
        const res = await fetch("/api/interpret", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            scope: "period-synthesis",
            chartId,
            frame,
            layer,
            periodKind,
            refYear,
            force,
            probe,
          }),
          signal: ctrl.signal,
        });
        if (res.status === 204) {
          setLoading(false);
          return;
        }
        if (!res.ok || !res.body) {
          const msg = await res.text().catch(() => "");
          throw new Error(`API ${res.status}: ${msg.slice(0, 200)}`);
        }
        if (res.headers.get("x-cache")?.startsWith("HIT")) setFromCache(true);
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buf = "";
        while (true) {
          const { done: rdone, value } = await reader.read();
          if (rdone) break;
          buf += decoder.decode(value, { stream: true });
          const lines = buf.split("\n");
          buf = lines.pop() ?? "";
          for (const raw of lines) {
            const line = raw.trim();
            if (!line.startsWith("data:")) continue;
            const data = line.slice(5).trim();
            if (data === "[DONE]") {
              setDone(true);
              continue;
            }
            try {
              const j = JSON.parse(data);
              if (j.error) throw new Error(j.error);
              if (typeof j.delta === "string") {
                acc += j.delta;
                if (firstDelta) { setLoading(false); firstDelta = false; }
                setText(acc);
              }
            } catch {
              /* ignore */
            }
          }
        }
        setDone(true);
        setLoading(false);
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
        setError((e as Error).message);
        setLoading(false);
      }
    })();
  }

  // Reset + auto-probe cache khi cacheKey đổi (period change).
  // Probe miss → silent (button hiện); probe hit → auto-render.
  useEffect(() => {
    abortRef.current?.abort();
    setText("");
    setError(null);
    setDone(false);
    setFromCache(false);
    fetchAndStream(false, true);
    return () => abortRef.current?.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cacheKey]);

  const started = text.length > 0 || done || error !== null;
  const label = PERIOD_KIND_LABEL[periodKind] ?? periodKind;

  return (
    <div
      style={{
        background: "var(--paper-deep)",
        border: "1px solid var(--rule)",
        borderRadius: 12,
        padding: "14px 18px",
        marginBottom: 18,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
          marginBottom: started ? 12 : 8,
        }}
      >
        <div>
          <div className="label-eyebrow">
            Luận giải
            {fromCache && done && (
              <span
                style={{
                  marginLeft: 8,
                  fontSize: 10,
                  color: "var(--ink-3)",
                  textTransform: "none",
                  letterSpacing: 0,
                }}
              >
                ↩ đã lưu
              </span>
            )}
          </div>
          <div style={{ fontFamily: "var(--serif)", fontSize: 17, marginTop: 2 }}>
            {period.label}
          </div>
        </div>
        {!started && !loading && (
          <button
            onClick={() => fetchAndStream()}
            className="btn btn-accent"
            style={{ padding: "8px 16px", fontSize: 13 }}
          >
            Luận giải
          </button>
        )}
        {loading && !started && (
          <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--ink-3)" }}>
            <span className="synth-spinner" /> Đang luận giải…
          </span>
        )}
        {(done || error) && (
          <button
            onClick={() => fetchAndStream(true)}
            className="btn btn-ghost"
            style={{ padding: "4px 10px", fontSize: 12 }}
          >
            Đọc lại
          </button>
        )}
      </div>
      {loading && !started ? (
        <div className="synth-loading-row">
          <span className="synth-spinner" />
          <span>Đang luận giải {label.toLowerCase()}… (thường mất 30-60s)</span>
        </div>
      ) : !started ? (
        <div
          style={{
            padding: "12px 14px",
            border: "1px dashed var(--rule)",
            borderRadius: 8,
            background: "var(--paper)",
            fontSize: 12,
            color: "var(--ink-3)",
            lineHeight: 1.55,
            fontStyle: "italic",
          }}
        >
          Bấm để LLM phân tích chiều khí giai đoạn {label.toLowerCase()} —
          Mệnh giai đoạn dịch về đâu, 4 Hóa phi tinh đáp xuống vùng đời sống nào,
          tương tác với bản mệnh gốc.
        </div>
      ) : error ? (
        <div
          style={{
            color: "var(--crimson)",
            fontSize: 13,
            padding: "10px 12px",
            border: "1px solid var(--crimson)",
            borderRadius: 8,
          }}
        >
          Lỗi: {error}
        </div>
      ) : (
        <article
          className="prose-llm"
          style={{
            maxHeight: 500,
            overflowY: "auto",
            paddingTop: 4,
            borderTop: "1px solid var(--rule-soft)",
          }}
        >
          <Markdown text={text} />
          {!done && text && <span className="streaming-cursor" />}
          {!done && !text && (
            <div style={{ color: "var(--ink-3)", fontSize: 13 }}>
              Đang luận giải {label.toLowerCase()}…
            </div>
          )}
        </article>
      )}
    </div>
  );
}

