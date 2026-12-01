import { getChart } from "@/lib/actions/chart";
import { exportChart, PERIOD_KINDS } from "@/lib/server/chart-export";
import type { PeriodKind } from "@/lib/iztro-service";

export const dynamic = "force-dynamic";

/**
 * Cách cục + mẫu đặc biệt theo chi của một lá số, cho UI (trang cung, panel Luận cung).
 * Quyền như trang lá số: public ai xem được, private chỉ chủ (getChart). Dùng lại cache của chart-export (mức overview).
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
    const { json } = await exportChart(chart, { periodKind: kind, refYear, level: "overview" });
    const palaces = json.palaces.map((p) => ({
      branch: p.branch,
      palaceName: p.name,
      cachCuc: p.cachCuc,
      // Mẫu đặc biệt trùng tên với một luật cách cục đã khớp tại cung (vd "Cung vô chính diệu đắc Tam Không") → bỏ để khỏi hiện hai lần.
      specialPatterns: p.specialPatterns.filter((s) => !p.cachCuc.some((c) => (c.label ?? "").startsWith(s.name))).map((s) => ({ id: s.id, name: s.name, evidence: s.evidence, evidenceLines: s.evidenceLines ?? [s.evidence], lyDoLoai: s.lyDoLoai ?? null, layers: s.layers, tier: s.tier ?? "kinh_dien", cachType: s.cachType ?? "cach" })),
    }));
    return Response.json(
      { palaces },
      { headers: { "Cache-Control": chart.is_public ? "public, max-age=0, s-maxage=300, stale-while-revalidate=600" : "private, no-store" } },
    );
  } catch (e) {
    console.error("[api/chart/cach-cuc] failed", e);
    return Response.json({ error: "Không đọc được cách cục" }, { status: 500 });
  }
}
