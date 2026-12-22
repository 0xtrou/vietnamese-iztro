/**
 * Skeleton trang Lá số (/dashboard/chart/[id], ChartScreen). Khớp bố cục thật để khi lá số hiện ra không nhảy layout:
 * tiêu đề + nút PDF, lưới 4×4 (ô giữa 2×2), chú giải; <=640px ô gọn 88px + card "Khung lá số" + thanh cung đang chọn
 * ở đáy (76px, PalaceBar). Không còn khối Luận cung dưới lá số (bấm ô cung → nút "Xem luận giải cung").
 * Chiều cao hàng lưới là số đo của lá số điển hình (ô thật cao theo nội dung nên có thể lệch vài chục px).
 */
import { NavSkeleton } from "./NavSkeleton";
import { Skel, SkelRegion } from "./Skel";

const CSS = `
.skm-main { margin: 0 auto; box-sizing: border-box; max-width: 1200px; padding: 20px clamp(12px, calc(6vw - 12px), 48px) 172px; }
.skm-title { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 16px; margin-bottom: 14px; }
.skm-h1 { margin: 0; font-family: var(--serif); font-size: 24px; font-weight: 500; white-space: nowrap; }
.skm-layout { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; align-items: start; }
.skm-wrap { position: relative; padding-top: 10px; }
.skm-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); grid-template-rows: repeat(4, 88px); gap: 5px; }
.skm-cell { box-sizing: border-box; border: 1px solid var(--rule); border-radius: 8px; background: var(--paper-raised); padding: 7px 6px 6px; display: flex; flex-direction: column; gap: 5px; overflow: hidden; min-width: 0; }
.skm-full { display: none; }
.skm-center { grid-row: 2 / span 2; grid-column: 2 / span 2; box-sizing: border-box; border: 1px solid var(--rule); border-radius: 12px; background: var(--paper-raised); padding: 8px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; min-width: 0; min-height: 0; }
.skm-legend { display: flex; flex-wrap: wrap; gap: 8px 18px; margin-top: 12px; align-items: center; }
.skm-card { display: block; margin-top: 16px; border: 1px solid var(--rule); border-radius: 12px; background: var(--paper-raised); padding: 14px 16px; }
.skm-eyebrow { font-family: var(--sans); font-size: 11px; letter-spacing: 1.3px; text-transform: uppercase; color: var(--ink-soft); font-weight: 600; margin-bottom: 10px; }
.skm-card-body { height: 458.5px; display: flex; flex-direction: column; gap: 12px; }
.skm-sheet { position: fixed; left: 0; right: 0; bottom: calc(56px + env(safe-area-inset-bottom)); z-index: 30; box-sizing: border-box; height: 76px; background: var(--paper-raised); border-top: 1px solid var(--rule); box-shadow: 0 -6px 20px rgba(0,0,0,0.10); padding: 10px 16px; display: flex; align-items: center; gap: 12px; overflow: hidden; }
@media (min-width: 641px) {
  .skm-h1 { font-size: 28px; }
  .skm-grid { grid-template-rows: repeat(4, 250px); gap: 10px; }
  .skm-cell { border-radius: 10px; padding: 12px 12px 10px; gap: 8px; }
  .skm-full { display: flex; }
  .skm-compact { display: none !important; }
  .skm-center { padding: 16px 20px; align-items: stretch; justify-content: flex-start; gap: 12px; }
  .skm-card { display: none; }
  .skm-legend { margin-top: 12px; flex-wrap: nowrap; }
  .skm-main { padding-bottom: 56px; }
  .skm-layout { gap: 24px; }
  .skm-sheet { display: none; }
}
@media (min-width: 641px) and (max-width: 767px) { .skm-sheet { bottom: calc(56px + env(safe-area-inset-bottom)); } }
@media (min-width: 768px) { .skm-sheet { bottom: 0; } }
@media (min-width: 1100px) {
  .skm-grid { grid-template-rows: 274px 241px 241px 235px; }
}
`;

function Cell() {
  return (
    <div className="skm-cell" aria-hidden="true">
      <div className="skm-compact" style={{ display: "flex", flexDirection: "column", gap: 5 }}>
        <Skel w="70%" h={14} r={4} />
        <Skel w="45%" h={11} r={4} />
      </div>
      <div className="skm-full" style={{ flexDirection: "column", gap: 8, flex: 1 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}><Skel w="45%" h={20} r={4} /><Skel w={36} h={13} r={4} /></div>
        <Skel w="60%" h={14} r={4} />
        <Skel w="52%" h={14} r={4} />
        <Skel w="38%" h={12} r={4} />
        <Skel w="80%" h={11} r={4} style={{ marginTop: "auto" }} />
      </div>
    </div>
  );
}

export function MapSkeleton() {
  return (
    <SkelRegion label="Đang tải lá số" style={{ minHeight: "100vh", background: "var(--paper)", color: "var(--ink)" }}>
      <style>{CSS}</style>
      <NavSkeleton withReadings active="map" />
      <main className="skm-main">
        <div className="skm-title">
          <h1 className="skm-h1">Lá số</h1>
          <Skel w={121} h={36} r={6} />
        </div>

        <div className="skm-layout">
          <div style={{ minWidth: 0 }}>
            <div className="skm-wrap">
              <div className="skm-grid">
                {Array.from({ length: 12 }, (_, i) => <Cell key={i} />)}
                <div className="skm-center" aria-hidden="true">
                  <div className="skm-compact" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                    <Skel w={30} h={30} r={999} /><Skel w={60} h={14} r={4} /><Skel w={44} h={11} r={4} /><Skel w={52} h={12} r={4} />
                  </div>
                  <div className="skm-full" style={{ flexDirection: "column", gap: 12, width: "100%" }}>
                    <span style={{ display: "flex", gap: 10, alignItems: "center" }}><Skel w={40} h={40} r={999} /><span style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}><Skel w="50%" h={20} r={4} /><Skel w="80%" h={12} r={4} /></span></span>
                    <Skel w="100%" h={90} r={8} />
                    <Skel w="100%" h={150} r={8} />
                    <Skel w="100%" h={120} r={8} />
                  </div>
                </div>
              </div>
            </div>
            <div className="skm-legend" aria-hidden="true">
              <Skel w={270} h={18} r={4} style={{ maxWidth: "100%" }} />
              <Skel w={284} h={18} r={4} style={{ maxWidth: "100%" }} />
              <Skel w={209} h={18} r={4} style={{ maxWidth: "100%" }} />
            </div>
            <div className="skm-card" aria-hidden="true">
              <div className="skm-eyebrow">Khung lá số</div>
              <div className="skm-card-body">
                <div style={{ display: "flex", gap: 10, alignItems: "center" }}><Skel w={40} h={40} r={999} /><div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}><Skel w="45%" h={20} r={4} /><Skel w="85%" h={12} r={4} /></div></div>
                <Skel h={120} r={8} />
                <Skel h={20} r={4} w="40%" />
                <Skel h={110} r={8} />
                <Skel h={20} r={4} w="40%" />
                <Skel r={8} style={{ flex: 1, height: "auto" }} />
              </div>
            </div>
          </div>

        </div>
      </main>

      <div className="skm-sheet" aria-hidden="true">
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
          <Skel h={22} r={6} w="55%" />
          <Skel h={16} r={6} w="80%" />
        </div>
        <Skel h={44} r={8} w={132} />
      </div>
    </SkelRegion>
  );
}
