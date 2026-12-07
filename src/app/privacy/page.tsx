import type { Metadata } from "next";
import { AppNav } from "@/components/nav/AppNav";

export const metadata: Metadata = {
  title: "Chính sách bảo mật",
  description: "Tử Vi Đẩu Số Việt thu thập và lưu trữ dữ liệu thế nào.",
};

export default function PrivacyPage() {
  return (
    <div style={{ minHeight: "100vh", background: "var(--paper)" }}>
      <AppNav />
      <main className="screen-main" style={{ maxWidth: 720 }}>
        <div className="label-eyebrow" style={{ marginBottom: 8 }}>Tài liệu</div>
        <h1 className="h1-screen" style={{ fontFamily: "var(--serif)", fontWeight: 500, marginBottom: 24 }}>
          Chính sách bảo mật
        </h1>
        <p style={{ fontSize: 13, color: "var(--ink-3)", marginBottom: 32, fontStyle: "italic" }}>
          Cập nhật lần cuối: {new Date().toISOString().slice(0, 10)}
        </p>

        <article style={{ fontSize: 15, lineHeight: 1.7, color: "var(--ink-2)", display: "grid", gap: 24 }}>
          <Section title="1. Phạm vi">
            <p>
              Chính sách này áp dụng cho trang web <strong>opensource.solo.engineer/iztro</strong> và các dịch vụ liên quan
              (gọi chung là “Dịch vụ”). Truy cập Dịch vụ đồng nghĩa với việc bạn chấp nhận các điều khoản dưới đây.
            </p>
          </Section>

          <Section title="2. Dữ liệu thu thập">
            <ul>
              <li><strong>Tài khoản</strong>: địa chỉ thư điện tử (qua đường dẫn xác thực một lần hoặc đăng nhập Google). Không lưu mật khẩu.</li>
              <li><strong>Hồ sơ tài khoản Google</strong>: tên, ảnh đại diện do Google trả về (nếu đăng nhập bằng Google).</li>
              <li><strong>Lá số</strong>: tên, giới tính, ngày sinh, giờ sinh, loại lịch và nơi sinh tuỳ chọn; được lưu trong cơ sở dữ liệu.</li>
              <li><strong>Luận giải sâu</strong>: nội dung đã tạo, thời điểm tạo và định danh lá số được lưu để bạn mở lại nhanh.</li>
              <li><strong>Nhật ký kiểm tra</strong>: thời điểm + phạm vi của mỗi yêu cầu luận giải sâu (giúp phát hiện lạm dụng).</li>
              <li><strong>Cookie</strong>: cookie phiên đăng nhập (Better Auth), được cấu hình để mã trên trang không đọc được trực tiếp.</li>
              <li>
                <strong>Đo lường sản phẩm và ghi lại phiên (PostHog)</strong>: trang đã xem, thao tác bấm, thông tin thiết bị/trình duyệt
                và bản ghi lại phiên dùng (session replay) — mọi ô nhập liệu đều bị che, không ghi nội dung bạn gõ. Bản ghi có thể chứa
                nội dung hiển thị trên màn hình (vd lá số đang xem). Khi bạn đăng nhập, dữ liệu này gắn với mã định danh nội bộ của tài khoản
                (không phải địa chỉ thư).
              </li>
            </ul>
            <p style={{ marginTop: 12 }}>
              <strong>Không lưu trong hồ sơ tài khoản</strong>: địa chỉ mạng cá nhân (IP), ngoài nhật ký kỹ thuật tạm thời của máy chủ;
              nhật ký quan sát lưu trên thiết bị của bạn; dữ liệu thanh toán (chưa có thanh toán).
            </p>
          </Section>

          <Section title="3. Bên thứ ba có quyền tiếp cận dữ liệu">
            <ul>
              <li>
                <strong>Cloudflare</strong> (Workers + D1): chạy ứng dụng và lưu tài khoản, lá số, dữ liệu luận giải đã lưu và nhật ký kiểm tra.
              </li>
              <li>
                <strong>Máy chủ luận giải sâu</strong> (llm.solo.engineer): khi bạn yêu cầu luận giải chi tiết,
                hệ thống gửi cấu trúc lá số như cung, sao, độ sáng, phi hóa và tên hiển thị để tạo nội dung.
                Tên đầy đủ và ngày sinh không được gửi đi, trừ khi thật sự cần cho ngữ cảnh bạn yêu cầu.
              </li>
              <li>
                <strong>PostHog</strong> (máy chủ tại Mỹ, gửi qua solo.engineer/ingest): đo lường sản phẩm và ghi lại phiên như mục 2.
              </li>
              <li>
                <strong>Resend</strong>: gửi thư đăng nhập (chỉ địa chỉ thư điện tử). <strong>Google</strong>: nếu bạn đăng nhập bằng Google.
              </li>
              <li>
                <strong>Agent bên ngoài (MCP)</strong>: chỉ ứng dụng bạn đồng ý (OAuth) hoặc token bạn tạo mới truy cập được lá số trong tài khoản,
                trừ những lá số bạn ẩn khỏi agent. Quyền mặc định là đọc; quyền tạo, sửa chỉ có khi bạn cho phép, mọi thay đổi được ghi lịch sử và khôi phục được.
                Agent không xoá được lá số, không đổi chế độ công khai. Nhật ký quan sát không bao giờ được chia sẻ.
              </li>
            </ul>
            <p style={{ marginTop: 12 }}>
              Không bán dữ liệu cá nhân. Không chia sẻ với bên thứ ba ngoài mục đích vận hành Dịch vụ.
            </p>
          </Section>

          <Section title="4. Quyền của bạn">
            <ul>
              <li><strong>Xem và xoá lá số</strong>: thực hiện bất cứ lúc nào từ trang chính sau khi đăng nhập.</li>
              <li><strong>Xoá tài khoản</strong>: liên hệ qua thư điện tử bên dưới; chúng tôi xoá địa chỉ thư, lá số, luận giải đã lưu, nhật ký kiểm tra và dữ liệu đo lường PostHog (hồ sơ người dùng, sự kiện, bản ghi phiên) gắn với tài khoản trong 7 ngày.</li>
              <li><strong>Xuất dữ liệu</strong>: yêu cầu xuất dữ liệu các lá số bạn sở hữu; chúng tôi phản hồi trong 7 ngày.</li>
              <li><strong>Ngưng nhận thư</strong>: hệ thống chỉ gửi thư đăng nhập, không gửi thư quảng cáo.</li>
            </ul>
          </Section>

          <Section title="5. Bảo mật dữ liệu">
            <ul>
              <li>Mã hóa kết nối toàn trang (HTTPS qua Cloudflare).</li>
              <li>Kiểm tra quyền ở máy chủ cho mọi thao tác — chỉ chủ lá số sửa, xoá hay đọc luận giải đã lưu của lá số đó.</li>
              <li>Các khoá vận hành nhạy cảm được lưu phía máy chủ, không lộ ra trình duyệt.</li>
              <li>Cookie phiên được thiết lập để hạn chế truy cập từ mã trên trang và chỉ gửi qua kết nối an toàn.</li>
            </ul>
          </Section>

          <Section title="6. Cookie và theo dõi">
            <ul>
              <li>Một cookie phiên (Better Auth), cần thiết để đăng nhập.</li>
              <li>Bộ nhớ cục bộ trên trình duyệt để lưu lại nội dung luận giải sâu và tuỳ chỉnh hiển thị (giao diện, tầng đọc, khung diễn giải).</li>
              <li>PostHog lưu một cookie / mục bộ nhớ cục bộ (<code>ph_…_posthog</code>) để nhận biết lượt truy cập và phiên dùng — chỉ phục vụ đo lường sản phẩm.</li>
              <li>Không dùng công cụ theo dõi quảng cáo.</li>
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
              Bất cứ thắc mắc về dữ liệu cá nhân: <strong>khangtran.btc@gmail.com</strong>, hoặc nhắn qua X{" "}
              <a href="https://x.com/_solo_engineer" target="_blank" rel="noopener noreferrer">@_solo_engineer</a>.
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
