"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { computeAstrolabe, resolvePeriod } from "@/lib/iztro-service";
import { buildChartCenterInfo } from "@/lib/chart-center-info";
import type { ChartRow } from "@/lib/actions/chart";
import { PrintToolbar } from "@/components/print/PrintToolbar";
import { PrintChartGrid } from "@/components/print/PrintChartGrid";
import { PrintLegend } from "@/components/print/PrintLegend";

export function PrintChartOnly({ chart }: { chart: ChartRow }) {
  const router = useRouter();
  const astrolabe = useMemo(() => computeAstrolabe(chart.input), [chart.input]);
  const period = useMemo(() => resolvePeriod(astrolabe, "natal", new Date()), [astrolabe]);
  const center = useMemo(() => buildChartCenterInfo(astrolabe), [astrolabe]);

  useEffect(() => {
    document.body.classList.add("print-landscape");
    return () => { document.body.classList.remove("print-landscape"); };
  }, []);

  return (
    <>
      <PrintToolbar
        title={`Lá số ${chart.input.name} — In PDF`}
        estimatedPages={1}
        onClose={() => router.push(`/chart/${chart.id}`)}
      />
      <div className="print-page print-page-landscape">
        <PrintChartGrid
          astrolabe={astrolabe}
          center={center}
          input={chart.input}
          periodLabel={period.label}
          size="small"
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
