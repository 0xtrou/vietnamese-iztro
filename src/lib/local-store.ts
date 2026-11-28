import type { BirthInput } from "./iztro-service";

// localStorage: lá số (khách), journal, prefs. KHÔNG import iztro.

const STORAGE_KEY = "tuvi.charts.v1";
const JOURNAL_KEY = "tuvi.journal.v1";
const PREFS_KEY = "tuvi.prefs.v1";

export interface SavedChart {
  id: string;
  input: BirthInput;
  createdAt: string;
  updatedAt: string;
}

export interface JournalEntry {
  chartId: string;
  palaceBranch: string;
  prompt: string;
  answer: string;
  createdAt: string;
}

export interface Prefs {
  theme?: "light" | "dark" | "system";
  activeChartId?: string;
}

function safeStorage(): Storage | null {
  if (typeof window === "undefined") return null;
  try { return window.localStorage; } catch { return null; }
}

export function loadCharts(): SavedChart[] {
  const s = safeStorage(); if (!s) return [];
  try { return JSON.parse(s.getItem(STORAGE_KEY) || "[]"); } catch { return []; }
}

export function saveChart(input: BirthInput, existingId?: string): SavedChart {
  const s = safeStorage();
  const charts = loadCharts();
  const now = new Date().toISOString();
  if (existingId) {
    const idx = charts.findIndex((c) => c.id === existingId);
    if (idx >= 0) {
      charts[idx] = { ...charts[idx], input, updatedAt: now };
      if (s) s.setItem(STORAGE_KEY, JSON.stringify(charts));
      return charts[idx];
    }
  }
  const id = `chart_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const chart: SavedChart = { id, input, createdAt: now, updatedAt: now };
  charts.unshift(chart);
  if (s) s.setItem(STORAGE_KEY, JSON.stringify(charts));
  return chart;
}

export function deleteChart(id: string): void {
  const s = safeStorage(); if (!s) return;
  const charts = loadCharts().filter((c) => c.id !== id);
  s.setItem(STORAGE_KEY, JSON.stringify(charts));
  const j = loadJournal().filter((e) => e.chartId !== id);
  s.setItem(JOURNAL_KEY, JSON.stringify(j));
}

export function loadJournal(chartId?: string): JournalEntry[] {
  const s = safeStorage(); if (!s) return [];
  try {
    const all: JournalEntry[] = JSON.parse(s.getItem(JOURNAL_KEY) || "[]");
    return chartId ? all.filter((e) => e.chartId === chartId) : all;
  } catch { return []; }
}

export function saveJournalEntry(entry: Omit<JournalEntry, "createdAt">): JournalEntry {
  const s = safeStorage();
  const all = loadJournal();
  const full: JournalEntry = { ...entry, createdAt: new Date().toISOString() };
  all.unshift(full);
  if (s) s.setItem(JOURNAL_KEY, JSON.stringify(all));
  return full;
}

export function loadPrefs(): Prefs {
  const s = safeStorage(); if (!s) return {};
  try { return JSON.parse(s.getItem(PREFS_KEY) || "{}"); } catch { return {}; }
}

export function savePrefs(p: Prefs): void {
  const s = safeStorage(); if (!s) return;
  s.setItem(PREFS_KEY, JSON.stringify({ ...loadPrefs(), ...p }));
}
