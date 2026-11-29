"use client";

import Link from "next/link";
/**
 * Khối "Vòng Tràng Sinh" trên trang cung (anchor #trang-sinh): sao vòng tại cung + ghi chú riêng theo cung,
 * bộ tam hợp (3 cung–sao, bấm để sang cung đó), bản đọc theo nhóm cung + bản chung, mặt sáng / mặt khuất.
 * Index chưa có content → chỉ hiện phần cấu trúc lấy từ lá số; đang tải → skeleton.
 */
import { useMemo } from "react";
import type { Astrolabe, PeriodInfo } from "@/lib/iztro-service";
import { useKnowledge } from "@/lib/knowledge-context";
import { Skel, SkelRegion } from "@/components/skeleton/Skel";
import { periodQuery } from "@/components/detail/DetailBar";
import { PALACE_GROUPS, TRANG_SINH_TRIADS, trangSinhAt } from "@/lib/trang-sinh";
import { ReadingBlock, TS_ANCHOR, eyebrow, palaceHrefOf, starRowOf, triadRowOf } from "./shared";

export function TrangSinhBlock({
  astrolabe, branch, period, chartId,
}: { astrolabe: Astrolabe; branch: string; period: PeriodInfo; chartId: string }) {
  const { status, index } = useKnowledge();
  const t = useMemo(() => trangSinhAt(astrolabe, branch), [astrolabe, branch]);
  if (!t) return null;

  const q = periodQuery(period);
  const starRow = starRowOf(index, t.stage);
  const groupRow = triadRowOf(index, t.triad, t.group);
  const commonRow = triadRowOf(index, t.triad, "chung");
  const loading = status === "loading" || status === "idle";
  const noteKeys = [t.palaceName, ...(t.isBody ? ["Thân"] : [])].filter((k) => starRow?.palace_notes?.[k]);

  return (
    <section
      id={TS_ANCHOR}
      aria-label="Vòng Tràng Sinh"
      style={{ scrollMarginTop: 16, background: "var(--paper-raised)", border: "1px solid var(--rule-soft)", borderRadius: 14, padding: "14px 16px", display: "flex", flexDirection: "column", gap: 14, minWidth: 0 }}
    >
      <div>
        <div className="label-eyebrow">Vòng Tràng Sinh</div>
        <h2 style={{ margin: "6px 0 0", fontFamily: "var(--serif)", fontWeight: 500, fontSize: 24, lineHeight: 1.2, overflowWrap: "anywhere" }}>
          {t.stage}
          <span style={{ fontSize: 14, color: "var(--ink-soft)", fontWeight: 400 }}> · tại cung {t.palaceName}{t.isBody ? " (đồng cung Thân)" : ""}</span>
        </h2>
      </div>

      {loading ? (
        <SkelRegion label="Đang tải luận giải vòng Tràng Sinh" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <Skel h={22} w="60%" />
          <Skel h={16} />
          <Skel h={16} />
          <Skel h={16} w="75%" />
        </SkelRegion>
      ) : starRow ? (
        <ReadingBlock
          row={starRow}
          notes={noteKeys.map((k) => (
            <div key={k} style={{ borderLeft: "3px solid var(--accent)", paddingLeft: 12, fontSize: 14, lineHeight: 1.6, color: "var(--ink)" }}>
              <div style={{ ...eyebrow, fontSize: 10, marginBottom: 2 }}>Khi tọa thủ cung {k}</div>
              {starRow.palace_notes?.[k]}
            </div>
          ))}
        />
      ) : (
        <p style={{ margin: 0, fontSize: 13, color: "var(--ink-soft)", fontStyle: "italic" }}>Chưa có luận giải cho sao {t.stage}.</p>
      )}

      <div style={{ borderTop: "1px solid var(--rule)", paddingTop: 12, display: "flex", flexDirection: "column", gap: 10 }}>
        <div>
          <div style={eyebrow}>Bộ tam hợp vòng Tràng Sinh</div>
          <div style={{ marginTop: 4, fontFamily: "var(--serif)", fontSize: 18, fontWeight: 500 }}>{TRANG_SINH_TRIADS[t.triad].label}</div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 8 }}>
          {t.members.map((m) => {
            const here = m.branch === branch;
            return (
              <Link
                key={m.branch}
                href={palaceHrefOf(chartId, m.branch, q, TS_ANCHOR)}
                aria-current={here ? "true" : undefined}
                aria-label={`Cung ${m.palaceName}, ${m.branch}, sao ${m.stage}${here ? " (cung đang xem)" : ". Bấm để sang cung này."}`}
                style={{
                  minHeight: 44, padding: "8px 12px", borderRadius: 8, textDecoration: "none", color: "var(--ink)", boxSizing: "border-box",
                  border: here ? "2px solid var(--accent)" : "1px solid var(--rule)", background: "var(--paper)", minWidth: 0,
                  display: "flex", flexDirection: "column", justifyContent: "center", gap: 1,
                }}
              >
                <span style={{ fontSize: 14, fontWeight: 500, overflowWrap: "anywhere" }}>{m.palaceName} <span style={{ color: "var(--ink-soft)", fontWeight: 400 }}>· {m.branch}</span></span>
                <span style={{ fontFamily: "var(--serif)", fontSize: 15, fontStyle: "italic", color: "var(--accent)" }}>{m.stage}</span>
              </Link>
            );
          })}
        </div>
        {!loading && (groupRow || commonRow) && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {groupRow && <ReadingBlock label={`Bộ này tại tam phương ${PALACE_GROUPS[t.group].label}`} row={groupRow} />}
            {commonRow && <ReadingBlock label="Luận chung của bộ tam hợp" row={commonRow} />}
          </div>
        )}
      </div>
    </section>
  );
}
