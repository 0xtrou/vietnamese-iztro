import type { CSSProperties } from "react";
import { AppNav } from "./nav/AppNav";
import { Crumb, DetailBar, chartNavInfo } from "./detail/DetailBar";
import type { BirthInput } from "@/lib/iztro-service";
import type { CanXuongReading } from "@/lib/can-xuong-interpretation";
import "./can-xuong.css";

interface CanXuongScreenProps extends CanXuongReading {
  chartId: string;
  input: BirthInput;
  isOwner?: boolean;
}

export function CanXuongScreen({ chartId, input, isOwner = false, result, poem, interpretation }: CanXuongScreenProps) {
  const female = input.gender === "female";
  return (
    <div style={{ minHeight: "100vh", background: "var(--paper)" }}>
      <AppNav
        chart={chartNavInfo(chartId, input)}
        active="canxuong"
        isOwner={isOwner}
        input={input}
        subBar={<DetailBar backHref={`/chart/${chartId}`} trail={[<Crumb key="c" strong>Cân xương</Crumb>]} />}
      />

      <main className="screen-main cx">
        <section>
          <div className="cx-open">
            <h1>Cân xương được <span>{result.totalWeight}</span></h1>
            <p>
              Người xưa quy năm, tháng, ngày và giờ sinh âm lịch thành cân lượng rồi cộng lại, mỗi mức ứng với một bài ca bốn câu. Đọc để nhìn lại mình, không để xếp hạng hay đoán trước.
            </p>
          </div>
          <div className="cx-bar" aria-hidden="true">
            {result.parts.map((p) => <i key={p.key} style={{ flex: `${p.weightChi} 1 0` }} />)}
          </div>
          <dl className="cx-parts">
            {result.parts.map((p) => (
              <div key={p.key}>
                <dt>{p.label}</dt>
                <dd>{p.value} <b>{p.weight.replace(/^0 lượng | 0 chỉ$/, "")}</b></dd>
                {p.note && <dd className="cx-dim">{p.note}</dd>}
              </div>
            ))}
          </dl>
        </section>

        {poem && (
          <section className="cx-section cx-poem">
            <header>
              <h2>Bài ca {female ? "nữ" : "nam"}</h2>
              <p className="cx-dim">Mức {result.totalWeight}</p>
            </header>
            <ol>
              {poem.lines_han_viet.map((line, i) => (
                <li key={line} style={{ "--i": i } as CSSProperties}>
                  <span>{line}</span>
                  <span>{poem.lines_vi[i]}</span>
                </li>
              ))}
            </ol>
            <footer>
              <p>{poem.summary_vi}</p>
              <p className="cx-dim">
                Lời thơ cổ, giữ nguyên để đọc như tư liệu. Chuyện giàu nghèo, thọ yểu, vợ chồng trong bài là cách nghĩ của thời trước, không phải lời phán về người mang mức này.
              </p>
              {poem.variant_note && <p className="cx-dim">Dị bản: {poem.variant_note}</p>}
            </footer>
          </section>
        )}

        <section className="cx-section">
          <div className="cx-read">
            <div>
              <h2>Đọc cho hôm nay</h2>
              {interpretation && (
                <ul className="cx-tags" aria-label="Chủ đề">
                  {interpretation.themes.map((t) => <li key={t}>{t}</li>)}
                </ul>
              )}
              {interpretation && female && (
                <p className="cx-dim">Phần này viết theo lời ca phổ biến của mức {result.totalWeight}, vốn là bài nam, nên có chỗ khác bài nữ ở trên.</p>
              )}
            </div>
            <p className="cx-lead">{interpretation?.observation_text ?? result.summary}</p>
          </div>
          {interpretation && (
            <>
              <div className="cx-sides">
                <div><h3>Khi thuận</h3><p>{interpretation.light_side}</p></div>
                <div><h3>Khi nghịch</h3><p>{interpretation.shadow_side}</p></div>
              </div>
              <p className="cx-hint">{interpretation.observation_hint}</p>
            </>
          )}
        </section>

        <section className="cx-section cx-method">
          <h2>Cách tính</h2>
          <div>
            {result.caveats.map((c) => <p key={c}>{c}</p>)}
          </div>
        </section>
      </main>
    </div>
  );
}
