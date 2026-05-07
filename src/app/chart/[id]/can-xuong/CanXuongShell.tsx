"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { calculateCanXuongFromBirthInput } from "@/lib/can-xuong";
import { CanXuongScreen } from "@/components/CanXuongScreen";
import type { ChartRow } from "@/lib/actions/chart";

export function CanXuongShell({ chart }: { chart: ChartRow }) {
  const router = useRouter();
  const result = useMemo(() => calculateCanXuongFromBirthInput(chart.input), [chart.input]);

  return (
    <CanXuongScreen
      name={chart.name}
      result={result}
      onBack={() => router.push(`/chart/${chart.id}`)}
    />
  );
}
