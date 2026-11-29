/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async headers() {
    // Trang cần đăng nhập / cá nhân / giao thức máy: chặn index ở tầng HTTP (cả với crawler bỏ qua robots.txt).
    const noindex = { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" };
    const PRIVATE = [
      "/tai-khoan", "/tai-khoan/:path*", "/cach-luan", "/auth/:path*", "/api/:path*", "/mcp", "/oauth/:path*",
      "/chart/:id/thong-tin", "/chart/:id/ket-noi", "/chart/:id/cach-luan",
    ];
    return [
      ...PRIVATE.map((source) => ({ source, headers: [noindex] })),
      {
        // Màn đồng ý OAuth + trang tài khoản không được nhúng vào iframe (chống clickjacking).
        source: "/(oauth/.*|tai-khoan|tai-khoan/.*|auth/.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
          { key: "Referrer-Policy", value: "same-origin" },
        ],
      },
    ];
  },
};

module.exports = nextConfig;

// `next dev`: expose Cloudflare bindings (D1 `DB`) qua wrangler local proxy.
if (process.env.NODE_ENV === "development") {
  import("@opennextjs/cloudflare").then(({ initOpenNextCloudflareForDev }) => initOpenNextCloudflareForDev());
}
