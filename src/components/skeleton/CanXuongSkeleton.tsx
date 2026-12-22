import { SkelRegion, Skel } from "./Skel";
import { NavSkeleton } from "./NavSkeleton";
import { DetailBarSkeleton } from "./DetailBarSkeleton";
import "../can-xuong.css";

/** Khớp CanXuongScreen: dùng chung lớp .cx-* nên khung và khoảng cách giống trang thật. */
export function CanXuongSkeleton() {
  return (
    <div style={{ minHeight: "100vh", background: "var(--paper)" }}>
      <NavSkeleton withReadings />
      <DetailBarSkeleton crumbW={80} chip={false} />
      <main className="screen-main cx">
        <SkelRegion label="Đang tải cân xương">
          <section>
            <div className="cx-open">
              <Skel w="90%" h="calc(clamp(34px, 5.4vw, 64px) * 2.16)" r={10} />
              <div style={{ display: "grid", gap: 11 }}>
                {["100%", "96%", "100%", "60%"].map((w, i) => <Skel key={i} w={w} h={16} />)}
              </div>
            </div>
            <div className="cx-bar" style={{ animation: "none" }}><Skel h={14} r={7} /></div>
            <div className="cx-parts">
              {[0, 1, 2, 3].map((i) => <Skel key={i} h={55} r={8} />)}
            </div>
          </section>
          <section className="cx-section cx-poem">
            <Skel w={180} h="calc(clamp(26px, 3vw, 38px) * 1.15)" r={8} />
            <ol>
              {[0, 1, 2, 3].map((i) => (
                <li key={i} style={{ animation: "none" }}>
                  <Skel w="88%" h="calc(clamp(20px, 2.35vw, 28px) * 1.35)" />
                  <Skel w="94%" h={27} />
                </li>
              ))}
            </ol>
            <Skel w="70%" h={72} />
          </section>
          <section className="cx-section">
            <div className="cx-read">
              <Skel w="80%" h="calc(clamp(26px, 3vw, 38px) * 1.15)" r={8} />
              <Skel h={230} r={10} />
            </div>
            <div className="cx-sides"><Skel h={190} r={14} /><Skel h={190} r={14} /></div>
          </section>
        </SkelRegion>
      </main>
    </div>
  );
}
