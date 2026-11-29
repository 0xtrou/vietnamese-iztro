import { SkelRegion, Skel } from "./Skel";
import { NavSkeleton } from "./NavSkeleton";
import { DetailBarSkeleton } from "./DetailBarSkeleton";

const card = {
  background: "var(--paper-raised)",
  border: "1px solid var(--rule-soft)",
  borderRadius: 14,
} as const;

/** Chiều cao cột Phase 1 của từng khía cạnh: [desktop 2 cột, 1 cột ≤900px] (đo từ trang thật). */
const FACETS: Array<[number, number]> = [
  [409, 492],
  [384, 588],
  [952, 1341],
  [434, 619],
  [409, 560],
  [409, 560],
  [409, 560],
];  // 3 bài luận mới: ước lượng, hiệu chỉnh sau khi đo trang thật

function Facet({ hd, hm }: { hd: number; hm: number }) {
  return (
    <div style={{ ...card, minWidth: 0 }}>
      <div className="sk-ov-fhead" style={{ background: "var(--paper-deep)", borderBottom: "1px solid var(--rule-soft)", borderRadius: "14px 14px 0 0", padding: "14px 18px" }}>
        <div style={{ height: 17, marginBottom: 4, display: "flex", alignItems: "center" }}><Skel w={140} h={11} /></div>
        <div style={{ height: 36, display: "flex", alignItems: "center" }}><Skel w={200} h={26} r={6} /></div>
        <div className="sk-ov-fdesc" style={{ marginTop: 4, display: "flex", flexDirection: "column", justifyContent: "center", gap: 6 }}>
          <Skel w="70%" h={12} />
          <Skel w="90%" h={12} />
        </div>
      </div>
      <div className="sk-ov-2col" style={{ padding: "14px 18px 18px" }}>
        <div
          className="sk-ov-p1"
          style={{ ["--hd" as string]: `${hd}px`, ["--hm" as string]: `${hm}px`, minWidth: 0, overflow: "hidden", paddingTop: 8, boxSizing: "border-box" }}
        >
          <Skel w={160} h={11} style={{ marginBottom: 12 }} />
          <div style={{ display: "grid", gap: 10 }}>
            {Array.from({ length: 4 }).map((_, i) => (
              <Skel key={i} w="100%" h={64} r={8} />
            ))}
          </div>
        </div>
        <div style={{ minWidth: 0, height: 64, display: "flex", alignItems: "center" }}>
          <Skel w="90%" h={34} r={8} />
        </div>
      </div>
    </div>
  );
}

/** Khớp OverviewScreen: tiêu đề, Khung lá số (2 cột), 7 bài luận (2 cột, 1 cột ≤900px). */
export function OverviewSkeleton() {
  return (
    <div style={{ minHeight: "100vh", background: "var(--paper)" }}>
      <style>{`
        .sk-ov-2col { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 18px; align-items: start; }
        .sk-ov-p1 { height: var(--hd); }
        .sk-ov-title { height: calc(clamp(20px, 4.5vw, 30px) * 1.15); }
        .sk-ov-fdesc { height: 18px; }
        .sk-ov-fdesc > :nth-child(2) { display: none; }
        .sk-ov-title > :nth-child(2) { display: none; }
        @media (max-width: 900px) { .sk-ov-2col { grid-template-columns: 1fr; } .sk-ov-p1 { height: var(--hm); } .sk-ov-fdesc { height: 54px; } .sk-ov-fdesc > :nth-child(2) { display: block; } }
        @media (max-width: 600px) { .sk-ov-title { height: calc(clamp(20px, 4.5vw, 30px) * 2.3); } .sk-ov-title > :nth-child(2) { display: block; } }
      `}</style>
      <NavSkeleton withReadings />
      <DetailBarSkeleton crumbW={120} />
      <main className="screen-main" style={{ maxWidth: 1120 }}>
        <SkelRegion label="Đang tải luận giải chung">
          <div style={{ minWidth: 0 }}>
            <div style={{ ...card, padding: "16px 20px", marginBottom: 18 }}>
              <div style={{ height: 17, marginBottom: 6, display: "flex", alignItems: "center" }}><Skel w={170} h={11} /></div>
              <div className="sk-ov-title" style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 6 }}>
                <Skel w={300} h={22} r={6} style={{ maxWidth: "100%" }} />
                <Skel w={160} h={22} r={6} />
              </div>
            </div>
            <div style={{ ...card, padding: "14px 18px", marginBottom: 18 }}>
              <div style={{ height: 17, marginBottom: 10, display: "flex", alignItems: "center" }}><Skel w={90} h={11} /></div>
              <div className="sk-ov-2col">
                <div style={{ height: 175, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                  {[21, 21, 21, 56, 21, 21].map((h, i) => (
                    <div key={i} style={{ height: h, display: "flex", alignItems: "center" }}>
                      <Skel w={i === 3 ? "100%" : "92%"} h={i === 3 ? 44 : 14} />
                    </div>
                  ))}
                </div>
                <div style={{ height: 36, display: "flex", alignItems: "center" }}>
                  <Skel w="100%" h={33} r={8} />
                </div>
              </div>
            </div>
            <div style={{ display: "grid", gap: 18 }}>
              {FACETS.map(([hd, hm], i) => (
                <Facet key={i} hd={hd} hm={hm} />
              ))}
            </div>
          </div>
        </SkelRegion>
      </main>
    </div>
  );
}
