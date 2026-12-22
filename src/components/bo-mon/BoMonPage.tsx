"use client";

import type { ReactNode } from "react";
import type { BirthInput } from "@/lib/iztro-service";
import { useScrollToHash } from "@/components/detail/anchors";
import { Crumb, DetailBar, chartNavInfo } from "@/components/detail/DetailBar";
import { AppNav } from "@/components/nav/AppNav";
import { FEATURES, type FeatureKey } from "@/components/nav/features";
import type { BoMonEntry } from "@/lib/server/bo-mon-db";
import { VolumeArt } from "@/components/story/Volumes";
import "../can-xuong.css";
import "./bo-mon.css";

export interface BoMonProps {
  chartId: string;
  input: BirthInput;
  isOwner: boolean;
}

/** Khung chung của trang Hoàng Đạo, Thần số học, Cao Ly: tập sách đang mở ở đầu trang, phần đọc bên dưới. */
export function BoMonPage({ chartId, input, isOwner, volume, title, lead, art, tools, openId, children }: BoMonProps & {
  volume: Extract<FeatureKey, "hoangdao" | "thanso" | "caoly">;
  title: ReactNode;
  lead: ReactNode;
  art: ReactNode;
  tools?: ReactNode;
  openId: string;
  children: ReactNode;
}) {
  useScrollToHash();
  const { label } = FEATURES.find((f) => f.key === volume)!;
  return (
    <div style={{ minHeight: "100vh", background: "var(--paper)" }}>
      <AppNav chart={chartNavInfo(chartId, input)} active={volume} isOwner={isOwner} input={input}
        subBar={<DetailBar backHref={`/dashboard/chart/${chartId}/tong-quan`} backLabel="Tổng quan" trail={[<Crumb key="c" strong>{label}</Crumb>]} />} />
      {/* ph-no-capture: mọi dữ kiện đều suy ra từ ngày sinh và họ tên. */}
      <main className="screen-main cx bm ph-no-capture">
        <section id={openId} className="bm-open" data-vol={volume}>
          <div className="bm-cover">
            <h1>{title}</h1>
            <VolumeArt name={volume} />
          </div>
          <div className="bm-side">
            <div className="vol-art">{art}</div>
            <p>{lead}</p>
            {tools}
          </div>
        </section>
        {children}
      </main>
    </div>
  );
}

/** Một mục trong thư viện: lời đọc, còn lúc thuận và lúc nghịch thì mở ra xem. */
export function Reading({ entry, lead }: { entry: BoMonEntry; lead?: boolean }) {
  return (
    <>
      <p className={lead ? "cx-lead" : undefined}>{entry.description}</p>
      <details className="bm-more">
        <summary>Khi thuận, khi nghịch</summary>
        <p><b>Khi thuận.</b> {entry.light_side}</p>
        <p><b>Khi nghịch.</b> {entry.shadow_side}</p>
      </details>
    </>
  );
}

export function Sides({ light, shadow }: { light: string; shadow: string }) {
  return (
    <div className="cx-sides">
      <div><h3>Khi thuận</h3><p>{light}</p></div>
      <div><h3>Khi nghịch</h3><p>{shadow}</p></div>
    </div>
  );
}

export function Method({ children }: { children: ReactNode }) {
  return <section id="cach-tinh" className="cx-section cx-method"><h2>Cách tính</h2><div>{children}</div></section>;
}
