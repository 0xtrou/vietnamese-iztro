"use client";

import { CanXuongScreen } from "@/components/CanXuongScreen";
import type { ChartRow } from "@/lib/actions/chart";
import type { CanXuongResult } from "@/lib/can-xuong";
import type { CanXuongPublicInterpretation } from "@/lib/can-xuong-interpretation";

export function CanXuongShell({
  chart,
  result,
  interpretation,
  isOwner = false,
}: {
  chart: ChartRow;
  result: CanXuongResult;
  interpretation: CanXuongPublicInterpretation | null;
  isOwner?: boolean;
}) {
  return (
    <CanXuongScreen
      chartId={chart.id}
      input={chart.input}
      isOwner={isOwner}
      result={result}
      interpretation={interpretation}
    />
  );
}
