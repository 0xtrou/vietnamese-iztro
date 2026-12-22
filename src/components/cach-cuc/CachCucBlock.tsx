"use client";

/**
 * Khối "Cách cục" trên trang cung (anchor #cach-cuc): cách cục khớp tại cung (nhãn + tóm tắt, mở ra xem mô tả /
 * thuận / nghịch) và mẫu đặc biệt (tên + dẫn chứng + đoạn theo tầng đang chọn). Tính phía trình duyệt từ tệp luật tĩnh (useCachCuc).
 */
import type { Astrolabe, PeriodInfo } from "@/lib/iztro-service";
import { useSettings } from "@/lib/settings-context";
import { Skel, SkelRegion } from "@/components/skeleton/Skel";
import { Markdown } from "@/components/Markdown";
import { periodQuery } from "@/components/detail/DetailBar";
import { CachTypeChip } from "./CachTypeChip";
import { ComboBadges } from "./ComboBadge";
import { isChinhTinhSpecial } from "@/lib/cach-cuc-order";
import { comboOf } from "./combo";
import { CACH_CUC_ANCHOR, useCachCuc, type CachCucItem, type SpecialPatternItem } from "./useCachCuc";

const eyebrow = { fontSize: 11, letterSpacing: 1.3, textTransform: "uppercase" as const, color: "var(--ink-soft)", fontWeight: 600 };
const card = { border: "1px solid var(--rule)", borderRadius: 10, background: "var(--paper)", minWidth: 0 };

export function CachCucBlock({ branch, period, chartId, astrolabe }: { branch: string; period: PeriodInfo; chartId: string; astrolabe: Astrolabe }) {
  const state = useCachCuc(astrolabe, period);
  const { layer } = useSettings();
  const row = state.status === "ready" ? state.byBranch.get(branch) : undefined;
  const total = row ? row.cachCuc.length + row.specialPatterns.length : 0;
  const classic = row?.cachCuc.filter((c) => c.tier === "kinh_dien") ?? [];
  const minor = row?.cachCuc.filter((c) => c.tier !== "kinh_dien") ?? [];
  const sub = { ...eyebrow, marginTop: 2 };
  const combo = comboOf(row);
  const q = periodQuery(period);

  return (
    <section
      id={CACH_CUC_ANCHOR}
      aria-label="Cách cục"
      style={{ scrollMarginTop: 16, background: "var(--paper-raised)", border: "1px solid var(--rule-soft)", borderRadius: 14, padding: "14px 16px", display: "flex", flexDirection: "column", gap: 12, minWidth: 0 }}
    >
      <div>
        <div className="label-eyebrow">Cách cục</div>
        <h2 style={{ margin: "6px 0 0", fontFamily: "var(--serif)", fontWeight: 500, fontSize: 24, lineHeight: 1.2, overflowWrap: "anywhere" }}>
          Cách cục tại cung {row?.palaceName ?? ""}
          {state.status === "ready" && <span style={{ fontSize: 14, color: "var(--ink-soft)", fontWeight: 400 }}> · {total} cách</span>}
        </h2>
        {state.status === "ready" && (
          <div style={{ marginTop: 8 }}>
            <ComboBadges combo={combo} size="normal" hrefOf={(b) => `/dashboard/chart/${chartId}/palace/${encodeURIComponent(b)}${q}`} />
          </div>
        )}
      </div>

      {state.status === "loading" && (
        <SkelRegion label="Đang tải cách cục" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <Skel h={64} r={10} />
          <Skel h={64} r={10} />
        </SkelRegion>
      )}
      {state.status === "error" && (
        <p style={{ margin: 0, fontSize: 13, color: "var(--ink-soft)", fontStyle: "italic" }}>Chưa tải được cách cục. Thử tải lại trang.</p>
      )}
      {state.status === "ready" && total === 0 && (
        <p style={{ margin: 0, fontSize: 13, color: "var(--ink-soft)", fontStyle: "italic" }}>Cung này chưa hợp cách nào trong kho.</p>
      )}
      {state.status === "ready" && row && total > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {(classic.length > 0 || row.specialPatterns.length > 0) && <div style={sub}>Cách cục kinh điển</div>}
          {row.specialPatterns.filter(isChinhTinhSpecial).map((s) => <SpecialCard key={s.id} item={s} layer={layer} />)}
          {classic.map((c) => <CachCucCard key={c.name} item={c} />)}
          {row.specialPatterns.filter((s) => !isChinhTinhSpecial(s)).map((s) => <SpecialCard key={s.id} item={s} layer={layer} />)}
          {minor.length > 0 && <div style={sub}>Phối hợp phụ</div>}
          {minor.map((c) => <CachCucCard key={c.name} item={c} />)}
        </div>
      )}
    </section>
  );
}

function CachCucCard({ item }: { item: CachCucItem }) {
  const hasMore = !!(item.description || item.lightSide || item.shadowSide);
  return (
    <div style={{ ...card, padding: "10px 12px", display: "flex", flexDirection: "column", gap: 4 }}>
      <span style={{ fontFamily: "var(--serif)", fontSize: 17, fontWeight: 500, lineHeight: 1.35, overflowWrap: "anywhere" }}>{item.label || item.name}</span>
      <CachTypeChip type={item.cachType} />
      <Merged names={item.merged} />
      <Proof lines={item.evidence} reason={item.lyDoLoai} />
      {item.outcomeSummary && <span style={{ fontSize: 14, color: "var(--ink-soft)", lineHeight: 1.55 }}>{item.outcomeSummary}</span>}
      {hasMore && (
        <details style={{ marginTop: 2 }}>
          <summary style={{ cursor: "pointer", minHeight: 44, display: "flex", alignItems: "center", fontSize: 13, fontWeight: 600, color: "var(--accent)" }}>Xem mô tả, thuận, nghịch</summary>
          <div style={{ marginTop: 4, display: "flex", flexDirection: "column", gap: 10 }}>
            {item.description && (
              <div style={{ fontFamily: "var(--serif)", fontSize: 16, lineHeight: 1.6 }}>
                <Markdown text={item.description} />
              </div>
            )}
            {(item.lightSide || item.shadowSide) && (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10 }}>
                {item.lightSide && (
                  <div style={{ ...card, padding: "10px 12px" }}>
                    <div style={{ ...eyebrow, fontSize: 10, marginBottom: 4 }}>Thuận</div>
                    <div style={{ fontSize: 14, lineHeight: 1.6 }}>{item.lightSide}</div>
                  </div>
                )}
                {item.shadowSide && (
                  <div style={{ ...card, padding: "10px 12px", background: "var(--paper-deep)" }}>
                    <div style={{ ...eyebrow, fontSize: 10, marginBottom: 4 }}>Nghịch</div>
                    <div style={{ fontSize: 14, lineHeight: 1.6 }}>{item.shadowSide}</div>
                  </div>
                )}
              </div>
            )}
          </div>
        </details>
      )}
    </div>
  );
}

/** Các cách trùng đã gộp vào thẻ này (cach-cuc-dedup.ts). */
function Merged({ names }: { names?: string[] }) {
  if (!names?.length) return null;
  return (
    <div data-gom-ca style={{ fontSize: 12.5, lineHeight: 1.5, color: "var(--ink-soft)", overflowWrap: "anywhere" }}>
      Gồm cả: {names.join("; ")}
    </div>
  );
}

/** "Vì sao thành cách" (dữ kiện cụ thể của lá số) + "Lý do xếp loại" — hiện sẵn, không cần bấm. */
function Proof({ lines, reason }: { lines?: string[]; reason?: string | null }) {
  const ev = (lines ?? []).filter(Boolean);
  if (ev.length === 0 && !reason) return null;
  const label = { fontWeight: 600, color: "var(--ink)" };
  return (
    <div data-vi-sao style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 14, lineHeight: 1.55, color: "var(--ink-soft)", overflowWrap: "anywhere" }}>
      {ev.length > 0 && (
        <div>
          <span style={label}>Vì sao thành cách: </span>
          {ev.join("; ")}.
        </div>
      )}
      {reason && (
        <div>
          <span style={label}>Lý do xếp loại: </span>
          {reason}
        </div>
      )}
    </div>
  );
}

function SpecialCard({ item, layer }: { item: SpecialPatternItem; layer: string }) {
  const block = item.layers?.[layer] ?? Object.values(item.layers ?? {})[0];
  return (
    <div style={{ ...card, padding: "10px 12px", display: "flex", flexDirection: "column", gap: 6 }}>
      <div style={{ ...eyebrow, fontSize: 10 }}>Mẫu đặc biệt</div>
      <div style={{ fontFamily: "var(--serif)", fontSize: 17, fontWeight: 500, lineHeight: 1.35, overflowWrap: "anywhere" }}>{item.name}</div>
      {item.cachType && <CachTypeChip type={item.cachType} />}
      <Merged names={item.merged} />
      <Proof lines={item.evidenceLines?.length ? item.evidenceLines : item.evidence ? [item.evidence] : []} reason={item.lyDoLoai} />
      {block?.body && (
        <div style={{ fontFamily: "var(--serif)", fontSize: 16, lineHeight: 1.6 }}>
          <Markdown text={block.body} />
        </div>
      )}
    </div>
  );
}
