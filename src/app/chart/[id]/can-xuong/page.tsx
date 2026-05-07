import { notFound } from "next/navigation";
import { getChart } from "@/lib/actions/chart";
import { CanXuongShell } from "./CanXuongShell";

export default async function CanXuongPage({
  params,
}: {
  params: { id: string };
}) {
  const chart = await getChart(params.id);
  if (!chart) notFound();
  return <CanXuongShell chart={chart} />;
}
