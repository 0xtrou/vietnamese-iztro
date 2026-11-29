import type { MetadataRoute } from "next";

const SITE_URL = "https://iztro.solo.engineer";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/llms.txt", "/chart/*/llm.md"],
        // MCP + OAuth là giao thức máy; /api là endpoint nội bộ; còn lại là trang cần đăng nhập / cá nhân.
        disallow: [
          "/api/", "/mcp", "/oauth/", "/auth/", "/tai-khoan", "/cach-luan",
          "/chart/*/thong-tin", "/chart/*/ket-noi", "/chart/*/cach-luan",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
