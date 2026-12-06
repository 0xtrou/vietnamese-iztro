import type { Metadata } from "next";
import { AppNav } from "@/components/nav/AppNav";

export const metadata: Metadata = {
  title: "Điều khoản sử dụng",
  description: "Điều khoản sử dụng dịch vụ Tử Vi Đẩu Số Việt.",
};

export default function TermsPage() {
  return (
    <div style={{ minHeight: "100vh", background: "var(--paper)" }}>
      <AppNav />
      <main className="screen-main" style={{ maxWidth: 720 }}>
        <div className="label-eyebrow" style={{ marginBottom: 8 }}>Tài liệu</div>
        <h1 className="h1-screen" style={{ fontFamily: "var(--serif)", fontWeight: 500, marginBottom: 24 }}>
          Điều khoản sử dụng
        </h1>
        <p style={{ fontSize: 13, color: "var(--ink-3)", marginBottom: 32, fontStyle: "italic" }}>
          Cập nhật lần cuối: {new Date().toISOString().slice(0, 10)}
        </p>

        <article style={{ fontSize: 15, lineHeight: 1.7, color: "var(--ink-2)", display: "grid", gap: 24 }}>
          <Section title="1. Bản chất của dịch vụ">
            <p>
              <strong>Tử Vi Đẩu Số Việt</strong> là công cụ tham khảo dùng <strong>gợi ý quan sát</strong> dựa trên
              cấu trúc Tử Vi Đẩu Số. Dịch vụ không phải bói toán, không tiên đoán tương lai và không cam kết
              kết quả về tài chính, tình duyên, sức khoẻ hay sự nghiệp.
            </p>
            <p>
              Phép tính lá số dựa trên thư viện iztro. Phần luận giải sâu do hệ thống tạo theo khung diễn giải đã định sẵn
              của tác giả, nên có thể sai, mâu thuẫn hoặc chưa hợp với cách đọc của một số bạn đọc.
            </p>
          </Section>

          <Section title="2. Phạm vi sử dụng">
            <ul>
              <li><strong>Khám phá bản thân</strong>: dùng như công cụ gợi ý quan sát để tự nhìn nhận, không phải lời tiên tri.</li>
              <li><strong>Học hỏi</strong>: tham khảo cấu trúc Tử Vi truyền thống và cách tiếp cận hiện đại.</li>
              <li><strong>Chia sẻ</strong>: gửi đường dẫn lá số cho bạn bè / người thân (chỉ chủ lá số xem được luận giải chi tiết).</li>
            </ul>
            <p style={{ marginTop: 12 }}>
              Dịch vụ không thay thế tư vấn y tế, tài chính, pháp lý hoặc tâm lý chuyên nghiệp. Khi vấn đề có rủi ro
              thực tế, hãy tìm chuyên gia phù hợp.
            </p>
          </Section>

          <Section title="3. Tài khoản và trách nhiệm">
            <ul>
              <li>Đăng nhập miễn phí qua đường dẫn xác thực gửi đến thư điện tử hoặc tài khoản Google.</li>
              <li>Bạn chịu trách nhiệm bảo mật địa chỉ thư và thiết bị đăng nhập.</li>
              <li>Mỗi tài khoản có hạn mức: 30 yêu cầu luận giải sâu / giờ, 100 / ngày (lượt đọc lại từ dữ liệu đã lưu không tính).</li>
              <li>Không tạo tài khoản giả, không gửi tràn lan, không cố trích xuất khung hướng dẫn của hệ thống.</li>
            </ul>
          </Section>

          <Section title="4. Quyền sở hữu nội dung">
            <ul>
              <li><strong>Lá số</strong> bạn tạo: thuộc về bạn. Có thể xoá bất cứ lúc nào.</li>
              <li><strong>Luận giải sâu</strong>: nội dung được tạo dành riêng cho bạn nhưng có thể được lưu lại để dùng lại nhanh trên nhiều thiết bị.</li>
              <li><strong>Mã nguồn</strong>: nguồn mở tại github.com/0xtrou/vietnamese-iztro (giấy phép sử dụng có trong kho mã).</li>
              <li><strong>Biểu trưng và nhận diện thương hiệu</strong>: thuộc về tác giả — không được dùng lại cho mục đích thương mại nếu chưa được phép.</li>
            </ul>
          </Section>

          <Section title="5. Hành vi cấm">
            <ul>
              <li>Lạm dụng dịch vụ luận giải sâu, bao gồm gửi yêu cầu tràn lan, làm cạn ngân sách vận hành hoặc sao chép trái phép.</li>
              <li>Cố tạo nhiều tài khoản để vượt hạn mức.</li>
              <li>Sao chép toàn bộ nội dung luận giải để tái phân phối với mục đích thương mại.</li>
              <li>Gửi nội dung nhằm đánh lừa hoặc thao túng cách hệ thống luận giải.</li>
              <li>Sử dụng Dịch vụ để tạo nội dung gây hại, phỉ báng, vi phạm pháp luật Việt Nam.</li>
            </ul>
          </Section>

          <Section title="6. Luận giải sâu chỉ dành cho chủ lá số">
            <p>
              Phần luận giải chi tiết do hệ thống sinh ra chỉ dành cho <strong>chủ lá số</strong>. Người khác xem
              qua đường dẫn chia sẻ vẫn thấy được toàn bộ lá số, sao, cung, độ sáng, phi hóa và nội dung tĩnh —
              nhưng không thể tự kích hoạt luận giải sâu. Đây là biện pháp tránh lạm dụng chi phí.
            </p>
          </Section>

          <Section title="7. Giới hạn trách nhiệm">
            <p>
              Dịch vụ được cung cấp theo tình trạng hiện có, không bảo đảm luôn chính xác, đầy đủ hoặc phù hợp với mọi mục đích.
              Tác giả không chịu trách nhiệm cho:
            </p>
            <ul>
              <li>Quyết định bạn đưa ra dựa vào nội dung của Dịch vụ.</li>
              <li>Mất mát tài chính, sức khoẻ, quan hệ phát sinh từ hành động dựa trên luận giải sâu.</li>
              <li>Gián đoạn dịch vụ tạm thời (ngưng hoạt động, bảo trì, sự cố từ phía nhà cung cấp luận giải sâu).</li>
              <li>Lỗi nội dung do hệ thống sinh ra (có thể không chính xác, mâu thuẫn, hoặc lệch ngữ cảnh).</li>
            </ul>
          </Section>

          <Section title="8. Chấm dứt">
            <p>
              Chúng tôi có quyền tạm khoá hoặc xoá tài khoản nếu phát hiện hành vi thuộc nhóm bị cấm ở mục 5. Bạn có thể tự xoá
              tài khoản bất cứ lúc nào (xem Chính sách bảo mật mục 4).
            </p>
          </Section>

          <Section title="9. Thay đổi điều khoản">
            <p>
              Điều khoản có thể được cập nhật. Phiên bản mới có hiệu lực kể từ ngày đăng tải trên trang này. Tiếp
              tục sử dụng Dịch vụ sau khi cập nhật được hiểu là chấp nhận điều khoản mới.
            </p>
          </Section>

          <Section title="10. Luật áp dụng">
            <p>
              Điều khoản này được điều chỉnh theo pháp luật Việt Nam. Tranh chấp (nếu có) giải quyết theo trọng tài
              Việt Nam.
            </p>
          </Section>

          <Section title="11. Liên hệ">
            <p>
              Mọi câu hỏi về điều khoản: <strong>khangtran.btc@gmail.com</strong>, hoặc nhắn qua X{" "}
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
