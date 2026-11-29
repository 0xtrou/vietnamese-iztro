"use client";

/**
 * Cách luận (frame + layer) — RIÊNG CHO TỪNG LÁ SỐ.
 *
 * Lá số đang mở được gắn bằng useBindChartLens(chartId, isOwner) (AppNav gọi). Khi đổi:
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
import type { Frame, Layer } from "@/lib/interpretation/types";
import { getChartLens, saveChartLens } from "@/lib/actions/chart-lens";

const LEGACY_KEY = "tuvi-app:settings";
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
    return parse(localStorage.getItem(keyOf(chartId))) ?? parse(localStorage.getItem(LEGACY_KEY)) ?? DEFAULTS;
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

/** Lá số trong URL hiện tại (/chart/<uuid>…) — để lần render đầu đã đúng cách luận, trước khi AppNav gắn. */
function chartIdFromLocation(): string | null {
  if (typeof window === "undefined") return null;
  return /^\/chart\/([0-9a-f-]{36})(\/|$)/i.exec(window.location.pathname)?.[1] ?? null;
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [chartId, setChartId] = useState<string | null>(chartIdFromLocation);
  const [state, setState] = useState<Settings>(() => {
    const id = chartIdFromLocation();
    return id ? load(id) : DEFAULTS;
  });
  const ownerRef = useRef(false);

  const bindChart = useCallback((id: string | null, isOwner: boolean) => {
    ownerRef.current = isOwner;
    setChartId(id);
    if (!id) {
      setState(DEFAULTS);
      return;
    }
    setState(load(id));
    if (isOwner) {
      getChartLens(id)
        .then((remote) => {
          if (remote) {
            setState(remote);
            save(id, remote);
          }
        })
        .catch(() => {});
    }
  }, []);

  const update = useCallback(
    (patch: Partial<Settings>) => {
      setState((prev) => {
        const next = { ...prev, ...patch };
        if (chartId) {
          save(chartId, next);
          if (ownerRef.current) saveChartLens(chartId, next.frame, next.layer).catch(() => {});
        }
        return next;
      });
    },
    [chartId],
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
