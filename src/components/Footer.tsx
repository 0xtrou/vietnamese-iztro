import Link from "next/link";
export function Footer() {
  return (
    <footer
      style={{
        borderTop: "1px solid var(--line)",
        padding: "8px 24px",
        marginTop: 60,
        fontSize: 13,
        color: "var(--ink-2)",
        fontFamily: "var(--sans)",
        display: "flex",
        flexWrap: "wrap",
        gap: "0 28px",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <span>© {new Date().getFullYear()} Tử Vi Đẩu Số Việt</span>
      <Link href="/privacy" style={{ color: "var(--ink-2)", textDecoration: "none", padding: "12px 0" }}>Chính sách bảo mật</Link>
      <Link href="/terms" style={{ color: "var(--ink-2)", textDecoration: "none", padding: "12px 0" }}>Điều khoản sử dụng</Link>
      <Link href="/science" style={{ color: "var(--ink-2)", textDecoration: "none", padding: "12px 0" }}>Khung luận tỉnh táo</Link>
      <a href="https://x.com/_solo_engineer" target="_blank" rel="noopener noreferrer" style={{ color: "var(--ink-2)", textDecoration: "none", padding: "12px 0" }}>X @_solo_engineer</a>
    </footer>
  );
}
