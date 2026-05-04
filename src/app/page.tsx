"use client";

import { useEffect, useState } from "react";
import {
  Astrolabe,
  BirthInput,
  PeriodInfo,
  computeAstrolabe,
  loadPrefs,
  savePrefs,
  loadCharts,
} from "@/lib/iztro-service";
import { OnboardScreen } from "@/components/OnboardScreen";
import { ChartScreen } from "@/components/ChartScreen";
import { PalaceScreen } from "@/components/PalaceScreen";
import { ScienceScreen } from "@/components/ScienceScreen";
import { OverviewScreen } from "@/components/OverviewScreen";

type Screen =
  | { kind: "onboard" }
  | { kind: "chart"; input: BirthInput; chartId: string; astrolabe: Astrolabe }
  | { kind: "palace"; input: BirthInput; chartId: string; astrolabe: Astrolabe; branch: string; period: PeriodInfo }
  | { kind: "overview"; input: BirthInput; chartId: string; astrolabe: Astrolabe; period: PeriodInfo }
  | { kind: "science"; previous: Screen };

export default function Page() {
  const [screen, setScreen] = useState<Screen>({ kind: "onboard" });
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const prefs = loadPrefs();
    if (prefs.activeChartId) {
      const charts = loadCharts();
      const found = charts.find((c) => c.id === prefs.activeChartId);
      if (found) {
        try {
          const astrolabe = computeAstrolabe(found.input);
          setScreen({ kind: "chart", input: found.input, chartId: found.id, astrolabe });
        } catch {
          savePrefs({ activeChartId: undefined });
        }
      }
    }
    setHydrated(true);
  }, []);

  function handleSubmit(input: BirthInput, chartId: string) {
    try {
      const astrolabe = computeAstrolabe(input);
      savePrefs({ activeChartId: chartId });
      setScreen({ kind: "chart", input, chartId, astrolabe });
    } catch (e) {
      alert(`Khong tinh duoc la so: ${(e as Error).message}`);
    }
  }

  if (!hydrated) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <span style={{ color: "var(--ink-3)", fontSize: 14 }}>...</span>
      </div>
    );
  }

  switch (screen.kind) {
    case "onboard":
      return <OnboardScreen onSubmit={handleSubmit} />;

    case "chart":
      return (
        <ChartScreen
          astrolabe={screen.astrolabe}
          input={screen.input}
          onPalaceClick={(branch, period) =>
            setScreen({
              kind: "palace",
              input: screen.input,
              chartId: screen.chartId,
              astrolabe: screen.astrolabe,
              branch,
              period,
            })
          }
          onOverview={(period) =>
            setScreen({
              kind: "overview",
              input: screen.input,
              chartId: screen.chartId,
              astrolabe: screen.astrolabe,
              period,
            })
          }
          onBack={() => {
            savePrefs({ activeChartId: undefined });
            setScreen({ kind: "onboard" });
          }}
          onScience={() => setScreen({ kind: "science", previous: screen })}
        />
      );

    case "palace":
      return (
        <PalaceScreen
          astrolabe={screen.astrolabe}
          input={screen.input}
          branch={screen.branch}
          period={screen.period}
          chartId={screen.chartId}
          onBack={() =>
            setScreen({
              kind: "chart",
              input: screen.input,
              chartId: screen.chartId,
              astrolabe: screen.astrolabe,
            })
          }
        />
      );

    case "overview":
      return (
        <OverviewScreen
          astrolabe={screen.astrolabe}
          input={screen.input}
          chartId={screen.chartId}
          period={screen.period}
          onBack={() =>
            setScreen({
              kind: "chart",
              input: screen.input,
              chartId: screen.chartId,
              astrolabe: screen.astrolabe,
            })
          }
        />
      );

    case "science":
      return <ScienceScreen onBack={() => setScreen(screen.previous)} />;
  }
}
