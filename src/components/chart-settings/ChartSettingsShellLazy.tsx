"use client";

import { lazy, Suspense, useEffect, useState, type ComponentProps } from "react";
import { SettingsSkeleton } from "@/components/skeleton/SettingsSkeleton";

// Không SSR: các form dùng iztro-service (iztro chỉ chạy trên trình duyệt).
// Server + lúc tải chunk đều hiện skeleton đúng bố cục trang thiết lập (khớp loading.tsx).
const Inner = lazy(() => import("./ChartSettingsShell").then((m) => ({ default: m.ChartSettingsShell })));

type Props = ComponentProps<typeof import("./ChartSettingsShell").ChartSettingsShell>;

export function ChartSettingsShell(props: Props) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const fallback = <SettingsSkeleton page={props.page} />;
  if (!mounted) return fallback;
  return (
    <Suspense fallback={fallback}>
      <Inner {...props} />
    </Suspense>
  );
}
