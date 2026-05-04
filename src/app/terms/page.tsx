import type { Metadata } from "next";
import { AppHeader } from "@/components/AppHeader";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Điều khoản sử dụng",
  description: "Điều khoản sử dụng dịch vụ Tra Cứu Tử Vi AI.",
};

export default function TermsPage() {
  return (
    <div style={{ minHeight: "100vh", background: "var(--paper)" }}>
      <AppHeader title="Tra Cứu Tử Vi AI" />
      <main className="screen-main" style={{ maxWidth: 720 }}>
        <div className="label-eyebrow" style={{ marginBottom: 8 }}>Tài liệu</div>
        <h1 className="h1-screen" style={{ fontFamily: "var(--serif)", marginBottom: 24 }}>
          Điều khoản sử dụng
        </h1>
        <p style={{ fontSize: 13, color: "var(--ink-3)", marginBottom: 32, fontStyle: "italic" }}>
          Cập nhật lần cuối: {new Date().toISOString().slice(0, 10)}
        </p>

        <article style={{ fontSize: 15, lineHeight: 1.7, color: "var(--ink-2)", display: "grid", gap: 24 }}>
          <Section title="1. Bản chất của Dịch vụ">
            <p>
              <strong>Tra Cứu Tử Vi AI</strong> là công cụ tham khảo dùng <strong>khung phản chiếu</strong> dựa trên
              cấu trúc Tử Vi Đẩu Số. Dịch vụ KHÔNG phải bói toán, KHÔNG tiên đoán tương lai, KHÔNG cam kết bất kỳ
              kết quả nào về tài chính, tình duyên, sức khoẻ, sự nghiệp.
            </p>
            <p>
              Phép tính lá số dựa trên thư viện iztro (xác thực calendar math). Phần diễn giải do mô hình AI
              (LLM) sinh ra theo prompt được thiết kế bởi tác giả — có thể chứa sai sót, mâu thuẫn, hoặc phong cách
              không phù hợp với một số bạn.
            </p>
          </Section>

          <Section title="2. Phạm vi sử dụng">
            <ul>
              <li><strong>Khám phá bản thân</strong>: dùng như công cụ phản chiếu để tự nhìn nhận, không phải lời tiên tri.</li>
              <li><strong>Học hỏi</strong>: tham khảo cấu trúc Tử Vi truyền thống + cách tiếp cận hiện đại.</li>
              <li><strong>Chia sẻ</strong>: gửi link lá số cho bạn bè/người thân (chỉ chủ lá số xem được luận giải chi tiết).</li>
            </ul>
            <p style={{ marginTop: 12 }}>
              Dịch vụ KHÔNG thay thế tư vấn y tế, tài chính, pháp lý, hoặc tâm lý chuyên nghiệp. Khi gặp vấn đề
              nghiêm trọng, hãy tìm chuyên gia phù hợp.
            </p>
          </Section>

          <Section title="3. Tài khoản + trách nhiệm">
            <ul>
              <li>Đăng nhập miễn phí qua email magic link hoặc Google OAuth.</li>
              <li>Bạn chịu trách nhiệm bảo mật email + thiết bị đăng nhập.</li>
              <li>Mỗi user có quota: 30 yêu cầu LLM/giờ, 100/ngày (cache hits không tính).</li>
              <li>Không tạo tài khoản giả, không spam, không reverse-engineer prompt LLM.</li>
            </ul>
          </Section>

          <Section title="4. Quyền sở hữu nội dung">
            <ul>
              <li><strong>Lá số</strong> bạn tạo: thuộc bạn. Có thể xoá bất cứ lúc nào.</li>
              <li><strong>Diễn giải AI</strong>: nội dung được tạo dành riêng cho bạn nhưng có thể bị cache + tái sử dụng cho bạn (cross-device).</li>
              <li><strong>Mã nguồn</strong>: open-source tại github.com/0xtrou/iztro (license trong repo).</li>
              <li><strong>Logo, branding</strong>: thuộc tác giả — không tái sử dụng thương mại không được phép.</li>
            </ul>
          </Section>

          <Section title="5. Hành vi cấm">
            <ul>
              <li>Lạm dụng /api/interpret để khai thác (spam, drain LLM budget, scrape).</li>
              <li>Cố tạo nhiều tài khoản để vượt quota.</li>
              <li>Tải ngược (scrape) toàn bộ nội dung diễn giải để tái phân phối thương mại.</li>
              <li>Gửi prompt injection nhằm thao túng đầu ra LLM.</li>
              <li>Sử dụng Dịch vụ để tạo nội dung gây hại, phỉ báng, vi phạm pháp luật Việt Nam.</li>
            </ul>
          </Section>

          <Section title="6. Owner-only LLM detail">
            <p>
              Phần luận giải chi tiết do AI sinh chỉ dành cho <strong>chủ lá số</strong>. Người khác xem qua link
              chia sẻ vẫn thấy được toàn bộ chart, sao, cung, brightness, phi hóa và static content — nhưng không
              thể trigger LLM. Đây là biện pháp chống lạm dụng cost.
            </p>
          </Section>

          <Section title="7. Giới hạn trách nhiệm">
            <p>
              Dịch vụ cung cấp "as-is", không bảo hành về tính chính xác, hoàn chỉnh, hoặc phù hợp cho mục đích cụ
              thể nào. Tác giả KHÔNG chịu trách nhiệm cho:
            </p>
            <ul>
              <li>Quyết định bạn đưa ra dựa vào nội dung Dịch vụ.</li>
              <li>Mất mát tài chính, sức khoẻ, quan hệ do hành động dựa trên diễn giải AI.</li>
              <li>Gián đoạn dịch vụ tạm thời (downtime, bảo trì, lỗi nhà cung cấp LLM).</li>
              <li>Lỗi nội dung sinh bởi AI (LLM có thể "bịa", mâu thuẫn, hoặc lệch ngữ cảnh).</li>
            </ul>
          </Section>

          <Section title="8. Chấm dứt">
            <p>
              Chúng tôi có quyền tạm khoá hoặc xoá tài khoản nếu phát hiện hành vi cấm (mục 5). Bạn có thể tự xoá
              tài khoản bất cứ lúc nào (xem Chính sách bảo mật mục 4).
            </p>
          </Section>

          <Section title="9. Thay đổi điều khoản">
            <p>
              Điều khoản có thể được cập nhật. Phiên bản mới có hiệu lực từ ngày publish trên trang này. Tiếp tục
              sử dụng Dịch vụ sau cập nhật = chấp nhận điều khoản mới.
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
              Mọi câu hỏi về điều khoản: <strong>khangtran.btc@gmail.com</strong>.
            </p>
          </Section>
        </article>
      </main>
      <Footer />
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
