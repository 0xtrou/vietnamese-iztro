"use client";

import { useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { computeAstrolabe, type PeriodKind } from "@/lib/iztro-service";
import { calculateCanXuongFromBirthInput } from "@/lib/can-xuong";
import { ChartScreen } from "@/components/ChartScreen";
import type { ChartRow } from "@/lib/actions/chart";

export function ChartShell({ chart, isOwner }: { chart: ChartRow; isOwner: boolean }) {
  const router = useRouter();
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
    <ChartScreen
      astrolabe={astrolabe}
      input={chart.input}
      chartId={chart.id}
      chart={chart}
      isOwner={isOwner}
      initialKind={initialKind}
      initialYear={initialYear}
      canXuongPreview={{ totalWeight: canXuong.totalWeight }}
      onPalaceClick={(branch, period, refYear) => {
        router.push(
          `/dashboard/chart/${chart.id}/palace/${encodeURIComponent(branch)}?periodKind=${period.kind}&refYear=${refYear}`,
        );
      }}
      onOverview={(period, refYear) => {
        router.push(
          `/dashboard/chart/${chart.id}/overview?periodKind=${period.kind}&refYear=${refYear}`,
        );
      }}
      onCanXuong={() => router.push(`/dashboard/chart/${chart.id}/can-xuong`)}
    />
  );
}
