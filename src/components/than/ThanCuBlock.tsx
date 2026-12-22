"use client";

/**
 * Khối "Thân cư <cung>" (anchor #than-cu) trên trang cung chứa Thân, và bản tóm tắt ở đầu bài luận "Cung Thân".
 * Đọc từ index.thanCu (key = tên cung natal chứa Thân). Đang tải → Skel; chưa có row → 1 dòng; knowledge lỗi → ẩn.
 */
import type { CSSProperties, ReactNode } from "react";
import type { Astrolabe } from "@/lib/iztro-service";
import { bodyPalaceOf } from "@/lib/than-cung";
import { laiNhanCung } from "@/lib/lai-nhan";
import { useKnowledge } from "@/lib/knowledge-context";
import type { ThanCuRow } from "@/lib/interpretation/knowledge-types";
import { Skel, SkelRegion } from "@/components/skeleton/Skel";
import { Markdown } from "@/components/Markdown";

export const THAN_ANCHOR = "than-cu";

const eyebrow: CSSProperties = {
  fontSize: 11, letterSpacing: 1.3, textTransform: "uppercase", color: "var(--ink-soft)", fontWeight: 600,
};

export function thanCuLabel(palaceName: string): string {
  return palaceName === "Mệnh" ? "Thân cư Mệnh" : `Thân cư ${palaceName}`;
}

function Sides({ row }: { row: ThanCuRow }) {
  if (!row.light_side && !row.shadow_side) return null;
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10 }}>
      {row.light_side && (
        <div style={{ border: "1px solid var(--rule)", borderRadius: 8, padding: "10px 12px", background: "var(--paper)", minWidth: 0 }}>
          <div style={{ ...eyebrow, fontSize: 10, marginBottom: 4 }}>Thuận</div>
          <div style={{ fontSize: 14, lineHeight: 1.6, color: "var(--ink)" }}>{row.light_side}</div>
        </div>
      )}
      {row.shadow_side && (
        <div style={{ border: "1px solid var(--rule)", borderRadius: 8, padding: "10px 12px", background: "var(--paper-deep)", minWidth: 0 }}>
          <div style={{ ...eyebrow, fontSize: 10, marginBottom: 4 }}>Nghịch</div>
          <div style={{ fontSize: 14, lineHeight: 1.6, color: "var(--ink)" }}>{row.shadow_side}</div>
        </div>
      )}
    </div>
  );
}

/** Khung chung: tiêu đề, bản đọc, Thuận / Nghịch. */
function ReadingBlock({ id, heading, note, row, loading }: { id: string; heading: string; note: ReactNode; row: ThanCuRow | undefined; loading: boolean }) {
  return (
    <section
      id={id}
      aria-label={heading}
      style={{ scrollMarginTop: 16, background: "var(--paper-raised)", border: "1px solid var(--rule-soft)", borderRadius: 14, padding: "14px 16px", display: "flex", flexDirection: "column", gap: 12, minWidth: 0 }}
    >
      <div>
        {note}
        <h2 style={{ margin: "6px 0 0", fontFamily: "var(--serif)", fontWeight: 500, fontSize: 24, lineHeight: 1.2, overflowWrap: "anywhere" }}>
          {heading}
        </h2>
      </div>
      {loading ? (
        <SkelRegion label={`Đang tải bản đọc ${heading}`} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <Skel h={22} w="60%" />
          <Skel h={16} />
          <Skel h={16} w="75%" />
        </SkelRegion>
      ) : row ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 0 }}>
          {row.title !== heading && <div style={{ fontFamily: "var(--serif)", fontSize: 17, fontWeight: 500, lineHeight: 1.35, overflowWrap: "anywhere" }}>{row.title}</div>}
          {row.essence && <div style={{ fontSize: 14, color: "var(--ink-soft)", fontStyle: "italic", lineHeight: 1.55 }}>{row.essence}</div>}
          {row.description && (
            <div style={{ fontFamily: "var(--serif)", fontSize: 16, lineHeight: 1.6 }}>
              <Markdown text={row.description} />
            </div>
          )}
          <Sides row={row} />
        </div>
      ) : (
        <p style={{ margin: 0, fontSize: 13, color: "var(--ink-soft)", fontStyle: "italic" }}>Chưa có bản đọc.</p>
      )}
    </section>
  );
}

/** Khối đầy đủ trên trang cung; chỉ render khi cung này là cung Thân. */
export function ThanCuBlock({ astrolabe, branch }: { astrolabe: Astrolabe; branch: string }) {
  const { status, index } = useKnowledge();
  const body = bodyPalaceOf(astrolabe);
  if (!body || body.branch !== branch || status === "error") return null;
  return (
    <ReadingBlock
      id={THAN_ANCHOR}
      heading={thanCuLabel(body.palaceName)}
      note={<div className="label-eyebrow">Cung Thân</div>}
      row={index?.thanCu.get(body.palaceName)}
      loading={status !== "ready"}
    />
  );
}

/** Lai Nhân cung của lá số: trang cung đó và phụ lục khung lá số. */
export function LaiNhanBlock({ astrolabe }: { astrolabe: Astrolabe }) {
  const { status, index } = useKnowledge();
  const at = laiNhanCung(astrolabe);
  if (!at || status === "error") return null;
  return (
    <ReadingBlock
      id="lai-nhan"
      heading={`Lai Nhân tại ${at.name}`}
      note={
        <p style={{ margin: 0, fontSize: 13, lineHeight: 1.55, color: "var(--ink-soft)" }}>
          Lai Nhân cung là cung có thiên can trùng can năm sinh, ở lá số này là can {at.stem}. Người xưa đọc đây là chủ đề hay quay lại trong đời.
        </p>
      }
      row={index?.laiNhan.get(at.name)}
      loading={status !== "ready"}
    />
  );
}

/** Tóm tắt (tiêu đề + essence) đặt đầu bài luận "Cung Thân" trên Overview. */
export function ThanCuSummary({ astrolabe }: { astrolabe: Astrolabe }) {
  const { status, index } = useKnowledge();
  const body = bodyPalaceOf(astrolabe);
  if (!body || status === "error") return null;
  const row = index?.thanCu.get(body.palaceName);
  return (
    <div
      aria-label={`Tóm tắt ${thanCuLabel(body.palaceName)}`}
      style={{ margin: "0 0 12px", paddingLeft: 12, borderLeft: "3px solid var(--accent)", minWidth: 0 }}
    >
      <div style={{ ...eyebrow, fontSize: 10, marginBottom: 2 }}>{thanCuLabel(body.palaceName)}</div>
      {status !== "ready" ? (
        <Skel h={16} w="80%" />
      ) : row ? (
        <div style={{ fontSize: 14, lineHeight: 1.55, color: "var(--ink)", overflowWrap: "anywhere" }}>
          {row.essence || row.title}
        </div>
      ) : (
        <div style={{ fontSize: 13, color: "var(--ink-soft)", fontStyle: "italic" }}>Chưa có bản đọc.</div>
      )}
    </div>
  );
}
