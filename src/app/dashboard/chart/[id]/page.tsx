import { routeKey } from "@/lib/route-key";
import type { Metadata } from "next";
import { Suspense } from "react";
import { ChartGeoBlock, withChartGeoMetadata } from "@/lib/server/chart-geo";
import { getChart } from "@/lib/actions/chart";
import { loadChartOrSignIn } from "@/lib/auth/require-chart";
import { ChartShell } from "./ChartShellLazy";

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const chart = await getChart(params.id);
  if (!chart) return { title: "Hồ sơ không tồn tại" };
  return withChartGeoMetadata(chart, `/dashboard/chart/${chart.id}`, {
    title: chart.name,
    description: `Lá số Tử Vi của ${chart.name}`,
  });
}

export default async function ChartPage({ params, searchParams }: { params: { id: string }; searchParams: Record<string, string | string[] | undefined> }) {
  const { chart, user } = await loadChartOrSignIn(params.id, `/dashboard/chart/${params.id}`);
  return (
    <>
      <ChartShell key={routeKey([chart.id], searchParams)} chart={chart} isOwner={user?.id === chart.user_id} />
      <Suspense fallback={null}>
        <ChartGeoBlock chart={chart} path={`/dashboard/chart/${chart.id}`} />
      </Suspense>
    </>
  );
}
