"use client";

import dynamic from "next/dynamic";
import { MapSkeleton } from "@/components/skeleton/MapSkeleton";

// Không SSR: iztro + composer chỉ chạy trên trình duyệt, Worker chỉ trả dữ liệu lá số.
export const ChartShell = dynamic(() => import("./ChartShell").then((m) => m.ChartShell), {
  ssr: false,
  loading: () => <MapSkeleton />,
});
