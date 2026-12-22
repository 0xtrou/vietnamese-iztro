import { StartLink } from "./LandingNav";
import "./landing.css";

/** Mở đầu trang chủ cho khách. KHÔNG import iztro: khung chờ dùng lại nên HTML từ máy chủ có sẵn chữ thật. */
export function LandingIntro({ onStart }: { onStart?: () => void }) {
  return (
    <div className="home-intro">
      <h1><span>Lá số Tử Vi để hiểu mình,</span> <span>không để đoán số</span></h1>
      <p>Nhập ngày giờ sinh, lá số hiện ra ngay. Bấm vào một cung để đọc phần đời sống mà cung ấy nói tới.</p>
      <div className="home-intro-act">
        <StartLink onStart={onStart} />
        <a href="#luan-giai" className="home-ghost">Xem cách luận giải</a>
      </div>
    </div>
  );
}
