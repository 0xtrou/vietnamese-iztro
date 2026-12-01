import { getChart } from "@/lib/actions/chart";
import { PERIOD_KINDS } from "@/lib/server/chart-export";
import { deriveAstrolabeAndPeriod } from "@/lib/server/build-payload";
import { getAllCachCucRules } from "@/lib/server/cach-cuc-matcher";
import { computeChartCachCuc } from "@/lib/cach-cuc-compute";
import type { PeriodKind } from "@/lib/iztro-service";

export const dynamic = "force-dynamic";

/**
 * Cách cục + mẫu đặc biệt theo chi của một lá số (cho agent / công cụ ngoài). KHÔNG còn dùng bởi giao diện:
 * UI tính cách cục ngay trong trình duyệt (src/components/cach-cuc/useCachCuc.ts + tệp tĩnh public/data/cach-cuc.<ver>.json)
 * để khỏi tốn CPU Worker. Cùng hàm tính với phía client (src/lib/cach-cuc-compute.ts).
 * Quyền như trang lá số: public ai xem được, private chỉ chủ (getChart).
 */
export async function GET(req: Request, { params }: { params: { id: string } }) {
  const chart = await getChart(params.id);
  if (!chart) return Response.json({ error: "Không tìm thấy" }, { status: 404 });

  const sp = new URL(req.url).searchParams;
  const kind = (sp.get("periodKind") ?? "natal") as PeriodKind;
  const refYear = sp.get("refYear") ? Number(sp.get("refYear")) : new Date().getFullYear();
  if (!PERIOD_KINDS.includes(kind) || !Number.isInteger(refYear) || refYear < 1900 || refYear > 2200) {
    return Response.json({ error: "Tham số vận hạn không hợp lệ" }, { status: 400 });
  }
  try {
    const { astrolabe, period } = deriveAstrolabeAndPeriod(chart, { periodKind: kind, refYear } as Parameters<typeof deriveAstrolabeAndPeriod>[1]);
    const palaces = computeChartCachCuc(astrolabe, period, await getAllCachCucRules());
    return Response.json(
      { palaces },
      { headers: { "Cache-Control": chart.is_public ? "public, max-age=0, s-maxage=300, stale-while-revalidate=600" : "private, no-store" } },
    );
  } catch (e) {
    console.error("[api/chart/cach-cuc] failed", e);
    return Response.json({ error: "Không đọc được cách cục" }, { status: 500 });
  }
}
