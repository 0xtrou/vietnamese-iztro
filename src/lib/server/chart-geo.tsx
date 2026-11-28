import type { Metadata } from "next";
import { exportChart, palaceToMarkdown } from "@/lib/server/chart-export";
import type { ChartRow } from "@/lib/actions/chart";
import type { PeriodKind } from "@/lib/iztro-service";

/**
 * GEO cho trang lá số PUBLIC: link rel=alternate markdown, JSON-LD và bản văn bản render server
 * (các Shell render phía client nên crawler không thấy dữ liệu). Lá số riêng tư: không thêm gì.
 */

const SITE_URL = "https://iztro.solo.engineer";

export function chartLlmPath(id: string): string {
  return `/chart/${id}/llm.md`;
}

/** Gộp alternates (markdown + canonical) vào metadata của trang con; no-op nếu lá số riêng tư. */
export function withChartGeoMetadata(chart: ChartRow, path: string, base: Metadata): Metadata {
  if (!chart.is_public) return base;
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
    isPartOf: { "@type": "WebSite", name: "Tử Vi Đẩu Số Việt", url: SITE_URL },
  };
}

/** Markdown tối giản → React (tiêu đề, danh sách lồng, trích dẫn, đoạn). Không dùng innerHTML. */
function MarkdownText({ md }: { md: string }) {
  const out: React.ReactNode[] = [];
  let items: { depth: number; text: string }[] = [];
  const flush = (k: number) => {
    if (!items.length) return;
    out.push(
      <ul key={`ul${k}`}>
        {items.map((it, i) => (
          <li key={i} style={{ marginLeft: it.depth * 16 }}>{it.text}</li>
        ))}
      </ul>,
    );
    items = [];
  };
  md.split("\n").forEach((raw, i) => {
    const line = raw.trimEnd();
    const li = /^(\s*)- (.*)$/.exec(line);
    if (li) { items.push({ depth: Math.floor(li[1].length / 2), text: li[2].replace(/\*\*/g, "") }); return; }
    flush(i);
    const h = /^(#{1,6}) (.*)$/.exec(line);
    if (h) {
      const Tag = `h${Math.min(h[1].length + 1, 6)}` as "h2";
      out.push(<Tag key={i}>{h[2]}</Tag>);
    } else if (line.startsWith("> ")) out.push(<blockquote key={i}>{line.slice(2)}</blockquote>);
    else if (line && line !== "---") out.push(<p key={i}>{line.replace(/\*\*/g, "")}</p>);
  });
  flush(-1);
  return <>{out}</>;
}

/**
 * Bản văn bản của lá số (mức overview, đủ dữ liệu cấu trúc) + JSON-LD. Lỗi → render rỗng (không làm hỏng trang).
 * `branch`: chỉ in cung đó (trang chi tiết cung).
 */
export async function ChartGeoBlock({
  chart, path, periodKind = "natal", refYear, branch,
}: { chart: ChartRow; path: string; periodKind?: PeriodKind; refYear?: number; branch?: string }) {
  if (!chart.is_public) return null;
  try {
    const { json, markdown } = await exportChart(chart, {
      periodKind, refYear: refYear ?? new Date().getFullYear(), level: "overview",
    });
    const palace = branch ? json.palaces.find((p) => p.branch === branch) : undefined;
    const body = palace
      ? `# Cung ${palace.name} (${palace.branch}) — ${chart.name}\n\nGiai đoạn: ${json.period.label}\n\n${palaceToMarkdown(palace, "overview", 2)}`
      : markdown;
    const description = palace
      ? `Cung ${palace.name} (${palace.branch}) trong lá số của ${chart.name}: mọi sao, độ sáng, Tứ Hóa, cụm sao và cách cục.`
      : `Lá số Tử Vi Đẩu Số của ${chart.name}: 12 cung, sao, độ sáng, Tứ Hóa, vận hạn, cách cục. Khung đọc phản chiếu, không phải bói.`;
    return (
      <>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(chart, path, description)).replace(/</g, "\\u003c") }}
        />
        <details style={{ margin: "24px auto", maxWidth: 960, padding: "0 16px", color: "var(--ink-soft)", fontSize: 13 }}>
          <summary style={{ cursor: "pointer", minHeight: 44, display: "flex", alignItems: "center" }}>Bản văn bản của lá số</summary>
          <MarkdownText md={body} />
          <p>
            <a href={chartLlmPath(chart.id)} style={{ color: "var(--accent)" }}>Bản markdown đầy đủ</a>
          </p>
        </details>
      </>
    );
  } catch (e) {
    console.warn("[chart-geo] render failed", e);
    return null;
  }
}
