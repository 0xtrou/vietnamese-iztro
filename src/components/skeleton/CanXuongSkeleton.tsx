import { SkelRegion, Skel } from "./Skel";
import { NavSkeleton } from "./NavSkeleton";
import { DetailBarSkeleton } from "./DetailBarSkeleton";

const card = {
  background: "var(--paper-raised)",
  border: "1px solid var(--rule-soft)",
  borderRadius: 14,
} as const;

/** Một hàng chữ cao `h`, thanh shimmer nằm giữa. `m` = chỉ hiện ở màn hẹp (≤600px). */
function Line({ w = "100%", h, m }: { w?: string; h: number; m?: boolean }) {
  return (
    <div className={m ? "sk-cx-m" : undefined} style={{ height: h, display: "flex", alignItems: "center" }}>
      <Skel w={w} h={Math.round(h * 0.55)} r={4} />
    </div>
  );
}

/** Khớp CanXuongScreen (maxWidth 820): khối giới thiệu, tổng cân lượng, bảng cộng, gợi ý. */
export function CanXuongSkeleton() {
  return (
    <div style={{ minHeight: "100vh", background: "var(--paper)" }}>
      <style>{`
        .sk-cx-m { display: none !important; }
        .sk-cx-total { height: calc(clamp(34px, 12vw, 58px)); }
        .sk-cx-sub { height: 20px; }
        .sk-cx-h2 { height: calc(clamp(20px, 5vw, 26px) * 1.15); }
        @media (max-width: 600px) { .sk-cx-m { display: flex !important; } .sk-cx-sub { height: 39px; } }
      `}</style>
      <NavSkeleton withReadings />
      <DetailBarSkeleton crumbW={80} chip={false} />
      <main className="screen-main" style={{ maxWidth: 820 }}>
        <SkelRegion label="Đang tải cân xương">
          <section style={{ padding: "18px 20px", background: "var(--paper-deep)", border: "1px solid var(--rule-soft)", borderRadius: 14, marginBottom: 18 }}>
            <div style={{ height: 17, marginBottom: 8, display: "flex", alignItems: "center" }}><Skel w={130} h={11} /></div>
            <div style={{ height: "calc(clamp(22px, 5vw, 34px) * 1.15)", display: "flex", alignItems: "center" }}>
              <Skel w={260} h="78%" r={8} style={{ maxWidth: "100%" }} />
            </div>
            <div style={{ marginTop: 14 }}>
              <Line h={24.75} />
              <Line h={24.75} />
              <Line h={24.75} w="55%" />
              <Line h={24.75} m />
              <Line h={24.75} m />
              <Line h={24.75} m w="40%" />
            </div>
          </section>
          <div style={{ display: "grid", gap: 14 }}>
            <section className="card" style={{ padding: "18px 20px", display: "grid", gap: 10 }}>
              <div style={{ height: 17, display: "flex", alignItems: "center" }}><Skel w={170} h={11} /></div>
              <div style={{ display: "flex", flexWrap: "wrap", columnGap: 12, rowGap: 12 }}>
                <div className="sk-cx-total" style={{ display: "flex", alignItems: "center" }}><Skel w={130} h="85%" r={8} /></div>
                <div className="sk-cx-sub" style={{ flex: "1 1 100%", display: "flex", alignItems: "center" }}><Skel w="80%" h={13} /></div>
              </div>
            </section>
            <section className="card" style={{ padding: "16px 18px" }}>
              <header style={{ marginBottom: 12 }}>
                <div style={{ height: 17, marginBottom: 4, display: "flex", alignItems: "center" }}><Skel w={120} h={11} /></div>
                <div className="sk-cx-h2" style={{ display: "flex", alignItems: "center" }}><Skel w={200} h="75%" r={6} /></div>
              </header>
              <div style={{ display: "grid", gap: 8 }}>
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skel key={i} w="100%" h={78} r={10} />
                ))}
              </div>
            </section>
            <section style={{ padding: "16px 18px", border: "1px solid var(--rule)", borderLeft: "3px solid var(--accent)", borderRadius: 10, background: "var(--paper-deep)" }}>
              <div style={{ height: 17, marginBottom: 8, display: "flex", alignItems: "center" }}><Skel w={160} h={11} /></div>
              <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
                <Skel w={102} h={26} r={999} />
                <Skel w={60} h={26} r={999} />
                <Skel w={66} h={26} r={999} />
              </div>
              {Array.from({ length: 7 }).map((_, i) => (
                <Line key={i} h={25.5} w={i === 6 ? "50%" : "100%"} />
              ))}
              {Array.from({ length: 8 }).map((_, i) => (
                <Line key={`m${i}`} h={25.5} m w={i === 7 ? "50%" : "100%"} />
              ))}
            </section>
            {/* Các khối diễn giải còn lại (chiều cao thay đổi theo cân lượng) — giữ đủ chiều dài trang */}
            <section className="card" style={{ padding: "16px 18px", display: "grid", gap: 10 }}>
              <div style={{ height: 17, display: "flex", alignItems: "center" }}><Skel w={150} h={11} /></div>
              {Array.from({ length: 8 }).map((_, i) => (
                <Line key={`r${i}`} h={25.5} w={i === 7 ? "60%" : "100%"} />
              ))}
            </section>
            <section className="card" style={{ padding: "16px 18px", display: "grid", gap: 10 }}>
              <div style={{ height: 17, display: "flex", alignItems: "center" }}><Skel w={130} h={11} /></div>
              {Array.from({ length: 6 }).map((_, i) => (
                <Line key={`s${i}`} h={25.5} w={i === 5 ? "45%" : "100%"} />
              ))}
            </section>
          </div>
        </SkelRegion>
      </main>
    </div>
  );
}
