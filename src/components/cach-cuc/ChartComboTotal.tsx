"use client";

/** Badge TỔNG cho cả lá số ("Đắc cách ×A · Phản vi kỳ cách ×B") — bấm mở danh sách theo cung. */
import { useMemo } from "react";
import { usePathname } from "next/navigation";
import type { Astrolabe, PeriodInfo } from "@/lib/iztro-service";
import { periodQuery } from "@/components/detail/DetailBar";
import { ComboBadge } from "./ComboBadge";
import { comboOfChart } from "./combo";
import { useCachCuc } from "./useCachCuc";

export function ChartComboTotal({ astrolabe, period, size = "normal" }: { astrolabe: Astrolabe; period: PeriodInfo; size?: "normal" | "small" | "tiny" }) {
  const chartId = /^\/chart\/([^/]+)/.exec(usePathname() ?? "")?.[1] ?? null;
  const state = useCachCuc(astrolabe, period);
  const q = periodQuery(period);
  const total = useMemo(() => (state.status === "ready" ? comboOfChart(state.byBranch) : null), [state]);
  if (!chartId || !total || (total.dac.length === 0 && total.phanvi.length === 0)) return null;
  const hrefOf = (b: string) => `/chart/${chartId}/palace/${encodeURIComponent(b)}${q}`;
  return (
    <div data-combo-total style={{ display: "flex", flexWrap: "wrap", gap: size === "tiny" ? 3 : 6, alignItems: "center", justifyContent: "inherit", minWidth: 0, maxWidth: "100%" }}>
      <ComboBadge kind="dac" count={total.dac.length} items={total.dac} hrefOf={hrefOf} size={size} showCount withPalace />
      <ComboBadge kind="phanvi" count={total.phanvi.length} items={total.phanvi} hrefOf={hrefOf} size={size} showCount withPalace />
    </div>
  );
}
