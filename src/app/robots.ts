import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/base-path";

// Phục vụ ở /story/robots.txt (robots.txt gốc của host do worker index quản lý) — đường dẫn đều có tiền tố /story.
const P = "/story";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: [`${P}/`, `${P}/llms.txt`, `${P}/chart/*/llm.md`],
        // MCP + OAuth là giao thức máy; /api là endpoint nội bộ; còn lại là trang cần đăng nhập / cá nhân.
        disallow: [
          `${P}/api/`, `${P}/mcp`, `${P}/oauth/`, `${P}/auth/`, `${P}/tai-khoan`,
          `${P}/chart/*/thong-tin`, `${P}/chart/*/ket-noi`, `${P}/chart/*/nhat-ky`, `${P}/chart/*/cach-luan`,
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: new URL(SITE_URL).origin,
  };
}
