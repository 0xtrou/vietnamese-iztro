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
  /** Hồ sơ của trẻ dưới 16 tuổi (tre-em.ts), tính ở server. */
  child: boolean;
}

/** Khung chung của trang Hoàng Đạo, Thần số học, Cao Ly: tập sách đang mở ở đầu trang, phần đọc bên dưới. */
export function BoMonPage({ chartId, input, isOwner, volume, title, lead, art, tools, openId, children }: Omit<BoMonProps, "child"> & {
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
            {art && <div className="vol-art">{art}</div>}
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
      {entry.notes?.try && <p><b>Thử trong tuần.</b> {entry.notes.try}</p>}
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

/**
 * Đọc theo từng mảng đời sống. Mỗi mảng gom lời của nhiều vai trò (số, hành tinh, nhà), ghi rõ lời nào của ai.
 * Bốn lời đầu hiện sẵn, phần còn lại mở ra xem.
 */
export function LifeAreas({ areas }: { areas: { title: string; lead?: string[]; items: { who: string; text?: string }[] }[] }) {
  return (
    <ul className="bm-life">
      {areas.map(({ title, lead = [], items }) => {
        const said = items.filter((i) => i.text);
        if (!said.length && !lead.length) return null;
        const grid = (list: typeof said) => <div className="bm-life-said">{list.map((i) => <div key={i.who}><p className="cx-dim">{i.who}</p><p>{i.text}</p></div>)}</div>;
        const rest = said.slice(4);
        return (
          <li key={title}>
            <h3>{title}</h3>
            <div>
              {lead.map((t) => <p key={t} className="cx-lead">{t}</p>)}
              {grid(said.slice(0, 4))}
              {rest.length > 0 && <details className="bm-more"><summary>Đọc thêm: {rest.map((i) => i.who).join(", ")}</summary>{grid(rest)}</details>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** Phần đọc của hồ sơ trẻ em, thay cho lời viết cho người lớn. */
export function ChildReading({ entries }: { entries: (BoMonEntry | undefined)[] }) {
  return (
    <section id="doi-song" className="cx-section">
      <h2>Đọc cho trẻ</h2>
      <p className="bm-gap">Hồ sơ này của trẻ dưới 16 tuổi, nên lời đọc dành cho người lớn trong nhà. Trẻ còn đổi nhiều: đọc để quan sát, không để dán nhãn. Khi đủ 16 tuổi, trang tự chuyển sang lời đọc đầy đủ.</p>
      {entries.map((e) => e && (
        <div key={e.key} className="bm-blend">
          <div className="cx-read">
            <div><h3>{e.essence[0].toUpperCase() + e.essence.slice(1)}</h3><p className="cx-dim">{e.title}</p></div>
            <p className="cx-lead">{e.description}</p>
          </div>
          <Sides light={e.light_side!} shadow={e.shadow_side!} />
          <div className="ts-three">
            <div><h3>Học và chơi</h3><p>{e.notes?.learn}</p></div>
            <div><h3>Lúc buồn, sợ, giận</h3><p>{e.notes?.feel}</p></div>
            <div><h3>Người lớn làm được</h3><p>{e.notes?.adult}</p></div>
          </div>
        </div>
      ))}
    </section>
  );
}

export function Method({ children }: { children: ReactNode }) {
  return <section id="cach-tinh" className="cx-section cx-method"><h2>Cách tính</h2><div>{children}</div></section>;
}
