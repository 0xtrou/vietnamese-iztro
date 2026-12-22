"use client";

/**
 * Cách luận (frame + layer) — RIÊNG CHO TỪNG LÁ SỐ.
 *
 * Lá số đang mở lấy từ URL (/dashboard/chart/<id>…); AppNav gọi useBindChartLens(chartId, isOwner) để biết có phải chủ. Khi đổi:
 *  - luôn lưu localStorage theo lá số (key: tuvi-app:lens:<chartId>) để hiện ngay;
 *  - chủ lá số: lưu thêm D1 (chart_lens) để đồng bộ mọi thiết bị, và lần mở sau lấy từ D1.
 * Ngoài lá số (trang chủ…) dùng mặc định. Áp dụng cho mọi LLM request trong lá số.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import type { Frame, Layer } from "@/lib/interpretation/types";
import { getChartLens, saveChartLens } from "@/lib/actions/chart-lens";

const keyOf = (chartId: string) => `tuvi-app:lens:${chartId}`;

const DEFAULTS: Settings = { frame: "nature", layer: "truyenthong" };

interface Settings {
  frame: Frame;
  layer: Layer;
}

interface SettingsContextValue extends Settings {
  setFrame: (f: Frame) => void;
  setLayer: (l: Layer) => void;
  /** Lá số đang gắn (null = ngoài lá số). */
  chartId: string | null;
  bindChart: (chartId: string | null, isOwner: boolean) => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

function parse(raw: string | null): Settings | null {
  if (!raw) return null;
  try {
    const p = JSON.parse(raw);
    return {
      frame: p.frame === "lesson" || p.frame === "nature" ? p.frame : DEFAULTS.frame,
      layer:
        p.layer === "truyenthong" || p.layer === "tamly" || p.layer === "tamlinh"
          ? p.layer
          : p.layer === "tuvi"
            ? "truyenthong" // legacy migration: tuvi merged into truyenthong (voice-guide v1.1)
            : DEFAULTS.layer,
    };
  } catch {
    return null;
  }
}

function load(chartId: string): Settings {
  try {
    // Lá số chưa có cách luận riêng: lấy cách luận chung cũ (trước khi tách theo lá số) làm điểm xuất phát.
    // Không còn lấy cách luận chung cũ (key "tuvi-app:settings", thời mặc định Tâm lý) làm mặc định cho lá số mới: chưa chọn thì là Truyền thống.
    return parse(localStorage.getItem(keyOf(chartId))) ?? DEFAULTS;
  } catch {
    return DEFAULTS;
  }
}

function save(chartId: string, s: Settings) {
  try {
    localStorage.setItem(keyOf(chartId), JSON.stringify(s));
  } catch {
    /* storage quota or denied — ignore */
  }
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  // Lá số lấy thẳng từ URL (client-side routing: đổi lá số không remount provider) → ngay lần render đầu
  // của trang mới đã đúng cách luận của lá số đó, không chạy LLM với cách luận của lá số trước.
  const pathname = usePathname();
  const chartId = /^\/dashboard\/chart\/([0-9a-f-]{36})(\/|$)/i.exec(pathname ?? "")?.[1] ?? null;
  const [overrides, setOverrides] = useState<Record<string, Settings>>({});
  const owners = useRef<Record<string, boolean>>({});
  const fetched = useRef<Set<string>>(new Set());

  const state = useMemo<Settings>(
    () => (chartId ? overrides[chartId] ?? (typeof window === "undefined" ? DEFAULTS : load(chartId)) : DEFAULTS),
    [chartId, overrides],
  );

  const bindChart = useCallback((id: string | null, isOwner: boolean) => {
    if (!id) return;
    owners.current[id] = isOwner;
    // Chủ lá số: lấy cách luận đã lưu trên tài khoản (một lần mỗi lá số trong phiên trang).
    if (!isOwner || fetched.current.has(id)) return;
    fetched.current.add(id);
    getChartLens(id)
      .then((remote) => {
        if (!remote) return;
        save(id, remote);
        setOverrides((o) => ({ ...o, [id]: remote }));
      })
      .catch(() => {});
  }, []);

  const update = useCallback(
    (patch: Partial<Settings>) => {
      if (!chartId) return;
      const next = { ...state, ...patch };
      save(chartId, next);
      setOverrides((o) => ({ ...o, [chartId]: next }));
      if (owners.current[chartId]) saveChartLens(chartId, next.frame, next.layer).catch(() => {});
    },
    [chartId, state],
  );

  const setFrame = useCallback((f: Frame) => update({ frame: f }), [update]);
  const setLayer = useCallback((l: Layer) => update({ layer: l }), [update]);

  const value = useMemo<SettingsContextValue>(
    () => ({ ...state, setFrame, setLayer, chartId, bindChart }),
    [state, setFrame, setLayer, chartId, bindChart],
  );
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error("useSettings must be used inside <SettingsProvider>");
  }
  return ctx;
}

/** Gắn cách luận của lá số đang mở (gọi một lần ở mỗi màn hình lá số — AppNav đã gọi). */
export function useBindChartLens(chartId: string | null | undefined, isOwner: boolean) {
  const { bindChart } = useSettings();
  useEffect(() => {
    bindChart(chartId ?? null, isOwner);
  }, [chartId, isOwner, bindChart]);
}
