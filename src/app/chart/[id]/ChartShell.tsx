"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { computeAstrolabe } from "@/lib/iztro-service";
import { calculateCanXuongFromBirthInput } from "@/lib/can-xuong";
import { ChartScreen } from "@/components/ChartScreen";
import type { ChartRow } from "@/lib/actions/chart";

export function ChartShell({ chart, isOwner }: { chart: ChartRow; isOwner: boolean }) {
  const router = useRouter();
  const astrolabe = useMemo(() => computeAstrolabe(chart.input), [chart.input]);
  const canXuong = useMemo(() => calculateCanXuongFromBirthInput(chart.input), [chart.input]);

  return (
    <ChartScreen
      astrolabe={astrolabe}
      input={chart.input}
      chartId={chart.id}
      chart={chart}
      isOwner={isOwner}
      canXuongPreview={{ totalWeight: canXuong.totalWeight }}
      onPalaceClick={(branch, period, refYear) => {
        router.push(
          `/chart/${chart.id}/palace/${encodeURIComponent(branch)}?periodKind=${period.kind}&refYear=${refYear}`,
        );
      }}
      onOverview={(period, refYear) => {
        router.push(
          `/chart/${chart.id}/overview?periodKind=${period.kind}&refYear=${refYear}`,
        );
      }}
      onCanXuong={() => router.push(`/chart/${chart.id}/can-xuong`)}
      onBack={() => router.push("/")}
    />
  );
}
