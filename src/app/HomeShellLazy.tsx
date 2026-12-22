"use client";

import dynamic from "next/dynamic";
import type { ComponentProps } from "react";
import { HomeSkeleton } from "@/components/skeleton/HomeSkeleton";
import type { HomeShell } from "./HomeShell";

const load = () => import("./HomeShell").then((m) => m.HomeShell);

// Không SSR: iztro + composer chỉ chạy trên trình duyệt, Worker chỉ trả dữ liệu lá số.
// Mỗi trang một khung chờ khớp bố cục của nó.
const GuestLanding = dynamic(load, { ssr: false, loading: () => <HomeSkeleton landing /> });
const MemberLanding = dynamic(load, { ssr: false, loading: () => <HomeSkeleton landing signedIn /> });
export const DashboardShell = dynamic(load, { ssr: false, loading: () => <HomeSkeleton /> });

export function LandingShell(props: ComponentProps<typeof HomeShell>) {
  return props.userId ? <MemberLanding landing {...props} /> : <GuestLanding landing {...props} />;
}
