import { Suspense } from "react";
import type { Metadata } from "next";
import { getChart } from "@/lib/actions/chart";
import { ChartGeoBlock, withChartGeoMetadata } from "@/lib/server/chart-geo";
import { loadChartOrSignIn } from "@/lib/auth/require-chart";
import { calculateCanXuongFromBirthInput } from "@/lib/can-xuong";
import { loadCanXuongInterpretation } from "@/lib/server/can-xuong-db";
import { CanXuongShell } from "./CanXuongShell";

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const chart = await getChart(params.id);
  if (!chart) return { title: "Lá số không tồn tại" };
  return withChartGeoMetadata(chart, `/chart/${chart.id}/can-xuong`, { title: `Cân xương — ${chart.name}` });
}

export default async function CanXuongPage({
  params,
}: {
  params: { id: string };
}) {
  const { chart, user } = await loadChartOrSignIn(params.id, `/chart/${params.id}/can-xuong`);

  const result = calculateCanXuongFromBirthInput(chart.input);
  const interpretation = await loadCanXuongInterpretation(result.totalChi, result.version);

  return (
    <>
      <CanXuongShell key={chart.id} chart={chart} result={result} interpretation={interpretation} isOwner={user?.id === chart.user_id} />
      <Suspense fallback={null}>
        <ChartGeoBlock chart={chart} path={`/chart/${chart.id}/can-xuong`} />
      </Suspense>
    </>
  );
}
