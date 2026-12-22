import type { ReactNode } from "react";
import "./landing.css";

/** Màn đầu trang chủ cho khách: lời giới thiệu, rồi ô ngày sinh và kệ năm tập (`children`). KHÔNG import iztro: khung chờ dùng lại nên HTML từ máy chủ có sẵn chữ thật. */
export function LandingIntro({ children }: { children?: ReactNode }) {
  return (
    <div className="land-hero">
      <div className="land-title">
        <h1><span>Câu chuyện về bạn,</span> <span>kể theo năm cách</span></h1>
        <p>Story đọc ngày sinh của bạn qua lá số Tử Vi, lá số Hoàng Đạo, Thần số học, Cân xương và Cao Ly Đầu Hình.</p>
      </div>
      {children}
    </div>
  );
}
