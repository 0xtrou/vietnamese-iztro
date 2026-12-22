"use client";

import dynamic from "next/dynamic";
import type { ComponentProps } from "react";
import { HomeSkeleton } from "@/components/skeleton/HomeSkeleton";
import type { HomeShell as Shell } from "./HomeShell";

// Không SSR: iztro + composer chỉ chạy trên trình duyệt, Worker chỉ trả dữ liệu lá số.
// Hai bản để khung chờ khớp từng loại người xem (khách thấy ngay tiêu đề trang, chủ tài khoản thấy danh sách).
const GuestShell = dynamic(() => import("./HomeShell").then((m) => m.HomeShell), { ssr: false, loading: () => <HomeSkeleton /> });
const MemberShell = dynamic(() => import("./HomeShell").then((m) => m.HomeShell), { ssr: false, loading: () => <HomeSkeleton signedIn /> });

export function HomeShell(props: ComponentProps<typeof Shell>) {
  return props.userId ? <MemberShell {...props} /> : <GuestShell {...props} />;
}
