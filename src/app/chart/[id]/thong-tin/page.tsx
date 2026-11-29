import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { loadChartOrSignIn } from "@/lib/auth/require-chart";
import { ChartSettingsShell } from "@/components/chart-settings/ChartSettingsShellLazy";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Thông tin lá số", robots: { index: false } };

export default async function Page({ params }: { params: { id: string } }) {
  const { chart, user } = await loadChartOrSignIn(params.id, `/chart/${params.id}/thong-tin`);
  if (user?.id !== chart.user_id) redirect(`/chart/${chart.id}`);
  return <ChartSettingsShell chart={chart} isOwner page="info" />;
}
