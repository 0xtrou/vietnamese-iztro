"use client";

/**
 * PalaceCircuitMobile — full-screen mobile layout cho 1 cung.
 * Tabs để tránh scroll dài: Tổng quan / Sao / Phi hóa / Liên quan.
 * Sticky header + sticky bottom CTA.
 */

import { useState } from "react";
import type {
  PalaceKnowledgePack,
  StarPack,
  PhiHoaOutPack,
  PhiHoaInPack,
  RelatedPalaceSlot,
} from "@/lib/interpretation/knowledge-pack";
import { MUTAGEN_LABELS, MUTAGEN_COLORS } from "@/lib/iztro-service";
import type { MutagenKey } from "@/lib/iztro-service";
import { elementOf, ELEMENT_VARS, ELEMENT_LABELS } from "@/lib/star-elements";
import { Markdown } from "./Markdown";

type Tab = "overview" | "stars" | "phihoa" | "related";

const TAB_LABELS: Record<Tab, string> = {
  overview: "Tổng quan",
  stars: "Sao",
  phihoa: "Phi hóa",
  related: "Liên quan",
};

const RELATED_LABELS: Record<RelatedPalaceSlot["role"], string> = {
  self: "Cung này",
  opposite: "Xung chiếu",
  "trine-3": "Tam hợp +4",
  "trine-9": "Tam hợp +8",
};

const PILL_CLASS: Record<MutagenKey, string> = {
  loc: "pill-loc",
  quyen: "pill-quyen",
  khoa: "pill-khoa",
  ki: "pill-ki",
};

function starColor(name: string): string {
  const el = elementOf(name);
  return el ? ELEMENT_VARS[el] : "var(--ink)";
}

function elementLabel(name: string): string {
  const el = elementOf(name);
  return el ? ELEMENT_LABELS[el] : "";
}

function MutagenPill({ k }: { k: MutagenKey }) {
  return (
    <span
      className={PILL_CLASS[k]}
      style={{
        display: "inline-block",
        padding: "1px 8px",
        borderRadius: 999,
        fontSize: 11,
        fontWeight: 600,
        letterSpacing: 0.3,
      }}
    >
      {MUTAGEN_LABELS[k]}
    </span>
  );
}

function BrightnessBar({ level }: { level: number }) {
  return (
    <span
      style={{
        display: "inline-flex",
        gap: 1,
        alignItems: "center",
        marginLeft: 4,
        verticalAlign: "middle",
      }}
      aria-hidden
    >
      {Array.from({ length: 7 }).map((_, i) => (
        <span
          key={i}
          style={{
            width: 2.5,
            height: 7,
            background: i < level ? "var(--ink-soft)" : "var(--rule-soft)",
            borderRadius: 1,
          }}
        />
      ))}
    </span>
  );
}

// ---------------------------------------------------------------------------

function RingRow({ ring }: { ring: PalaceKnowledgePack["rings"][number] }) {
  return (
    <div
      style={{
        padding: "6px 0",
        display: "flex",
        alignItems: "baseline",
        gap: 6,
        flexWrap: "wrap",
        borderBottom: "1px dashed var(--rule-soft)",
      }}
    >
      <span style={{ color: starColor(ring.starName), fontWeight: 500, fontSize: 14 }}>
        {ring.starName}
      </span>
      <span style={{ fontSize: 11, color: "var(--ink-faint)" }}>
        {ring.labels.join(" · ")}
      </span>
      {ring.info && (
        <span className="md-inline" style={{ fontSize: 12, color: "var(--ink-soft)" }}>
          — <Markdown text={ring.info.archetype} inline />
        </span>
      )}
    </div>
  );
}

function StarBlock({ star, compact }: { star: StarPack; compact: boolean }) {
  return (
    <div
      style={{
        padding: compact ? "8px 0" : "12px 0",
        borderBottom: "1px dashed var(--rule-soft)",
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline", gap: 6, flexWrap: "wrap" }}>
        <span
          style={{
            color: starColor(star.name),
            fontWeight: 600,
            fontSize: compact ? 14 : 16,
            fontFamily: "var(--serif)",
          }}
        >
          {star.name}
        </span>
        {star.brightness && (
          <span style={{ fontSize: 11, color: "var(--ink-faint)" }}>
            {star.brightness.vi_label}
            <BrightnessBar level={star.brightness.energy_level} />
          </span>
        )}
        <span style={{ fontSize: 11, color: "var(--ink-faint)" }}>
          {elementLabel(star.name)}
        </span>
        {star.natalMutagen && <MutagenPill k={star.natalMutagen} />}
      </div>
      {!compact && star.info && (
        <div
          className="md-inline"
          style={{
            fontSize: 13,
            color: "var(--ink-soft)",
            lineHeight: 1.6,
            marginTop: 6,
          }}
        >
          <span style={{ color: "var(--ink)", fontWeight: 500 }}>
            <Markdown text={star.info.archetype} inline />
          </span>{" "}
          <Markdown text={star.info.description} inline />
        </div>
      )}
      {!compact && star.brightness && (
        <div
          className="md-inline"
          style={{
            fontSize: 12,
            color: "var(--ink-faint)",
            lineHeight: 1.55,
            marginTop: 4,
            fontStyle: "italic",
          }}
        >
          <Markdown text={star.brightness.meaning} inline />
        </div>
      )}
      {compact && star.info && (
        <div
          className="md-inline"
          style={{
            fontSize: 12,
            color: "var(--ink-soft)",
            lineHeight: 1.5,
            marginTop: 2,
          }}
        >
          <Markdown text={star.info.archetype} inline />
        </div>
      )}
    </div>
  );
}

function PhiHoaOutItem({ item }: { item: PhiHoaOutPack }) {
  const color = MUTAGEN_COLORS[item.key];
  return (
    <div
      style={{
        padding: "10px 12px",
        borderLeft: `3px solid ${color}`,
        background: "var(--paper)",
        marginBottom: 8,
        borderRadius: "0 6px 6px 0",
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline", gap: 6, flexWrap: "wrap" }}>
        <MutagenPill k={item.key} />
        <span
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: starColor(item.starName),
          }}
        >
          {item.starName}
        </span>
        <span style={{ color: "var(--ink-faint)", fontSize: 12 }}>
          {item.isSelf
            ? "→ tự hóa"
            : item.targetPalace
              ? `→ ${item.targetPalace}`
              : "(không hiện)"}
        </span>
      </div>
      {(item.emitMeaning || item.selfMeaning) && (
        <div
          className="md-inline"
          style={{
            fontSize: 13,
            color: "var(--ink-soft)",
            lineHeight: 1.6,
            marginTop: 6,
          }}
        >
          {item.isSelf && item.selfMeaning ? (
            <>
              <span style={{ fontStyle: "italic", color: "var(--ink-faint)" }}>
                Tự hóa:{" "}
              </span>
              <Markdown text={item.selfMeaning} inline />
            </>
          ) : (
            <Markdown text={item.emitMeaning ?? ""} inline />
          )}
        </div>
      )}
    </div>
  );
}

function PhiHoaInItem({ item }: { item: PhiHoaInPack }) {
  const color = MUTAGEN_COLORS[item.key];
  return (
    <div
      style={{
        padding: "10px 12px",
        borderRight: `3px solid ${color}`,
        background: "var(--paper)",
        marginBottom: 8,
        borderRadius: "6px 0 0 6px",
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline", gap: 6, flexWrap: "wrap" }}>
        <MutagenPill k={item.key} />
        <span
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: starColor(item.starName),
          }}
        >
          {item.starName}
        </span>
        <span style={{ color: "var(--ink-faint)", fontSize: 12 }}>
          {item.sourcePalaceName ? `← ${item.sourcePalaceName}` : "(bản mệnh)"}
        </span>
      </div>
      {item.receiveMeaning && (
        <div
          className="md-inline"
          style={{
            fontSize: 13,
            color: "var(--ink-soft)",
            lineHeight: 1.6,
            marginTop: 6,
          }}
        >
          <Markdown text={item.receiveMeaning} inline />
        </div>
      )}
    </div>
  );
}

function RelatedCard({ slot }: { slot: RelatedPalaceSlot }) {
  return (
    <div
      style={{
        border: "1px solid var(--rule-soft)",
        borderRadius: 10,
        padding: 12,
        background: "var(--paper)",
        marginBottom: 10,
      }}
    >
      <div
        style={{
          fontSize: 10,
          textTransform: "uppercase",
          letterSpacing: 0.8,
          color: "var(--ink-faint)",
          fontWeight: 600,
          marginBottom: 4,
        }}
      >
        {RELATED_LABELS[slot.role]}
      </div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginBottom: 8 }}>
        <span
          style={{
            fontSize: 16,
            fontWeight: 600,
            color: "var(--ink)",
            fontFamily: "var(--serif)",
          }}
        >
          {slot.palaceName}
        </span>
        <span style={{ fontSize: 12, color: "var(--ink-faint)" }}>{slot.branch}</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        {slot.stars.length === 0 ? (
          <span style={{ fontSize: 12, color: "var(--ink-faint)" }}>—</span>
        ) : (
          slot.stars.map((s, i) => (
            <div
              key={i}
              style={{ fontSize: 13, display: "flex", alignItems: "baseline", gap: 6 }}
            >
              <span style={{ color: starColor(s.name), fontWeight: 500 }}>{s.name}</span>
              {s.brightnessLabel && (
                <span style={{ color: "var(--ink-faint)", fontSize: 11 }}>
                  {s.brightnessLabel}
                </span>
              )}
              {s.mutagen && <MutagenPill k={s.mutagen} />}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------

export interface PalaceCircuitMobileProps {
  pack: PalaceKnowledgePack;
}

export default function PalaceCircuitMobile({
  pack,
}: PalaceCircuitMobileProps) {
  const [tab, setTab] = useState<Tab>("overview");

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        minHeight: "100dvh",
        background: "var(--paper)",
        marginLeft: "calc(-1 * clamp(14px, 4vw, 24px))",
        marginRight: "calc(-1 * clamp(14px, 4vw, 24px))",
      }}
    >
      {/* Sticky header */}
      <div
        style={{
          position: "sticky",
          top: 0,
          zIndex: 10,
          background: "var(--paper-deep)",
          borderBottom: "1px solid var(--rule)",
          padding: "12px 16px 0",
        }}
      >
        <div style={{ display: "flex", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
          <h2
            style={{
              fontSize: 22,
              fontWeight: 500,
              fontFamily: "var(--serif)",
              margin: 0,
              color: "var(--ink)",
            }}
          >
            {pack.palaceName}
          </h2>
          <span style={{ fontSize: 12, color: "var(--ink-faint)" }}>
            {pack.stem} · {pack.branch}
          </span>
          <span
            style={{
              fontSize: 11,
              color: "var(--ink-faint)",
              textTransform: "uppercase",
              letterSpacing: 0.5,
              marginLeft: "auto",
            }}
          >
            {pack.period.label}
          </span>
        </div>

        {/* Tabs */}
        <div
          style={{
            display: "flex",
            gap: 4,
            marginTop: 12,
            overflowX: "auto",
            paddingBottom: 0,
          }}
        >
          {(Object.keys(TAB_LABELS) as Tab[]).map((t) => {
            const active = tab === t;
            return (
              <button
                key={t}
                onClick={() => setTab(t)}
                style={{
                  padding: "8px 14px",
                  border: "none",
                  background: "transparent",
                  color: active ? "var(--ink)" : "var(--ink-faint)",
                  fontSize: 13,
                  fontWeight: active ? 600 : 500,
                  cursor: "pointer",
                  borderBottom: active ? "2px solid var(--accent)" : "2px solid transparent",
                  whiteSpace: "nowrap",
                  fontFamily: "inherit",
                }}
              >
                {TAB_LABELS[t]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Body */}
      <div
        style={{
          flex: 1,
          padding: "16px 16px 100px",
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        {tab === "overview" && (
          <>
            {pack.palaceInfo && (
              <div
                className="md-inline"
                style={{
                  fontSize: 14,
                  color: "var(--ink-soft)",
                  fontStyle: "italic",
                  lineHeight: 1.6,
                  padding: "0 4px",
                }}
              >
                <Markdown text={pack.palaceInfo.essence} inline />
              </div>
            )}
            {pack.palaceInfo && (
              <Section title="Bài học cung">
                <BlockField label="Đời thường" body={pack.palaceInfo.domain} />
                <BlockField label="Tâm lý" body={pack.palaceInfo.psychological} />
                <BlockField label="Nghiệp duyên" body={pack.palaceInfo.spiritual} />
              </Section>
            )}
            {pack.branchInfo && (
              <Section title={`Chi ${pack.branchInfo.branch}`}>
                <div className="md-inline" style={{ fontSize: 14, color: "var(--ink)", fontWeight: 500, marginBottom: 4 }}>
                  <Markdown text={pack.branchInfo.archetype} inline />
                </div>
                <div className="md-inline" style={{ fontSize: 13, color: "var(--ink-soft)", lineHeight: 1.6, marginBottom: 10 }}>
                  <Markdown text={pack.branchInfo.tendencies} inline />
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 12 }}>
                  {pack.branchInfo.ngu_hanh && (
                    <KvRow
                      k="Ngũ hành"
                      v={`${pack.branchInfo.ngu_hanh}${pack.branchInfo.yang_yin ? ` (${pack.branchInfo.yang_yin})` : ""}`}
                    />
                  )}
                  {pack.branchInfo.season && <KvRow k="Mùa" v={pack.branchInfo.season} />}
                  {pack.branchInfo.nhi_hop_partner && (
                    <KvRow k="Nhị hợp" v={`${pack.branchInfo.nhi_hop_partner} — ${pack.branchInfo.nhi_hop_meaning ?? ""}`} />
                  )}
                  {pack.branchInfo.luc_xung_partner && (
                    <KvRow k="Lục xung" v={`${pack.branchInfo.luc_xung_partner} — ${pack.branchInfo.luc_xung_meaning ?? ""}`} />
                  )}
                  {pack.branchInfo.luc_hai_partner && (
                    <KvRow k="Lục hại" v={`${pack.branchInfo.luc_hai_partner} — ${pack.branchInfo.luc_hai_meaning ?? ""}`} />
                  )}
                </div>
              </Section>
            )}
            {pack.palaceInfo && pack.palaceInfo.dimensions.length > 0 && (
              <Section title="Khía cạnh cung phủ">
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {pack.palaceInfo.dimensions.map((d, i) => (
                    <div
                      key={i}
                      className="md-inline"
                      style={{
                        fontSize: 13,
                        color: "var(--ink-soft)",
                        lineHeight: 1.5,
                        paddingLeft: 10,
                        borderLeft: "2px solid var(--rule-soft)",
                      }}
                    >
                      <span style={{ color: "var(--ink)", fontWeight: 500 }}>{d.name}</span>
                      {d.note ? <span> — <Markdown text={d.note} inline /></span> : null}
                    </div>
                  ))}
                </div>
              </Section>
            )}
          </>
        )}

        {tab === "stars" && (
          <>
            {pack.stars.major.length > 0 && (
              <Section title={`Chính tinh (${pack.stars.major.length})`}>
                {pack.stars.major.map((s, i) => (
                  <StarBlock key={i} star={s} compact={false} />
                ))}
              </Section>
            )}
            {pack.stars.minor.length > 0 && (
              <Section title={`Phụ tinh (${pack.stars.minor.length})`}>
                {pack.stars.minor.map((s, i) => (
                  <StarBlock key={i} star={s} compact={true} />
                ))}
              </Section>
            )}
            {pack.stars.adjective.length > 0 && (
              <Section title={`Thần sát · sao lẻ (${pack.stars.adjective.length})`}>
                {pack.stars.adjective.map((s, i) => (
                  <StarBlock key={i} star={s} compact={true} />
                ))}
              </Section>
            )}
            {pack.rings.length > 0 && (
              <Section title={`Vòng (${pack.rings.length})`}>
                {pack.rings.map((r, i) => (
                  <RingRow key={i} ring={r} />
                ))}
              </Section>
            )}
            {(() => {
              const natalHoa = [...pack.stars.major, ...pack.stars.minor]
                .filter((s) => s.natalMutagen)
                .map((s) => ({ key: s.natalMutagen as MutagenKey, carrier: s.name }));
              if (natalHoa.length === 0) return null;
              return (
                <Section title={`Tứ Hóa nội cung (${natalHoa.length})`}>
                  {natalHoa.map((h, i) => {
                    const mutagenInfo =
                      pack.phiHoaOut.find((o) => o.key === h.key)?.mutagenInfo
                      ?? pack.phiHoaIn.find((p) => p.key === h.key)?.mutagenInfo
                      ?? null;
                    return (
                      <div
                        key={i}
                        style={{
                          padding: "10px 0",
                          borderBottom: "1px dashed var(--rule-soft)",
                          display: "flex",
                          flexDirection: "column",
                          gap: 4,
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
                          <span
                            style={{
                              fontSize: 16,
                              fontWeight: 600,
                              color: MUTAGEN_COLORS[h.key],
                              fontFamily: "var(--serif)",
                            }}
                          >
                            Hóa {MUTAGEN_LABELS[h.key]}
                          </span>
                          <span style={{ fontSize: 12, color: "var(--ink-faint)" }}>
                            gắn vào{" "}
                            <span style={{ color: starColor(h.carrier), fontWeight: 500 }}>
                              {h.carrier}
                            </span>
                          </span>
                        </div>
                        {mutagenInfo && (
                          <div className="md-inline" style={{ fontSize: 13, color: "var(--ink-soft)", lineHeight: 1.6 }}>
                            <Markdown text={mutagenInfo.description} inline />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </Section>
              );
            })()}
            {pack.stars.major.length === 0 &&
              pack.stars.minor.length === 0 &&
              pack.stars.adjective.length === 0 &&
              pack.rings.length === 0 && <Empty />}
          </>
        )}

        {tab === "phihoa" && (
          <>
            <Section title={`Phi hóa xuất (${pack.phiHoaOut.length})`}>
              {pack.phiHoaOut.length === 0 ? (
                <Empty />
              ) : (
                pack.phiHoaOut.map((o, i) => <PhiHoaOutItem key={i} item={o} />)
              )}
            </Section>
            <Section title={`Phi hóa nhập (${pack.phiHoaIn.length})`}>
              {pack.phiHoaIn.length === 0 ? (
                <Empty />
              ) : (
                pack.phiHoaIn.map((o, i) => <PhiHoaInItem key={i} item={o} />)
              )}
            </Section>
          </>
        )}

        {tab === "related" && (
          <>
            {pack.trietTuan.info.length > 0 && (
              <Section title="Tuần · Triệt">
                {pack.trietTuan.info.map((t, i) => (
                  <div
                    key={i}
                    style={{
                      padding: "10px 12px",
                      marginBottom: 8,
                      background: "var(--paper)",
                      borderLeft: `3px solid ${t.kind === "Triệt" ? "var(--crimson)" : "var(--indigo)"}`,
                      borderRadius: "0 6px 6px 0",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
                      <span
                        style={{
                          fontSize: 15,
                          fontWeight: 600,
                          color: t.kind === "Triệt" ? "var(--crimson)" : "var(--indigo)",
                          fontFamily: "var(--serif)",
                        }}
                      >
                        {t.kind}
                      </span>
                      {t.partnerBranch && (
                        <span style={{ fontSize: 12, color: "var(--ink-faint)" }}>
                          cặp với chi {t.partnerBranch}
                        </span>
                      )}
                    </div>
                    {t.row && (
                      <div className="md-inline" style={{ fontSize: 13, color: "var(--ink-soft)", lineHeight: 1.6, marginTop: 6 }}>
                        <span style={{ color: "var(--ink)", fontWeight: 500 }}>{t.row.archetype}</span>{" "}
                        <Markdown text={t.row.description} inline />
                      </div>
                    )}
                  </div>
                ))}
              </Section>
            )}
            {pack.related.map((r, i) => (
              <RelatedCard key={i} slot={r} />
            ))}
          </>
        )}
      </div>

    </div>
  );
}

// ---------------------------------------------------------------------------

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div
      style={{
        background: "var(--paper)",
        border: "1px solid var(--rule-soft)",
        borderRadius: 10,
        padding: "12px 14px",
      }}
    >
      <div
        style={{
          fontSize: 11,
          textTransform: "uppercase",
          letterSpacing: 0.8,
          color: "var(--ink-faint)",
          fontWeight: 600,
          marginBottom: 10,
          paddingBottom: 6,
          borderBottom: "1px solid var(--rule-soft)",
        }}
      >
        {title}
      </div>
      {children}
    </div>
  );
}

function BlockField({ label, body }: { label: string; body: string }) {
  return (
    <div style={{ marginBottom: 10 }}>
      <div
        style={{
          fontSize: 10,
          textTransform: "uppercase",
          letterSpacing: 0.5,
          color: "var(--ink-faint)",
          fontWeight: 600,
          marginBottom: 3,
        }}
      >
        {label}
      </div>
      <div className="md-inline" style={{ fontSize: 14, color: "var(--ink-soft)", lineHeight: 1.6 }}>
        <Markdown text={body} inline />
      </div>
    </div>
  );
}

function KvRow({ k, v }: { k: string; v: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
      <span
        style={{
          color: "var(--ink-faint)",
          fontSize: 10,
          textTransform: "uppercase",
          letterSpacing: 0.4,
        }}
      >
        {k}
      </span>
      <span className="md-inline" style={{ color: "var(--ink-soft)", fontSize: 13, lineHeight: 1.5 }}>
        <Markdown text={v} inline />
      </span>
    </div>
  );
}

function Empty() {
  return (
    <div style={{ fontSize: 13, color: "var(--ink-faint)", fontStyle: "italic", padding: 8 }}>
      Không có dữ liệu.
    </div>
  );
}
