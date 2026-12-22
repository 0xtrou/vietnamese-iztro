"use client";

import { useMemo } from "react";
import { computeAstrolabe, resolvePeriod, type PeriodKind } from "@/lib/iztro-service";
import { PalaceScreen } from "@/components/PalaceScreen";
import type { ChartRow } from "@/lib/actions/chart";

export function PalaceShell({
  chart,
  branch,
  periodKind,
  refYear,
  isOwner,
}: {
  chart: ChartRow;
  branch: string;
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
    <PalaceScreen
      astrolabe={astrolabe}
      input={chart.input}
      branch={branch}
      period={period}
      chartId={chart.id}
      isOwner={isOwner}
    />
  );
}
