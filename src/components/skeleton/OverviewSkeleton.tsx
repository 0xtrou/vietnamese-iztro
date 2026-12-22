import { SkelRegion } from "./Skel";
import { NavSkeleton } from "./NavSkeleton";
import { DetailBarSkeleton } from "./DetailBarSkeleton";
import { BookSkeleton } from "./BookSkeleton";

/** Khớp OverviewScreen: bố cục sách (mục lục hai phần + trang sách) — BookSkeleton. */
export function OverviewSkeleton() {
  return (
    <div className="book-screen" style={{ minHeight: "100vh", background: "var(--paper)" }}>
      <div className="book-screen-nav">
        <NavSkeleton withReadings />
        <DetailBarSkeleton crumbW={120} />
      </div>
      <main className="screen-main" style={{ maxWidth: 1440 }}>
        <SkelRegion label="Đang tải luận giải chung">
          <BookSkeleton tocItems={9} />
        </SkelRegion>
      </main>
    </div>
  );
}
