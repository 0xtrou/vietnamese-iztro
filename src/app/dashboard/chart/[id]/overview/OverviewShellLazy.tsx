"use client";

import dynamic from "next/dynamic";
import { OverviewSkeleton } from "@/components/skeleton/OverviewSkeleton";

// Không SSR: iztro + composer chỉ chạy trên trình duyệt, Worker chỉ trả dữ liệu lá số.
export const OverviewShell = dynamic(() => import("./OverviewShell").then((m) => m.OverviewShell), {
  ssr: false,
  loading: () => <OverviewSkeleton />,
});
