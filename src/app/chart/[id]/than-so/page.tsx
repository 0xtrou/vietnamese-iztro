import { Suspense } from "react";
import type { Metadata } from "next";
import { getChart } from "@/lib/actions/chart";
import { loadChartOrSignIn } from "@/lib/auth/require-chart";
import { loadBoMon } from "@/lib/server/bo-mon-db";
import { ChartGeoBlock, withChartGeoMetadata } from "@/lib/server/chart-geo";
import { computeAstrolabe } from "@/lib/iztro-service";
import { storyFacts } from "@/lib/story-facts";
import { thanSo } from "@/lib/than-so";
import { ThanSoScreen } from "@/components/bo-mon/ThanSoScreen";

/** Năm và tháng hiện tại ở Việt Nam, tính ở server để trang dựng ra giống nhau hai phía. */
function vietnamToday() {
  const now = new Date(Date.now() + 7 * 3_600_000);
  return { year: now.getUTCFullYear(), month: now.getUTCMonth() + 1 };
}

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const chart = await getChart(params.id);
  if (!chart) return { title: "Hồ sơ không tồn tại" };
  return withChartGeoMetadata(chart, `/chart/${chart.id}/than-so`, { title: `Thần số học — ${chart.name}` });
}

export default async function ThanSoPage({ params }: { params: { id: string } }) {
  const { chart, user } = await loadChartOrSignIn(params.id, `/chart/${params.id}/than-so`);
  const isOwner = user?.id === chart.user_id;
  const library = await loadBoMon("thanso");
  const { solar, number, steps } = storyFacts(computeAstrolabe(chart.input), chart.input);

  return (
    <>
      <ThanSoScreen key={chart.id} chartId={chart.id} input={chart.input} isOwner={isOwner} library={library} facts={{ solar, number, steps }} profile={thanSo(solar, chart.name)} today={vietnamToday()} />
      <Suspense fallback={null}>
        <ChartGeoBlock chart={chart} path={`/chart/${chart.id}/than-so`} />
      </Suspense>
    </>
  );
}
