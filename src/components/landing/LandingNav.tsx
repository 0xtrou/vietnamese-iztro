"use client";

import Link from "next/link";
import { IconLogo } from "@/components/nav/icons";
import { ThemeButton } from "@/components/nav/ThemeButton";

const LINKS = [
  ["#cau-chuyen", "Câu chuyện"],
  ["#tu-vi", "Lá số Tử Vi"],
  ["#cach-doc", "Cách đọc"],
  ["#tinh-nang", "Trong mỗi tập"],
  ["#quyen-rieng-tu", "Quyền riêng tư"],
  ["#cau-hoi", "Câu hỏi"],
];

/** Thanh trên của trang giới thiệu, cho cả khách lẫn người đã đăng nhập. Khung chờ dùng lại nên không import iztro. */
export function LandingNav({ onStart, signedIn }: { onStart?: () => void; signedIn?: boolean }) {
  return (
    <header className="home-nav">
      <div>
        <Link href="/" className="home-brand" aria-label="Story, trang chủ"><IconLogo size={30} /><span>Story</span></Link>
        <nav aria-label="Các phần của trang">
          {LINKS.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
        </nav>
        <div className="home-nav-end">
          <ThemeButton />
          {signedIn ? (
            <Link href="/dashboard" className="home-cta t-press">Vào Story</Link>
          ) : (
            <>
              <Link href="/auth/signin" className="home-signin">Đăng nhập</Link>
              <StartLink onStart={onStart} />
            </>
          )}
        </div>
      </div>
    </header>
  );
}

/** Là liên kết thật nên chạy được cả khi trang chưa tải xong mã. */
export function StartLink({ onStart }: { onStart?: () => void }) {
  return (
    <a href="#birth-form" className="home-cta t-press" onClick={onStart && ((e) => { e.preventDefault(); onStart(); })}>Nhập ngày sinh</a>
  );
}
