import { notFound } from "next/navigation";
import { getChart } from "@/lib/actions/chart";
import { PrintFullReport } from "./PrintFullReport";
import type { Metadata } from "next";

import "@/app/print.css";

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const chart = await getChart(params.id);
  return {
    title: chart ? `Lá số ${chart.name} — Báo cáo đầy đủ` : "Lá số không tồn tại",
    robots: "noindex, nofollow",
  };
}

export default async function ChartPrintFullPage({ params }: { params: { id: string } }) {
  const chart = await getChart(params.id);
  if (!chart) notFound();
  return <PrintFullReport chart={chart} />;
}
