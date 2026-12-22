import type { Metadata } from "next";
import type { ChartRow } from "@/lib/actions/chart";
import type { PeriodKind } from "@/lib/iztro-service";
import { SITE_URL } from "@/lib/base-path";

/**
 * GEO cho trang lá số PUBLIC: link rel=alternate markdown, JSON-LD và bản văn bản render server
 * (các Shell render phía client nên crawler không thấy dữ liệu). Lá số riêng tư: không thêm gì.
 */

export function chartLlmPath(id: string): string {
  return `/dashboard/chart/${id}/llm.md`;
}

/** Gộp alternates (markdown + canonical) vào metadata của trang con; lá số riêng tư → noindex. */
export function withChartGeoMetadata(chart: ChartRow, path: string, base: Metadata): Metadata {
  if (!chart.is_public) return { ...base, robots: { index: false, follow: false } };
  return { ...base, alternates: { canonical: path, types: { "text/markdown": chartLlmPath(chart.id) } } };
}

function jsonLd(chart: ChartRow, path: string, description: string) {
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: `Lá số Tử Vi Đẩu Số — ${chart.name}`,
    description,
    inLanguage: "vi",
    url: `${SITE_URL}${path}`,
    dateCreated: chart.created_at,
    dateModified: chart.updated_at,
    isAccessibleForFree: true,
    encoding: [{ "@type": "MediaObject", encodingFormat: "text/markdown", contentUrl: `${SITE_URL}${chartLlmPath(chart.id)}` }],
    isPartOf: { "@type": "WebSite", name: "Story", url: SITE_URL },
  };
}


/**
 * JSON-LD cho trang lá số public. Không render khối văn bản nhìn thấy trên trang (gây rối giao diện);
 * bản văn bản đầy đủ cho crawler/agent nằm ở /dashboard/chart/<id>/llm.md (đã khai báo qua <link rel="alternate">).
 */
export async function ChartGeoBlock({
  chart, path, branch,
}: { chart: ChartRow; path: string; periodKind?: PeriodKind; refYear?: number; branch?: string }) {
  if (!chart.is_public) return null;
  const description = branch
    ? `Cung tại ${branch} trong lá số Tử Vi của ${chart.name}: mọi sao, độ sáng, Tứ Hóa, cụm sao và cách cục.`
    : `Lá số Tử Vi Đẩu Số của ${chart.name}: 12 cung, sao, độ sáng, Tứ Hóa, vận hạn, cách cục. Khung luận phản chiếu, không phải bói.`;
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(chart, path, description)).replace(/</g, "\\u003c") }}
    />
  );
}
