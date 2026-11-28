"use client";

import dynamic from "next/dynamic";
import { ClientLoading } from "@/components/ClientLoading";

// Không SSR: iztro + composer chỉ chạy trên trình duyệt, Worker chỉ trả dữ liệu lá số.
export const HomeShell = dynamic(() => import("./HomeShell").then((m) => m.HomeShell), {
  ssr: false,
  loading: () => <ClientLoading />,
});
