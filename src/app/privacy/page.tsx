import type { Metadata } from "next";
import { AppHeader } from "@/components/AppHeader";

export const metadata: Metadata = {
  title: "Chính sách bảo mật",
  description: "Tra Cứu Tử Vi AI thu thập + lưu trữ dữ liệu thế nào.",
};

export default function PrivacyPage() {
  return (
    <div style={{ minHeight: "100vh", background: "var(--paper)" }}>
      <AppHeader title="Tra Cứu Tử Vi AI" />
      <main className="screen-main" style={{ maxWidth: 720 }}>
        <div className="label-eyebrow" style={{ marginBottom: 8 }}>Tài liệu</div>
        <h1 className="h1-screen" style={{ fontFamily: "var(--serif)", marginBottom: 24 }}>
          Chính sách bảo mật
        </h1>
        <p style={{ fontSize: 13, color: "var(--ink-3)", marginBottom: 32, fontStyle: "italic" }}>
          Cập nhật lần cuối: {new Date().toISOString().slice(0, 10)}
        </p>

        <article style={{ fontSize: 15, lineHeight: 1.7, color: "var(--ink-2)", display: "grid", gap: 24 }}>
          <Section title="1. Phạm vi">
            <p>
              Chính sách này áp dụng cho website <strong>iztro.solo.engineer</strong> và các dịch vụ liên quan
              ("Dịch vụ"). Truy cập Dịch vụ đồng nghĩa với việc bạn chấp nhận các điều khoản dưới đây.
            </p>
          </Section>

          <Section title="2. Dữ liệu thu thập">
            <ul>
              <li><strong>Tài khoản</strong>: địa chỉ thư điện tử (qua đường dẫn xác thực một lần hoặc đăng nhập Google). Không lưu mật khẩu.</li>
              <li><strong>Hồ sơ tài khoản Google</strong>: tên, ảnh đại diện do Google trả về (nếu đăng nhập bằng Google).</li>
              <li><strong>Lá số</strong>: tên, giới tính, ngày-giờ-loại lịch sinh, nơi sinh (tuỳ chọn) — lưu dạng tệp JSON trong cơ sở dữ liệu.</li>
              <li><strong>Tương tác luận giải sâu</strong>: nội dung luận giải đã sinh được lưu lại (chữ + thời gian + định danh lá số) để dùng lại nhanh.</li>
              <li><strong>Nhật ký kiểm tra</strong>: thời điểm + phạm vi của mỗi yêu cầu luận giải sâu (giúp phát hiện lạm dụng).</li>
              <li><strong>Cookies</strong>: cookie phiên đăng nhập của Supabase (httpOnly).</li>
            </ul>
            <p style={{ marginTop: 12 }}>
              <strong>Không thu thập</strong>: địa chỉ IP cá nhân (chỉ có nhật ký truy cập mặc định của Caddy),
              nhật ký nhật trình thiền của bạn, dữ liệu thanh toán (chưa có thanh toán).
            </p>
          </Section>

          <Section title="3. Bên thứ ba có quyền tiếp cận dữ liệu">
            <ul>
              <li>
                <strong>Supabase</strong>: lưu trữ tài khoản + lá số + dữ liệu luận giải đã lưu + nhật ký kiểm tra.
                Hệ thống của Supabase đặt tại Mỹ hoặc châu Âu (tuỳ vùng máy chủ).
              </li>
              <li>
                <strong>Dịch vụ luận giải sâu</strong> (llm.solo.engineer): khi bạn yêu cầu luận giải chi tiết,
                cấu trúc lá số (sao trong cung, độ sáng, phi hóa, tên hiển thị) được gửi tới dịch vụ này để sinh
                nội dung. Tên đầy đủ và ngày sinh KHÔNG được gửi đi, trừ khi cần thiết cho ngữ cảnh.
              </li>
              <li>
                <strong>Caddy + Cloudflare</strong>: reverse proxy + DNS-only — không proxy dữ liệu user.
              </li>
            </ul>
            <p style={{ marginTop: 12 }}>
              Không bán dữ liệu cá nhân. Không chia sẻ với bên thứ ba ngoài mục đích vận hành Dịch vụ.
            </p>
          </Section>

          <Section title="4. Quyền của bạn">
            <ul>
              <li><strong>Xem + xoá lá số</strong>: bất cứ lúc nào, từ trang home (đăng nhập).</li>
              <li><strong>Xoá tài khoản</strong>: liên hệ qua thư điện tử bên dưới — chúng tôi xoá địa chỉ thư + toàn bộ lá số + dữ liệu luận giải đã lưu + nhật ký kiểm tra liên quan trong 7 ngày.</li>
              <li><strong>Xuất dữ liệu</strong>: yêu cầu xuất tệp JSON các lá số bạn sở hữu — phản hồi trong 7 ngày.</li>
              <li><strong>Ngưng nhận thư</strong>: chỉ gửi đường dẫn xác thực khi đăng nhập, không gửi thư quảng cáo.</li>
            </ul>
          </Section>

          <Section title="5. Bảo mật dữ liệu">
            <ul>
              <li>HTTPS toàn bộ trang (chứng chỉ Let&apos;s Encrypt tự động qua Caddy).</li>
              <li>Phân quyền theo dòng (Row Level Security) trên Supabase — mỗi người dùng chỉ truy cập được lá số của mình.</li>
              <li>Khoá truy cập (API key) và khoá bảo mật (secret key) lưu phía máy chủ, không lộ ra trình duyệt.</li>
              <li>Cookie phiên có cờ httpOnly + Secure.</li>
            </ul>
          </Section>

          <Section title="6. Cookies và theo dõi">
            <ul>
              <li>1 cookie phiên Supabase (cần thiết để đăng nhập).</li>
              <li>Bộ nhớ cục bộ trên trình duyệt (localStorage) để lưu lại nội dung luận giải sâu và tuỳ chỉnh hiển thị (giao diện, tầng đọc, khung diễn giải).</li>
              <li>Không dùng Google Analytics, Facebook Pixel, hoặc công cụ theo dõi quảng cáo nào.</li>
            </ul>
          </Section>

          <Section title="7. Trẻ em">
            <p>Dịch vụ không nhắm tới trẻ dưới 13 tuổi. Nếu bạn là phụ huynh phát hiện con mình đã đăng ký, hãy liên hệ chúng tôi để xoá tài khoản.</p>
          </Section>

          <Section title="8. Thay đổi chính sách">
            <p>
              Chúng tôi có thể cập nhật chính sách. Phiên bản mới nhất luôn có tại trang này (xem ngày
              "cập nhật lần cuối" ở đầu).
            </p>
          </Section>

          <Section title="9. Liên hệ">
            <p>
              Bất cứ thắc mắc về dữ liệu cá nhân: <strong>khangtran.btc@gmail.com</strong>.
            </p>
          </Section>
        </article>
      </main>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 style={{ fontFamily: "var(--serif)", fontSize: 20, fontWeight: 500, color: "var(--ink)", margin: "0 0 12px" }}>
        {title}
      </h2>
      <div style={{ display: "grid", gap: 8 }}>{children}</div>
      <style dangerouslySetInnerHTML={{ __html: `section ul { margin: 8px 0 0 18px; padding: 0; display: grid; gap: 6px; } section li { color: var(--ink-2); }` }} />
    </section>
  );
}
