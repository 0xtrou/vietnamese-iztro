const fs = require("node:fs");
const path = require("node:path");

// Phiên bản kho kiến thức → tên tệp tĩnh public/data/cach-cuc.<ver>.json (xem scripts/content/build-cach-cuc-static.mjs).
const KNOWLEDGE_VERSION = /export const KNOWLEDGE_VERSION\s*=\s*"([^"]+)"/.exec(
  fs.readFileSync(path.join(__dirname, "src/lib/server/knowledge-db.ts"), "utf8"),
)?.[1];

// App sống dưới https://opensource.solo.engineer/story (Worker route opensource.solo.engineer/story*). Xem src/lib/base-path.ts.
const BASE_PATH = "/story";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  basePath: BASE_PATH,
  env: { NEXT_PUBLIC_KNOWLEDGE_VERSION: KNOWLEDGE_VERSION ?? "", NEXT_PUBLIC_BASE_PATH: BASE_PATH },
  async headers() {
    // Trang cần đăng nhập / cá nhân / giao thức máy: chặn index ở tầng HTTP (cả với crawler bỏ qua robots.txt).
    const noindex = { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" };
    const PRIVATE = [
      "/tai-khoan", "/tai-khoan/:path*", "/auth/:path*", "/api/:path*", "/mcp", "/oauth/:path*",
      "/chart/:id/thong-tin", "/chart/:id/ket-noi", "/chart/:id/nhat-ky", "/chart/:id/cach-luan",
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
