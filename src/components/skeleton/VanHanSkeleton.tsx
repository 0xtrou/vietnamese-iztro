/**
 * Skeleton trang Vận hạn (/chart/[id]/van-han, VanHanScreen). Khớp bố cục thật: tiêu đề + nút "Xem vận hạn này trên lá số",
 * thanh chọn loại vận hạn + năm, dòng "Đang xem", dải 12 Đại hạn (cuộn ngang trên điện thoại), chú giải, card luận giải.
 */
import { NavSkeleton } from "./NavSkeleton";
import { Skel, SkelRegion } from "./Skel";

const CSS = `
.skv-main { --skv-ctl: 44px; --skv-now: 39px; --skv-decade: 64px; max-width: 1440px; margin: 0 auto; box-sizing: border-box; padding: 20px clamp(16px, 3vw, 32px) 64px; }
.skv-title { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 16px; margin-bottom: 18px; }
.skv-h1 { margin: 0; font-family: var(--serif); font-size: 24px; font-weight: 500; white-space: nowrap; }
.skv-sec { display: flex; flex-direction: column; gap: 12px; }
.skv-pick { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; }
.skv-eyebrow { font-family: var(--sans); font-size: 11px; letter-spacing: 1.4px; text-transform: uppercase; color: var(--ink-soft); font-weight: 600; white-space: nowrap; }
.skv-pills { display: flex; flex-wrap: wrap; gap: 6px; }
.skv-year { display: flex; align-items: center; gap: 8px; font-family: var(--sans); font-size: 12px; color: var(--ink-soft); white-space: nowrap; }
.skv-now { height: var(--skv-now); display: flex; align-items: center; }
.skv-scroll { overflow-x: auto; padding-bottom: 6px; scrollbar-width: none; }
.skv-scroll::-webkit-scrollbar { display: none; }
.skv-decades { display: grid; grid-template-columns: repeat(12, 112px); gap: 6px; min-width: 0; }
.skv-legend { display: flex; flex-wrap: wrap; gap: 4px 16px; }
.skv-card { background: var(--paper-deep); border: 1px solid var(--rule); border-radius: 12px; padding: 14px 18px; }
.skv-card-head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 8px; }
@media (min-width: 641px) {
  .skv-h1 { font-size: 28px; }
  .skv-main { --skv-ctl: 36px; --skv-now: 19.5px; --skv-decade: 61.5px; }
  .skv-scroll { overflow-x: visible; padding-bottom: 0; }
  .skv-decades { grid-template-columns: repeat(12, minmax(0, 1fr)); }
}
`;

export function VanHanSkeleton() {
  return (
    <SkelRegion label="Đang tải vận hạn" style={{ minHeight: "100vh", background: "var(--paper)", color: "var(--ink)" }}>
      <style>{CSS}</style>
      <NavSkeleton withReadings active="vanhan" />
      <main className="skv-main">
        <div className="skv-title">
          <div style={{ display: "flex", alignItems: "baseline", flexWrap: "wrap", gap: "2px 12px", minWidth: 0 }}>
            <h1 className="skv-h1">Vận hạn</h1>
            <Skel w={103} h={21} r={4} style={{ alignSelf: "center", transform: "translateY(2px)" }} />
          </div>
          <Skel w={234} h={44} r={8} style={{ maxWidth: "100%" }} />
        </div>

        <section className="skv-sec" aria-hidden="true">
          <div className="skv-pick">
            <span className="skv-eyebrow">Vận hạn</span>
            <div className="skv-pills">
              {[0, 1, 2, 3].map((i) => <Skel key={i} w={84} h="var(--skv-ctl)" r={999} />)}
            </div>
            <div className="skv-year">
              Năm
              <Skel w={84} h="var(--skv-ctl)" r={8} />
            </div>
          </div>
          <div className="skv-now"><Skel w="55%" h={14} r={4} /></div>
          <div className="skv-scroll">
            <div className="skv-decades">
              {Array.from({ length: 12 }, (_, i) => <Skel key={i} h="var(--skv-decade)" r={8} />)}
            </div>
          </div>
          <div className="skv-legend">
            <Skel w={57} h={17} r={4} />
            <Skel w={99} h={17} r={4} />
            <Skel w={216} h={17} r={4} />
          </div>
        </section>

        <div style={{ marginTop: 24 }} aria-hidden="true">
          <div className="skv-card">
            <div className="skv-card-head">
              <div>
                <div className="label-eyebrow">Luận giải</div>
                <div style={{ marginTop: 2 }}><Skel w={140} h={22} r={4} /></div>
              </div>
              <Skel w={140} h={34} r={8} />
            </div>
            <Skel h={67.5} r={8} />
          </div>
        </div>
      </main>
    </SkelRegion>
  );
}
