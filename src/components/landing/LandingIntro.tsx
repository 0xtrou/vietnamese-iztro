import "./landing.css";

/** Tiêu đề trang chủ cho khách. KHÔNG import iztro: khung chờ dùng lại nên HTML từ máy chủ có sẵn chữ thật. */
export function LandingIntro() {
  return (
    <div className="home-intro">
      <h1>Lá số Tử Vi để hiểu mình, không để đoán số</h1>
      <p>Nhập ngày giờ sinh, lá số hiện ra ngay. Bấm vào một cung để đọc phần đời sống mà cung ấy nói tới.</p>
    </div>
  );
}
