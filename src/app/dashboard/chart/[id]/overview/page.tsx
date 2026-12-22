import { routeKey } from "@/lib/route-key";
import { Suspense } from "react";
import type { Metadata } from "next";
import { getChart } from "@/lib/actions/chart";
import { ChartGeoBlock, withChartGeoMetadata } from "@/lib/server/chart-geo";
import { PERIOD_KINDS } from "@/lib/period-kinds";
import type { PeriodKind } from "@/lib/iztro-service";
import { loadChartOrSignIn } from "@/lib/auth/require-chart";
import { pathWithQuery } from "@/lib/auth/next-path";
import { OverviewShell } from "./OverviewShellLazy";

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const chart = await getChart(params.id);
  if (!chart) return { title: "Hồ sơ không tồn tại" };
  return withChartGeoMetadata(chart, `/dashboard/chart/${chart.id}/overview`, { title: `Luận giải chung — ${chart.name}` });
}

export default async function OverviewPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { periodKind?: string; refYear?: string };
}) {
  const { chart, user } = await loadChartOrSignIn(
    params.id,
    pathWithQuery(`/dashboard/chart/${params.id}/overview`, searchParams),
  );
  const isOwner = user?.id === chart.user_id;
  const pk = PERIOD_KINDS.includes(searchParams.periodKind as PeriodKind) ? (searchParams.periodKind as PeriodKind) : "natal";
  return (
    <>
    <OverviewShell
      key={routeKey([chart.id], searchParams)}
      chart={chart}
      periodKind={searchParams.periodKind}
      refYear={searchParams.refYear ? parseInt(searchParams.refYear) : undefined}
      isOwner={isOwner}
    />
    <Suspense fallback={null}>
      <ChartGeoBlock chart={chart} path={`/dashboard/chart/${chart.id}/overview`} periodKind={pk} refYear={searchParams.refYear ? parseInt(searchParams.refYear) : undefined} />
    </Suspense>
    </>
  );
}
