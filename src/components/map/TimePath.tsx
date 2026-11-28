"use client";

/**
 * "Con đường thời gian" — thay PeriodSelector + DecadalTimeline, giữ đủ chức năng:
 * chip Bản mệnh / Đại hạn / Lưu niên / Tiểu hạn, chọn năm, dải 12 Đại hạn (tuổi · tên cung),
 * marker năm đang xem + hôm nay, bấm một Đại hạn để chuyển sang Đại hạn đó.
 */
import { useEffect, useMemo, useRef } from "react";
import type { Astrolabe, BirthInput, PeriodInfo, PeriodKind } from "@/lib/iztro-service";

const KINDS: { kind: PeriodKind; label: string }[] = [
  { kind: "natal", label: "Bản mệnh" },
  { kind: "decadal", label: "Đại hạn" },
  { kind: "yearly", label: "Lưu niên" },
  { kind: "ageYearly", label: "Tiểu hạn" },
];

interface Props {
  astrolabe: Astrolabe;
  input: BirthInput;
  kind: PeriodKind;
  year: number;
  period: PeriodInfo;
  onKindChange: (k: PeriodKind) => void;
  onYearChange: (y: number) => void;
  onSelectDecadal: (branch: string) => void;
  touch: boolean;
}

export function TimePath({ astrolabe, input, kind, year, period, onKindChange, onYearChange, onSelectDecadal, touch }: Props) {
  const birthYear = parseInt(input.date.split("-")[0]);
  const thisYear = new Date().getFullYear();
  const focusYear = kind === "natal" ? thisYear : year;
  const focusAge = focusYear - birthYear + 1;
  const todayAge = thisYear - birthYear + 1;

  const decades = useMemo(
    () =>
      astrolabe.palaces
        .map((p) => ({ branch: p.earthlyBranch, name: p.name, range: p.decadal?.range as [number, number] | undefined }))
        .filter((r): r is { branch: string; name: string; range: [number, number] } => !!r.range)
        .sort((a, b) => a.range[0] - b.range[0]),
    [astrolabe],
  );

  const activeRange = kind === "decadal" ? period.ageRange : null;
  const h = touch ? 44 : 36;

  const activeRef = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    if (!touch) return;
    activeRef.current?.scrollIntoView?.({ inline: "center", block: "nearest" });
  }, [kind, year, touch]);

  const within = (age: number, r: [number, number]) => age >= r[0] && age <= r[1];

  return (
    <section aria-label="Con đường thời gian" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px 14px" }}>
        <span style={{ fontSize: 11, letterSpacing: 1.4, textTransform: "uppercase", color: "var(--ink-soft)", fontWeight: 600, whiteSpace: "nowrap" }}>
          Con đường thời gian
        </span>
        <div role="group" aria-label="Lớp thời gian" style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {KINDS.map((o) => {
            const on = kind === o.kind;
            return (
              <button
                key={o.kind}
                type="button"
                aria-pressed={on}
                onClick={() => onKindChange(o.kind)}
                style={{
                  minHeight: h, padding: "0 14px", borderRadius: 999, whiteSpace: "nowrap", cursor: "pointer",
                  fontFamily: "var(--sans)", fontSize: 13, fontWeight: on ? 500 : 400,
                  border: `1px solid ${on ? "var(--ink)" : "var(--rule)"}`,
                  background: on ? "var(--ink)" : "transparent",
                  color: on ? "var(--paper)" : "var(--ink-soft)",
                }}
              >
                {o.label}
              </button>
            );
          })}
        </div>
        {kind !== "natal" && (
          <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "var(--ink-soft)", whiteSpace: "nowrap" }}>
            Năm
            <input
              type="number"
              value={year}
              onChange={(e) => onYearChange(Number(e.target.value))}
              style={{
                width: 84, minHeight: h, boxSizing: "border-box", padding: "0 10px", borderRadius: 8,
                fontFamily: "var(--sans)", fontSize: 14, background: "var(--paper)", color: "var(--ink)",
                border: "1px solid var(--rule)",
              }}
            />
          </label>
        )}
      </div>

      <div style={{ fontSize: 13, color: "var(--ink-soft)", lineHeight: 1.5, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
        Đang xem <strong style={{ color: "var(--ink)" }}>{period.label}</strong>
        {kind === "natal" ? ` · hôm nay ${thisYear}, ${todayAge} tuổi` : ` · năm ${focusYear}, ${focusAge} tuổi`}
        {period.startBranch ? ` · Mệnh giai đoạn tại ${period.startBranch}` : ""}
      </div>

      <div style={{ overflowX: touch ? "auto" : "visible", paddingBottom: touch ? 6 : 0, scrollSnapType: touch ? "x proximity" : undefined }}>
        <div
          role="group"
          aria-label="12 Đại hạn, mỗi vận 10 năm"
          style={{
            display: "grid",
            gridTemplateColumns: touch ? `repeat(${decades.length}, 112px)` : `repeat(${decades.length}, minmax(0, 1fr))`,
            gap: 6,
            minWidth: 0,
          }}
        >
          {decades.map((d) => {
            const active = !!activeRange && activeRange[0] === d.range[0] && activeRange[1] === d.range[1];
            const hasFocus = within(focusAge, d.range);
            const hasToday = within(todayAge, d.range);
            const frac = Math.min(1, Math.max(0, (focusAge - d.range[0]) / Math.max(1, d.range[1] - d.range[0])));
            const todayFrac = Math.min(1, Math.max(0, (todayAge - d.range[0]) / Math.max(1, d.range[1] - d.range[0])));
            return (
              <button
                key={d.branch}
                ref={active ? activeRef : undefined}
                type="button"
                aria-pressed={active}
                aria-label={`Đại hạn ${d.range[0]} đến ${d.range[1]} tuổi, cung ${d.name}`}
                onClick={() => onSelectDecadal(d.branch)}
                style={{
                  position: "relative", minHeight: touch ? 64 : 58, padding: "18px 4px 6px", minWidth: 0, scrollSnapAlign: "center",
                  display: "flex", flexDirection: "column", alignItems: "center", gap: 1, cursor: "pointer",
                  background: active ? "var(--accent-soft)" : "transparent",
                  border: `1px solid ${active ? "var(--accent)" : "transparent"}`, borderRadius: 8,
                  fontFamily: "var(--sans)", color: "var(--ink)",
                }}
              >
                {/* thanh + marker */}
                <span aria-hidden style={{ position: "absolute", left: 6, right: 6, top: 8, height: 6, borderRadius: 6, background: active ? "var(--accent)" : hasFocus ? "var(--ink-faint)" : "var(--rule)" }} />
                {hasToday && (
                  <span aria-hidden title="Hôm nay" style={{ position: "absolute", top: 4, left: `calc(6px + (100% - 12px) * ${todayFrac})`, width: 2, height: 14, background: "var(--ink)", transform: "translateX(-1px)" }} />
                )}
                {hasFocus && kind !== "natal" && (
                  <span aria-hidden title={`Năm ${focusYear}`} style={{ position: "absolute", top: 3, left: `calc(6px + (100% - 12px) * ${frac})`, width: 14, height: 14, borderRadius: 999, background: "var(--accent)", border: "3px solid var(--paper)", boxShadow: "0 0 0 1px var(--accent)", transform: "translateX(-7px)", boxSizing: "border-box" }} />
                )}
                <span style={{ fontSize: 12, fontWeight: active ? 600 : 500, whiteSpace: "nowrap" }}>{d.range[0]}–{d.range[1]}</span>
                <span style={{ fontSize: 11, color: "var(--ink-soft)", maxWidth: "100%", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{d.name}</span>
              </button>
            );
          })}
        </div>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 16px", fontSize: 11.5, color: "var(--ink-soft)" }}>
        <span style={{ whiteSpace: "nowrap" }}><span aria-hidden style={{ display: "inline-block", width: 2, height: 10, background: "var(--ink)", marginRight: 6 }} />Hôm nay</span>
        {kind !== "natal" && (
          <span style={{ whiteSpace: "nowrap" }}><span aria-hidden style={{ display: "inline-block", width: 9, height: 9, borderRadius: 999, background: "var(--accent)", marginRight: 6 }} />Năm đang xem</span>
        )}
        <span style={{ whiteSpace: "nowrap" }}>Bấm một Đại hạn để chuyển tới vận đó</span>
      </div>
    </section>
  );
}
