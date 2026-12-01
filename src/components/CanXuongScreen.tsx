import { AppNav } from "./nav/AppNav";
import { Crumb, DetailBar, chartNavInfo } from "./detail/DetailBar";
import type { BirthInput } from "@/lib/iztro-service";

import type { CanXuongPart, CanXuongResult } from "@/lib/can-xuong";
import type { CanXuongPublicInterpretation } from "@/lib/can-xuong-interpretation";

interface CanXuongScreenProps {
  chartId: string;
  input: BirthInput;
  isOwner?: boolean;
  result: CanXuongResult;
  interpretation?: CanXuongPublicInterpretation | null;
}

export function CanXuongScreen({ chartId, input, isOwner = false, result, interpretation }: CanXuongScreenProps) {
  const summary =
    interpretation?.observation_text ??
    result.summary ??
    "Cân lượng chỉ là tham chiếu dân gian về nhịp sống, sức chịu áp lực và cách dùng nguồn lực. Không dùng kết quả này để xếp hạng con người, đoán vận hạn hoặc thay bạn ra quyết định.";

  return (
    <div style={{ minHeight: "100vh", background: "var(--paper)" }}>
      <AppNav
        chart={chartNavInfo(chartId, input)}
        active="canxuong"
        isOwner={isOwner}
        input={input}
        subBar={
          <DetailBar
            backHref={`/chart/${chartId}`}
            trail={[<Crumb key="c" strong>Cân xương</Crumb>]}
          />
        }
      />

      <main className="screen-main" style={{ maxWidth: 820 }}>
        <section
          style={{
            padding: "18px 20px",
            background: "var(--mien-noitam)",
            border: "1px solid var(--rule-soft)",
            borderRadius: 14,
            marginBottom: 18,
          }}
        >
          <div className="label-eyebrow" style={{ marginBottom: 8 }}>
            Cách luận dân gian
          </div>
          <h1 className="h1-screen" style={{ fontFamily: "var(--serif)", fontWeight: 500 }}>
            Cân xương, cân lượng
          </h1>
          <p
            style={{
              margin: "14px 0 0",
              fontSize: 15,
              lineHeight: 1.65,
              color: "var(--ink-2)",
            }}
          >
            Cân xương quy đổi năm, tháng, ngày và giờ sinh âm lịch thành <strong>cân lượng</strong> theo bảng dân gian. Ứng dụng chỉ dùng kết quả này như một gợi ý quan sát về nhịp sống và cách dùng nguồn lực, không để xếp hạng con người hay khẳng định tương lai.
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
            <div className="label-eyebrow">Tổng cân lượng tham chiếu</div>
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
                Tổng cân lượng theo bảng Cân xương, dùng để đọc phần tham chiếu dân gian tương ứng.
              </div>
            </div>
          </section>

          <section className="card" style={{ padding: "16px 18px" }}>
            <header style={{ marginBottom: 12 }}>
              <div className="label-eyebrow" style={{ marginBottom: 4 }}>
                Các phần được cộng
              </div>
              <h2
                className="h2-screen"
                style={{ fontFamily: "var(--serif)", fontSize: "clamp(20px, 5vw, 26px)" }}
              >
                Cách cộng cân lượng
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
              Gợi ý quan sát tham chiếu
            </div>
            {interpretation && (
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
                <span style={tagStyle("var(--accent)")}>{interpretation.band_label_vi}</span>
                {interpretation.themes.map((theme) => (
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
              <div className="label-eyebrow">Thuận và nghịch</div>
              <SideNote title="Thuận" text={interpretation.light_side} />
              <SideNote title="Nghịch" text={interpretation.shadow_side} />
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
                <strong style={{ color: "var(--ink)", fontWeight: 600 }}>Gợi ý quan sát: </strong>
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
              Cách tính tham chiếu:
            </strong>{" "}
            Tra theo năm, tháng, ngày và giờ sinh âm lịch trong bảng Cân xương phổ thông. Phiên bản bảng được ghi nhận nội bộ để đối chiếu khi cần. Nếu bạn nhập ngày dương lịch, hệ thống quy đổi sang âm lịch trước khi tra. Kết quả chỉ là tham chiếu dân gian, không phải thước đo phẩm chất hay vận hạn.
            {result.caveats.length > 0 && (
              <ul style={{ margin: "8px 0 0", padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 4 }}>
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
    <div className="surface" style={{ padding: "12px 14px", borderRadius: 10 }}>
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
        borderRadius: 10,
        background: "var(--paper)",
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
