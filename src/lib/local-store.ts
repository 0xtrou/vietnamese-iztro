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

/** Nhật ký quan sát: chỉ nằm trên thiết bị, không gửi lên máy chủ, không vào luận giải hay agent. */
export interface JournalEntry {
  chartId: string;
  /** Tên cung Bản Mệnh; "" = ghi chung cho cả lá số. */
  palace: string;
  /** Nhãn vận đang xem lúc ghi (vd "Lưu Niên 2026"). */
  period?: string;
  /** Câu gợi ý lúc ghi; "" = viết tự do. */
  prompt: string;
  answer: string;
  /** Cũng là khoá của mục. */
  createdAt: string;
  updatedAt?: string;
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
  clearJournal(id);
}

/** Ném lỗi khi dữ liệu hỏng hoặc trình duyệt chặn bộ nhớ: người gọi phải báo, không được coi như nhật ký trống. */
export function loadJournal(chartId?: string): JournalEntry[] {
  const all: unknown = JSON.parse(window.localStorage.getItem(JOURNAL_KEY) || "[]");
  if (!Array.isArray(all)) throw new Error("journal: dữ liệu không đọc được");
  return chartId ? all.filter((e) => e.chartId === chartId) : all;
}

const writeJournal = (all: JournalEntry[]) => window.localStorage.setItem(JOURNAL_KEY, JSON.stringify(all));

export function saveJournalEntry(entry: Omit<JournalEntry, "createdAt" | "updatedAt">): void {
  writeJournal([{ ...entry, createdAt: new Date().toISOString() }, ...loadJournal()]);
}

export function updateJournalEntry(chartId: string, createdAt: string, answer: string): void {
  writeJournal(loadJournal().map((e) =>
    e.chartId === chartId && e.createdAt === createdAt ? { ...e, answer, updatedAt: new Date().toISOString() } : e));
}

export function deleteJournalEntry(chartId: string, createdAt: string): void {
  writeJournal(loadJournal().filter((e) => e.chartId !== chartId || e.createdAt !== createdAt));
}

/** Gọi sau khi lá số đã xoá hẳn. Không đọc được nhật ký thì để nguyên, không chặn việc xoá lá số. */
export function clearJournal(chartId: string): void {
  try { writeJournal(loadJournal().filter((e) => e.chartId !== chartId)); } catch { /* giữ nguyên */ }
}

export function loadPrefs(): Prefs {
  const s = safeStorage(); if (!s) return {};
  try { return JSON.parse(s.getItem(PREFS_KEY) || "{}"); } catch { return {}; }
}

export function savePrefs(p: Prefs): void {
  const s = safeStorage(); if (!s) return;
  s.setItem(PREFS_KEY, JSON.stringify({ ...loadPrefs(), ...p }));
}
