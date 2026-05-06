"use client";

/**
 * Legend cho chart — diễn giải màu sắc khớp với ChartView.
 * Compact: 1 hộp 3 cột bên dưới chart. Full: 1 trang riêng trong full report.
 */

const ELEMENT_HEX: Record<string, string> = {
  kim: "#6E7A86", moc: "#2E6B3F", thuy: "#1E5E6F", hoa: "#B85432", tho: "#9A7333",
};

const MUTAGEN_HEX = {
  loc: "#3B6D11", quyen: "#185FA5", khoa: "#BA7517", ki: "#A32D2D",
};

const MUTAGEN_VI = { loc: "Lộc", quyen: "Quyền", khoa: "Khoa", ki: "Kỵ" };

const ELEMENT_NOTES: Record<string, { label: string; stars: string; meaning: string }> = {
  kim: { label: "Kim", stars: "Vũ Khúc · Thất Sát · Tả Phù · Văn Xương", meaning: "Cứng, sắc, kỷ luật, kim loại" },
  moc: { label: "Mộc", stars: "Thiên Cơ · Tham Lang", meaning: "Sinh trưởng, vận động, mở rộng" },
  thuy: { label: "Thủy", stars: "Thiên Đồng · Thái Âm · Cự Môn · Thiên Tướng · Phá Quân · Văn Khúc", meaning: "Mềm, sâu, dòng chảy, cảm xúc" },
  hoa: { label: "Hỏa", stars: "Thái Dương · Liêm Trinh · Hỏa Tinh · Linh Tinh", meaning: "Sáng, năng động, bộc phát" },
  tho: { label: "Thổ", stars: "Tử Vi · Thiên Phủ · Thiên Lương · Hữu Bật", meaning: "Ổn, dày, dung chứa, quy củ" },
};

const MUTAGEN_NOTES = [
  { key: "loc",   label: "Hóa Lộc",   meaning: "Vùng có dòng chảy — cho và nhận diễn ra mượt, ít kháng cự. Khí thuận, ánh tỏa." },
  { key: "quyen", label: "Hóa Quyền", meaning: "Vùng có chủ động và áp lực kiểm soát — muốn nắm, muốn dẫn. Sức ép tự đặt khung." },
  { key: "khoa",  label: "Hóa Khoa",  meaning: "Vùng có danh, hiển lộ, được nhìn thấy và phải giữ thể diện. Phẩm tô màu." },
  { key: "ki",    label: "Hóa Kỵ",    meaning: "Vùng có bám dính, nén, không buông được — nơi học cách buông. Trọng tâm cảm xúc." },
] as const;

const BRIGHTNESS_LEVELS = [
  { label: "Miếu", energy: 95, meaning: "Đăng đàn miếu địa — khí thế tự đầy, dụng được toàn lực" },
  { label: "Vượng", energy: 80, meaning: "Vượng địa — khí lực sung mãn, phát huy mạnh" },
  { label: "Đắc", energy: 65, meaning: "Đắc đất phát huy, dùng được tự nhiên" },
  { label: "Lợi", energy: 50, meaning: "Lợi dụng hữu hạn, có giới hạn" },
  { label: "Bình", energy: 35, meaning: "Bình hòa, không tô không khuyết" },
  { label: "Hãm", energy: 15, meaning: "Hãm địa — khí thế đoản, chiều cát chuyển sâu" },
  { label: "Hạ / Hạn", energy: 5, meaning: "Lạc hãm tột — sao nằm chỗ trật, công năng giảm" },
];

// Pill style giống chart cell
const TRIET_PILL: React.CSSProperties = {
  display: "inline-block",
  background: "#A32D2D",
  color: "white",
  padding: "1px 6px",
  fontSize: "8.5pt",
  fontWeight: 600,
  letterSpacing: 0.4,
  borderRadius: 2,
  fontFamily: "ui-sans-serif, system-ui, sans-serif",
};
const TUAN_PILL: React.CSSProperties = {
  ...TRIET_PILL,
  background: "#185FA5",
};

export function PrintLegend({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <div
        style={{
          fontSize: "7.5pt",
          lineHeight: 1.5,
          color: "#1A1916",
          marginTop: "3mm",
          padding: "3mm 4mm",
          background: "#F8F2E1",
          border: "1px solid #C8B996",
          borderRadius: "1mm",
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          gap: "2mm 4mm",
        }}
      >
        <div>
          <div style={legendHeader}>Màu sao theo ngũ hành</div>
          {Object.entries(ELEMENT_NOTES).map(([key, info]) => (
            <div key={key} style={legendRow}>
              <span style={{ width: "2.5mm", height: "2.5mm", background: ELEMENT_HEX[key], borderRadius: "0.5mm", flexShrink: 0 }} />
              <span style={{ color: ELEMENT_HEX[key], fontWeight: 600, minWidth: "8mm" }}>{info.label}</span>
              <span style={{ color: "#5A554F", fontSize: "6.5pt" }}>{info.meaning}</span>
            </div>
          ))}
        </div>
        <div>
          <div style={legendHeader}>Tứ Hóa (phi hóa)</div>
          {MUTAGEN_NOTES.map((m) => (
            <div key={m.key} style={legendRow}>
              <span style={{ width: "2.5mm", height: "2.5mm", background: MUTAGEN_HEX[m.key], borderRadius: "0.5mm", flexShrink: 0 }} />
              <span style={{ color: MUTAGEN_HEX[m.key], fontWeight: 600, minWidth: "10mm" }}>{m.label}</span>
              <span style={{ color: "#5A554F", fontSize: "6.5pt" }}>
                {m.meaning.split(" — ")[0].split(".")[0]}
              </span>
            </div>
          ))}
          <div style={{ ...legendHeader, marginTop: "1.5mm" }}>Triệt · Tuần</div>
          <div style={legendRow}>
            <span style={{ ...TRIET_PILL, fontSize: "6.5pt", padding: "0.3mm 1.2mm" }}>Triệt ↔ Chi</span>
            <span style={{ color: "#5A554F", fontSize: "6.5pt" }}>Chặn khí · cánh cửa đột ngột đóng</span>
          </div>
          <div style={legendRow}>
            <span style={{ ...TUAN_PILL, fontSize: "6.5pt", padding: "0.3mm 1.2mm" }}>Tuần ↔ Chi</span>
            <span style={{ color: "#5A554F", fontSize: "6.5pt" }}>Chậm khí · giai đoạn lửng</span>
          </div>
        </div>
        <div>
          <div style={legendHeader}>Độ sáng (subscript)</div>
          {BRIGHTNESS_LEVELS.map((b) => (
            <div key={b.label} style={{ ...legendRow, gap: "1.5mm" }}>
              <span style={{ minWidth: "13mm", fontWeight: 600 }}>{b.label}</span>
              <span style={{ color: "#5A554F", fontSize: "6.5pt" }}>
                ({b.energy}%) {b.meaning.split(" — ")[1] ?? b.meaning}
              </span>
            </div>
          ))}
          <div style={{ marginTop: "1.5mm", fontStyle: "italic", color: "#5A554F", fontSize: "6.5pt" }}>
            Cung Mệnh viền cam · Hóa nội cung dòng riêng cùng màu Tứ Hóa.
            Sao thần sát italic mờ. Vòng (Tướng/Thái Tuế/Tử) xám nhỏ.
          </div>
        </div>
      </div>
    );
  }

  // Full version (cho full report)
  return (
    <section className="print-page-break">
      <h1>Phụ lục · Bảng chú giải lá số</h1>
      <p>
        Lá số Tử Vi sử dụng quy ước màu + ký tự để truyền tải nhiều lớp thông tin trong không gian
        nhỏ. Bảng chú giải dưới đây giải thích các quy ước khớp chính xác với hiển thị trên lá số.
      </p>

      <h2>Màu sao theo ngũ hành</h2>
      <p>
        Mỗi tinh diệu được phối với 1 trong 5 ngũ hành (Kim · Mộc · Thủy · Hỏa · Thổ). Màu hiển thị
        của tên sao trên lá số phản ánh hành đó — giúp đọc cấu hình ngũ hành tổng thể của 1 cung
        chỉ qua màu sắc, không cần đọc từng tên.
      </p>
      {Object.entries(ELEMENT_NOTES).map(([key, info]) => (
        <div
          key={key}
          className="print-no-break"
          style={{
            display: "grid",
            gridTemplateColumns: "auto 80px 1fr",
            gap: "0.6em 1em",
            alignItems: "baseline",
            marginBottom: "0.5em",
            padding: "0.4em 0.6em",
            background: "#F8F2E1",
            borderRadius: "0.2em",
          }}
        >
          <span style={{ width: 16, height: 16, background: ELEMENT_HEX[key], borderRadius: 3, display: "inline-block" }} />
          <strong style={{ color: ELEMENT_HEX[key], fontSize: "12pt" }}>{info.label}</strong>
          <div>
            <div style={{ fontSize: "10.5pt" }}><strong>Tinh diệu:</strong> {info.stars}</div>
            <div style={{ fontSize: "10pt", color: "#5A554F", marginTop: "0.2em" }}>{info.meaning}</div>
          </div>
        </div>
      ))}

      <h2>Độ sáng (Brightness)</h2>
      <p>
        Mỗi sao tại 1 cung có độ sáng cụ thể — phản ánh khí thế của sao tại địa lý đó. Độ sáng
        hiển thị dưới dạng subscript nhỏ bên cạnh tên sao (vd: <strong>Tử Vi<sub style={{ fontSize: "0.6em" }}>Miếu</sub></strong>).
      </p>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "10.5pt", marginTop: "0.4em" }}>
        <thead>
          <tr style={{ borderBottom: "1px solid #1A1916", textAlign: "left" }}>
            <th style={{ padding: "0.4em 0.5em" }}>Tên</th>
            <th style={{ padding: "0.4em 0.5em" }}>Năng lượng</th>
            <th style={{ padding: "0.4em 0.5em" }}>Ý nghĩa</th>
          </tr>
        </thead>
        <tbody>
          {BRIGHTNESS_LEVELS.map((b) => (
            <tr key={b.label} style={{ borderBottom: "1px dashed #C8B996" }}>
              <td style={{ padding: "0.4em 0.5em", fontWeight: 600 }}>{b.label}</td>
              <td style={{ padding: "0.4em 0.5em", color: "#5A554F" }}>{b.energy}%</td>
              <td style={{ padding: "0.4em 0.5em" }}>{b.meaning}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Tứ Hóa (Phi hóa)</h2>
      <p>
        4 Hóa Lộc — Quyền — Khoa — Kỵ &quot;bay&quot; từ thiên can của 1 cung tới các sao tương ứng.
        Trên lá số: hiển thị 4 dòng &quot;<strong style={{ color: MUTAGEN_HEX.loc }}>Lộc</strong>{" "}
        <span style={{ color: "#5A554F" }}>→ cung X</span>&quot; ở đáy mỗi cung (outgoing),
        và pill nhỏ &quot;<span style={{ background: MUTAGEN_HEX.loc, color: "white", padding: "0 4px", fontSize: "9pt", fontWeight: 600 }}>↓Hóa Lộc</span>&quot; khi Hóa đáp xuống cung này (incoming).
      </p>
      {MUTAGEN_NOTES.map((m) => (
        <div
          key={m.key}
          className="print-no-break"
          style={{
            display: "grid",
            gridTemplateColumns: "auto 100px 1fr",
            gap: "0.6em 1em",
            alignItems: "baseline",
            marginBottom: "0.4em",
            padding: "0.4em 0.6em",
            background: "#F8F2E1",
            borderRadius: "0.2em",
            borderLeft: `3px solid ${MUTAGEN_HEX[m.key]}`,
          }}
        >
          <span style={{ width: 16, height: 16, background: MUTAGEN_HEX[m.key], borderRadius: 3, display: "inline-block" }} />
          <strong style={{ color: MUTAGEN_HEX[m.key], fontSize: "12pt" }}>{m.label}</strong>
          <div style={{ fontSize: "10.5pt" }}>{m.meaning}</div>
        </div>
      ))}

      <h2>Triệt · Tuần (phái Việt)</h2>
      <p>
        Triệt và Tuần hiển thị dưới dạng pill có màu nền ở footer mỗi cung khi cung đó nằm trong
        cặp Triệt/Tuần. Format: &quot;<span style={{ ...TRIET_PILL, fontSize: "9pt" }}>Triệt ↔ Tỵ</span>&quot;
        nghĩa là cung này là Triệt, cặp với cung tại chi Tỵ.
      </p>
      <div className="print-no-break" style={{ marginBottom: "0.6em" }}>
        <p>
          <span style={{ ...TRIET_PILL, fontSize: "11pt", padding: "2px 8px" }}>Triệt</span>{" "}
          <strong>Chặn khí, cánh cửa đột ngột đóng lại để mở hướng khác.</strong>{" "}
          Phái Việt đọc Triệt thành cặp 2 cung kề (Triệt Lộ + Không Vong theo iztro).
          Bài học: chấp nhận sự đóng để thấy hướng mới.
        </p>
        <p>
          <span style={{ ...TUAN_PILL, fontSize: "11pt", padding: "2px 8px" }}>Tuần</span>{" "}
          <strong>Chậm khí, giai đoạn lửng để chiêm nghiệm trước khi định hình.</strong>{" "}
          Phái Việt: Tuần ngăn 2 cung kề. Bài học: học chờ, không vội định.
        </p>
      </div>

      <h2>Quy ước hiển thị khác</h2>
      <ul style={{ fontSize: "10.5pt" }}>
        <li><strong>Cung Mệnh</strong> được khoanh viền cam (<span style={{ background: "#993C1D", color: "white", padding: "0 6px", borderRadius: 2 }}>Mệnh</span>) — neo điểm để đọc các cung khác.</li>
        <li><strong>Cung Mệnh natal</strong> (khi xem giai đoạn khác Bản Mệnh) khoanh viền đứt xanh.</li>
        <li><strong>Sao chính tinh</strong> hiển thị đậm + lớn, có brightness subscript.</li>
        <li><strong>Sao phụ tinh</strong> hiển thị thường, có brightness nếu iztro cung cấp.</li>
        <li><strong>Sao thần sát · tạp diệu</strong> hiển thị italic, mờ — phụ trợ chứ không trục.</li>
        <li><strong>4 vòng sao (Tướng Quân, Thái Tuế, Tử)</strong> hiển thị xám nhỏ ở đáy phần sao.</li>
        <li><strong>Vòng Trường Sinh</strong> hiển thị italic ở giữa đáy cung.</li>
        <li><strong>Số tuổi đại hạn</strong> hiển thị nhỏ ở góc cung — vd <code>26-35t</code>.</li>
        <li><strong>Phi hóa landings</strong> (Hóa từ giai đoạn đáp vào cung) hiển thị pill nhỏ với màu Tứ Hóa
          + mũi tên xuống: <span style={{ background: MUTAGEN_HEX.loc, color: "white", padding: "0 4px", fontSize: "9pt", borderRadius: 2 }}>↓Hóa Lộc Liêm Trinh</span></li>
      </ul>
    </section>
  );
}

const legendHeader: React.CSSProperties = {
  fontWeight: 600,
  marginBottom: "1mm",
  textTransform: "uppercase",
  letterSpacing: 0.5,
  fontSize: "7pt",
};

const legendRow: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "1.5mm",
};
