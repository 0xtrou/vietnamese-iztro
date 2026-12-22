"use client";

import dynamic from "next/dynamic";
import { VanHanSkeleton } from "@/components/skeleton/VanHanSkeleton";

// Không SSR: iztro chỉ chạy trên trình duyệt.
export const VanHanShell = dynamic(() => import("./VanHanShell").then((m) => m.VanHanShell), {
  ssr: false,
  loading: () => <VanHanSkeleton />,
});
