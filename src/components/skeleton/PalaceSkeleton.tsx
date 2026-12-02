import { SkelRegion, Skel } from "./Skel";
import { NavSkeleton } from "./NavSkeleton";
import { DetailBarSkeleton } from "./DetailBarSkeleton";
import { BookSkeleton } from "./BookSkeleton";

const card = {
  background: "var(--paper-raised)",
  border: "1px solid var(--rule-soft)",
  borderRadius: 14,
} as const;

/** Khớp PalaceScreen: thẻ tiêu đề cung, rồi bố cục sách (mục lục + trang sách) — BookSkeleton. */
export function PalaceSkeleton() {
  return (
    <div style={{ minHeight: "100vh", background: "var(--paper)" }}>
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

            <BookSkeleton tocItems={6} />
          </div>
        </SkelRegion>
      </main>
    </div>
  );
}
