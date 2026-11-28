/** Khung chờ khi phần lá số đang tải trên trình duyệt (lá số chỉ an ở client để Worker không tốn CPU). */
export function ClientLoading() {
  return (
    <div style={{ minHeight: "100vh", background: "var(--paper)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ fontSize: 14, color: "var(--ink-3)", fontFamily: "var(--sans)" }}>Đang an lá số...</div>
    </div>
  );
}
