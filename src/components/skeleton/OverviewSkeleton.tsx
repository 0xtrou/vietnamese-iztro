import { SkelRegion, Skel } from "./Skel";
import { NavSkeleton } from "./NavSkeleton";
import { DetailBarSkeleton } from "./DetailBarSkeleton";
import { BookSkeleton } from "./BookSkeleton";

const card = {
  background: "var(--paper-raised)",
  border: "1px solid var(--rule-soft)",
  borderRadius: 14,
} as const;

/** Khớp OverviewScreen: thẻ tiêu đề, rồi bố cục sách (mục lục hai phần + trang sách) — BookSkeleton. */
export function OverviewSkeleton() {
  return (
    <div style={{ minHeight: "100vh", background: "var(--paper)" }}>
      <style dangerouslySetInnerHTML={{ __html: `
        .sk-ov-title { height: calc(clamp(20px, 4.5vw, 30px) * 1.15); }
        .sk-ov-title > :nth-child(2) { display: none; }
        @media (max-width: 600px) { .sk-ov-title { height: calc(clamp(20px, 4.5vw, 30px) * 2.3); } .sk-ov-title > :nth-child(2) { display: block; } }
      ` }} />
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
            <BookSkeleton tocItems={9} />
          </div>
        </SkelRegion>
      </main>
    </div>
  );
}
