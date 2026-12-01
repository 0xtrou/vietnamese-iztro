"use client";

import { AppNav } from "./nav/AppNav";

interface ScienceProps {
  onBack: () => void;
}

export function ScienceScreen({ onBack }: ScienceProps) {
  return (
    <div style={{ minHeight: "100vh", background: "var(--paper)" }}>
      <AppNav />

      <main className="screen-main" style={{ maxWidth: 720 }}>
        <button
          onClick={onBack}
          style={{
            background: "transparent", border: "none", color: "var(--accent)",
            cursor: "pointer", fontSize: 13, fontFamily: "var(--sans)", marginBottom: 16, padding: 0, minHeight: 44,
          }}
        >← Quay lại</button>

        <div className="label-eyebrow" style={{ marginBottom: 8 }}>Khung luận tỉnh táo</div>
        <h1 style={{ fontFamily: "var(--serif)", fontSize: "clamp(28px, 7vw, 38px)", fontWeight: 500, margin: 0, letterSpacing: -0.3, lineHeight: 1.1 }}>
          Đọc để quan sát, không phải <em style={{ fontStyle: "italic", color: "var(--accent)" }}>phán mệnh</em>
        </h1>
        <p style={{ marginTop: 18, fontSize: 17, color: "var(--ink-2)", lineHeight: 1.6 }}>
          Ứng dụng này đọc Tử Vi Đẩu Số như một <strong>ngôn ngữ biểu tượng để tự quan sát</strong>. Phần tính toán dựng lá số; phần diễn giải gợi câu hỏi về khuynh hướng, lựa chọn và hoàn cảnh sống — không thay bạn kết luận vận mệnh.
        </p>

        <div className="divider" style={{ margin: "32px 0" }} />

        <Principle number="01" title="Tách phép tính khỏi diễn giải"
          body="Phần lập lá số — vị trí cung, sao, can chi — đi theo lịch pháp và quy tắc cố định. Phần luận giải là cách đọc dựa trên kinh nghiệm và ngữ cảnh văn hoá. Khi đọc, hãy phân biệt dữ liệu đã tính với gợi ý cần tự kiểm chứng." />

        <Principle number="02" title="Cảnh giác với hiệu ứng Barnum"
          body="Một mô tả càng rộng càng dễ khiến ta thấy 'đúng với mình'. Khi đọc cung Mệnh, Quan Lộc hay Tài Bạch, hãy hỏi: chi tiết này có thật sự cụ thể với trải nghiệm của tôi không, hay chỉ là một câu đúng với rất nhiều người? Chỉ giữ lại phần có bằng chứng trong đời sống." />

        <Principle number="03" title="Đặt câu hỏi, không nhận đáp án sẵn"
          body="Mỗi cung trong ứng dụng này đi kèm các câu hỏi quan sát thay vì lời đoán định. Lá số giúp chỉ ra vùng đời sống đáng nhìn lại — cách ra quyết định, cách cư xử trong quan hệ, thói quen dùng tiền và sức — còn câu trả lời phải đến từ kinh nghiệm thực tế của chính bạn." />

        <Principle number="04" title="Tránh tự ứng nghiệm"
          body="Khi tin quá mạnh vào một lời phán, ta dễ vô thức hành động theo nó. Vì vậy, mọi diễn giải trong ứng dụng nên được đọc như biển báo để quan sát và điều chỉnh, không phải bản đồ định mệnh hay lý do để thu hẹp lựa chọn của mình." />

        <div className="divider" style={{ margin: "32px 0" }} />

        <h2 style={{ fontFamily: "var(--serif)", fontSize: 24, fontWeight: 500, margin: "0 0 18px" }}>
          Ba cách luận khi xem lá số
        </h2>

        <Lens color="var(--indigo)" title="Cách luận văn hoá"
          body="Tử Vi dùng cung, sao, ngũ hành và can chi để mô tả khuynh hướng con người trong bối cảnh sống. Cách luận này giúp ta hiểu cách người xưa hệ thống hoá kinh nghiệm, không biến nó thành chân lý tuyệt đối." />
        <Lens color="var(--emerald)" title="Cách luận tự quan sát"
          body="Các sao và cung có thể được đọc như những mẫu hành vi lặp lại: cách phản ứng khi có áp lực, cách chọn quan hệ, cách dùng quyền lực hay nguồn lực. Khi áp dụng, hãy luôn hỏi: tôi có bằng chứng nào trong đời sống cho mô tả này?" />
        <Lens color="var(--amber)" title="Cách luận thực hành"
          body="Một lá số hữu ích khi nó giúp bạn gọi tên khuynh hướng và mở thêm lựa chọn hành động. Nó không nên được dùng để dán nhãn cố định, thay người khác ra quyết định, hoặc biến khác biệt giữa người với người thành hơn — kém." />

        <div className="divider" style={{ margin: "32px 0" }} />

        <div className="label-eyebrow" style={{ marginBottom: 8 }}>Cách luận trong ứng dụng</div>
        <h2 style={{ fontFamily: "var(--serif)", fontSize: 28, fontWeight: 400, margin: "0 0 8px", letterSpacing: -0.2, lineHeight: 1.15 }}>
          Tính toán rõ ràng, diễn giải <em style={{ fontStyle: "italic", color: "var(--accent)" }}>thận trọng</em>
        </h2>
        <p style={{ marginTop: 12, fontSize: 15, color: "var(--ink-2)", lineHeight: 1.6 }}>
          Ứng dụng xem Đẩu Số như một khung đọc xu thế: chú trọng tinh diệu, cung vị và Tứ Hóa hơn là lời phán cố định. Vì vậy, phần tính toán cần rõ ràng, phần diễn giải cần thận trọng, và người đọc luôn tự kiểm chứng trong đời sống.
        </p>

        <div style={{ marginTop: 24, display: "grid", gap: 12 }}>
          <p style={{ margin: 0, fontSize: 15, color: "var(--ink-2)", lineHeight: 1.65 }}>
            Cách luận được dùng ở đây đi theo tinh thần <strong>tri mệnh, lập mệnh</strong>: hiểu khuynh hướng để chọn cách ứng xử tỉnh táo hơn.
          </p>
          <p style={{ margin: 0, fontSize: 15, color: "var(--ink-2)", lineHeight: 1.65 }}>
            Vì vậy, các mô tả ưu tiên tính chất tinh diệu, quan hệ cung — sao — Tứ Hóa và bối cảnh giai đoạn; không dùng cách cục như một lời kết án hay bảo chứng.
          </p>
        </div>

        <p style={{ marginTop: 22, fontSize: 14, color: "var(--ink-3)", lineHeight: 1.65, fontStyle: "italic" }}>
          Bốn nguyên tắc bên trên là cách đưa tinh thần ấy vào sản phẩm: biết để quan sát, biết để chọn, không phải biết để sợ.
        </p>

        <div style={{ marginTop: 28, padding: "14px 16px", borderLeft: "3px solid var(--indigo)", borderRadius: 4, background: "var(--paper-raised)", fontSize: 14, lineHeight: 1.6, color: "var(--ink-2)" }}>
          <strong style={{ color: "var(--ink)" }}>Cách luận Tứ Hóa:</strong> Khi xem từng giai đoạn, ứng dụng ưu tiên Tứ Hóa của giai đoạn và tự hóa của cung bên cạnh cụm chính tinh. Các thần sát phụ được lược bớt để người đọc tập trung vào đại cục.
        </div>

        <div style={{ marginTop: 36, padding: "16px 18px", border: "1px solid var(--rule)", borderLeft: "3px solid var(--accent)", borderRadius: 12, background: "var(--paper-raised)", fontSize: 14, lineHeight: 1.6, color: "var(--ink-2)" }}>
          <strong style={{ color: "var(--ink)" }}>Cam kết:</strong> Ứng dụng không bán may rủi, không giải hạn, không lấy lá số làm lời kết luận đời người. Nội dung chỉ phục vụ tự quan sát và tham khảo văn hoá; nếu bạn cần hỗ trợ tâm lý, y tế, pháp lý hoặc tài chính nghiêm túc, hãy tìm chuyên gia phù hợp.
        </div>
      </main>
    </div>
  );
}

function Principle({ number, title, body }: { number: string; title: string; body: string }) {
  return (
    <div style={{ marginBottom: 28, display: "grid", gridTemplateColumns: "44px minmax(0, 1fr)", gap: 16 }}>
      <div style={{ fontFamily: "var(--sans)", fontSize: 13, color: "var(--accent)", letterSpacing: 1, paddingTop: 4 }}>{number}</div>
      <div>
        <h3 style={{ fontFamily: "var(--serif)", fontSize: 19, fontWeight: 500, margin: "0 0 8px" }}>{title}</h3>
        <p style={{ margin: 0, fontSize: 15, color: "var(--ink-2)", lineHeight: 1.6 }}>{body}</p>
      </div>
    </div>
  );
}

function Lens({ color, title, body }: { color: string; title: string; body: string }) {
  return (
    <div style={{ marginBottom: 18, paddingLeft: 14, borderLeft: `3px solid ${color}` }}>
      <h4 style={{ fontFamily: "var(--serif)", fontSize: 16, fontWeight: 500, margin: "0 0 6px" }}>{title}</h4>
      <p style={{ margin: 0, fontSize: 14, color: "var(--ink-2)", lineHeight: 1.55 }}>{body}</p>
    </div>
  );
}
