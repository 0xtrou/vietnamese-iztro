"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { computeAstrolabe } from "@/lib/iztro-service";
import { ChartScreen } from "@/components/ChartScreen";
import type { ChartRow } from "@/lib/actions/chart";

export function ChartShell({ chart }: { chart: ChartRow }) {
  const router = useRouter();
  const astrolabe = useMemo(() => computeAstrolabe(chart.input), [chart.input]);

  return (
    <ChartScreen
      astrolabe={astrolabe}
      input={chart.input}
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
      onBack={() => router.push("/")}
      onScience={() => router.push("/science")}
    />
  );
}
