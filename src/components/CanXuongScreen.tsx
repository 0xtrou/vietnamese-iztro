import { AppHeader } from "./AppHeader";

import type { CanXuongPart, CanXuongResult } from "@/lib/can-xuong";
import type { CanXuongPublicInterpretation } from "@/lib/can-xuong-interpretation";

interface CanXuongScreenProps {
  name?: string;
  result: CanXuongResult;
  interpretation?: CanXuongPublicInterpretation | null;
  onBack: () => void;
}

export function CanXuongScreen({ name, result, interpretation, onBack }: CanXuongScreenProps) {
  const summary =
    interpretation?.observation_text ??
    result.summary ??
    "Cân lượng này nên được đọc như một gợi ý để quan sát nhịp sống, mức chịu áp lực và cách bạn phân bổ nguồn lực. Nó không kết luận phẩm chất, vị thế hay kết quả đời người.";

  return (
    <div style={{ minHeight: "100vh", background: "var(--paper)" }}>
      <AppHeader
        title={name ?? "Tra Cứu Tử Vi AI"}
        rightSlot={
          <button onClick={onBack} className="btn btn-ghost">
            ← Lá số
          </button>
        }
      />

      <main className="screen-main" style={{ maxWidth: 760 }}>
        <section
          style={{
            padding: "18px 20px",
            background: "var(--paper-deep)",
            border: "1px solid var(--rule)",
            borderRadius: 12,
            marginBottom: 18,
          }}
        >
          <div className="label-eyebrow" style={{ marginBottom: 8 }}>
            Lăng kính dân gian
          </div>
          <h1 className="h1-screen" style={{ fontFamily: "var(--serif)" }}>
            Cân xương
          </h1>
          <p
            style={{
              margin: "14px 0 0",
              fontSize: 15,
              lineHeight: 1.65,
              color: "var(--ink-2)",
            }}
          >
            Cân xương là một cách đọc dân gian về <strong>cân lượng</strong> từ dữ
            liệu sinh. Trong ứng dụng này, phần này chỉ là một tham chiếu dân gian:
            dùng như gợi ý quan sát khuynh hướng sống, không dùng để xếp hạng con
            người hay khẳng định tương lai.
          </p>
        </section>

        <div style={{ display: "grid", gap: 14 }}>
          <section
            className="card"
            style={{
              padding: "18px 20px",
              display: "grid",
              gap: 10,
            }}
          >
            <div className="label-eyebrow">Tổng cân lượng</div>
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                gap: 12,
                flexWrap: "wrap",
              }}
            >
              <div
                style={{
                  fontFamily: "var(--serif)",
                  fontSize: "clamp(34px, 12vw, 58px)",
                  lineHeight: 1,
                  letterSpacing: -0.6,
                  color: "var(--accent)",
                }}
              >
                {result.totalWeight}
              </div>
              <div style={{ fontSize: 13, color: "var(--ink-faint)", lineHeight: 1.5 }}>
                Kết quả quy đổi theo bảng cân xương đang được dùng bởi hệ thống.
              </div>
            </div>
          </section>

          <section className="card" style={{ padding: "16px 18px" }}>
            <header style={{ marginBottom: 12 }}>
              <div className="label-eyebrow" style={{ marginBottom: 4 }}>
                Thành phần cấu thành
              </div>
              <h2
                className="h2-screen"
                style={{ fontFamily: "var(--serif)", fontSize: "clamp(20px, 5vw, 26px)" }}
              >
                Cách cân lượng được cộng lại
              </h2>
            </header>

            <div style={{ display: "grid", gap: 8 }}>
              {result.parts.map((part) => (
                <BreakdownRow key={`${part.label}-${part.value}`} part={part} />
              ))}
            </div>
          </section>

          <section
            style={{
              padding: "16px 18px",
              border: "1px solid var(--rule)",
              borderLeft: "3px solid var(--accent)",
              borderRadius: 10,
              background: "var(--paper-deep)",
            }}
          >
            <div className="label-eyebrow" style={{ marginBottom: 8 }}>
              Gợi ý quan sát
            </div>
            {interpretation && (
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
                <span style={tagStyle("var(--accent)")}>{interpretation.band_label_vi}</span>
                {interpretation.themes.slice(0, 4).map((theme) => (
                  <span key={theme} style={tagStyle("var(--ink-soft)")}>
                    {theme}
                  </span>
                ))}
              </div>
            )}
            <p
              style={{
                margin: 0,
                fontSize: 15,
                lineHeight: 1.7,
                color: "var(--ink-2)",
              }}
            >
              {summary}
            </p>
          </section>

          {interpretation && (
            <section
              className="card"
              style={{
                padding: "16px 18px",
                display: "grid",
                gap: 12,
              }}
            >
              <div className="label-eyebrow">Hai mặt cần đọc cùng nhau</div>
              <SideNote title="Khi đi đúng nhịp" text={interpretation.light_side} />
              <SideNote title="Khi lệch nhịp" text={interpretation.shadow_side} />
              <div
                style={{
                  padding: "12px 14px",
                  borderRadius: 10,
                  background: "var(--paper-deep)",
                  color: "var(--ink-2)",
                  fontSize: 14,
                  lineHeight: 1.6,
                }}
              >
                <strong style={{ color: "var(--ink)", fontWeight: 600 }}>Điểm quan sát: </strong>
                {interpretation.observation_hint}
              </div>
              <div style={{ color: "var(--ink-faint)", fontSize: 12, lineHeight: 1.55 }}>
                {interpretation.safety_note}
              </div>
            </section>
          )}

          <section
            style={{
              padding: "14px 16px",
              border: "1px dashed var(--rule)",
              borderRadius: 10,
              color: "var(--ink-faint)",
              fontSize: 13,
              lineHeight: 1.6,
            }}
          >
            <strong style={{ color: "var(--ink-soft)", fontWeight: 600 }}>
              Phương pháp:
            </strong>{" "}
            Tính theo ngày giờ sinh âm lịch, dùng bảng {result.version}. Nếu ngày sinh
            được nhập theo dương lịch, hệ thống quy đổi sang âm lịch trước khi tính.
            {result.caveats.length > 0 && (
              <ul style={{ margin: "8px 0 0", paddingLeft: 18 }}>
                {result.caveats.map((caveat) => (
                  <li key={caveat}>{caveat}</li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

function tagStyle(color: string) {
  return {
    padding: "4px 8px",
    border: "1px solid var(--rule)",
    borderRadius: 999,
    color,
    fontSize: 12,
    lineHeight: 1.3,
  };
}

function SideNote({ title, text }: { title: string; text: string }) {
  return (
    <div className="surface" style={{ padding: "12px 14px" }}>
      <div style={{ color: "var(--ink)", fontSize: 13, fontWeight: 650, marginBottom: 4 }}>
        {title}
      </div>
      <div style={{ color: "var(--ink-2)", fontSize: 14, lineHeight: 1.6 }}>{text}</div>
    </div>
  );
}

function BreakdownRow({ part }: { part: CanXuongPart }) {
  return (
    <div
      className="surface"
      style={{
        padding: "12px 14px",
        display: "grid",
        gridTemplateColumns: "minmax(0, 1fr) auto",
        gap: 12,
        alignItems: "baseline",
      }}
    >
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 12, color: "var(--ink-faint)", marginBottom: 2 }}>
          {part.label}
        </div>
        <div
          style={{
            fontFamily: "var(--serif)",
            fontSize: 17,
            color: "var(--ink)",
            overflowWrap: "anywhere",
          }}
        >
          {part.value}
        </div>
        {part.note && (
          <div style={{ marginTop: 4, fontSize: 12, color: "var(--ink-faint)", lineHeight: 1.45 }}>
            {part.note}
          </div>
        )}
      </div>
      <div
        style={{
          padding: "4px 9px",
          border: "1px solid var(--rule)",
          borderRadius: 999,
          color: "var(--accent)",
          fontSize: 13,
          fontWeight: 600,
          whiteSpace: "nowrap",
        }}
      >
        {part.weight}
      </div>
    </div>
  );
}
