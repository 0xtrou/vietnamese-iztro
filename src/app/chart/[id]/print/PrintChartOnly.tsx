"use client";

import { useEffect, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import { computeAstrolabe, resolvePeriod } from "@/lib/iztro-service";
import type { ChartRow } from "@/lib/actions/chart";
import { ChartView } from "@/components/chart/ChartView";
import { PrintLegend } from "@/components/print/PrintLegend";
import { PDFEmbedView } from "@/components/print/PDFEmbedView";

export function PrintChartOnly({ chart }: { chart: ChartRow }) {
  const router = useRouter();
  const refYear = new Date().getFullYear();
  const astrolabe = useMemo(() => computeAstrolabe(chart.input), [chart.input]);
  const period = useMemo(() => resolvePeriod(astrolabe, "natal", new Date()), [astrolabe]);
  const targetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.body.classList.add("print-landscape");
    const html = document.documentElement;
    const prevClass = html.className;
    html.className = "theme-light";
    return () => {
      document.body.classList.remove("print-landscape");
      html.className = prevClass;
    };
  }, []);

  const filename = `la-so-${chart.input.name.replace(/\s+/g, "-")}.pdf`;

  return (
    <>
      {/* HTML content render in normal flow — html2canvas cần element ở trong viewport
          mới rasterize được. PDFEmbedView overlay full-screen che bên trên nên user
          không thấy. */}
      <div ref={targetRef} className="print-page print-page-landscape" style={{ width: "1124px" }}>
        <ChartView
          astrolabe={astrolabe}
          input={chart.input}
          period={period}
          periodKind="natal"
          refYear={refYear}
          size="compact"
        />
        <PrintLegend compact />
        <div style={{ marginTop: "3mm", fontSize: "8pt", color: "#5A554F", textAlign: "center", display: "flex", justifyContent: "space-between" }}>
          <span>iztro.solo.engineer</span>
          <span>In: {new Date().toISOString().slice(0, 10)}</span>
        </div>
      </div>

      <PDFEmbedView
        targetRef={targetRef}
        filename={filename}
        orientation="landscape"
        ready={true}
        onClose={() => router.push(`/chart/${chart.id}`)}
      />
    </>
  );
}
