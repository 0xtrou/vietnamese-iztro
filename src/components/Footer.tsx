export function Footer() {
  return (
    <footer
      style={{
        borderTop: "1px solid var(--line)",
        padding: "20px 24px",
        marginTop: 60,
        fontSize: 12,
        color: "var(--ink-3)",
        fontFamily: "var(--sans)",
        display: "flex",
        flexWrap: "wrap",
        gap: 14,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <span>© {new Date().getFullYear()} Tử Vi Đẩu Số Việt</span>
      <span style={{ opacity: 0.4 }}>·</span>
      <a href="/privacy" style={{ color: "var(--ink-3)", textDecoration: "none" }}>Chính sách bảo mật</a>
      <span style={{ opacity: 0.4 }}>·</span>
      <a href="/terms" style={{ color: "var(--ink-3)", textDecoration: "none" }}>Điều khoản sử dụng</a>
      <span style={{ opacity: 0.4 }}>·</span>
      <a href="/science" style={{ color: "var(--ink-3)", textDecoration: "none" }}>Khung luận tỉnh táo</a>
    </footer>
  );
}
