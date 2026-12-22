import { Suspense } from "react";
import type { Metadata } from "next";
import { getChart } from "@/lib/actions/chart";
import { ChartGeoBlock, withChartGeoMetadata } from "@/lib/server/chart-geo";
import { loadChartOrSignIn } from "@/lib/auth/require-chart";
import { loadCanXuongReading } from "@/lib/server/can-xuong-db";
import { isChild } from "@/lib/tre-em";
import { CanXuongShell } from "./CanXuongShell";

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const chart = await getChart(params.id);
  if (!chart) return { title: "Hồ sơ không tồn tại" };
  return withChartGeoMetadata(chart, `/dashboard/chart/${chart.id}/can-xuong`, { title: `Cân xương — ${chart.name}` });
}

export default async function CanXuongPage({
  params,
}: {
  params: { id: string };
}) {
  const { chart, user } = await loadChartOrSignIn(params.id, `/dashboard/chart/${params.id}/can-xuong`);

  const child = isChild(chart.input);
  const full = await loadCanXuongReading(chart.input);
  // Bài ca viết cho người lớn: không gửi xuống trang của trẻ (ADR 0019).
  const reading = child ? { ...full, poem: null, interpretation: null } : full;

  return (
    <>
      <CanXuongShell key={chart.id} chart={chart} reading={reading} isOwner={user?.id === chart.user_id} child={child} />
      <Suspense fallback={null}>
        <ChartGeoBlock chart={chart} path={`/dashboard/chart/${chart.id}/can-xuong`} />
      </Suspense>
    </>
  );
}
