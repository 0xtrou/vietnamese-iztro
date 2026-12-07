"use client";

import { useEffect, useRef } from "react";
import posthog from "posthog-js";
import { authClient } from "@/lib/auth/client";

/**
 * PostHog (dự án chung của solo.engineer, US cloud) — đo lường sản phẩm + session replay (ô nhập bị che).
 * Gửi qua proxy first-party https://solo.engineer/ingest. Token phc_ là khoá công khai, an toàn ở client.
 * Đăng nhập → identify(user.id nội bộ, KHÔNG dùng email); đăng xuất → reset().
 */
const POSTHOG_TOKEN = "phc_qarLA7mS2V1swYcrdT57IjOK7ZZEYOlQO8mfxMreUFh";

let started = false;
function start() {
  if (started || typeof window === "undefined") return;
  started = true;
  posthog.init(POSTHOG_TOKEN, {
    api_host: "https://solo.engineer/ingest",
    ui_host: "https://us.posthog.com",
    person_profiles: "identified_only",
    autocapture: true,
    capture_pageview: "history_change",
    session_recording: { maskAllInputs: true },
  });
  posthog.register({ site: "opensource.solo.engineer", app: "iztro" });
}

export function Analytics() {
  const { data, isPending } = authClient.useSession();
  const userId = data?.user?.id ?? null;
  const last = useRef<string | null>(null);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    start();
  }, []);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || isPending) return;
    start();
    if (userId && userId !== last.current) {
      posthog.identify(userId);
    } else if (!userId && last.current) {
      posthog.reset(); // vừa đăng xuất (nút đăng xuất, form đăng xuất trên màn đồng ý OAuth…)
    }
    last.current = userId;
  }, [userId, isPending]);

  return null;
}

/** Gọi khi đăng xuất chủ động (trước khi phiên phía client cập nhật). */
export function resetAnalytics() {
  if (started) posthog.reset();
}
