"use client";

import dynamic from "next/dynamic";
import { PalaceSkeleton } from "@/components/skeleton/PalaceSkeleton";

// Không SSR: iztro + composer chỉ chạy trên trình duyệt, Worker chỉ trả dữ liệu lá số.
export const PalaceShell = dynamic(() => import("./PalaceShell").then((m) => m.PalaceShell), {
  ssr: false,
  loading: () => <PalaceSkeleton />,
});
