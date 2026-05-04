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
      <span>© {new Date().getFullYear()} Tra Cứu Tử Vi AI</span>
      <span style={{ opacity: 0.4 }}>·</span>
      <a href="/privacy" style={{ color: "var(--ink-3)", textDecoration: "none" }}>Chính sách bảo mật</a>
      <span style={{ opacity: 0.4 }}>·</span>
      <a href="/terms" style={{ color: "var(--ink-3)", textDecoration: "none" }}>Điều khoản sử dụng</a>
      <span style={{ opacity: 0.4 }}>·</span>
      <a href="/science" style={{ color: "var(--ink-3)", textDecoration: "none" }}>Khoa học</a>
    </footer>
  );
}
