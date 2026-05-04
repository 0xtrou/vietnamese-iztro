import { redirect } from "next/navigation";
import { listMyCharts } from "@/lib/actions/chart";
import { createClient } from "@/lib/supabase/server";
import { HomeShell } from "./HomeShell";

export const dynamic = "force-dynamic"; // session-aware

export default async function Page({
  searchParams,
}: {
  searchParams: { code?: string; error?: string; error_description?: string };
}) {
  // Defensive: if Supabase Site URL misconfig redirected OAuth to / instead of
  // /auth/callback, forward stray code to the callback handler so session sets.
  if (searchParams.code) {
    redirect(`/auth/callback?code=${searchParams.code}`);
  }

  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const charts = user ? await listMyCharts() : [];
  return (
    <HomeShell
      userEmail={user?.email ?? null}
      userId={user?.id ?? null}
      dbCharts={charts}
    />
  );
}
