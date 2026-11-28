"use client";

import { useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { computeAstrolabe, type PeriodKind } from "@/lib/iztro-service";
import { calculateCanXuongFromBirthInput } from "@/lib/can-xuong";
import { VanHanScreen } from "@/components/VanHanScreen";
import type { ChartRow } from "@/lib/actions/chart";

export function VanHanShell({ chart, isOwner }: { chart: ChartRow; isOwner: boolean }) {
  const sp = useSearchParams();
  const kindParam = sp.get("periodKind");
  const yearParam = Number(sp.get("refYear"));
  const initialKind = (["natal", "decadal", "yearly", "ageYearly"] as const).includes(kindParam as PeriodKind)
    ? (kindParam as PeriodKind)
    : undefined;
  const initialYear = Number.isFinite(yearParam) && yearParam > 1800 && yearParam < 2300 ? yearParam : undefined;
  const astrolabe = useMemo(() => computeAstrolabe(chart.input), [chart.input]);
  const canXuong = useMemo(() => calculateCanXuongFromBirthInput(chart.input), [chart.input]);
  return (
    <VanHanScreen
      astrolabe={astrolabe}
      input={chart.input}
      chartId={chart.id}
      isOwner={isOwner}
      initialKind={initialKind}
      initialYear={initialYear}
      canXuongPreview={{ totalWeight: canXuong.totalWeight }}
    />
  );
}
