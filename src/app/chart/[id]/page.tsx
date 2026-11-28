import type { Metadata } from "next";
import { Suspense } from "react";
import { ChartGeoBlock, withChartGeoMetadata } from "@/lib/server/chart-geo";
import { getChart } from "@/lib/actions/chart";
import { loadChartOrSignIn } from "@/lib/auth/require-chart";
import { ChartShell } from "./ChartShellLazy";

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const chart = await getChart(params.id);
  if (!chart) return { title: "Lá số không tồn tại" };
  return withChartGeoMetadata(chart, `/chart/${chart.id}`, {
    title: chart.name,
    description: `Lá số Tử Vi của ${chart.name}`,
  });
}

export default async function ChartPage({ params }: { params: { id: string } }) {
  const { chart, user } = await loadChartOrSignIn(params.id, `/chart/${params.id}`);
  return (
    <>
      <ChartShell chart={chart} isOwner={user?.id === chart.user_id} />
      <Suspense fallback={null}>
        <ChartGeoBlock chart={chart} path={`/chart/${chart.id}`} />
      </Suspense>
    </>
  );
}
