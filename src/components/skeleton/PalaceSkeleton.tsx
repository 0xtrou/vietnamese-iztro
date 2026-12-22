import { SkelRegion } from "./Skel";
import { NavSkeleton } from "./NavSkeleton";
import { DetailBarSkeleton } from "./DetailBarSkeleton";
import { BookSkeleton } from "./BookSkeleton";

/** Khớp PalaceScreen: bố cục sách (mục lục + trang sách) — BookSkeleton. */
export function PalaceSkeleton() {
  return (
    <div className="book-screen" style={{ minHeight: "100vh", background: "var(--paper)" }}>
      <div className="book-screen-nav">
        <NavSkeleton withReadings />
        <DetailBarSkeleton crumbW={260} steps />
      </div>
      <main className="screen-main" style={{ maxWidth: 1440 }}>
        <SkelRegion label="Đang tải trang cung">
          <BookSkeleton tocItems={6} />
        </SkelRegion>
      </main>
    </div>
  );
}
