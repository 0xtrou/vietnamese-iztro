import { routeKey } from "@/lib/route-key";
import type { Metadata } from "next";
import { getChart } from "@/lib/actions/chart";
import { loadChartOrSignIn } from "@/lib/auth/require-chart";
import { pathWithQuery } from "@/lib/auth/next-path";
import { withChartGeoMetadata } from "@/lib/server/chart-geo";
import { VanHanShell } from "./VanHanShellLazy";

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const chart = await getChart(params.id);
  if (!chart) return { title: "Hồ sơ không tồn tại" };
  return withChartGeoMetadata(chart, `/dashboard/chart/${chart.id}/van-han`, {
    title: `Vận hạn · ${chart.name}`,
    description: `Đại hạn, Lưu niên, Tiểu hạn trong lá số Tử Vi của ${chart.name}`,
  });
}

export default async function VanHanPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { periodKind?: string; refYear?: string };
}) {
  const { chart, user } = await loadChartOrSignIn(
    params.id,
    pathWithQuery(`/dashboard/chart/${params.id}/van-han`, searchParams),
  );
  return <VanHanShell key={routeKey([chart.id], searchParams)} chart={chart} isOwner={user?.id === chart.user_id} />;
}
