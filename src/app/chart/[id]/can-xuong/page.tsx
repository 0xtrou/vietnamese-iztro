import { notFound } from "next/navigation";
import { getChart } from "@/lib/actions/chart";
import { calculateCanXuongFromBirthInput } from "@/lib/can-xuong";
import { loadCanXuongInterpretation } from "@/lib/server/can-xuong-db";
import { CanXuongShell } from "./CanXuongShell";

export default async function CanXuongPage({
  params,
}: {
  params: { id: string };
}) {
  const chart = await getChart(params.id);
  if (!chart) notFound();

  const result = calculateCanXuongFromBirthInput(chart.input);
  const interpretation = await loadCanXuongInterpretation(result.totalChi, result.version);

  return <CanXuongShell chart={chart} result={result} interpretation={interpretation} />;
}
