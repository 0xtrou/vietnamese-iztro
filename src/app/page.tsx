import { listMyCharts } from "@/lib/actions/chart";
import { createClient } from "@/lib/supabase/server";
import { HomeShell } from "./HomeShell";

export const dynamic = "force-dynamic"; // session-aware

export default async function Page() {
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
