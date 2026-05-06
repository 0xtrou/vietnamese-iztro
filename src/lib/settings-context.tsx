"use client";

/**
 * Global luận giải settings — frame + layer.
 *
 * Persisted vào localStorage (key: tuvi-app:settings).
 * Áp dụng cho TẤT CẢ LLM requests qua app: palace-synthesis, overview-synthesis,
 * period-synthesis, chart-frame-synthesis.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Frame, Layer } from "@/lib/interpretation/types";

const STORAGE_KEY = "tuvi-app:settings";

const DEFAULTS: { frame: Frame; layer: Layer } = {
  frame: "nature",
  layer: "truyenthong",
};

interface Settings {
  frame: Frame;
  layer: Layer;
}

interface SettingsContextValue extends Settings {
  setFrame: (f: Frame) => void;
  setLayer: (l: Layer) => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

function loadFromStorage(): Settings {
  if (typeof window === "undefined") return DEFAULTS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULTS;
    const parsed = JSON.parse(raw);
    return {
      frame: parsed.frame === "lesson" || parsed.frame === "nature" ? parsed.frame : DEFAULTS.frame,
      layer:
        parsed.layer === "truyenthong" ||
        parsed.layer === "tamly" || parsed.layer === "tamlinh"
          ? parsed.layer
          : parsed.layer === "tuvi"
            ? "truyenthong" // legacy migration: tuvi merged into truyenthong (voice-guide v1.1)
            : DEFAULTS.layer,
    };
  } catch {
    return DEFAULTS;
  }
}

function saveToStorage(s: Settings) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {
    /* storage quota or denied — ignore */
  }
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  // SSR-safe: bắt đầu với defaults, hydrate từ localStorage sau mount
  const [frame, setFrameState] = useState<Frame>(DEFAULTS.frame);
  const [layer, setLayerState] = useState<Layer>(DEFAULTS.layer);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const s = loadFromStorage();
    setFrameState(s.frame);
    setLayerState(s.layer);
    setHydrated(true);
  }, []);

  const setFrame = useCallback((f: Frame) => {
    setFrameState(f);
    saveToStorage({ frame: f, layer });
  }, [layer]);

  const setLayer = useCallback((l: Layer) => {
    setLayerState(l);
    saveToStorage({ frame, layer: l });
  }, [frame]);

  const value = useMemo<SettingsContextValue>(
    () => ({ frame, layer, setFrame, setLayer }),
    [frame, layer, setFrame, setLayer],
  );

  // Block render cho đến khi hydrate xong (tránh flash khác giá trị giữa server + client)
  if (!hydrated) {
    return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
  }
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error("useSettings must be used inside <SettingsProvider>");
  }
  return ctx;
}
