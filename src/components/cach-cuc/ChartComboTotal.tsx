"use client";

/** Badge TỔNG cho cả lá số (Đắc cách / Phản vi kỳ cách / Phá cách / Cách ×N) — bấm mở danh sách theo cung. */
import { useMemo } from "react";
import { usePathname } from "next/navigation";
import type { Astrolabe, PeriodInfo } from "@/lib/iztro-service";
import { periodQuery } from "@/components/detail/DetailBar";
import { ComboBadges } from "./ComboBadge";
import { comboOfChart, comboTotal } from "./combo";
import { useCachCuc } from "./useCachCuc";

export function ChartComboTotal({ astrolabe, period, size = "normal" }: { astrolabe: Astrolabe; period: PeriodInfo; size?: "normal" | "small" | "tiny" }) {
  const chartId = /^\/dashboard\/chart\/([^/]+)/.exec(usePathname() ?? "")?.[1] ?? null;
  const state = useCachCuc(astrolabe, period);
  const q = periodQuery(period);
  const total = useMemo(() => (state.status === "ready" ? comboOfChart(state.byBranch) : null), [state]);
  if (!chartId || !total || comboTotal(total) === 0) return null;
  const hrefOf = (b: string) => `/dashboard/chart/${chartId}/palace/${encodeURIComponent(b)}${q}`;
  return (
    <div data-combo-total style={{ display: "flex", flexWrap: "wrap", gap: size === "tiny" ? 3 : 6, alignItems: "center", justifyContent: "inherit", minWidth: 0, maxWidth: "100%" }}>
      <ComboBadges combo={total} hrefOf={hrefOf} size={size} withPalace />
    </div>
  );
}
