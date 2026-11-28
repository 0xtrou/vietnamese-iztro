"use client";

import { useMemo } from "react";
import { computeAstrolabe, resolvePeriod, type PeriodKind } from "@/lib/iztro-service";
import { OverviewScreen } from "@/components/OverviewScreen";
import type { ChartRow } from "@/lib/actions/chart";

export function OverviewShell({
  chart,
  periodKind,
  refYear,
  isOwner,
}: {
  chart: ChartRow;
  periodKind?: string;
  refYear?: number;
  isOwner: boolean;
}) {
  const astrolabe = useMemo(() => computeAstrolabe(chart.input), [chart.input]);

  const period = useMemo(() => {
    const kind = (periodKind ?? "natal") as PeriodKind;
    const year = refYear ?? new Date().getFullYear();
    const refDate = kind === "natal" ? new Date() : new Date(`${year}-06-15`);
    return resolvePeriod(astrolabe, kind, refDate);
  }, [astrolabe, periodKind, refYear]);

  return (
    <OverviewScreen
      astrolabe={astrolabe}
      input={chart.input}
      chartId={chart.id}
      period={period}
      isOwner={isOwner}
    />
  );
}
