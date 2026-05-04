import { notFound } from "next/navigation";
import { getChart } from "@/lib/actions/chart";
import { createClient } from "@/lib/supabase/server";
import { PalaceShell } from "./PalaceShell";

export default async function PalacePage({
  params,
  searchParams,
}: {
  params: { id: string; branch: string };
  searchParams: { periodKind?: string; refYear?: string };
}) {
  const chart = await getChart(params.id);
  if (!chart) notFound();
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const isOwner = user?.id === chart.user_id;
  return (
    <PalaceShell
      chart={chart}
      branch={decodeURIComponent(params.branch)}
      periodKind={searchParams.periodKind}
      refYear={searchParams.refYear ? parseInt(searchParams.refYear) : undefined}
      isOwner={isOwner}
    />
  );
}
