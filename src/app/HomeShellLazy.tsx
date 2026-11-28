"use client";

import dynamic from "next/dynamic";
import { HomeSkeleton } from "@/components/skeleton/HomeSkeleton";

// Không SSR: iztro + composer chỉ chạy trên trình duyệt, Worker chỉ trả dữ liệu lá số.
export const HomeShell = dynamic(() => import("./HomeShell").then((m) => m.HomeShell), {
  ssr: false,
  loading: () => <HomeSkeleton />,
});
