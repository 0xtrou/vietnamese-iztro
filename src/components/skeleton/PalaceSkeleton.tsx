import { SkelRegion, Skel } from "./Skel";
import { NavSkeleton } from "./NavSkeleton";
import { DetailBarSkeleton } from "./DetailBarSkeleton";
import { LlmBlockSkeleton } from "./LlmBlockSkeleton";

const card = {
  background: "var(--paper-raised)",
  border: "1px solid var(--rule-soft)",
  borderRadius: 14,
} as const;

/** Thẻ Section của PalaceCircuit: chiều cao cố định theo bố cục thật (viền, nhãn, vài dòng chữ). */
function Section({ h, lines = 4, flat }: { h: number; lines?: number; flat?: boolean }) {
  return (
    <div
      style={{
        ...(flat ? {} : card),
        padding: flat ? 0 : "14px 16px",
        height: h,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        gap: 10,
        flexShrink: 0,
      }}
    >
      <Skel w={90} h={11} style={{ flexShrink: 0 }} />
      {Array.from({ length: lines }).map((_, i) => (
        <Skel key={i} w={i === lines - 1 ? "70%" : "100%"} h={13} style={{ flexShrink: 0 }} />
      ))}
    </div>
  );
}

/**
 * Khớp PalaceScreen + PalaceCircuit (desktop: tóm lược + lưới 2 cột 480/576, 1 cột dưới 900px)
 * và PalaceCircuitMobile (dưới 768px: thanh tab full-bleed + thân tab).
 */
export function PalaceSkeleton() {
  return (
    <div style={{ minHeight: "100vh", background: "var(--paper)" }}>
      <style>{`
        .sk-pal-desktop { display: flex; flex-direction: column; gap: 16px; }
        .sk-pal-mobile { display: none; }
        .sk-pal-main { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); gap: 16px; }
        .sk-pal-col { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
        @media (max-width: 900px) { .sk-pal-main { grid-template-columns: 1fr; } }
        @media (max-width: 768px) { .sk-pal-desktop { display: none; } .sk-pal-mobile { display: flex; flex-direction: column; } }
      `}</style>
      <NavSkeleton withReadings />
      <DetailBarSkeleton crumbW={260} steps />
      <main className="screen-main" style={{ maxWidth: 1120 }}>
        <SkelRegion label="Đang tải trang cung">
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            {/* header cung: 34 (padding+viền) + 17 + 6 + h1 + 6 + 20 */}
            <div style={{ ...card, background: "var(--paper-deep)", padding: "16px 20px", minWidth: 0 }}>
              <div style={{ height: 17, marginBottom: 6, display: "flex", alignItems: "center" }}><Skel w={150} h={11} /></div>
              <div style={{ height: "calc(clamp(22px, 5vw, 34px) * 1.15)", display: "flex", alignItems: "center" }}>
                <Skel w={220} h="78%" r={8} />
              </div>
              <div style={{ height: 20, marginTop: 6, display: "flex", alignItems: "center" }}><Skel w={190} h={13} /></div>
            </div>

            {/* Desktop */}
            <div className="sk-pal-desktop">
              <div style={{ height: 48, padding: "12px 16px", background: "var(--paper-deep)", border: "1px solid var(--rule)", borderRadius: 12, display: "flex", alignItems: "center" }}>
                <Skel w="60%" h={14} />
              </div>
              <div className="sk-pal-main">
                <div className="sk-pal-col">
                  <Section h={435} lines={6} />
                  <Section h={448} lines={7} />
                  <Section h={294} lines={4} />
                </div>
                <div className="sk-pal-col">
                  <Section h={319} lines={5} />
                  <Section h={88} lines={1} />
                  <Section h={180} lines={3} />
                  <Section h={180} lines={3} />
                </div>
              </div>
              {/* Phi Hóa từ / vào cung (2 cột), Tuần · Triệt, Tam phương tứ chính — đủ chiều dài trang thật */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 16 }}>
                <Section h={968} lines={12} />
                <Section h={968} lines={12} />
              </div>
              <Section h={168} lines={3} />
              <Section h={380} lines={6} />
            </div>

            {/* Mobile: thanh tab full-bleed + thân tab */}
            <div
              className="sk-pal-mobile"
              style={{
                marginLeft: "calc(-1 * clamp(14px, 4vw, 24px))",
                marginRight: "calc(-1 * clamp(14px, 4vw, 24px))",
              }}
            >
              <div style={{ height: 43, background: "var(--paper-deep)", borderBottom: "1px solid var(--rule)", padding: "4px 16px 0", display: "flex", gap: 4, overflow: "hidden" }}>
                {[67, 55, 49, 133].map((w, i) => (
                  <div key={i} style={{ padding: "8px 14px", borderBottom: "2px solid transparent", height: 38, boxSizing: "border-box", display: "flex", alignItems: "center", flexShrink: 0 }}>
                    <Skel w={w} h={16} />
                  </div>
                ))}
              </div>
              <div style={{ padding: "16px 16px 24px", display: "flex", flexDirection: "column", gap: 14 }}>
                <div style={{ height: 45, padding: "0 4px", display: "grid", alignContent: "center", gap: 8 }}>
                  <Skel w="100%" h={13} />
                  <Skel w="70%" h={13} />
                </div>
                <Section h={636} lines={8} />
                <Section h={629} lines={8} />
                <Section h={324} lines={5} />
              </div>
            </div>

            {/* Khối luận giải cung (SynthesisPanel; non-owner chỉ có thông báo ngắn) */}
            <div style={{ ...card, padding: "14px 16px", display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <Skel w={110} h={14} />
                <Skel w={150} h={14} />
              </div>
              <LlmBlockSkeleton lines={4} />
            </div>
          </div>
        </SkelRegion>
      </main>
    </div>
  );
}
