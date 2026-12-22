import { routeKey } from "@/lib/route-key";
import { Suspense } from "react";
import type { Metadata } from "next";
import { getChart } from "@/lib/actions/chart";
import { ChartGeoBlock, withChartGeoMetadata } from "@/lib/server/chart-geo";
import { PERIOD_KINDS } from "@/lib/period-kinds";
import type { PeriodKind } from "@/lib/iztro-service";
import { loadChartOrSignIn } from "@/lib/auth/require-chart";
import { pathWithQuery } from "@/lib/auth/next-path";
import { PalaceShell } from "./PalaceShellLazy";

export async function generateMetadata({ params }: { params: { id: string, branch: string } }): Promise<Metadata> {
  const chart = await getChart(params.id);
  if (!chart) return { title: "Hồ sơ không tồn tại" };
  return withChartGeoMetadata(chart, `/dashboard/chart/${chart.id}/palace/${params.branch}`, { title: `Cung ${decodeURIComponent(params.branch)} — ${chart.name}` });
}

export default async function PalacePage({
  params,
  searchParams,
}: {
  params: { id: string; branch: string };
  searchParams: { periodKind?: string; refYear?: string };
}) {
  const { chart, user } = await loadChartOrSignIn(
    params.id,
    pathWithQuery(`/dashboard/chart/${params.id}/palace/${params.branch}`, searchParams),
  );
  const isOwner = user?.id === chart.user_id;
  const pk = PERIOD_KINDS.includes(searchParams.periodKind as PeriodKind) ? (searchParams.periodKind as PeriodKind) : "natal";
  return (
    <>
    <PalaceShell
      key={routeKey([chart.id, params.branch], searchParams)}
      chart={chart}
      branch={decodeURIComponent(params.branch)}
      periodKind={searchParams.periodKind}
      refYear={searchParams.refYear ? parseInt(searchParams.refYear) : undefined}
      isOwner={isOwner}
    />
    <Suspense fallback={null}>
      <ChartGeoBlock chart={chart} path={`/dashboard/chart/${chart.id}/palace/${params.branch}`} periodKind={pk} refYear={searchParams.refYear ? parseInt(searchParams.refYear) : undefined} branch={decodeURIComponent(params.branch)} />
    </Suspense>
    </>
  );
}
