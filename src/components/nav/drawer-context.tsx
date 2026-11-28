"use client";

/**
 * HỢP ĐỒNG chung cho drawer phải (3 tab). Agent Nav sở hữu file này và có thể mở rộng,
 * nhưng KHÔNG đổi chữ ký openDrawer / closeDrawer / DrawerTab.
 */
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

export type DrawerTab = "lens" | "chart" | "connect";

export interface DrawerApi {
  open: boolean;
  tab: DrawerTab;
  openDrawer: (tab?: DrawerTab) => void;
  closeDrawer: () => void;
}

export const DrawerContext = createContext<DrawerApi>({
  open: false,
  tab: "lens",
  openDrawer: () => {},
  closeDrawer: () => {},
});

export function useDrawer(): DrawerApi {
  return useContext(DrawerContext);
}

/** Đặt một lần ở layout gốc; RightDrawer (render trong AppNav) đọc trạng thái từ đây. */
export function DrawerProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<DrawerTab>("lens");
  const openDrawer = useCallback((t?: DrawerTab) => {
    if (t) setTab(t);
    setOpen(true);
  }, []);
  const closeDrawer = useCallback(() => setOpen(false), []);
  const value = useMemo(() => ({ open, tab, openDrawer, closeDrawer }), [open, tab, openDrawer, closeDrawer]);
  return <DrawerContext.Provider value={value}>{children}</DrawerContext.Provider>;
}
