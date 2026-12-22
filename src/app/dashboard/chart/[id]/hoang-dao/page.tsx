import { Suspense } from "react";
import type { Metadata } from "next";
import { getChart } from "@/lib/actions/chart";
import { loadChartOrSignIn } from "@/lib/auth/require-chart";
import { loadBoMon } from "@/lib/server/bo-mon-db";
import { ChartGeoBlock, withChartGeoMetadata } from "@/lib/server/chart-geo";
import { RULERS, figures, hoangDao } from "@/lib/hoang-dao";
import { skyKeys } from "@/lib/bo-mon-keys";
import { computeAstrolabe } from "@/lib/iztro-service";
import { HoangDaoScreen } from "@/components/bo-mon/HoangDaoScreen";

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const chart = await getChart(params.id);
  if (!chart) return { title: "Hồ sơ không tồn tại" };
  return withChartGeoMetadata(chart, `/dashboard/chart/${chart.id}/hoang-dao`, { title: `Lá số Hoàng Đạo — ${chart.name}` });
}

export default async function HoangDaoPage({ params }: { params: { id: string } }) {
  const { chart, user } = await loadChartOrSignIn(params.id, `/dashboard/chart/${params.id}/hoang-dao`);
  const isOwner = user?.id === chart.user_id;
  const sky = hoangDao(String(computeAstrolabe(chart.input).solarDate), chart.input);
  const library = await loadBoMon("hoangdao", skyKeys(sky));

  return (
    <>
      <HoangDaoScreen key={chart.id} chartId={chart.id} input={chart.input} isOwner={isOwner} library={library} sky={sky} figures={figures(sky)} rulers={RULERS} />
      <Suspense fallback={null}>
        <ChartGeoBlock chart={chart} path={`/dashboard/chart/${chart.id}/hoang-dao`} />
      </Suspense>
    </>
  );
}
