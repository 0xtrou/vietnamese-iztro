"use client";

/**
 * Tùy chỉnh khung đọc sách (lưu trên máy người đọc, localStorage): kiểu trang, cỡ chữ, nền, giọng đọc.
 * Dùng chung cho mọi trang luận giải; đổi ở một trang thì các trang khác cùng theo (sự kiện "book-prefs").
 */
import { useCallback, useEffect, useState } from "react";

export type BookMode = "page" | "scroll";
export type BookTheme = "paper" | "sepia" | "dark";
export type BookVoice = "female" | "male";

export interface BookPrefs {
  mode: BookMode;
  /** Chỉ số trong BOOK_FONT_SIZES. */
  size: number;
  theme: BookTheme;
  voice: BookVoice;
}

export const BOOK_FONT_SIZES = [16, 17, 18, 20, 22];
export const DEFAULT_BOOK_PREFS: BookPrefs = { mode: "page", size: 2, theme: "paper", voice: "female" };

const KEY = "tuvi.book.v1";
const EVENT = "book-prefs";

function read(): BookPrefs {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return DEFAULT_BOOK_PREFS;
    const v = JSON.parse(raw) as Partial<BookPrefs>;
    return {
      mode: v.mode === "scroll" ? "scroll" : "page",
      size: typeof v.size === "number" && v.size >= 0 && v.size < BOOK_FONT_SIZES.length ? v.size : DEFAULT_BOOK_PREFS.size,
      theme: v.theme === "sepia" || v.theme === "dark" ? v.theme : "paper",
      voice: v.voice === "male" ? "male" : "female",
    };
  } catch {
    return DEFAULT_BOOK_PREFS;
  }
}

export function useBookPrefs(): [BookPrefs, (patch: Partial<BookPrefs>) => void] {
  const [prefs, setPrefs] = useState<BookPrefs>(DEFAULT_BOOK_PREFS);

  useEffect(() => {
    setPrefs(read());
    const sync = () => setPrefs(read());
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const update = useCallback((patch: Partial<BookPrefs>) => {
    setPrefs((cur) => {
      const next = { ...cur, ...patch };
      try {
        window.localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        /* chế độ riêng tư: chỉ giữ trong phiên */
      }
      queueMicrotask(() => window.dispatchEvent(new Event(EVENT)));
      return next;
    });
  }, []);

  return [prefs, update];
}
