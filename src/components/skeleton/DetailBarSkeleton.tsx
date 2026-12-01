"use client";

import { Suspense } from "react";
import { Skel } from "./Skel";
import { useHasInstantNav } from "../nav/InstantNav";

/** Dải đường dẫn của DetailBar; khi header thật đã vẽ ngay (InstantNav, gồm cả đường dẫn) thì không hiện gì. */
export function DetailBarSkeleton(props: { crumbW?: number; chip?: boolean; steps?: boolean }) {
  return (
    <Suspense fallback={<DetailBarSkeletonBody {...props} />}>
      <DetailBarOrNothing {...props} />
    </Suspense>
  );
}

function DetailBarOrNothing(props: { crumbW?: number; chip?: boolean; steps?: boolean }) {
  return useHasInstantNav() ? null : <DetailBarSkeletonBody {...props} />;
}

/** Dải đường dẫn của DetailBar (cùng khung: padding 8px, nút 44px, viền dưới). */
function DetailBarSkeletonBody({ crumbW = 120, chip = true, steps = false }: { crumbW?: number; chip?: boolean; steps?: boolean }) {
  return (
    <div style={{ borderBottom: "1px solid var(--rule-soft)", background: "var(--paper)" }}>
      <div
        style={{
          maxWidth: 1120,
          margin: "0 auto",
          padding: "8px clamp(14px, 4vw, 24px)",
          display: "flex",
          alignItems: "center",
          gap: 10,
          fontSize: 13,
          minWidth: 0,
          flexWrap: "wrap",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", columnGap: 8, minWidth: 0, flex: "1 1 220px" }}>
          <div style={{ height: 44, display: "flex", alignItems: "center", flexShrink: 0 }}>
            <Skel w={56} h={14} />
          </div>
          {/* Mục đường dẫn dài sẽ xuống dòng ở màn hẹp, như <Crumb> thật (cao 20px). */}
          <div style={{ display: "flex", alignItems: "center", columnGap: 8, height: 20, minWidth: 0 }}>
            <Skel w={6} h={14} r={2} />
            <Skel w={crumbW} h={14} style={{ flexShrink: 1, minWidth: 0 }} />
          </div>
        </div>
        {chip && <Skel w={91} h={28} r={999} style={{ flexShrink: 0 }} />}
        {steps && (
          <span style={{ display: "inline-flex", gap: 6, flexShrink: 0 }}>
            <Skel w={44} h={44} r={10} />
            <Skel w={44} h={44} r={10} />
          </span>
        )}
      </div>
    </div>
  );
}
