import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getChart } from "@/lib/actions/chart";
import { getSessionUser } from "@/lib/auth/server";
import { ChartShell } from "./ChartShell";

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const chart = await getChart(params.id);
  if (!chart) return { title: "Lá số không tồn tại" };
  return {
    title: chart.name,
    description: `Lá số Tử Vi của ${chart.name}`,
  };
}

export default async function ChartPage({ params }: { params: { id: string } }) {
  const chart = await getChart(params.id);
  if (!chart) notFound();
  const user = await getSessionUser();
  return <ChartShell chart={chart} isOwner={user?.id === chart.user_id} />;
}
