import { NavSkeleton } from "@/components/skeleton/NavSkeleton";
import { Skel, SkelRegion } from "@/components/skeleton/Skel";

/**
 * Khung chờ chung khi phần lá số đang tải trên trình duyệt (lá số chỉ an ở client để Worker không tốn CPU):
 * thanh nav + tiêu đề + khối nội dung shimmer. Trang riêng (Lá số, Vận hạn) có skeleton khớp bố cục riêng.
 */
export function ClientLoading() {
  return (
    <SkelRegion label="Đang tải" style={{ minHeight: "100vh", background: "var(--paper)", color: "var(--ink)" }}>
      <NavSkeleton />
      <main style={{ maxWidth: 1440, margin: "0 auto", boxSizing: "border-box", padding: "20px clamp(16px, 3vw, 32px) 56px" }}>
        <div style={{ marginBottom: 14 }}><Skel w={160} h={32} r={6} /></div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }} aria-hidden="true">
          <Skel h={56} r={10} />
          <Skel h={240} r={12} />
          <Skel h={160} r={12} />
        </div>
      </main>
    </SkelRegion>
  );
}
