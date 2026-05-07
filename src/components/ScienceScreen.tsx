"use client";

import { AppHeader } from "./AppHeader";

interface ScienceProps {
  onBack: () => void;
}

export function ScienceScreen({ onBack }: ScienceProps) {
  return (
    <div style={{ minHeight: "100vh", background: "var(--paper)" }}>
      <AppHeader title="Tra Cứu Tử Vi AI" />

      <main className="screen-main" style={{ maxWidth: 720 }}>
        <button
          onClick={onBack}
          style={{
            background: "transparent", border: "none", color: "var(--ink-3)",
            cursor: "pointer", fontSize: 13, fontFamily: "var(--sans)", marginBottom: 24, padding: 0,
          }}
        >← Quay lại</button>

        <div className="label-eyebrow" style={{ marginBottom: 8 }}>Khung khoa học</div>
        <h1 style={{ fontFamily: "var(--serif)", fontSize: 38, fontWeight: 400, margin: 0, letterSpacing: -0.3, lineHeight: 1.1 }}>
          Gợi ý quan sát, không phải <em style={{ fontStyle: "italic", color: "var(--accent)" }}>bói</em>
        </h1>
        <p style={{ marginTop: 18, fontSize: 17, color: "var(--ink-2)", lineHeight: 1.6 }}>
          Ứng dụng này coi Tử Vi như một <strong>hệ thống biểu tượng văn hoá</strong> — giống MBTI, Big Five, hay enneagram — không phải kênh thông tin từ vũ trụ. Mục tiêu là giúp bạn <em>đặt câu hỏi đúng về chính mình</em>, không phải nhận câu trả lời từ một tờ giấy.
        </p>

        <div className="divider" style={{ margin: "32px 0" }} />

        <Principle number="01" title="Tách phép tính khỏi diễn giải"
          body="Phép tính lá số (vị trí cung, sao, can chi) là chặt chẽ — dựa trên dương lịch/âm lịch và quy tắc cố định. Diễn giải (mô tả tính cách, gợi ý hành vi) là khung suy ngẫm chủ quan, được cộng đồng học giả nhiều thế hệ đúc kết. Khi đọc, hãy biết bạn đang ở bên nào: dữ liệu chính xác, hay diễn giải có thể thiên kiến." />

        <Principle number="02" title="Cảnh giác với hiệu ứng Barnum"
          body="Mô tả tính cách càng chung chung càng dễ thấy 'đúng với tôi' — hiện tượng được nhà tâm lý Bertram Forer ghi nhận năm 1949. Khi đọc một mô tả về cung Mệnh, hãy hỏi: 'Điều này có thật cụ thể với mình, hay nó đúng với 70% người tôi quen?' Chỉ giữ lại những điểm đặc thù." />

        <Principle number="03" title="Đặt câu hỏi, không nhận câu trả lời"
          body="Mỗi cung trong ứng dụng này có 3 câu hỏi quan sát thay vì 'lời tiên tri'. Vai trò của lá số là gợi ý vùng nào trong cuộc sống đáng để bạn nhìn lại — không phải nói trước điều gì sẽ xảy ra. Câu trả lời tốt nhất đến từ kinh nghiệm thực tế của chính bạn." />

        <Principle number="04" title="Tránh tự ứng nghiệm"
          body="Khi bạn tin một dự đoán, bạn có xu hướng hành động theo nó (lời tiên tri tự thành). Nếu lá số nói 'năm nay khó khăn về sự nghiệp', bạn có thể thận trọng quá mức và bỏ lỡ cơ hội. Đọc khung này như một biển báo, không phải bản đồ định mệnh." />

        <div className="divider" style={{ margin: "32px 0" }} />

        <h2 style={{ fontFamily: "var(--serif)", fontSize: 24, fontWeight: 500, margin: "0 0 18px" }}>
          Ba lăng kính khi đọc
        </h2>

        <Lens color="var(--indigo)" title="Lăng kính văn hoá"
          body="Tử Vi là một thành tựu của tư duy hệ thống Á Đông — cách phân loại đặc tính con người qua biểu tượng thiên văn và ngũ hành. Đọc nó cho bạn một từ vựng mà ngôn ngữ tâm lý hiện đại không có sẵn." />
        <Lens color="var(--emerald)" title="Lăng kính tâm lý"
          body="Các 'sao' và 'cung' tương đương với kiểu hình trong tâm lý phân tích Jung — những khuôn mẫu hành vi lặp lại. Khi áp dụng, hãy lọc qua câu hỏi: 'Tôi có thực sự hành động như mô tả này không, hay tôi đang gán nó vào mình?'" />
        <Lens color="var(--amber)" title="Lăng kính tổ chức"
          body="Như MBTI hay DISC trong môi trường doanh nghiệp, Tử Vi là một công cụ phân loại — hữu ích cho việc tự nhận thức và giao tiếp nhóm, không phải để dán nhãn cố định ai đó." />

        <div className="divider" style={{ margin: "32px 0" }} />

        <div className="label-eyebrow" style={{ marginBottom: 8 }}>Trường phái tham chiếu</div>
        <h2 style={{ fontFamily: "var(--serif)", fontSize: 28, fontWeight: 400, margin: "0 0 8px", letterSpacing: -0.2, lineHeight: 1.15 }}>
          Vương Đình Chi & <em style={{ fontStyle: "italic", color: "var(--accent)" }}>Trung Châu phái</em>
        </h2>
        <p style={{ marginTop: 12, fontSize: 15, color: "var(--ink-2)", lineHeight: 1.6 }}>
          Tinh thần &quot;gợi ý quan sát, không phải bói&quot; trong ứng dụng này không phải tâm lý học phương Tây chụp lên Tử Vi — nó kế thừa di sản của <strong>Vương Đình Chi (Đàm Tích Vĩnh, sinh 1935)</strong>, truyền nhân đời thứ tư của Trung Châu phái. Ông là người đầu tiên đưa bí truyền của trường phái này ra công chúng, hệ thống hóa Đẩu Số bằng tư duy phản biện và logic học hiện đại — biến nó từ &quot;dự đoán thụ động&quot; thành &quot;phân tích xu thế&quot;.
        </p>

        <div style={{ marginTop: 24 }}>
          <Quote text="Số mệnh không phải là định mệnh cố định, nó là một xu thế phát triển của các yếu tố tiên thiên kết hợp với nỗ lực hậu thiên." />
          <Quote text="Tính cách quyết định vận mệnh. Khi hiểu rõ xu hướng tính cách của một người, ta có thể dự đoán được những lựa chọn của họ." />
          <Quote text="Học Đẩu Số, quan trọng nhất là hiểu được tính chất cơ bản của tinh diệu, thay vì học thuộc lòng các cách cục cứng nhắc." />
          <Quote text="Người nghiên cứu Đẩu Số gia không phải là thầy bói, mà là người phân tích các khả năng để tìm ra hướng đi tối ưu cho đời người." />
        </div>

        <p style={{ marginTop: 22, fontSize: 14, color: "var(--ink-3)", lineHeight: 1.65, fontStyle: "italic" }}>
          Bốn nguyên tắc bên trên (tách phép tính, tránh Barnum, đặt câu hỏi, tránh tự ứng nghiệm) là hậu duệ trực tiếp của tinh thần này: <strong style={{ color: "var(--ink-2)" }}>tri mệnh, lập mệnh</strong> — biết để chọn, không phải biết để sợ.
        </p>

        <div style={{ marginTop: 28, padding: "14px 16px", borderLeft: "3px solid var(--indigo)", background: "var(--paper-2)", fontSize: 14, lineHeight: 1.6, color: "var(--ink-2)" }}>
          <strong style={{ color: "var(--ink)" }}>Đặc trưng kỹ thuật:</strong> Trung Châu phái coi <strong>Tứ Hóa là linh hồn của Đẩu Số</strong>. Trong app, phi hóa giai đoạn + tự hóa cung được nâng lên thành lăng kính chính khi luận giải — ngang trọng số với cụm sao, không phải phụ đề. Thần sát rườm rà bị cắt bớt theo tinh thần &quot;đại cục thắng tiểu tiết&quot;.
        </div>

        <div style={{ marginTop: 36, padding: "16px 18px", border: "1px solid var(--accent)", background: "var(--paper-2)", fontSize: 14, lineHeight: 1.6, color: "var(--ink-2)" }}>
          <strong style={{ color: "var(--ink)" }}>Cam kết:</strong> Ứng dụng không bán may rủi, không giải hạn, không đoán số. Nếu bạn đang cần hỗ trợ tâm lý nghiêm túc, hãy tìm chuyên gia có chuyên môn.
        </div>
      </main>
    </div>
  );
}

function Quote({ text }: { text: string }) {
  return (
    <div style={{ marginBottom: 14, paddingLeft: 16, borderLeft: "2px solid var(--accent)" }}>
      <p style={{ margin: 0, fontFamily: "var(--serif)", fontSize: 15, fontStyle: "italic", color: "var(--ink-2)", lineHeight: 1.55 }}>&ldquo;{text}&rdquo;</p>
    </div>
  );
}

function Principle({ number, title, body }: { number: string; title: string; body: string }) {
  return (
    <div style={{ marginBottom: 28, display: "grid", gridTemplateColumns: "60px 1fr", gap: 20 }}>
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
