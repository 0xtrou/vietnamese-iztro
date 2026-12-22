import type { Metadata, Viewport } from "next";
import { Newsreader, Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";
import "@/components/page.css";

// Font tự host lúc build (next/font) — có subset tiếng Việt.
const serif = Newsreader({ subsets: ["latin", "vietnamese"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--font-serif", display: "swap", adjustFontFallback: false });
const sans = Be_Vietnam_Pro({ subsets: ["latin", "vietnamese"], weight: ["400", "500", "600"], variable: "--font-sans", display: "swap" });
import { Footer } from "@/components/Footer";
import { KnowledgeProvider } from "@/lib/knowledge-context";
import { SettingsProvider } from "@/lib/settings-context";
import { AppSplashScreen } from "@/components/AppSplashScreen";
import { NavPending } from "@/components/nav/NavPending";
import { ServiceWorkerRegistrar } from "@/components/ServiceWorkerRegistrar";
import { Analytics } from "@/components/Analytics";
import { SITE_URL, withBase } from "@/lib/base-path";

const SITE_NAME = "Tử Vi Đẩu Số Việt";
const TAGLINE = "Dùng Tử Vi để hiểu vạn vật";
const DESCRIPTION =
  "Ứng dụng tra cứu lá số Tử Vi Đẩu Số tiếng Việt — khung Bản chất × Bài học × ba tầng đọc (truyền thống / tâm lý / tâm linh). Dùng Tử Vi để hiểu vạn vật.";

export const metadata: Metadata = {
  // metadataBase có path /iztro: Next nối path này vào canonical / OG / twitter image tương đối.
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — ${TAGLINE}`,
    template: `%s · ${SITE_NAME}`,
  },
  description: DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "tử vi", "tử vi đẩu số", "lá số tử vi", "tử vi việt nam",
    "tử vi online", "đọc lá số", "tử vi đương đại",
    "ziwei doushu", "gợi ý quan sát", "bản chất", "bài học nghiệp duyên",
  ],
  authors: [{ name: "0xtrou", url: "https://github.com/0xtrou" }],
  creator: "0xtrou",
  publisher: "0xtrou",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
  alternates: {
    canonical: "/",
    languages: { "vi-VN": "/" },
  },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: `${SITE_NAME} — ${TAGLINE}`,
    description: DESCRIPTION,
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: `${SITE_NAME} — ${TAGLINE}`,
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@_solo_engineer",
    creator: "@_trou3",
    title: `${SITE_NAME} — ${TAGLINE}`,
    description: DESCRIPTION,
    images: ["/og.png"],
  },
  icons: {
    icon: [
      // icon / manifest KHÔNG đi qua metadataBase → tự thêm basePath.
      { url: withBase("/favicon.ico"), sizes: "any" },
      { url: withBase("/favicon-16.png"), sizes: "16x16", type: "image/png" },
      { url: withBase("/favicon-32.png"), sizes: "32x32", type: "image/png" },
      { url: withBase("/logo.svg"), type: "image/svg+xml" },
    ],
    shortcut: withBase("/favicon.ico"),
    apple: [{ url: withBase("/apple-touch-icon.png"), sizes: "180x180", type: "image/png" }],
  },
  manifest: withBase("/manifest.webmanifest"),
  appleWebApp: {
    capable: true,
    title: SITE_NAME,
    statusBarStyle: "default",
    startupImage: [withBase("/apple-touch-icon.png")],
  },
  category: "lifestyle",
  formatDetection: {
    telephone: false,
    date: false,
    address: false,
    email: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F5EFE3" },
    { media: "(prefers-color-scheme: dark)", color: "#0F0D0B" },
  ],
  colorScheme: "light dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // JSON-LD — WebApplication structured data
  const ld = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: SITE_NAME,
    url: SITE_URL,
    description: DESCRIPTION,
    applicationCategory: "LifestyleApplication",
    operatingSystem: "Any (Web)",
    inLanguage: "vi-VN",
    image: `${SITE_URL}/og.png`,
    author: { "@type": "Person", name: "0xtrou", url: "https://github.com/0xtrou" },
    publisher: {
      "@type": "Organization",
      name: "solo.engineer",
      url: "https://solo.engineer",
      sameAs: ["https://x.com/_solo_engineer"],
    },
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };

  return (
    <html lang="vi" className={`theme-auto ${serif.variable} ${sans.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }}
        />
      </head>
      <body>
        <AppSplashScreen />
        <ServiceWorkerRegistrar />
        <Analytics />
        <NavPending />
        <KnowledgeProvider>
          <SettingsProvider>
            {children}
            <Footer />
          </SettingsProvider>
        </KnowledgeProvider>
      </body>
    </html>
  );
}
