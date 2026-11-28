import { loadChartRaw } from "@/lib/server/mcp/access";
import { exportChart, PERIOD_KINDS } from "@/lib/server/chart-export";
import type { PeriodKind } from "@/lib/iztro-service";

export const dynamic = "force-dynamic";

/** Bản markdown đầy đủ cho LLM/GEO — CHỈ lá số public; không kèm luận giải LLM đã lưu. */
export async function GET(req: Request, { params }: { params: { id: string } }) {
  const loaded = await loadChartRaw(params.id);
  if (!loaded || !loaded.chart.is_public) return new Response("Không tìm thấy", { status: 404 });

  const sp = new URL(req.url).searchParams;
  const kind = (sp.get("periodKind") ?? "natal") as PeriodKind;
  const refYear = sp.get("refYear") ? Number(sp.get("refYear")) : new Date().getFullYear();
  if (!PERIOD_KINDS.includes(kind) || !Number.isInteger(refYear) || refYear < 1900 || refYear > 2200) {
    return new Response("Tham số vận hạn không hợp lệ", { status: 400 });
  }
  try {
    const { markdown } = await exportChart(loaded.chart, { periodKind: kind, refYear, level: sp.get("level") === "overview" ? "overview" : "full" });
    return new Response(markdown, {
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        "Cache-Control": "public, max-age=0, s-maxage=300, stale-while-revalidate=600",
      },
    });
  } catch (e) {
    console.error("[chart/llm.md] export failed", e);
    return new Response("Không xuất được lá số", { status: 500 });
  }
}
