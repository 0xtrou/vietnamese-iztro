import { Skel, SkelRegion } from "./Skel";
import { NavSkeleton } from "./NavSkeleton";

export type SettingsSkeletonPage = "lens" | "info" | "connect";

const TITLE: Record<SettingsSkeletonPage, { title: string; sub: string }> = {
  lens: { title: "Cách luận", sub: "Tầng luận và khung luận riêng cho lá số này, áp dụng cho mọi luận giải của nó" },
  info: { title: "Thông tin lá số", sub: "Thông tin sinh, cách an sao, chia sẻ" },
  connect: { title: "Kết nối", sub: "Agent đọc và sửa lá số qua MCP" },
};

const eyebrow = (w: number) => (
  <div style={{ height: 15, display: "flex", alignItems: "center" }}><Skel w={w} h={10} r={3} /></div>
);

/** Khớp LensSettings: 3 thẻ Tầng luận, lưới 2 cột Khung luận, khối Xem trước. */
function LensBody() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
      <section style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {eyebrow(70)}
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} style={{ display: "flex", gap: 12, minHeight: 80, padding: "10px 12px", borderRadius: 10, border: "1px solid var(--rule)", boxSizing: "border-box" }}>
            <Skel w={18} h={18} r={999} style={{ flexShrink: 0, marginTop: 2 }} />
            <div style={{ display: "flex", flexDirection: "column", gap: 6, flexGrow: 1, minWidth: 0 }}>
              <Skel w={i === 0 ? 150 : 90} h={14} r={4} />
              <Skel w="100%" h={11} r={4} />
              <Skel w="70%" h={11} r={4} />
            </div>
          </div>
        ))}
      </section>
      <section style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {eyebrow(76)}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} style={{ display: "flex", flexDirection: "column", gap: 6, minHeight: 82, padding: "10px 12px", borderRadius: 10, border: "1px solid var(--rule)", boxSizing: "border-box", minWidth: 0 }}>
              <Skel w={80} h={14} r={4} />
              <Skel w="100%" h={11} r={4} />
              <Skel w="80%" h={11} r={4} />
            </div>
          ))}
        </div>
      </section>
      <section style={{ display: "flex", flexDirection: "column", gap: 8, padding: "12px 14px", borderRadius: 10, background: "var(--paper-deep)", border: "1px dashed var(--rule)" }}>
        {eyebrow(64)}
        <Skel w={180} h={16} r={4} />
        <Skel w="90%" h={11} r={4} />
        <Skel w="60%" h={11} r={4} />
        <Skel w="45%" h={11} r={4} />
      </section>
    </div>
  );
}

/** Thông tin / Kết nối: các khối form cao trung bình. */
function FormBody({ blocks }: { blocks: number[] }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
      {blocks.map((h, i) => (
        <section key={i} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {eyebrow(90)}
          <Skel w="100%" h={h} r={10} />
        </section>
      ))}
    </div>
  );
}

/** Khớp ChartSettingsShell (main maxWidth 680, padding 28/16/48, tiêu đề serif 28px + dòng phụ). */
export function SettingsSkeleton({ page, withNav = true }: { page: SettingsSkeletonPage; withNav?: boolean }) {
  const t = TITLE[page];
  return (
    <>
      {withNav && <NavSkeleton withReadings />}
      <main style={{ maxWidth: 680, margin: "0 auto", padding: "28px 16px 48px", boxSizing: "border-box", color: "var(--ink)", fontFamily: "var(--sans)" }}>
        <SkelRegion label={`Đang tải ${t.title.toLowerCase()}`}>
          <header style={{ marginBottom: 22 }}>
            <h1 style={{ margin: 0, fontFamily: "var(--serif)", fontSize: 28, fontWeight: 500 }}>{t.title}</h1>
            <p style={{ margin: "4px 0 0", fontSize: 13, color: "var(--ink-faint)", lineHeight: 1.45 }}>{t.sub}</p>
          </header>
          {page === "lens" && <LensBody />}
          {page === "info" && <FormBody blocks={[220, 140, 96]} />}
          {page === "connect" && <FormBody blocks={[120, 180]} />}
        </SkelRegion>
      </main>
    </>
  );
}
