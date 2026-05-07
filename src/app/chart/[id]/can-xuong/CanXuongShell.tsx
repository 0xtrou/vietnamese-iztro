"use client";

import { useRouter } from "next/navigation";
import { CanXuongScreen } from "@/components/CanXuongScreen";
import type { ChartRow } from "@/lib/actions/chart";
import type { CanXuongResult } from "@/lib/can-xuong";
import type { CanXuongPublicInterpretation } from "@/lib/can-xuong-interpretation";

export function CanXuongShell({
  chart,
  result,
  interpretation,
}: {
  chart: ChartRow;
  result: CanXuongResult;
  interpretation: CanXuongPublicInterpretation | null;
}) {
  const router = useRouter();

  return (
    <CanXuongScreen
      name={chart.name}
      result={result}
      interpretation={interpretation}
      onBack={() => router.push(`/chart/${chart.id}`)}
    />
  );
}
