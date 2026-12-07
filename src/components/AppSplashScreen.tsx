"use client";

import { useEffect, useState } from "react";
import { withBase } from "@/lib/base-path";

const SPLASH_DURATION_MS = 2000;
const SPLASH_EXIT_MS = 360;
const REDUCED_MOTION_EXIT_MS = 120;

function prefersReducedMotion() {
  return typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function AppSplashScreen() {
  const [visible, setVisible] = useState(true);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const reduceMotion = prefersReducedMotion();
    const exitDuration = reduceMotion ? REDUCED_MOTION_EXIT_MS : SPLASH_EXIT_MS;

    const leaveTimer = window.setTimeout(() => {
      setLeaving(true);
    }, SPLASH_DURATION_MS);

    const removeTimer = window.setTimeout(() => {
      setVisible(false);
    }, SPLASH_DURATION_MS + exitDuration);

    return () => {
      window.clearTimeout(leaveTimer);
      window.clearTimeout(removeTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className={`app-splash${leaving ? " app-splash--leaving" : ""}`}
    >
      <div className="app-splash__card">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="app-splash__logo" src={withBase("/logo.svg")} alt="" width={86} height={86} />
        <div className="app-splash__rule" />
        <div className="app-splash__title">Tử Vi Đẩu Số Việt</div>
        <div className="app-splash__caption">Dùng Tử Vi để hiểu vạn vật</div>
      </div>
    </div>
  );
}
