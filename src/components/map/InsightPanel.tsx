"use client";

/**
 * Panel "Luận cung" — nội dung cho cung đang chọn. Dùng chung cho cột phải (desktop) và bottom sheet (mobile).
 * Đoạn đọc tĩnh lấy từ cùng nguồn trang cung (buildPalaceKnowledgePack → palaceInfo), KHÔNG gọi LLM.
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, type CSSProperties, type ReactNode } from "react";
import {
  MUTAGEN_LABELS,
  MUTAGEN_MEANINGS,
  PHI_HOA_LABELS,
  TU_HOA_LABELS,
  TU_HOA_MEANINGS,
  type Astrolabe,
  type PeriodInfo,
} from "@/lib/iztro-service";
import { elementOf, ELEMENT_LABELS } from "@/lib/star-elements";
import { HOA_VAR, MIEN_LABEL, MIEN_VAR } from "@/lib/mien";
import { useKnowledge } from "@/lib/knowledge-context";
import { useSettings } from "@/lib/settings-context";
import { buildPalaceKnowledgePack } from "@/lib/interpretation/knowledge-pack";
import { resolveFrameLayerLabels } from "@/lib/interpretation/knowledge-types";
import type { Layer } from "@/lib/interpretation/types";
import { promptsFor } from "@/lib/palace-questions";
import { Markdown } from "@/components/Markdown";
import { Skel, SkelRegion } from "@/components/skeleton/Skel";
import { TrangSinhCompact } from "@/components/trang-sinh";
import { useCachCuc, CACH_CUC_ANCHOR, ComboBadges, comboOf } from "@/components/cach-cuc";
import { isChinhTinhSpecial } from "@/lib/cach-cuc-order";
import { periodQuery } from "@/components/detail/DetailBar";
import { HoaPill, fadedStarColor, starColor } from "./MapCell";
import { relationsOf, type CellModel } from "./map-data";

const eyebrow: CSSProperties = {
  fontSize: 11, letterSpacing: 1.3, textTransform: "uppercase", color: "var(--ink-soft)", fontWeight: 600,
};

const card: CSSProperties = {
  border: "1px solid var(--rule)", borderRadius: 10, padding: "12px 14px", background: "var(--paper)", minWidth: 0,
};

const LAYER_LABEL_FALLBACK: Record<Layer, string> = {
  truyenthong: "Truyền thống",
  tamly: "Tâm lý",
  tamlinh: "Tâm linh",
};

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div style={card}>
      <div style={eyebrow}>{title}</div>
      <div style={{ marginTop: 8 }}>{children}</div>
    </div>
  );
}

function BranchLink({ cell, onSelect }: { cell: CellModel; onSelect: (b: string) => void }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(cell.branch)}
      aria-label={`Chuyển sang xem cung ${cell.periodName}`}
      style={{
        minHeight: 44, maxWidth: "100%", padding: "0 12px", borderRadius: 8, cursor: "pointer",
        border: "1px solid var(--rule)", background: cell.mien ? MIEN_VAR[cell.mien] : "var(--paper-deep)",
        color: "var(--ink)", fontFamily: "var(--sans)", fontSize: 13, fontWeight: 500, whiteSpace: "normal", textAlign: "left",
      }}
    >
      {cell.periodName}
      <span style={{ color: "var(--ink-soft)", fontWeight: 400 }}> · {cell.branch}</span>
    </button>
  );
}

export interface InsightProps {
  astrolabe: Astrolabe;
  cell: CellModel;
  cells: Record<string, CellModel>;
  period: PeriodInfo;
  onSelect: (branch: string) => void;
  onDeepRead: (branch: string) => void;
  onOverview: () => void;
  /** Gọn hơn cho bottom sheet. */
  sheet?: boolean;
  /** Khối rộng bên dưới lá số (desktop / tablet): các thẻ xếp lưới, đoạn luận và câu hỏi chia cột, cuộn cả trang. */
  wide?: boolean;
}

export function InsightContent({ astrolabe, cell, cells, period, onSelect, onDeepRead, onOverview, sheet, wide }: InsightProps) {
  const { status, index } = useKnowledge();
  const { frame, layer } = useSettings();
  const chartId = /^\/chart\/([^/]+)/.exec(usePathname() ?? "")?.[1] ?? null;
  const cachCuc = useCachCuc(astrolabe, period);
  const cachCucRow = cachCuc.status === "ready" ? cachCuc.byBranch.get(cell.branch) : undefined;
  // Cách của chính tinh trước (mẫu chính tinh, luật đã sắp chính tinh trước), rồi các mẫu còn lại.
  const cachCucNames = cachCucRow
    ? [
        ...cachCucRow.specialPatterns.filter(isChinhTinhSpecial).map((s) => s.name),
        ...cachCucRow.cachCuc.filter((c) => c.tier === "kinh_dien").map((c) => c.label || c.name),
        ...cachCucRow.specialPatterns.filter((s) => !isChinhTinhSpecial(s)).map((s) => s.name),
      ]
    : [];
  const cachCucPhu = cachCucRow ? cachCucRow.cachCuc.filter((c) => c.tier !== "kinh_dien").length : 0;
  const cachCucAny = cachCucNames.length + cachCucPhu > 0;
  const cachCombo = comboOf(cachCucRow);

  const pack = useMemo(() => {
    if (!index) return null;
    const palace = astrolabe.palaces.find((p) => p.earthlyBranch === cell.branch);
    if (!palace) return null;
    return buildPalaceKnowledgePack({ astrolabe, palace, period, index });
  }, [astrolabe, cell.branch, period, index]);

  const layerLabel = useMemo(() => {
    if (!index) return LAYER_LABEL_FALLBACK[layer];
    try {
      return resolveFrameLayerLabels(index, frame, layer).layerLabel;
    } catch {
      return LAYER_LABEL_FALLBACK[layer];
    }
  }, [index, frame, layer]);

  const rel = relationsOf(cell.branch);
  const trine = rel.trine.map((b) => cells[b]).filter(Boolean);
  const opposite = cells[rel.opposite];
  const questions = promptsFor(cell.periodName).slice(0, 3);

  const info = pack?.palaceInfo ?? null;
  const reading: { label?: string; body: string }[] = !info
    ? []
    : layer === "truyenthong"
      ? [{ body: info.essence }, { label: "Đời thường", body: info.domain }]
      : layer === "tamly"
        ? [{ body: info.psychological }]
        : [{ body: info.spiritual }];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, minWidth: 0 }}>
      <header>
        <div style={{ ...eyebrow, display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
          <span aria-hidden style={{ width: 10, height: 10, borderRadius: 3, background: cell.mien ? MIEN_VAR[cell.mien] : "var(--paper-deep)", border: "1px solid var(--rule)", flexShrink: 0 }} />
          <span style={{ minWidth: 0 }}>
            Luận cung{cell.mien ? ` · Nhóm ${MIEN_LABEL[cell.mien]}` : ""}
          </span>
        </div>
        <h2 style={{ margin: "6px 0 0", fontFamily: "var(--serif)", fontSize: sheet ? 24 : 30, fontWeight: 500, lineHeight: 1.15, display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: "0 10px" }}>
          <span>{cell.periodName}</span>
          <span style={{ fontSize: 15, color: "var(--ink-soft)", fontWeight: 400, whiteSpace: "nowrap" }}>{cell.stem} {cell.branch}</span>
        </h2>
        {cell.natalName !== cell.periodName && (
          <div style={{ fontSize: 12, color: "var(--ink-soft)", fontStyle: "italic", marginTop: 2 }}>bản mệnh: {cell.natalName}</div>
        )}
        <div style={{ fontSize: 12, color: "var(--ink-soft)", marginTop: 4 }}>
          {period.label}
          {cell.decadalRange ? ` · Đại hạn ${cell.decadalRange[0]}-${cell.decadalRange[1]} tuổi` : ""}
        </div>
      </header>

      <div className={wide ? "eq-row" : undefined} style={wide ? { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16 } : { display: "contents" }}>
      <Card title="Tam phương tứ chính">
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div>
            <div style={{ fontSize: 12, color: "var(--ink-soft)", marginBottom: 4 }}>Tam hợp</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {trine.map((c) => <BranchLink key={c.branch} cell={c} onSelect={onSelect} />)}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 12, color: "var(--ink-soft)", marginBottom: 4 }}>Xung chiếu</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {opposite && <BranchLink cell={opposite} onSelect={onSelect} />}
            </div>
          </div>
        </div>
      </Card>

      <Card title="Tinh đẩu">
        <Terrain cell={cell} />
      </Card>

      <Card title="Vòng Tràng Sinh">
        <TrangSinhCompact astrolabe={astrolabe} branch={cell.branch} period={period} chartId={chartId} />
      </Card>

      <Card title="Cách cục">
        {cachCuc.status === "loading" ? (
          <SkelRegion label="Đang tải cách cục" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <Skel h={16} />
            <Skel w="60%" h={16} />
          </SkelRegion>
        ) : cachCuc.status === "error" ? (
          <span style={{ fontSize: 13, color: "var(--ink-soft)", fontStyle: "italic" }}>Chưa tải được cách cục.</span>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 14, lineHeight: 1.55, minWidth: 0 }}>
            <div style={{ color: cachCucAny ? "var(--ink)" : "var(--ink-soft)", fontStyle: cachCucAny ? undefined : "italic", overflowWrap: "anywhere" }}>
              {cachCucNames.length
                ? `Cách cục: ${cachCucNames.join(", ")}${cachCucPhu ? ` và ${cachCucPhu} phối hợp phụ` : ""}`
                : cachCucPhu ? `Cách cục: ${cachCucPhu} phối hợp phụ` : "Cung này chưa hợp cách nào trong kho."}
            </div>
            <ComboBadges combo={cachCombo} size="normal" hrefOf={(b) => `/chart/${chartId}/palace/${encodeURIComponent(b)}${periodQuery(period)}`} />
            {chartId && cachCucAny && (
              <Link
                href={`/chart/${chartId}/palace/${encodeURIComponent(cell.branch)}${periodQuery(period)}#${CACH_CUC_ANCHOR}`}
                style={{ color: "var(--accent)", fontSize: 13, minHeight: 32, display: "inline-flex", alignItems: "center" }}
              >
                Xem chi tiết ở trang cung
              </Link>
            )}
          </div>
        )}
      </Card>
      </div>

      <div style={wide ? { display: "grid", gridTemplateColumns: "minmax(0, 2fr) minmax(0, 1fr)", gap: 28, alignItems: "start", borderTop: "1px solid var(--rule)", paddingTop: 18 } : { display: "contents" }}>
      <section aria-label="Đoạn luận theo tầng" style={{ minWidth: 0 }}>
        <div style={eyebrow}>
          Theo tầng {layerLabel}
        </div>
        {status === "loading" || status === "idle" ? (
          <SkelRegion label="Đang tải đoạn luận" style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 10 }}>
            <Skel h={18} />
            <Skel h={18} />
            <Skel w="70%" h={18} />
          </SkelRegion>
        ) : reading.length > 0 ? (
          <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 8, fontFamily: "var(--serif)", fontSize: sheet ? 16 : 17, lineHeight: 1.6, color: "var(--ink)" }}>
            {reading.map((r, i) => (
              <div key={i}>
                {r.label && <div style={{ ...eyebrow, marginBottom: 2 }}>{r.label}</div>}
                <Markdown text={r.body} />
              </div>
            ))}
          </div>
        ) : (
          <p style={{ margin: "10px 0 0", fontSize: 13, color: "var(--ink-soft)", fontStyle: "italic" }}>
            {status === "error" ? "Chưa tải được đoạn luận. Thử tải lại trang." : "Chưa có đoạn luận tĩnh cho cung này. Mở \"Luận chi tiết cung này\" để xem đầy đủ."}
          </p>
        )}
      </section>

      <section aria-label="Câu hỏi luận cung" style={wide ? { minWidth: 0 } : { borderTop: "1px solid var(--rule)", paddingTop: 14 }}>
        <div style={eyebrow}>Câu hỏi luận cung</div>
        <ul style={{ margin: "8px 0 0", padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 8, fontSize: 14, lineHeight: 1.6, color: "var(--ink)" }}>
          {questions.map((q) => <li key={q}>{q}</li>)}
        </ul>
      </section>

      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
        <button
          type="button"
          onClick={() => onDeepRead(cell.branch)}
          data-cta
          style={{
            flex: wide ? "0 0 auto" : "1 1 160px", minHeight: 46, padding: "0 16px", borderRadius: 8, border: "none", background: "var(--accent)",
            color: "#FFF8EE", fontFamily: "var(--sans)", fontSize: 14, fontWeight: 500, cursor: "pointer", whiteSpace: "nowrap",
          }}
        >
          Luận chi tiết cung này
        </button>
        <button
          type="button"
          onClick={onOverview}
          data-cta
          style={{
            flex: wide ? "0 0 auto" : "1 1 140px", minHeight: 46, padding: "0 16px", borderRadius: 8, border: "1px solid var(--rule)", background: "transparent",
            color: "var(--ink)", fontFamily: "var(--sans)", fontSize: 14, cursor: "pointer", whiteSpace: "nowrap",
          }}
        >
          Luận giải chung
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------

function Line({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "2px 8px", minWidth: 0, ...style }}>{children}</div>;
}

function Terrain({ cell }: { cell: CellModel }) {
  const el = (name: string) => {
    const e = elementOf(name);
    return e ? ELEMENT_LABELS[e] : null;
  };
  const y = cell.yearly;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: 13 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <div style={{ ...eyebrow, fontSize: 10, marginBottom: 2 }}>Chính tinh</div>
        {cell.major.length === 0 && <span style={{ color: "var(--ink-soft)", fontStyle: "italic" }}>Cung không có chính tinh.</span>}
        {cell.major.map((s) => (
          <Line key={s.name}>
            <strong style={{ color: starColor(s.name), fontSize: 15, fontFamily: "var(--serif)" }}>{s.name}</strong>
            {s.brightness && <span style={{ color: "var(--ink-soft)" }}>{s.brightness}</span>}
            {el(s.name) && <span style={{ color: "var(--ink-soft)" }}>· {el(s.name)}</span>}
            {s.hoa && <HoaPill k={s.hoa} prefix="Hóa " />}
          </Line>
        ))}
      </div>

      {cell.minor.length > 0 && (
        <div>
        <div style={{ ...eyebrow, fontSize: 10, marginBottom: 2 }}>Phụ tinh</div>
        <Line>
          {cell.minor.map((s) => (
            <span key={s.name} style={{ whiteSpace: "nowrap" }}>
              <span style={{ color: starColor(s.name), fontWeight: 500 }}>{s.name}</span>
              {s.brightness && <span style={{ color: "var(--ink-soft)", fontSize: 11 }}> {s.brightness}</span>}
              {s.hoa && <> <HoaPill k={s.hoa} prefix="Hóa " /></>}
            </span>
          ))}
        </Line>
        </div>
      )}

      {cell.adjectiveAll.length > 0 && (
        <div>
          <div style={{ ...eyebrow, fontSize: 10, marginBottom: 2 }}>Sao khác</div>
          <Line style={{ fontStyle: "italic", fontSize: 12 }}>
            {cell.adjectiveAll.map((n) => <span key={n} style={{ color: fadedStarColor(n), whiteSpace: "nowrap" }}>{n}</span>)}
          </Line>
        </div>
      )}

      {cell.rings.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 2, fontSize: 12, color: "var(--ink-soft)" }}>
          {cell.rings.map((r) => (
            <div key={r.label}>
              {r.label}: <span style={{ color: fadedStarColor(r.star) }}>{r.star}</span>
            </div>
          ))}
        </div>
      )}

      {(cell.triet || cell.tuan) && (
        <Line>
          {cell.triet && <span style={{ fontSize: 11, padding: "1px 8px", borderRadius: 999, background: "var(--crimson)", color: "var(--paper)", whiteSpace: "nowrap" }}>Triệt ↔ {cell.triet.partner}</span>}
          {cell.tuan && <span style={{ fontSize: 11, padding: "1px 8px", borderRadius: 999, background: "var(--indigo)", color: "var(--paper)", whiteSpace: "nowrap" }}>Tuần ↔ {cell.tuan.partner}</span>}
        </Line>
      )}

      {y && (y.yearlyMutagens.length > 0 || y.extraStars.length > 0 || y.suiqianStar || y.jiangqianStar) && (
        <div style={{ borderTop: "1px dashed var(--rule)", paddingTop: 8, fontSize: 12, color: "var(--ink-soft)", display: "flex", flexDirection: "column", gap: 4 }}>
          <div style={{ ...eyebrow, fontSize: 10 }}>Lưu niên</div>
          {y.yearlyMutagens.map((m, i) => (
            <div key={i} style={{ color: HOA_VAR[m.key] }}>Lưu Hóa {MUTAGEN_LABELS[m.key]} · {m.starName}</div>
          ))}
          {y.extraStars.length > 0 && <div>{y.extraStars.map((s) => s.name).join(" · ")}</div>}
          {(y.suiqianStar || y.jiangqianStar) && <div>{[y.suiqianStar && `Lưu ${y.suiqianStar}`, y.jiangqianStar && `Lưu ${y.jiangqianStar}`].filter(Boolean).join(" · ")}</div>}
        </div>
      )}

      {cell.outgoing.length > 0 && (
        <div style={{ borderTop: "1px dashed var(--rule)", paddingTop: 8, display: "flex", flexDirection: "column", gap: 3 }}>
          <div style={{ ...eyebrow, fontSize: 10 }}>Phi Hóa từ can {cell.stem}</div>
          {cell.outgoing.map((m) => (
            <div key={m.key} style={{ color: HOA_VAR[m.key], fontSize: 12.5 }} title={MUTAGEN_MEANINGS[m.key]}>
              <strong>{MUTAGEN_LABELS[m.key]}</strong> {m.starName}
              <span style={{ color: "var(--ink-soft)" }}>
                {m.isSelf ? " · tự hóa" : m.targetPalace ? ` → ${m.targetPalace}` : " · (không hiện)"}
              </span>
            </div>
          ))}
        </div>
      )}

      {cell.selfHoa.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 3, fontSize: 12.5 }}>
          <div style={{ ...eyebrow, fontSize: 10 }}>Tự hóa</div>
          {cell.selfHoa.map((h) => (
            <div key={h.key} title={TU_HOA_MEANINGS[h.key]} style={{ color: HOA_VAR[h.key] }}>
              {TU_HOA_LABELS[h.key]} <span style={{ color: "var(--ink-soft)" }}>· {h.starName}</span>
            </div>
          ))}
        </div>
      )}

      {cell.landings.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 3, fontSize: 12.5 }}>
          <div style={{ ...eyebrow, fontSize: 10 }}>Nhập về cung này</div>
          {cell.landings.map((ph, i) => (
            <div key={i} style={{ color: HOA_VAR[ph.key] }}>
              ↓ {PHI_HOA_LABELS[ph.key]} <span style={{ color: "var(--ink-soft)" }}>· {ph.starName}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
