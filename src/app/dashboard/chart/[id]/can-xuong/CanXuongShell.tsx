"use client";

import { CanXuongScreen } from "@/components/CanXuongScreen";
import type { ChartRow } from "@/lib/actions/chart";
import type { CanXuongReading } from "@/lib/can-xuong-interpretation";

export function CanXuongShell({ chart, reading, isOwner = false }: { chart: ChartRow; reading: CanXuongReading; isOwner?: boolean }) {
  return <CanXuongScreen chartId={chart.id} input={chart.input} isOwner={isOwner} {...reading} />;
}
