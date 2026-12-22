/** Skeleton trang Vận hạn: khớp VanHanScreen + TimePath + PeriodSynthesisCard (khung .pg ở components/page.css). */
import { NavSkeleton } from "./NavSkeleton";
import { Skel, SkelRegion } from "./Skel";

const CSS = `
.skv-decades { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 6px; overflow: hidden; }
@media (max-width: 1099px) { .skv-decades { grid-template-columns: repeat(12, 112px); padding-bottom: 6px; } }
`;

export function VanHanSkeleton() {
  return (
    <SkelRegion label="Đang tải vận hạn">
      <style>{CSS}</style>
      <NavSkeleton withReadings active="vanhan" />
      <main className="pg">
        <header className="pg-head pg-head-row">
          <div style={{ display: "grid", gap: 12 }}>
            <h1>Vận hạn</h1>
            <p style={{ maxWidth: "62ch", fontSize: 17, color: "var(--ink-soft)" }}>Chọn một chặng để xem vận đang đi qua cung nào.</p>
          </div>
          <Skel w={136} h={44} r={10} />
        </header>
        <div style={{ display: "grid", gap: 20 }} aria-hidden="true">
          <div style={{ display: "flex", flexWrap: "wrap", gap: "12px 20px" }}>
            <Skel w={430} h={50} r={999} style={{ maxWidth: "100%" }} />
            <Skel w={144} h={46} r={10} />
          </div>
          <div className="skv-decades">{Array.from({ length: 12 }, (_, i) => <Skel key={i} h={76} r={10} />)}</div>
          <Skel w={380} h={21} r={4} style={{ maxWidth: "100%" }} />
        </div>
        <section className="pg-row" style={{ marginTop: 40 }} aria-hidden="true">
          <header><Skel w={180} h={28} /><Skel w="80%" h={14} /></header>
          <div><Skel h={74} r={10} /></div>
        </section>
        <Skel h={160} r={14} />
      </main>
    </SkelRegion>
  );
}
