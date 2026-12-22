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
        gap: 14,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <span>© {new Date().getFullYear()} Tử Vi Đẩu Số Việt</span>
      <span style={{ opacity: 0.4 }}>·</span>
      <Link href="/privacy" style={{ color: "var(--ink-2)", textDecoration: "none", padding: "12px 0" }}>Chính sách bảo mật</Link>
      <span style={{ opacity: 0.4 }}>·</span>
      <Link href="/terms" style={{ color: "var(--ink-2)", textDecoration: "none", padding: "12px 0" }}>Điều khoản sử dụng</Link>
      <span style={{ opacity: 0.4 }}>·</span>
      <Link href="/science" style={{ color: "var(--ink-2)", textDecoration: "none", padding: "12px 0" }}>Khung luận tỉnh táo</Link>
      <span style={{ opacity: 0.4 }}>·</span>
      <a href="https://x.com/_solo_engineer" target="_blank" rel="noopener noreferrer" style={{ color: "var(--ink-2)", textDecoration: "none", padding: "12px 0" }}>X @_solo_engineer</a>
    </footer>
  );
}
