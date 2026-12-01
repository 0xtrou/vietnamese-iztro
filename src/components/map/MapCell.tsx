"use client";

/**
 * Một ô cung trên bản đồ. Hai chế độ:
 *  - "full": đủ dữ liệu như ChartView cũ (sao + độ sáng + Hóa natal + sao lẻ + vòng + Tuần/Triệt
 *    + phi hóa đi ra + phi hóa nhập về + Đại hạn + sao Lưu).
 *  - "compact" (điện thoại): tên cung + chính tinh + độ sáng + chấm Hóa; phần còn lại nằm ở panel Luận cung.
 */
import type { CSSProperties } from "react";
import { MUTAGEN_LABELS, PHI_HOA_LABELS, type MutagenKey } from "@/lib/iztro-service";
import { elementOf, ELEMENT_VARS } from "@/lib/star-elements";
import { HOA_VAR, MIEN_VAR } from "@/lib/mien";
import { useKnowledge } from "@/lib/knowledge-context";
import { CACH_TYPE_LABEL } from "@/components/cach-cuc/useCachCuc";
import { CachTypeChip } from "@/components/cach-cuc/CachTypeChip";
import { splitCat } from "@/lib/star-class";
import { ComboBadges } from "@/components/cach-cuc/ComboBadge";
import { COMBO_KINDS } from "@/components/cach-cuc/combo";
import type { PalaceCombo } from "@/components/cach-cuc/combo";
import type { CellCachLine, CellModel, StarLine } from "./map-data";

export function starColor(name: string): string {
  const el = elementOf(name);
  return el ? ELEMENT_VARS[el] : "var(--ink)";
}
export function fadedStarColor(name: string): string {
  const el = elementOf(name);
  return el ? ELEMENT_VARS[el] : "var(--ink-soft)";
}

/** Dữ liệu lá số không bao giờ bị cắt: cho xuống dòng, ô cao theo nội dung. */
const ellipsis: CSSProperties = { whiteSpace: "normal", overflowWrap: "anywhere", minWidth: 0 };

export function HoaPill({ k, prefix }: { k: MutagenKey; prefix?: string }) {
  return (
    <span
      style={{
        flexShrink: 0, fontSize: 10, fontWeight: 600, lineHeight: 1.3, padding: "0 6px",
        borderRadius: 999, color: HOA_VAR[k], border: `1px solid ${HOA_VAR[k]}`, whiteSpace: "nowrap",
      }}
      title={`Hóa ${MUTAGEN_LABELS[k]} (bản mệnh)`}
    >
      {prefix}{MUTAGEN_LABELS[k]}
    </span>
  );
}

/** Dấu cung Thân: cùng ngôn ngữ chữ-viên với tên cung Mệnh, nowrap để không vỡ dòng. */
export function ThanBadge({ compact, withMenh }: { compact?: boolean; withMenh?: boolean }) {
  return (
    <span
      role="img"
      aria-label="Cung Thân"
      title={withMenh ? "Thân cư Mệnh — cung Mệnh cũng là cung Thân" : "Cung Thân"}
      style={{
        flexShrink: 0, fontSize: compact ? 9 : 10.5, fontWeight: 700, lineHeight: 1.3, letterSpacing: 0.3,
        padding: compact ? "0 5px" : "1px 8px", borderRadius: 999, whiteSpace: "nowrap",
        background: "var(--accent)", color: "var(--paper)", alignSelf: "center",
      }}
    >
      Thân
    </span>
  );
}

export interface CellTag { text: string; tone: "accent" | "ink" | "indigo" }

const TAG_BG: Record<CellTag["tone"], string> = {
  accent: "var(--accent)",
  ink: "var(--ink)",
  indigo: "var(--indigo)",
};

export interface MapCellProps {
  cell: CellModel;
  mode: "full" | "compact";
  selected: boolean;
  dimmed: boolean;
  tags: CellTag[];
  onSelect: (branch: string) => void;
  /** Mở trang luận giải cung (nút "Xem luận giải cung" trong ô đang chọn; bấm lại ô đang chọn cũng mở). */
  onOpen?: (branch: string) => void;
  /** Ghim "Đã luận" khi cung này có bản luận giải đã lưu. */
  pin?: boolean;
  /** Cách cục kinh điển khớp tại cung (đã tải lười; rỗng khi đang tải / không có). */
  cach?: CellCachLine[];
  /** Đếm combo Đắc cách / Phản vi kỳ cách của cung. */
  combo?: PalaceCombo;
  comboHref?: (branch: string) => string;
  setRef: (branch: string, el: HTMLDivElement | null) => void;
}

export function MapCell({ cell, mode, selected, dimmed, tags, onSelect, onOpen, pin, cach, combo, comboHref, setRef }: MapCellProps) {
  const compact = mode === "compact";
  const cachLines = cach ?? [];
  const cachAria = cachLines.length > 0 ? ` Cách cục: ${cachLines.map((l) => (l.type ? `${l.name} (${CACH_TYPE_LABEL[l.type]})` : l.name)).join("; ")}.` : "";
  const tint = cell.mien ? MIEN_VAR[cell.mien] : "var(--paper-deep)";
  const differs = cell.natalName !== cell.periodName;
  const pinned = !!pin;

  return (
    <div
      ref={(el) => setRef(cell.branch, el)}
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      aria-label={`Cung ${cell.periodName}, ${cell.stem} ${cell.branch}${cell.isBody ? (cell.natalName === "Mệnh" ? ". Cung Thân, Thân cư Mệnh" : ". Cung Thân") : ""}.${cachAria} ${selected && onOpen ? "Bấm để xem luận giải cung." : "Bấm để chọn cung."}`}
      onClick={() => (selected && onOpen ? onOpen(cell.branch) : onSelect(cell.branch))}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (selected && onOpen) onOpen(cell.branch);
          else onSelect(cell.branch);
        }
      }}
      style={{
        gridRow: cell.row + 1,
        gridColumn: cell.col + 1,
        background: tint,
        opacity: dimmed ? 0.68 : 1,
        border: selected ? "2px solid var(--accent)" : "1px solid var(--rule)",
        borderRadius: compact ? 8 : 10,
        boxSizing: "border-box",
        padding: compact ? "7px 6px 6px" : "12px 12px 10px",
        display: "flex",
        flexDirection: "column",
        gap: compact ? 2 : 5,
        position: "relative",
        cursor: "pointer",
        minWidth: 0,
        color: "var(--ink)",
        transition: "opacity .15s",
      }}
    >
      {tags.length > 0 && (
        <span style={{ position: "absolute", top: -9, left: 8, right: 8, display: "flex", gap: 4, pointerEvents: "none", zIndex: 2 }}>
          {tags.map((t) => (
            <span
              key={t.text}
              style={{
                fontSize: compact ? 8.5 : 10, fontWeight: 600, letterSpacing: 0.4, padding: compact ? "1px 5px" : "2px 8px",
                borderRadius: 999, background: TAG_BG[t.tone], color: "var(--paper)", whiteSpace: "nowrap", textTransform: "uppercase",
              }}
            >
              {t.text}
            </span>
          ))}
        </span>
      )}

      {pinned && (
        <span
          title="Cung này đã có bản luận giải được lưu"
          style={{
            alignSelf: "flex-start", fontSize: compact ? 8.5 : 10, fontWeight: 600, lineHeight: 1.3, padding: compact ? "0 5px" : "0 7px",
            borderRadius: 999, border: "1px solid var(--accent)", color: "var(--accent)", background: "var(--paper-raised)", whiteSpace: "nowrap",
          }}
        >
          Đã luận
        </span>
      )}

      {/* Tên cung + can chi */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: "0 6px", minWidth: 0 }}>
        <span style={{ display: "inline-flex", alignItems: "center", flexWrap: "wrap", gap: "2px 6px", minWidth: 0 }}>
          <span style={{ fontFamily: "var(--serif)", fontWeight: 500, fontSize: compact ? 13 : 17, lineHeight: 1.2, ...ellipsis }}>
            {cell.periodName}
          </span>
          {cell.isBody && <ThanBadge compact={compact} withMenh={cell.natalName === "Mệnh"} />}
        </span>
        {!compact && (
          <span style={{ fontSize: 11, color: "var(--ink-soft)", flexShrink: 0, whiteSpace: "nowrap" }}>
            {cell.stem} {cell.branch}
          </span>
        )}
      </div>
      {!compact && differs && (
        <span style={{ fontSize: 10, color: "var(--ink-soft)", fontStyle: "italic", ...ellipsis }}>
          bản mệnh: {cell.natalName}
        </span>
      )}

      {compact ? <CompactBody cell={cell} cach={cachLines} combo={combo} comboHref={comboHref} /> : <FullBody cell={cell} cach={cachLines} combo={combo} comboHref={comboHref} />}

      {selected && onOpen && !compact && (
        <button
          type="button"
          data-cta
          onClick={(e) => {
            e.stopPropagation();
            onOpen(cell.branch);
          }}
          style={{
            marginTop: 4, alignSelf: "stretch", minHeight: 38, padding: "0 12px", borderRadius: 8, border: "none",
            background: "var(--accent)", color: "#FFF8EE", fontFamily: "var(--sans)", fontSize: 13, fontWeight: 600,
            cursor: "pointer", whiteSpace: "nowrap",
          }}
        >
          Xem luận giải cung →
        </button>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------

function StarRow({ s, size, bold }: { s: StarLine; size: number; bold?: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-start", flexWrap: "wrap", gap: "0 5px", minWidth: 0, lineHeight: 1.3 }}>
      <span aria-hidden style={{ width: 7, marginTop: 5, height: 7, borderRadius: 999, background: starColor(s.name), flexShrink: 0 }} />
      <span style={{ fontSize: size, fontWeight: bold ? 600 : 500, color: starColor(s.name), ...ellipsis }}>{s.name}</span>
      {s.brightness && (
        <span style={{ fontSize: 10, color: "var(--ink-soft)", flexShrink: 0, whiteSpace: "nowrap" }}>{s.brightness}</span>
      )}
      {s.hoa && <HoaPill k={s.hoa} />}
    </div>
  );
}

function StarColumn({ minor, adjective }: { minor: StarLine[]; adjective: string[] }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
      {minor.map((s) => <StarRow key={s.name} s={s} size={12} />)}
      {adjective.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0 8px", fontSize: 10.5, fontStyle: "italic", lineHeight: 1.45, marginTop: minor.length ? 2 : 0 }}>
          {adjective.map((n) => (
            <span key={n} style={{ color: fadedStarColor(n), whiteSpace: "nowrap" }}>{n}</span>
          ))}
        </div>
      )}
    </div>
  );
}

function FullBody({ cell, cach, combo, comboHref }: { cell: CellModel; cach: CellCachLine[]; combo?: PalaceCombo; comboHref?: (b: string) => string }) {
  const { index } = useKnowledge();
  const tsEssence = cell.changsheng ? index?.trangSinhStar.get(cell.changsheng)?.essence : undefined;
  const tsTip = cell.changsheng ? `Vòng Tràng Sinh: ${cell.changsheng}${tsEssence ? ` — ${tsEssence}` : ""}` : undefined;
  const y = cell.yearly;
  const hasYearly = y && (y.suiqianStar || y.jiangqianStar || y.yearlyMutagens.length > 0 || y.extraStars.length > 0);
  const minorSplit = splitCat(cell.minor, (s) => s.name);
  const adjSplit = splitCat(cell.adjective, (n) => n);
  return (
    <>
      {cell.major.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {cell.major.map((s) => <StarRow key={s.name} s={s} size={17} bold />)}
        </div>
      )}

      {/* Hai cột ngầm (không nhãn): trái là cát tinh, phải là các sao còn lại. Chính tinh không chia, đứng hàng trên. */}
      {(cell.minor.length > 0 || cell.adjective.length > 0) && (
        <div data-star-cols style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)", columnGap: 10, alignItems: "start" }}>
          <StarColumn minor={minorSplit.cat} adjective={adjSplit.cat} />
          <StarColumn minor={minorSplit.other} adjective={adjSplit.other} />
        </div>
      )}

      {cell.topRings.length > 0 && (
        <div style={{ fontSize: 10, color: "var(--ink-soft)", lineHeight: 1.45 }}>
          {cell.topRings.map((n, i) => (
            <span key={n + i}>
              {i > 0 && " · "}
              <span style={{ color: fadedStarColor(n), whiteSpace: "nowrap" }}>{n}</span>
            </span>
          ))}
        </div>
      )}

      {hasYearly && y && (
        <div style={{ borderTop: "1px dashed var(--rule)", paddingTop: 4, fontSize: 10, color: "var(--ink-soft)", lineHeight: 1.5 }}>
          {y.yearlyMutagens.length > 0 && (
            <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginBottom: 2 }}>
              {y.yearlyMutagens.map((m, i) => (
                <span
                  key={i}
                  title={`Lưu Hóa ${MUTAGEN_LABELS[m.key]} năm này gắn vào ${m.starName}`}
                  style={{ fontSize: 10, fontWeight: 600, padding: "0 6px", borderRadius: 999, color: HOA_VAR[m.key], border: `1px solid ${HOA_VAR[m.key]}`, whiteSpace: "nowrap" }}
                >
                  Lưu Hóa {MUTAGEN_LABELS[m.key]}
                </span>
              ))}
            </div>
          )}
          {y.extraStars.length > 0 && (
            <div>
              {y.extraStars.map((s, i) => (
                <span key={i}>
                  {i > 0 && " · "}
                  <span style={{ color: fadedStarColor(s.name), fontWeight: 500, whiteSpace: "nowrap" }}>{s.name}</span>
                </span>
              ))}
            </div>
          )}
          {(y.suiqianStar || y.jiangqianStar) && (
            <div>
              {y.suiqianStar && <span style={{ marginRight: 8, whiteSpace: "nowrap" }}>Lưu <span style={{ color: fadedStarColor(y.suiqianStar) }}>{y.suiqianStar}</span></span>}
              {y.jiangqianStar && <span style={{ whiteSpace: "nowrap" }}>Lưu <span style={{ color: fadedStarColor(y.jiangqianStar) }}>{y.jiangqianStar}</span></span>}
            </div>
          )}
        </div>
      )}

      <CachList cach={cach} combo={combo} comboHref={comboHref} />

      <div style={{ marginTop: "auto", paddingTop: 4, display: "flex", flexDirection: "column", gap: 4 }}>
        {(cell.triet || cell.tuan) && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
            {cell.triet && (
              <span title={`Triệt — cặp với cung ${cell.triet.partner}`} style={{ fontSize: 10, padding: "0 6px", borderRadius: 999, background: "var(--crimson)", color: "var(--paper)", whiteSpace: "nowrap" }}>
                Triệt ↔ {cell.triet.partner}
              </span>
            )}
            {cell.tuan && (
              <span title={`Tuần — cặp với cung ${cell.tuan.partner}`} style={{ fontSize: 10, padding: "0 6px", borderRadius: 999, background: "var(--indigo)", color: "var(--paper)", whiteSpace: "nowrap" }}>
                Tuần ↔ {cell.tuan.partner}
              </span>
            )}
          </div>
        )}

        {cell.outgoing.length > 0 && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "0 8px", fontSize: 10, lineHeight: 1.45 }}>
            {cell.outgoing.map((m) => {
              const label = m.isSelf ? "tự hóa" : m.targetPalace ? `→ ${m.targetPalace}` : "(không hiện)";
              const tip = m.isSelf
                ? `Tự hóa ${MUTAGEN_LABELS[m.key]} — ${m.starName} (theo can ${cell.stem})`
                : m.targetPalace
                  ? `Hóa ${MUTAGEN_LABELS[m.key]} → ${m.starName} tại cung ${m.targetPalace} (${m.targetBranch})`
                  : `Sao ${m.starName} không hiện trên lá số`;
              return (
                <div key={m.key} title={tip} style={{ color: HOA_VAR[m.key], ...ellipsis }}>
                  <strong>{MUTAGEN_LABELS[m.key]}</strong>
                  <span style={{ color: m.isSelf ? HOA_VAR[m.key] : "var(--ink-soft)", fontStyle: m.isSelf ? "italic" : "normal", fontWeight: m.isSelf ? 600 : 400, opacity: !m.targetPalace && !m.isSelf ? 0.6 : 1 }}>
                    {" "}{label}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {cell.landings.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
            {cell.landings.map((ph, i) => (
              <span
                key={i}
                title={`Phi Hóa vận hạn: ${PHI_HOA_LABELS[ph.key]} → ${ph.starName} (nhập về cung này)`}
                style={{ fontSize: 10, padding: "0 6px", borderRadius: 4, background: HOA_VAR[ph.key], color: "var(--paper)", maxWidth: "100%", ...ellipsis }}
              >
                ↓ Hóa {MUTAGEN_LABELS[ph.key]} {ph.starName}
              </span>
            ))}
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 6, fontSize: 10.5, color: "var(--ink-soft)" }}>
          <span style={{ whiteSpace: "nowrap", flexShrink: 0 }}>{cell.decadalRange ? `${cell.decadalRange[0]}-${cell.decadalRange[1]}t` : ""}</span>
          {cell.changsheng && <span title={tsTip} aria-label={tsTip} style={{ fontStyle: "italic", letterSpacing: 0.4, ...ellipsis }}>{cell.changsheng}</span>}
        </div>
      </div>
    </>
  );
}

function CompactBody({ cell, cach, combo, comboHref }: { cell: CellModel; cach: CellCachLine[]; combo?: PalaceCombo; comboHref?: (b: string) => string }) {
  const stars = cell.major.length > 0 ? cell.major : cell.minor.slice(0, 2);
  const abbr = (b: string | null) => (b ? b.slice(0, 1) : "");
  return (
    <>
      <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
        {stars.map((s) => (
          <div key={s.name} style={{ display: "flex", alignItems: "flex-start", flexWrap: "wrap", gap: "0 3px", minWidth: 0, lineHeight: 1.25 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: starColor(s.name), ...ellipsis }}>{s.name}</span>
            {s.brightness && <span style={{ fontSize: 9, color: "var(--ink-soft)", flexShrink: 0 }}>{abbr(s.brightness)}</span>}
            {s.hoa && <span aria-label={`Hóa ${MUTAGEN_LABELS[s.hoa]}`} style={{ width: 7, height: 7, borderRadius: 999, background: HOA_VAR[s.hoa], flexShrink: 0 }} />}
          </div>
        ))}
      </div>
      <CachList cach={cach} compact combo={combo} comboHref={comboHref} />
      <div style={{ marginTop: "auto", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 3, fontSize: 9.5, color: "var(--ink-soft)" }}>
        <span style={{ whiteSpace: "nowrap" }}>{cell.branch}</span>
        <span style={{ display: "flex", gap: 2 }} aria-hidden>
          {cell.landings.map((ph, i) => (
            <span key={i} style={{ width: 6, height: 6, borderRadius: 2, background: HOA_VAR[ph.key] }} />
          ))}
        </span>
      </div>
    </>
  );
}

// ---------------------------------------------------------------------------
// Cách cục: hàng badge số cách theo loại (đủ cả tầng phụ, khớp trang cung) + tên các cách kinh điển (chip loại + tên nguyên văn).

/** Gom các dòng liền nhau cùng loại (danh sách đã sắp theo loại ở cachLinesOf): mỗi nhóm một chip loại. */
function groupByType(lines: CellCachLine[]): { type: CellCachLine["type"]; lines: CellCachLine[] }[] {
  const out: { type: CellCachLine["type"]; lines: CellCachLine[] }[] = [];
  for (const l of lines) {
    const last = out[out.length - 1];
    if (last && last.type === l.type) last.lines.push(l);
    else out.push({ type: l.type, lines: [l] });
  }
  return out;
}

function CachList({ cach, compact, combo, comboHref }: { cach: CellCachLine[]; compact?: boolean; combo?: PalaceCombo; comboHref?: (b: string) => string }) {
  const hasCombo = !!combo && COMBO_KINDS.some((k) => combo[k].length > 0);
  if (cach.length === 0 && !hasCombo) return null;
  const gap = compact ? 4 : 6;
  return (
    <div data-cach-cuc style={{ borderTop: "1px dashed var(--rule)", paddingTop: compact ? 2 : 4, display: "flex", flexDirection: "column", gap: compact ? 3 : 5, minWidth: 0 }}>
      {/* Phần 1 — tóm tắt: số cách theo loại (đủ cả tầng phụ, khớp trang cung). */}
      {hasCombo && (
        <div data-cach-summary style={{ minWidth: 0 }}>
          <ComboBadges combo={combo!} hrefOf={comboHref} size={compact ? "tiny" : "small"} />
        </div>
      )}
      {/* Phần 2 — các cách kinh điển theo tên (chip loại + tên nguyên văn), tách khỏi phần tóm tắt bằng nền nhạt. */}
      {cach.length > 0 && (
        <div
          data-cach-items
          style={{ display: "flex", flexDirection: "column", gap, minWidth: 0, padding: compact ? "2px 3px" : "4px 6px", borderRadius: 6, background: "color-mix(in srgb, var(--paper-deep) 55%, transparent)" }}
        >
          {groupByType(cach).map((g) => (
            <div key={g.type ?? "none"} data-cach-group={g.type ?? "none"} style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: compact ? 1 : 2, minWidth: 0 }}>
              {g.type && <CachTypeChip type={g.type} size={compact ? "tiny" : "small"} />}
              {g.lines.map((l) => (
                <span
                  key={l.key}
                  title={l.tip ?? undefined}
                  style={{ fontFamily: "var(--serif)", fontSize: compact ? 10 : 12, fontWeight: 500, color: "var(--ink)", lineHeight: 1.3, paddingLeft: compact ? 0 : 2, maxWidth: "100%", ...ellipsis }}
                >
                  {l.name}
                </span>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
