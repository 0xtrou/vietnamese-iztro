import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tử Vi Đẩu Số · phản chiếu, không phải bói",
  description: "Lá số Tử Vi với khung phản chiếu khoa học. Tách phép tính khỏi diễn giải.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className="theme-auto">
      <body>{children}</body>
    </html>
  );
}
