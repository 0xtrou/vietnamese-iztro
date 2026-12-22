import { AppNav } from "./nav/AppNav";

const PRINCIPLES = [
  ["Tách phép tính khỏi diễn giải", "Phần lập lá số — vị trí cung, sao, can chi — đi theo lịch pháp và quy tắc cố định. Phần luận giải là cách đọc dựa trên kinh nghiệm và ngữ cảnh văn hoá. Khi đọc, hãy phân biệt dữ liệu đã tính với gợi ý cần tự kiểm chứng."],
  ["Cảnh giác với hiệu ứng Barnum", "Một mô tả càng rộng càng dễ khiến ta thấy 'đúng với mình'. Khi đọc cung Mệnh, Quan Lộc hay Tài Bạch, hãy hỏi: chi tiết này có thật sự cụ thể với trải nghiệm của tôi không, hay chỉ là một câu đúng với rất nhiều người? Chỉ giữ lại phần có bằng chứng trong đời sống."],
  ["Đặt câu hỏi, không nhận đáp án sẵn", "Mỗi cung trong ứng dụng này đi kèm các câu hỏi quan sát thay vì lời đoán định. Lá số giúp chỉ ra vùng đời sống đáng nhìn lại — cách ra quyết định, cách cư xử trong quan hệ, thói quen dùng tiền và sức — còn câu trả lời phải đến từ kinh nghiệm thực tế của chính bạn."],
  ["Tránh tự ứng nghiệm", "Khi tin quá mạnh vào một lời phán, ta dễ vô thức hành động theo nó. Vì vậy, mọi diễn giải trong ứng dụng nên được đọc như biển báo để quan sát và điều chỉnh, không phải bản đồ định mệnh hay lý do để thu hẹp lựa chọn của mình."],
];

const LENSES = [
  ["Cách luận văn hoá", "Tử Vi dùng cung, sao, ngũ hành và can chi để mô tả khuynh hướng con người trong bối cảnh sống. Cách luận này giúp ta hiểu cách người xưa hệ thống hoá kinh nghiệm, không biến nó thành chân lý tuyệt đối."],
  ["Cách luận tự quan sát", "Các sao và cung có thể được đọc như những mẫu hành vi lặp lại: cách phản ứng khi có áp lực, cách chọn quan hệ, cách dùng quyền lực hay nguồn lực. Khi áp dụng, hãy luôn hỏi: tôi có bằng chứng nào trong đời sống cho mô tả này?"],
  ["Cách luận thực hành", "Một lá số hữu ích khi nó giúp bạn gọi tên khuynh hướng và mở thêm lựa chọn hành động. Nó không nên được dùng để dán nhãn cố định, thay người khác ra quyết định, hoặc biến khác biệt giữa người với người thành hơn — kém."],
];

export function ScienceScreen() {
  return (
    <>
      <AppNav />
      <main className="pg">
        <header className="pg-head" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 380px), 1fr))", gap: "20px 56px", alignItems: "end" }}>
          <h1 style={{ fontSize: "clamp(36px, 5vw, 60px)", lineHeight: 1.08 }}>
            Đọc để quan&nbsp;sát, không phải <em style={{ color: "var(--accent)" }}>phán mệnh</em>
          </h1>
          <p>
            Ứng dụng này đọc Tử Vi Đẩu Số như một <strong>ngôn ngữ biểu tượng để tự quan sát</strong>. Phần tính toán dựng lá số; phần diễn giải gợi câu hỏi về khuynh hướng, lựa chọn và hoàn cảnh sống — không thay bạn kết luận vận mệnh.
          </p>
        </header>

        {PRINCIPLES.map(([title, body]) => (
          <section key={title} className="pg-row">
            <header><h2>{title}</h2></header>
            <p style={{ maxWidth: "65ch", fontSize: 17, color: "var(--ink-soft)" }}>{body}</p>
          </section>
        ))}

        <section style={{ margin: "40px 0 72px" }}>
          <h2 style={{ fontSize: 32, marginBottom: 24 }}>Ba cách luận khi xem lá số</h2>
          <div className="pg-cols" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))" }}>
            {LENSES.map(([title, body], i) => (
              <div key={title} style={{ padding: 24, borderRadius: 14, background: `var(--mien-${["noitam", "xahoi", "giadinh"][i]})` }}>
                <h3 style={{ marginBottom: 10 }}>{title}</h3>
                <p>{body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="pg-row">
          <header>
            <h2 style={{ fontSize: 32, lineHeight: 1.15 }}>Tính toán rõ ràng, diễn giải <em style={{ color: "var(--accent)" }}>thận trọng</em></h2>
          </header>
          <div style={{ gap: 16, maxWidth: "65ch", fontSize: 16, color: "var(--ink-soft)" }}>
            <p>Ứng dụng xem Đẩu Số như một khung đọc xu thế: chú trọng tinh diệu, cung vị và Tứ Hóa hơn là lời phán cố định. Vì vậy, phần tính toán cần rõ ràng, phần diễn giải cần thận trọng, và người đọc luôn tự kiểm chứng trong đời sống.</p>
            <p>Cách luận được dùng ở đây đi theo tinh thần <strong>tri mệnh, lập mệnh</strong>: hiểu khuynh hướng để chọn cách ứng xử tỉnh táo hơn.</p>
            <p>Vì vậy, các mô tả ưu tiên tính chất tinh diệu, quan hệ cung — sao — Tứ Hóa và bối cảnh giai đoạn; không dùng cách cục như một lời kết án hay bảo chứng.</p>
            <p>Bốn nguyên tắc bên trên là cách đưa tinh thần ấy vào sản phẩm: biết để quan sát, biết để chọn, không phải biết để sợ.</p>
            <p><strong style={{ color: "var(--ink)" }}>Cách luận Tứ Hóa:</strong> Khi xem từng giai đoạn, ứng dụng ưu tiên Tứ Hóa của giai đoạn và tự hóa của cung bên cạnh cụm chính tinh. Các thần sát phụ được lược bớt để người đọc tập trung vào đại cục.</p>
          </div>
        </section>

        <section className="pg-row">
          <header><h2>Cam kết</h2></header>
          <p style={{ maxWidth: "65ch", fontSize: 17 }}>
            Ứng dụng không bán may rủi, không giải hạn, không lấy lá số làm lời kết luận đời người. Nội dung chỉ phục vụ tự quan sát và tham khảo văn hoá; nếu bạn cần hỗ trợ tâm lý, y tế, pháp lý hoặc tài chính nghiêm túc, hãy tìm chuyên gia phù hợp.
          </p>
        </section>
      </main>
    </>
  );
}
