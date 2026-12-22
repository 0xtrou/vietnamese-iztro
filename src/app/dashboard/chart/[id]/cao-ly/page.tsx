import { Suspense } from "react";
import type { Metadata } from "next";
import { getChart, listMyCharts } from "@/lib/actions/chart";
import { loadChartOrSignIn } from "@/lib/auth/require-chart";
import { loadBoMon } from "@/lib/server/bo-mon-db";
import { ChartGeoBlock, withChartGeoMetadata } from "@/lib/server/chart-geo";
import { pairOfYears } from "@/lib/bo-mon-keys";
import { yearBranch, yearStem } from "@/lib/cao-ly";
import { calculateCanXuongFromBirthInput } from "@/lib/can-xuong";
import { isChild, latestAdultYear } from "@/lib/tre-em";
import { CaoLyChild, CaoLyScreen } from "@/components/bo-mon/CaoLyScreen";

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const chart = await getChart(params.id);
  if (!chart) return { title: "Hồ sơ không tồn tại" };
  if (isChild(chart.input)) return { title: `Cao Ly Đầu Hình — ${chart.name}`, robots: { index: false, follow: false } };
  return withChartGeoMetadata(chart, `/dashboard/chart/${chart.id}/cao-ly`, { title: `Cao Ly Đầu Hình — ${chart.name}` });
}

export default async function CaoLyPage({ params }: { params: { id: string } }) {
  const { chart, user } = await loadChartOrSignIn(params.id, `/dashboard/chart/${params.id}/cao-ly`);
  const isOwner = user?.id === chart.user_id;
  if (isChild(chart.input)) return <CaoLyChild chartId={chart.id} input={chart.input} isOwner={isOwner} />;
  const lunarYear = (input: typeof chart.input) => calculateCanXuongFromBirthInput(input).lunar.year;
  const own = lunarYear(chart.input);
  // Năm sinh của người kia đổi ngay trên trang, nên lấy đủ các cặp của người này: 12 chi cho nam, 10 can cho nữ.
  const pairs = chart.input.gender === "male"
    ? Array.from({ length: 12 }, (_, b) => pairOfYears(yearStem(own), b))
    : Array.from({ length: 10 }, (_, s) => pairOfYears(s, yearBranch(own)));
  const signs = [...Array.from({ length: 10 }, (_, i) => `can/${i}`), ...Array.from({ length: 12 }, (_, i) => `chi/${i}`)];
  const [library, mine] = await Promise.all([loadBoMon("caoly", [...pairs, ...signs]), isOwner ? listMyCharts() : []]);
  const maxYear = latestAdultYear();
  const others = mine.filter((c) => c.input.gender !== chart.input.gender && !isChild(c.input))
    .map((c) => ({ id: c.id, name: c.name, year: lunarYear(c.input) })).filter((o) => o.year <= maxYear).slice(0, 8);

  return (
    <>
      <CaoLyScreen key={chart.id} chartId={chart.id} input={chart.input} isOwner={isOwner} library={library} lunarYear={own} others={others} maxYear={maxYear} />
      <Suspense fallback={null}>
        <ChartGeoBlock chart={chart} path={`/dashboard/chart/${chart.id}/cao-ly`} />
      </Suspense>
    </>
  );
}
