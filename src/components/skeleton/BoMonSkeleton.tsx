import { SkelRegion, Skel } from "./Skel";
import { NavSkeleton } from "./NavSkeleton";
import { DetailBarSkeleton } from "./DetailBarSkeleton";
import "../can-xuong.css";
import "../story/volumes.css";
import "../bo-mon/bo-mon.css";

/** Khớp BoMonPage: tập sách đúng màu hiện ngay, phần đọc còn shimmer. */
export function BoMonSkeleton({ volume }: { volume: "hoangdao" | "thanso" | "caoly" }) {
  return (
    <div style={{ minHeight: "100vh", background: "var(--paper)" }}>
      <NavSkeleton withReadings />
      <DetailBarSkeleton crumbW={110} chip={false} />
      <main className="screen-main cx bm">
        <SkelRegion label="Đang tải">
          <section className="bm-open" data-vol={volume} />
          <section className="cx-section">
            <Skel w={320} h="calc(clamp(26px, 3vw, 38px) * 1.15)" r={8} />
            <div className="cx-sides"><Skel h={190} r={14} /><Skel h={190} r={14} /></div>
          </section>
        </SkelRegion>
      </main>
    </div>
  );
}
