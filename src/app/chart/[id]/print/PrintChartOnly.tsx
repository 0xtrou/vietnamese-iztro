"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { computeAstrolabe, resolvePeriod } from "@/lib/iztro-service";
import type { ChartRow } from "@/lib/actions/chart";
import { PrintToolbar } from "@/components/print/PrintToolbar";
import { ChartView } from "@/components/chart/ChartView";
import { PrintLegend } from "@/components/print/PrintLegend";

export function PrintChartOnly({ chart }: { chart: ChartRow }) {
  const router = useRouter();
  const refYear = new Date().getFullYear();
  const astrolabe = useMemo(() => computeAstrolabe(chart.input), [chart.input]);
  const period = useMemo(() => resolvePeriod(astrolabe, "natal", new Date()), [astrolabe]);

  useEffect(() => {
    document.body.classList.add("print-landscape");
    // Force light theme cho print (CSS vars resolve light values)
    const html = document.documentElement;
    const prevClass = html.className;
    html.className = "theme-light";
    return () => {
      document.body.classList.remove("print-landscape");
      html.className = prevClass;
    };
  }, []);

  return (
    <>
      <PrintToolbar
        title={`Lá số ${chart.input.name} — In PDF`}
        estimatedPages={1}
        onClose={() => router.push(`/chart/${chart.id}`)}
      />
      <div className="print-page print-page-landscape">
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
    </>
  );
}
