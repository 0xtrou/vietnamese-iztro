"use client";

/**
 * HỢP ĐỒNG chung cho drawer phải (3 tab). Agent Nav sở hữu file này và có thể mở rộng,
 * nhưng KHÔNG đổi chữ ký openDrawer / closeDrawer / DrawerTab.
 */
import { createContext, useContext } from "react";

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
