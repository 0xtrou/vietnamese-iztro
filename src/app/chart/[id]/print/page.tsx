import { notFound } from "next/navigation";
import { getChart } from "@/lib/actions/chart";
import { PrintChartOnly } from "./PrintChartOnly";
import type { Metadata } from "next";

import "@/app/print.css";

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const chart = await getChart(params.id);
  return {
    title: chart ? `Lá số ${chart.name} — In PDF` : "Lá số không tồn tại",
    robots: "noindex, nofollow",
  };
}

export default async function ChartPrintPage({ params }: { params: { id: string } }) {
  const chart = await getChart(params.id);
  if (!chart) notFound();
  return <PrintChartOnly chart={chart} />;
}
