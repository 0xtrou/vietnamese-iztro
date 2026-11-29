"use client";

/** Khối cho Luận giải chung: 4 bộ tam hợp của vòng Tràng Sinh rơi vào nhóm cung nào (title + essence). */
import { useMemo } from "react";
import type { Astrolabe } from "@/lib/iztro-service";
import { useKnowledge } from "@/lib/knowledge-context";
import { PALACE_GROUPS, TRANG_SINH_TRIADS, trangSinhTriadsOfChart } from "@/lib/trang-sinh";
import { TS_ANCHOR, eyebrow, triadRowOf } from "./shared";

export function TrangSinhChart({ astrolabe }: { astrolabe: Astrolabe }) {
  const { status, index } = useKnowledge();
  const triads = useMemo(() => trangSinhTriadsOfChart(astrolabe), [astrolabe]);
  if (triads.length === 0) return null;
  const loading = status === "loading" || status === "idle";

  return (
    <section
      id={`${TS_ANCHOR}-la-so`}
      aria-label="Vòng Tràng Sinh của lá số"
      style={{ background: "var(--paper-raised)", border: "1px solid var(--rule-soft)", borderRadius: 14, padding: "14px 16px", display: "flex", flexDirection: "column", gap: 12, minWidth: 0 }}
    >
      <div className="label-eyebrow">Vòng Tràng Sinh theo bốn bộ tam hợp</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 10 }}>
        {triads.map((tr) => {
          const row = triadRowOf(index, tr.triad, tr.group);
          return (
            <div key={tr.group} style={{ border: "1px solid var(--rule)", borderRadius: 10, padding: "10px 12px", background: "var(--paper)", display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
              <div style={{ ...eyebrow, fontSize: 10 }}>{PALACE_GROUPS[tr.group].label}</div>
              <div style={{ fontFamily: "var(--serif)", fontSize: 16, fontWeight: 500 }}>{TRANG_SINH_TRIADS[tr.triad].label}</div>
              <div style={{ fontSize: 12, color: "var(--ink-soft)" }}>
                {tr.members.map((m) => `${m.palaceName}: ${m.stage}`).join(" · ")}
              </div>
              {!loading && row && (
                <div style={{ marginTop: 2, fontSize: 13, lineHeight: 1.55, color: "var(--ink)" }}>
                  {row.title && <strong style={{ fontWeight: 600 }}>{row.title}</strong>}
                  {row.title && row.essence ? " — " : ""}
                  {row.essence}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
