/** Nhật ký quan sát: chỉ ở localStorage, không ghi đè dữ liệu hỏng, xoá theo lá số. */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { clearJournal, deleteChart, deleteJournalEntry, loadJournal, saveJournalEntry, updateJournalEntry } from "@/lib/local-store";
import { PALACE_PROMPTS } from "@/lib/palace-questions";
import { computeAstrolabe } from "@/lib/iztro-service";

const KEY = "tuvi.journal.v1";
let data: Map<string, string>;
let full = false;

beforeEach(() => {
  data = new Map();
  full = false;
  vi.useFakeTimers({ now: new Date("2026-12-22T01:00:00Z") });
  vi.stubGlobal("window", {
    localStorage: {
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => { if (full) throw new Error("QuotaExceededError"); data.set(k, v); },
    },
  });
  return () => { vi.unstubAllGlobals(); vi.useRealTimers(); };
});

const add = (chartId: string, answer: string) => {
  vi.advanceTimersByTime(1000);
  saveJournalEntry({ chartId, palace: "Mệnh", prompt: "", answer });
};

describe("nhật ký", () => {
  it("ghi, sửa, xoá đúng mục, mới nhất ở đầu, không lẫn lá số khác", () => {
    add("a", "một"); add("b", "khác"); add("a", "hai");
    expect(loadJournal("a").map((e) => e.answer)).toEqual(["hai", "một"]);
    const [hai, mot] = loadJournal("a");
    updateJournalEntry("a", mot.createdAt, "một sửa");
    deleteJournalEntry("a", hai.createdAt);
    expect(loadJournal("a")).toMatchObject([{ answer: "một sửa", createdAt: mot.createdAt }]);
    expect(loadJournal("a")[0].updatedAt).toBeTruthy();
    expect(loadJournal("b")).toHaveLength(1);
  });

  it("dữ liệu hỏng: báo lỗi và không bị ghi đè", () => {
    for (const bad of ["{hỏng", '{"a":1}']) {
      data.set(KEY, bad);
      expect(() => loadJournal("a")).toThrow();
      expect(() => add("a", "mới")).toThrow();
      expect(() => clearJournal("a")).not.toThrow();
      expect(data.get(KEY)).toBe(bad);
    }
  });

  it("hết chỗ lưu: ném lỗi để màn hình báo, mục cũ còn nguyên", () => {
    add("a", "cũ");
    full = true;
    expect(() => add("a", "mới")).toThrow();
    full = false;
    expect(loadJournal("a").map((e) => e.answer)).toEqual(["cũ"]);
  });

  it("xoá lá số thì xoá nhật ký của đúng lá số đó", () => {
    add("a", "một"); add("b", "khác");
    deleteChart("a");
    expect(loadJournal().map((e) => e.chartId)).toEqual(["b"]);
  });

  it("mười hai cung có gợi ý trùng tên cung trên lá số", () => {
    const names = computeAstrolabe({ name: "t", date: "1990-06-15", timeIndex: 2, gender: "male", calendar: "solar" }).palaces.map((p) => String(p.name));
    expect(Object.keys(PALACE_PROMPTS).sort()).toEqual(names.sort());
  });

  it("màn hình nằm ngoài bản ghi phiên và không gọi máy chủ", () => {
    const src = readFileSync("src/components/chart-settings/JournalSettings.tsx", "utf8");
    expect(src).toContain('<div className="ph-no-capture">');
    expect(src).not.toMatch(/fetch\(|lib\/actions|posthog/);
  });
});
