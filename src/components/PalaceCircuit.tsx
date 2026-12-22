"use client";

/**
 * PalaceCircuit — desktop "Bloomberg" layout cho 1 cung.
 * Render Phase 1 (DB knowledge) — instant, không LLM.
 *
 * Inputs: PalaceKnowledgePack (đã assemble từ buildPalaceKnowledgePack).
 * Outputs: dense overview với tất cả thông tin cách cục hiện ra cùng lúc.
 */

import type {
  PalaceKnowledgePack,
  StarPack,
  PhiHoaOutPack,
  PhiHoaInPack,
  RelatedPalaceSlot,
} from "@/lib/interpretation/knowledge-pack";
// Note: rings type imported via PalaceKnowledgePack["rings"][number]
import { MUTAGEN_LABELS, MUTAGEN_COLORS } from "@/lib/iztro-service";
import type { MutagenKey } from "@/lib/iztro-service";
import { elementOf, ELEMENT_VARS, ELEMENT_LABELS } from "@/lib/star-elements";
import { Markdown } from "./Markdown";
import { starAnchorId } from "./detail/anchors";

// ---------------------------------------------------------------------------
// Helpers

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
  return el ? ELEMENT_LABELS[el] : "—";
}

// ---------------------------------------------------------------------------
// Sub-components

function MutagenPill({ k, size = "sm" }: { k: MutagenKey; size?: "sm" | "md" }) {
  return (
    <span
      className={PILL_CLASS[k]}
      style={{
        display: "inline-block",
        padding: size === "md" ? "2px 10px" : "1px 8px",
        borderRadius: 999,
        fontSize: size === "md" ? 12 : 11,
        fontWeight: 600,
        letterSpacing: 0.3,
      }}
    >
      {MUTAGEN_LABELS[k]}
    </span>
  );
}

function BrightnessBar({ level }: { level: number }) {
  // level 1-7. Render 7 thanh, fill `level` thanh.
  return (
    <span
      style={{
        display: "inline-flex",
        gap: 1,
        alignItems: "center",
        marginLeft: 6,
        verticalAlign: "middle",
      }}
      aria-hidden
    >
      {Array.from({ length: 7 }).map((_, i) => (
        <span
          key={i}
          style={{
            width: 3,
            height: 8,
            background: i < level ? "var(--ink-soft)" : "var(--rule-soft)",
            borderRadius: 1,
          }}
        />
      ))}
    </span>
  );
}

function StarRow({ star }: { star: StarPack }) {
  return (
    <div
      id={starAnchorId(star.name)}
      style={{
        scrollMarginTop: 16,
        padding: "8px 0",
        borderBottom: "1px dashed var(--rule-soft)",
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
        <span
          style={{
            color: starColor(star.name),
            fontWeight: 600,
            fontSize: 15,
            fontFamily: "var(--serif)",
          }}
        >
          {star.name}
        </span>
        {star.brightness && (
          <span
            style={{
              fontSize: 11,
              color: "var(--ink-faint)",
              textTransform: "uppercase",
              letterSpacing: 0.5,
            }}
          >
            {star.brightness.vi_label}
            <BrightnessBar level={star.brightness.energy_level} />
          </span>
        )}
        <span
          style={{
            fontSize: 11,
            color: "var(--ink-faint)",
          }}
        >
          {elementLabel(star.name)}
        </span>
        {star.natalMutagen && <MutagenPill k={star.natalMutagen} />}
      </div>
      {star.info && (
        <div
          style={{
            fontSize: 13,
            color: "var(--ink-soft)",
            lineHeight: 1.55,
            marginTop: 4,
          }}
        >
          <span className="md-inline" style={{ color: "var(--ink)", fontWeight: 500 }}>
            <Markdown text={star.info.archetype} inline />
          </span>
          <span className="md-inline" style={{ color: "var(--ink-soft)" }}>
            {" "}<Markdown text={star.info.description} inline />
          </span>
        </div>
      )}
      {star.brightness && (
        <div
          className="md-inline"
          style={{
            fontSize: 12,
            color: "var(--ink-faint)",
            lineHeight: 1.55,
            marginTop: 3,
            fontStyle: "italic",
          }}
        >
          <Markdown text={star.brightness.meaning} inline />
        </div>
      )}
    </div>
  );
}

function RingRow({ ring }: { ring: PalaceKnowledgePack["rings"][number] }) {
  return (
    <div
      style={{
        padding: "5px 0",
        display: "flex",
        alignItems: "baseline",
        gap: 6,
        flexWrap: "wrap",
        borderBottom: "1px dashed var(--rule-soft)",
      }}
    >
      <span style={{ color: starColor(ring.starName), fontWeight: 500, fontSize: 13 }}>
        {ring.starName}
      </span>
      <span style={{ fontSize: 10, color: "var(--ink-faint)" }}>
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

function CompactStarRow({ star }: { star: StarPack }) {
  return (
    <div
      id={starAnchorId(star.name)}
      style={{
        scrollMarginTop: 16,
        padding: "5px 0",
        display: "flex",
        alignItems: "baseline",
        gap: 6,
        flexWrap: "wrap",
        borderBottom: "1px dashed var(--rule-soft)",
      }}
    >
      <span style={{ color: starColor(star.name), fontWeight: 500, fontSize: 13 }}>
        {star.name}
      </span>
      {star.brightness && (
        <span style={{ fontSize: 10, color: "var(--ink-faint)" }}>
          {star.brightness.vi_label}
        </span>
      )}
      {star.natalMutagen && <MutagenPill k={star.natalMutagen} />}
      {star.info && (
        <span className="md-inline" style={{ fontSize: 12, color: "var(--ink-soft)" }}>
          — <Markdown text={star.info.archetype} inline />
        </span>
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
      <div style={{ display: "flex", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
        <MutagenPill k={item.key} size="md" />
        <span
          style={{
            fontSize: 14,
            fontWeight: 600,
            color: starColor(item.starName),
          }}
        >
          {item.starName}
        </span>
        <span style={{ color: "var(--ink-faint)", fontSize: 13 }}>
          {item.isSelf
            ? "→ tự hóa (quay vào cung này)"
            : item.targetPalace
              ? `→ cung ${item.targetPalace}`
              : "(không hiện trên lá số)"}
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
      <div style={{ display: "flex", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
        <MutagenPill k={item.key} size="md" />
        <span
          style={{
            fontSize: 14,
            fontWeight: 600,
            color: starColor(item.starName),
          }}
        >
          {item.starName}
        </span>
        <span style={{ color: "var(--ink-faint)", fontSize: 13 }}>
          {item.sourcePalaceName ? `← từ cung ${item.sourcePalaceName}` : "(bản mệnh)"}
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

function RelatedPalaceCard({ slot }: { slot: RelatedPalaceSlot }) {
  return (
    <div
      style={{
        border: "1px solid var(--rule-soft)",
        borderRadius: 8,
        padding: 10,
        background: "var(--paper)",
        minHeight: 110,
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
      <div
        style={{
          fontSize: 14,
          fontWeight: 600,
          color: "var(--ink)",
          fontFamily: "var(--serif)",
          marginBottom: 6,
        }}
      >
        {slot.palaceName}
        <span
          style={{
            fontSize: 11,
            color: "var(--ink-faint)",
            fontWeight: 400,
            marginLeft: 6,
            fontFamily: "var(--sans)",
          }}
        >
          {slot.branch}
        </span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        {slot.stars.length === 0 ? (
          <span style={{ fontSize: 12, color: "var(--ink-faint)" }}>—</span>
        ) : (
          slot.stars.map((s, i) => (
            <div
              key={i}
              style={{ fontSize: 12, display: "flex", alignItems: "baseline", gap: 4 }}
            >
              <span style={{ color: starColor(s.name), fontWeight: 500 }}>{s.name}</span>
              {s.brightnessLabel && (
                <span style={{ color: "var(--ink-faint)", fontSize: 10 }}>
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
// Main

export interface PalaceCircuitProps {
  pack: PalaceKnowledgePack;
}

export default function PalaceCircuit({ pack }: PalaceCircuitProps) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* ── Tóm lược cung (tiêu đề cung nằm ở PalaceScreen) ───────────── */}
      {(pack.palaceInfo || pack.natalPalaceName !== pack.palaceName) && (
        <div
          style={{
            padding: "12px 16px",
            background: "var(--paper-deep)",
            border: "1px solid var(--rule)",
            borderRadius: 12,
          }}
        >
          {pack.natalPalaceName !== pack.palaceName && (
            <div style={{ fontSize: 12, color: "var(--ink-faint)", fontStyle: "italic" }}>
              (bản mệnh: {pack.natalPalaceName})
            </div>
          )}
          {pack.palaceInfo && (
            <div
              className="md-inline"
              style={{
                fontSize: 14,
                color: "var(--ink-soft)",
                fontStyle: "italic",
                lineHeight: 1.55,
              }}
            >
              <Markdown text={pack.palaceInfo.essence} inline />
            </div>
          )}
        </div>
      )}

      {/* ── 2-col main: Lesson info × Stars ────────────────────────────── */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1.2fr)",
          gap: 16,
        }}
        className="palace-circuit-main"
      >
        {/* LEFT: Lesson + Branch + Dimensions */}
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {pack.palaceInfo && (
            <Section title="Bài học cung">
              <BlockField label="Đời thường" body={pack.palaceInfo.domain} />
              <BlockField label="Tâm lý" body={pack.palaceInfo.psychological} />
              <BlockField label="Nghiệp duyên" body={pack.palaceInfo.spiritual} />
            </Section>
          )}
          {pack.branchInfo && (
            <Section title={`Chi ${pack.branchInfo.branch}`}>
              <div className="md-inline" style={{ fontSize: 13, color: "var(--ink)", fontWeight: 500, marginBottom: 4 }}>
                <Markdown text={pack.branchInfo.archetype} inline />
              </div>
              <div className="md-inline" style={{ fontSize: 13, color: "var(--ink-soft)", lineHeight: 1.55, marginBottom: 8 }}>
                <Markdown text={pack.branchInfo.tendencies} inline />
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(2, 1fr)",
                  gap: 6,
                  fontSize: 12,
                }}
              >
                {pack.branchInfo.ngu_hanh && (
                  <KvRow k="Ngũ hành" v={`${pack.branchInfo.ngu_hanh}${pack.branchInfo.yang_yin ? ` (${pack.branchInfo.yang_yin})` : ""}`} />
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
            <Section title="Các khía cạnh cung phủ">
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                {pack.palaceInfo.dimensions.map((d, i) => (
                  <div
                    key={i}
                    className="md-inline"
                    style={{
                      fontSize: 12,
                      color: "var(--ink-soft)",
                      lineHeight: 1.5,
                      paddingLeft: 8,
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
        </div>

        {/* RIGHT: Stars */}
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {pack.stars.major.length > 0 && (
            <Section title={`Chính tinh (${pack.stars.major.length})`}>
              {pack.stars.major.map((s, i) => (
                <StarRow key={i} star={s} />
              ))}
            </Section>
          )}
          {pack.stars.minor.length > 0 && (
            <Section title={`Phụ tinh (${pack.stars.minor.length})`}>
              {pack.stars.minor.map((s, i) => (
                <CompactStarRow key={i} star={s} />
              ))}
            </Section>
          )}
          {pack.stars.adjective.length > 0 && (
            <Section title={`Sao khác · thần sát (${pack.stars.adjective.length})`}>
              {pack.stars.adjective.map((s, i) => (
                <CompactStarRow key={i} star={s} />
              ))}
            </Section>
          )}
          {pack.rings.length > 0 && (
            <Section title={`Vòng sao (${pack.rings.length})`}>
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
                  const mutagenInfo = pack.phiHoaOut.find((o) => o.key === h.key)?.mutagenInfo
                    ?? pack.phiHoaIn.find((p) => p.key === h.key)?.mutagenInfo
                    ?? null;
                  return (
                    <div
                      key={i}
                      style={{
                        padding: "8px 0",
                        borderBottom: "1px dashed var(--rule-soft)",
                        display: "flex",
                        flexDirection: "column",
                        gap: 4,
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
                        <span
                          style={{
                            fontSize: 14,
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
                        <div className="md-inline" style={{ fontSize: 12, color: "var(--ink-soft)", lineHeight: 1.5 }}>
                          <Markdown text={mutagenInfo.description} inline />
                        </div>
                      )}
                    </div>
                  );
                })}
              </Section>
            );
          })()}
        </div>
      </div>

      {/* ── Phi hóa OUT × IN ──────────────────────────────────────────── */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)",
          gap: 16,
        }}
        className="palace-circuit-phihoa"
      >
        <Section title={`Phi Hóa từ cung này (${pack.phiHoaOut.length})`}>
          {pack.phiHoaOut.length === 0 ? (
            <Empty />
          ) : (
            pack.phiHoaOut.map((o, i) => <PhiHoaOutItem key={i} item={o} />)
          )}
        </Section>
        <Section title={`Phi Hóa vào cung này (${pack.phiHoaIn.length})`}>
          {pack.phiHoaIn.length === 0 ? (
            <Empty />
          ) : (
            pack.phiHoaIn.map((o, i) => <PhiHoaInItem key={i} item={o} />)
          )}
        </Section>
      </div>

      {/* ── Tuần / Triệt ──────────────────────────────────────────────── */}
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
                    fontSize: 14,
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

      {/* ── Tam phương tứ chính ───────────────────────────────────────── */}
      <Section title="Tam phương tứ chính">
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 10,
          }}
          className="palace-circuit-related"
        >
          {pack.related.map((r, i) => (
            <RelatedPalaceCard key={i} slot={r} />
          ))}
        </div>
      </Section>

      {/* Responsive: collapse 2-col → 1-col on narrower screens */}
      <style jsx>{`
        @media (max-width: 900px) {
          :global(.palace-circuit-main),
          :global(.palace-circuit-phihoa) {
            grid-template-columns: 1fr !important;
          }
          :global(.palace-circuit-related) {
            grid-template-columns: repeat(2, 1fr) !important;
          }
        }
      `}</style>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Section + util sub-components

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
          marginBottom: 8,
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
    <div style={{ marginBottom: 8 }}>
      <div
        style={{
          fontSize: 10,
          textTransform: "uppercase",
          letterSpacing: 0.5,
          color: "var(--ink-faint)",
          fontWeight: 600,
          marginBottom: 2,
        }}
      >
        {label}
      </div>
      <div className="md-inline" style={{ fontSize: 13, color: "var(--ink-soft)", lineHeight: 1.55 }}>
        <Markdown text={body} inline />
      </div>
    </div>
  );
}

function KvRow({ k, v }: { k: string; v: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
      <span style={{ color: "var(--ink-faint)", fontSize: 10, textTransform: "uppercase", letterSpacing: 0.4 }}>
        {k}
      </span>
      <span className="md-inline" style={{ color: "var(--ink-soft)", fontSize: 12, lineHeight: 1.4 }}>
        <Markdown text={v} inline />
      </span>
    </div>
  );
}

function Empty() {
  return (
    <div style={{ fontSize: 12, color: "var(--ink-faint)", fontStyle: "italic", padding: 8 }}>
      Không có dữ liệu trên cung này.
    </div>
  );
}

// ---------------------------------------------------------------------------
// Dữ kiện cung dạng sách: mỗi khối là một mục ngang hàng (tab Dữ kiện → BookAppendix, mục lục đầy đủ).

export interface PalaceDataSection {
  id: string;
  title: string;
  /** Mục con hiện trong mục lục (vd từng sao), trỏ tới id phần tử trong mục. */
  items?: { id: string; label: string }[];
  node: React.ReactNode;
}

export function palaceDataSections(pack: PalaceKnowledgePack): PalaceDataSection[] {
  const out: PalaceDataSection[] = [];
  const starItems = (list: StarPack[]) => list.map((s) => ({ id: starAnchorId(s.name), label: s.name }));

  if (pack.palaceInfo) {
    out.push({
      id: "du-kien-bai-hoc",
      title: "Bài học cung",
      node: (
        <>
          <BlockField label="Đời thường" body={pack.palaceInfo.domain} />
          <BlockField label="Tâm lý" body={pack.palaceInfo.psychological} />
          <BlockField label="Nghiệp duyên" body={pack.palaceInfo.spiritual} />
        </>
      ),
    });
  }
  if (pack.branchInfo) {
    const b = pack.branchInfo;
    out.push({
      id: "du-kien-chi",
      title: `Chi ${b.branch}`,
      node: (
        <>
          <div className="md-inline" style={{ color: "var(--ink)", fontWeight: 500, marginBottom: 4 }}>
            <Markdown text={b.archetype} inline />
          </div>
          <div className="md-inline" style={{ color: "var(--ink-soft)", marginBottom: 10 }}>
            <Markdown text={b.tendencies} inline />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {b.ngu_hanh && <KvRow k="Ngũ hành" v={`${b.ngu_hanh}${b.yang_yin ? ` (${b.yang_yin})` : ""}`} />}
            {b.season && <KvRow k="Mùa" v={b.season} />}
            {b.nhi_hop_partner && <KvRow k="Nhị hợp" v={`${b.nhi_hop_partner} — ${b.nhi_hop_meaning ?? ""}`} />}
            {b.luc_xung_partner && <KvRow k="Lục xung" v={`${b.luc_xung_partner} — ${b.luc_xung_meaning ?? ""}`} />}
            {b.luc_hai_partner && <KvRow k="Lục hại" v={`${b.luc_hai_partner} — ${b.luc_hai_meaning ?? ""}`} />}
          </div>
        </>
      ),
    });
  }
  if (pack.palaceInfo && pack.palaceInfo.dimensions.length > 0) {
    out.push({
      id: "du-kien-khia-canh",
      title: "Các khía cạnh cung phủ",
      node: (
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {pack.palaceInfo.dimensions.map((d, i) => (
            <div key={i} className="md-inline" style={{ color: "var(--ink-soft)", paddingLeft: 10, borderLeft: "2px solid var(--rule-soft)" }}>
              <span style={{ color: "var(--ink)", fontWeight: 500 }}>{d.name}</span>
              {d.note ? <span> — <Markdown text={d.note} inline /></span> : null}
            </div>
          ))}
        </div>
      ),
    });
  }
  if (pack.stars.major.length > 0) {
    out.push({
      id: "du-kien-chinh-tinh",
      title: `Chính tinh (${pack.stars.major.length})`,
      items: starItems(pack.stars.major),
      node: pack.stars.major.map((s, i) => <StarRow key={i} star={s} />),
    });
  }
  if (pack.stars.minor.length > 0) {
    out.push({
      id: "du-kien-phu-tinh",
      title: `Phụ tinh (${pack.stars.minor.length})`,
      items: starItems(pack.stars.minor),
      node: pack.stars.minor.map((s, i) => <CompactStarRow key={i} star={s} />),
    });
  }
  if (pack.stars.adjective.length > 0) {
    out.push({
      id: "du-kien-sao-khac",
      title: `Sao khác · thần sát (${pack.stars.adjective.length})`,
      items: starItems(pack.stars.adjective),
      node: pack.stars.adjective.map((s, i) => <CompactStarRow key={i} star={s} />),
    });
  }
  if (pack.rings.length > 0) {
    out.push({
      id: "du-kien-vong-sao",
      title: `Vòng sao (${pack.rings.length})`,
      node: pack.rings.map((r, i) => <RingRow key={i} ring={r} />),
    });
  }
  const natalHoa = [...pack.stars.major, ...pack.stars.minor]
    .filter((s) => s.natalMutagen)
    .map((s) => ({ key: s.natalMutagen as MutagenKey, carrier: s.name }));
  if (natalHoa.length > 0) {
    out.push({
      id: "du-kien-tu-hoa",
      title: `Tứ Hóa nội cung (${natalHoa.length})`,
      node: natalHoa.map((h, i) => {
        const info = pack.phiHoaOut.find((o) => o.key === h.key)?.mutagenInfo ?? pack.phiHoaIn.find((p) => p.key === h.key)?.mutagenInfo ?? null;
        return (
          <div key={i} style={{ padding: "8px 0", borderBottom: "1px dashed var(--rule-soft)" }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
              <span style={{ fontWeight: 600, color: MUTAGEN_COLORS[h.key], fontFamily: "var(--serif)", fontSize: "1.05em" }}>Hóa {MUTAGEN_LABELS[h.key]}</span>
              <span style={{ color: "var(--ink-faint)", fontSize: "0.88em" }}>
                gắn vào <span style={{ color: starColor(h.carrier), fontWeight: 500 }}>{h.carrier}</span>
              </span>
            </div>
            {info && (
              <div className="md-inline" style={{ color: "var(--ink-soft)", marginTop: 4 }}>
                <Markdown text={info.description} inline />
              </div>
            )}
          </div>
        );
      }),
    });
  }
  out.push({
    id: "du-kien-phi-hoa-xuat",
    title: `Phi Hóa từ cung này (${pack.phiHoaOut.length})`,
    node: pack.phiHoaOut.length === 0 ? <Empty /> : pack.phiHoaOut.map((o, i) => <PhiHoaOutItem key={i} item={o} />),
  });
  out.push({
    id: "du-kien-phi-hoa-nhap",
    title: `Phi Hóa vào cung này (${pack.phiHoaIn.length})`,
    node: pack.phiHoaIn.length === 0 ? <Empty /> : pack.phiHoaIn.map((o, i) => <PhiHoaInItem key={i} item={o} />),
  });
  if (pack.trietTuan.info.length > 0) {
    out.push({
      id: "du-kien-tuan-triet",
      title: "Tuần · Triệt",
      node: pack.trietTuan.info.map((t, i) => (
        <div key={i} style={{ padding: "4px 0 10px 14px", marginBottom: 8, borderLeft: `3px solid ${t.kind === "Triệt" ? "var(--crimson)" : "var(--indigo)"}` }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
            <span style={{ fontWeight: 600, color: t.kind === "Triệt" ? "var(--crimson)" : "var(--indigo)", fontFamily: "var(--serif)", fontSize: "1.05em" }}>{t.kind}</span>
            {t.partnerBranch && <span style={{ color: "var(--ink-faint)", fontSize: "0.88em" }}>cặp với chi {t.partnerBranch}</span>}
          </div>
          {t.row && (
            <div className="md-inline" style={{ color: "var(--ink-soft)", marginTop: 6 }}>
              <span style={{ color: "var(--ink)", fontWeight: 500 }}>{t.row.archetype}</span> <Markdown text={t.row.description} inline />
            </div>
          )}
        </div>
      )),
    });
  }
  out.push({
    id: "du-kien-tam-phuong",
    title: "Tam phương tứ chính",
    node: (
      <div className="book-data-grid">
        {/* Từng cặp: trong khung lật trang mỗi cặp là một khối không bị cắt đôi. */}
        {[0, 2].map((k) => (
          <div key={k} className="book-data-pair">
            {pack.related.slice(k, k + 2).map((r, i) => (
              <RelatedPalaceCard key={i} slot={r} />
            ))}
          </div>
        ))}
      </div>
    ),
  });
  return out;
}
