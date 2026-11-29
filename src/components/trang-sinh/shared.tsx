"use client";

/**
 * Phần dùng chung cho các khối Vòng Tràng Sinh: tra bản đọc trong KnowledgeIndex + khối "mặt sáng / mặt khuất".
 * Index rỗng (chưa có content) → mọi tra cứu trả undefined, UI chỉ hiện phần cấu trúc lấy từ lá số.
 */
import type { CSSProperties, ReactNode } from "react";
import type { KnowledgeIndex, TrangSinhRow } from "@/lib/interpretation/knowledge-types";
import type { PalaceGroupKey, TrangSinhTriadKey } from "@/lib/trang-sinh";
import { Markdown } from "@/components/Markdown";

export const TS_ANCHOR = "trang-sinh";

export const eyebrow: CSSProperties = {
  fontSize: 11, letterSpacing: 1.3, textTransform: "uppercase", color: "var(--ink-soft)", fontWeight: 600,
};

export function starRowOf(index: KnowledgeIndex | null, stage: string): TrangSinhRow | undefined {
  return index?.trangSinhStar.get(stage);
}

export function triadRowOf(index: KnowledgeIndex | null, triad: TrangSinhTriadKey, group: PalaceGroupKey): TrangSinhRow | undefined {
  return index?.trangSinhTriad.get(`${triad}|${group}`);
}

/** Link tới trang cung, giữ periodKind/refYear (query đã dựng bằng periodQuery). */
export function palaceHrefOf(chartId: string, branch: string, query: string, hash?: string): string {
  return `/chart/${chartId}/palace/${encodeURIComponent(branch)}${query}${hash ? `#${hash}` : ""}`;
}

/** Một bản đọc: tiêu đề + essence + description + mặt sáng / mặt khuất. */
export function ReadingBlock({ label, row, notes }: { label?: string; row: TrangSinhRow; notes?: ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 0 }}>
      {label && <div style={eyebrow}>{label}</div>}
      <div style={{ fontFamily: "var(--serif)", fontSize: 17, fontWeight: 500, lineHeight: 1.35, color: "var(--ink)", overflowWrap: "anywhere" }}>{row.title}</div>
      {row.essence && <div style={{ fontSize: 14, color: "var(--ink-soft)", fontStyle: "italic", lineHeight: 1.55 }}>{row.essence}</div>}
      {row.description && (
        <div style={{ fontFamily: "var(--serif)", fontSize: 16, lineHeight: 1.6, color: "var(--ink)" }}>
          <Markdown text={row.description} />
        </div>
      )}
      {notes}
      <LightShadow row={row} />
    </div>
  );
}

export function LightShadow({ row }: { row: TrangSinhRow }) {
  if (!row.light_side && !row.shadow_side) return null;
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10 }}>
      {row.light_side && (
        <div style={{ border: "1px solid var(--rule)", borderRadius: 8, padding: "10px 12px", background: "var(--paper)", minWidth: 0 }}>
          <div style={{ ...eyebrow, fontSize: 10, marginBottom: 4 }}>Mặt sáng</div>
          <div style={{ fontSize: 14, lineHeight: 1.6, color: "var(--ink)" }}>{row.light_side}</div>
        </div>
      )}
      {row.shadow_side && (
        <div style={{ border: "1px solid var(--rule)", borderRadius: 8, padding: "10px 12px", background: "var(--paper-deep)", minWidth: 0 }}>
          <div style={{ ...eyebrow, fontSize: 10, marginBottom: 4 }}>Mặt khuất</div>
          <div style={{ fontSize: 14, lineHeight: 1.6, color: "var(--ink)" }}>{row.shadow_side}</div>
        </div>
      )}
    </div>
  );
}
