import { Suspense } from "react";
import type { Metadata } from "next";
import { getChart, listMyCharts } from "@/lib/actions/chart";
import { loadChartOrSignIn } from "@/lib/auth/require-chart";
import { loadBoMon } from "@/lib/server/bo-mon-db";
import { ChartGeoBlock, withChartGeoMetadata } from "@/lib/server/chart-geo";
import { calculateCanXuongFromBirthInput } from "@/lib/can-xuong";
import { CaoLyScreen } from "@/components/bo-mon/CaoLyScreen";

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const chart = await getChart(params.id);
  if (!chart) return { title: "Hồ sơ không tồn tại" };
  return withChartGeoMetadata(chart, `/chart/${chart.id}/cao-ly`, { title: `Cao Ly Đầu Hình — ${chart.name}` });
}

export default async function CaoLyPage({ params }: { params: { id: string } }) {
  const { chart, user } = await loadChartOrSignIn(params.id, `/chart/${params.id}/cao-ly`);
  const isOwner = user?.id === chart.user_id;
  const lunarYear = (input: typeof chart.input) => calculateCanXuongFromBirthInput(input).lunar.year;
  const [library, mine] = await Promise.all([loadBoMon("caoly"), isOwner ? listMyCharts() : []]);
  const others = mine.filter((c) => c.input.gender !== chart.input.gender).slice(0, 8)
    .map((c) => ({ id: c.id, name: c.name, year: lunarYear(c.input) }));

  return (
    <>
      <CaoLyScreen key={chart.id} chartId={chart.id} input={chart.input} isOwner={isOwner} library={library} lunarYear={lunarYear(chart.input)} others={others} />
      <Suspense fallback={null}>
        <ChartGeoBlock chart={chart} path={`/chart/${chart.id}/cao-ly`} />
      </Suspense>
    </>
  );
}
