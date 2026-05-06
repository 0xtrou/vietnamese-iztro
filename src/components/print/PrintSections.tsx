"use client";

/**
 * Print sections — render từng phần của báo cáo đầy đủ.
 * Tất cả là pure render, data passed in via props.
 */

import { Markdown } from "@/components/Markdown";
import type { Astrolabe, PeriodInfo, MutagenKey } from "@/lib/iztro-service";
import type { ChartCenterInfo } from "@/lib/chart-center-info";
import type { PalaceKnowledgePack } from "@/lib/interpretation/knowledge-pack";
import type { DomainKnowledgePack, OverviewDomain } from "@/lib/interpretation/domain-pack";
import type { PeriodKnowledgePack } from "@/lib/interpretation/period-pack";
import type { KnowledgeIndex } from "@/lib/interpretation/knowledge-types";
import type { BirthInput } from "@/lib/iztro-service";
import { TIME_BRANCHES, mutagenToKey } from "@/lib/iztro-service";
import { DOMAIN_LABELS, DOMAIN_DESCRIPTIONS } from "@/lib/interpretation/domain-pack";

const BRIGHTNESS_SHORT: Record<string, string> = {
  "Miếu": "M", "Vượng": "V", "Đắc": "Đ", "Lợi": "L",
  "Bình": "B", "Hãm": "H", "Bất": "H", "Hạn": "Hạ",
};
const MUTAGEN_VI: Record<MutagenKey, string> = {
  loc: "Lộc", quyen: "Quyền", khoa: "Khoa", ki: "Kỵ",
};

// ──────────────────────────────────────────────────────────────────────────
// Cover

export function PrintCover({
  input,
  center,
}: {
  input: BirthInput;
  center: ChartCenterInfo | null;
}) {
  const timeLabel = TIME_BRANCHES[input.timeIndex]?.label ?? "";
  return (
    <section className="print-cover">
      <div className="title">{input.name}</div>
      <div className="subtitle">Lá số Tử Vi Đẩu Số · Báo cáo đầy đủ</div>
      <div className="meta">
        <div>{input.calendar === "solar" ? "Dương Lịch" : "Âm Lịch"}: <strong>{input.date}</strong></div>
        <div>Giờ sinh: <strong>{timeLabel}</strong></div>
        <div>Giới tính: <strong>{input.gender === "male" ? "Nam" : "Nữ"}</strong></div>
        {input.birthPlace && <div>Nơi sinh: {input.birthPlace}</div>}
        {center && (
          <>
            <div style={{ marginTop: "1.2em" }}>Năm Hoa Giáp: <strong>{center.hoaGiapYear}</strong></div>
            <div>{center.amDuongGioiTinh} {center.amDuongNghichLy ? "(Nghịch)" : "(Thuận)"}</div>
            <div>Mệnh nạp âm: <strong>{center.menhNapAm}</strong> ({center.menhNapAmElement})</div>
            <div>Cục: <strong>{center.cuc}</strong> · {center.menhCucRelation}</div>
          </>
        )}
      </div>
      <div style={{ position: "absolute", bottom: "20mm", fontSize: "9pt", color: "#5A554F", fontStyle: "italic" }}>
        iztro.solo.engineer · In: {new Date().toISOString().slice(0, 10)}
      </div>
    </section>
  );
}

// ──────────────────────────────────────────────────────────────────────────
// Foreword — triết lý

export function PrintForeword() {
  return (
    <section className="print-page-break">
      <h1>Lời mở</h1>
      <p>
        Lá số Tử Vi Đẩu Số trong báo cáo này được trình bày như <strong>tấm gương phản chiếu</strong>,
        không phải lời tiên đoán. Mỗi sao, mỗi cung, mỗi phi hóa là một lát cắt của cấu hình năng lượng
        bản mệnh — lát cắt nào cũng có chiều cát, chiều khảo, chiều phát, chiều nén.
      </p>
      <p>
        Báo cáo cố tình giữ ngôn ngữ <em>quan sát</em> thay vì <em>phán quyết</em>. Khi sách phú dùng
        chữ &quot;đại quý&quot;, &quot;đại hung&quot; — đây là dấu chỉ chiều mạnh của cấu hình, không phải
        nhãn số phận. Đọc một bản mệnh là đọc bản đồ tiềm năng + khảo nghiệm: đất nào thuận dòng, đất
        nào nén lại; chiều nào cần nuôi, chiều nào cần buông.
      </p>
      <p>
        Cấu trúc báo cáo:
      </p>
      <ul>
        <li><strong>Khung lá số</strong> — nạp âm, Mệnh-Cục, Thân vị, Mệnh chủ + Thân chủ</li>
        <li><strong>12 cung chi tiết</strong> — sao, độ sáng, phi hóa xuất/nhập, tam phương tứ chính</li>
        <li><strong>Bốn khía cạnh tổng hợp</strong> — Tâm linh, Xã hội, Sự nghiệp-Gia đình, Di sản</li>
        <li><strong>Đại hạn 8-10 vận</strong> + lưu niên hiện tại + tiểu hạn</li>
        <li><strong>Phụ lục</strong> — thuật ngữ, tinh diệu, độ sáng, phi hóa</li>
      </ul>
      <p>
        Đọc chậm. Mỗi cung là một lớp học. Mỗi phi hóa là một dòng chảy.
      </p>
    </section>
  );
}

// ──────────────────────────────────────────────────────────────────────────
// Birth + chart center info section

export function PrintChartFrame({
  input,
  center,
}: {
  input: BirthInput;
  center: ChartCenterInfo | null;
}) {
  if (!center) return null;
  const timeLabel = TIME_BRANCHES[input.timeIndex]?.label ?? "";
  return (
    <section className="print-page-break">
      <h1>Khung lá số</h1>
      <div className="print-key-value">
        <div className="k">Họ tên</div><div className="v">{input.name}</div>
        <div className="k">Ngày sinh</div><div className="v">{input.calendar === "solar" ? "DL" : "AL"} {input.date}</div>
        <div className="k">Giờ sinh</div><div className="v">{timeLabel}</div>
        <div className="k">Giới tính</div><div className="v">{input.gender === "male" ? "Nam" : "Nữ"}</div>
        {input.birthPlace && <><div className="k">Nơi sinh</div><div className="v">{input.birthPlace}</div></>}
      </div>

      <h2>Cốt khung</h2>
      <div className="print-key-value">
        <div className="k">Năm Hoa Giáp</div><div className="v"><strong>{center.hoaGiapYear}</strong></div>
        <div className="k">Âm Dương Giới Tính</div><div className="v">{center.amDuongGioiTinh} — {center.amDuongNghichLy ? "Nghịch lý" : "Thuận lý"}</div>
        <div className="k">Mệnh nạp âm</div><div className="v"><strong>{center.menhNapAm}</strong> (hành {center.menhNapAmElement})</div>
        <div className="k">Cục</div><div className="v"><strong>{center.cuc}</strong></div>
        <div className="k">Quan hệ Mệnh-Cục</div><div className="v">{center.menhCucRelation}</div>
        <div className="k">Vị trí Thân</div><div className="v">{center.thanCuMenh ? "Cư Mệnh — bản thể + hành trình đồng quy" : `Cư cung ${center.thanPalaceName} (chi ${center.bodyBranch}) — bản thể và hành trình tách hai vùng`}</div>
        <div className="k">Mệnh chủ</div><div className="v"><strong>{center.menhChu}</strong> — định khí gốc của linh hồn</div>
        <div className="k">Thân chủ</div><div className="v"><strong>{center.thanChu}</strong> — định khí của thân</div>
      </div>
    </section>
  );
}

// ──────────────────────────────────────────────────────────────────────────
// LLM synthesis block — render cached text or placeholder

export function PrintLLMBlock({
  title,
  text,
  loading,
}: {
  title: string;
  text: string | null;
  loading?: boolean;
}) {
  if (loading) {
    return (
      <div style={{ padding: "0.6em 0.9em", border: "1px dashed #C8B996", borderRadius: 4, color: "#5A554F", fontSize: "10pt", fontStyle: "italic", margin: "0.6em 0" }}>
        Đang tải luận giải đã lưu cho {title.toLowerCase()}…
      </div>
    );
  }
  if (!text) {
    return (
      <div style={{ padding: "0.6em 0.9em", border: "1px dashed #C8B996", borderRadius: 4, color: "#5A554F", fontSize: "10pt", fontStyle: "italic", margin: "0.6em 0" }}>
        ⚠ Chưa có luận giải LLM cho {title}. Vào màn hình tương ứng, bấm &quot;Luận giải&quot; để tạo + lưu cache, sau đó in lại để có nội dung.
      </div>
    );
  }
  return (
    <div className="print-no-break" style={{ margin: "0.6em 0", padding: "0.8em 1em", background: "#F8F2E1", borderRadius: 4, borderLeft: "3px solid #993C1D" }}>
      <div className="print-star-tier-label">Luận giải</div>
      <div style={{ fontSize: "10.5pt", lineHeight: 1.6 }}>
        <Markdown text={text} />
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────────────────────────────────
// Per-palace deep dive

export function PrintPalaceDeepDive({
  pack,
  llmText,
}: {
  pack: PalaceKnowledgePack;
  llmText: string | null;
}) {
  const out = pack.phiHoaOut;
  const inP = pack.phiHoaIn;
  return (
    <section className="print-page-break print-palace-section">
      <h1>{pack.palaceName}</h1>
      <div className="print-meta-row">
        <span><strong>Chi:</strong> {pack.branch}</span>
        <span><strong>Can:</strong> {pack.stem}</span>
        <span><strong>Giai đoạn:</strong> {pack.period.label}</span>
        {pack.natalPalaceName !== pack.palaceName && (
          <span><strong>Cung natal:</strong> {pack.natalPalaceName}</span>
        )}
      </div>

      {pack.palaceInfo && (
        <>
          <h2>Cung {pack.palaceName} là gì</h2>
          <p><strong>Bản chất:</strong> {pack.palaceInfo.essence}</p>
          <p><strong>Đời thường:</strong> {pack.palaceInfo.domain}</p>
          <p><strong>Tâm lý:</strong> {pack.palaceInfo.psychological}</p>
          <p><strong>Linh hồn:</strong> {pack.palaceInfo.spiritual}</p>
          {pack.palaceInfo.dimensions.length > 0 && (
            <p style={{ fontSize: "10pt", color: "#5A554F" }}>
              <strong>Các khía cạnh phủ:</strong>{" "}
              {pack.palaceInfo.dimensions.map((d, i) => (
                <span key={i}>{i > 0 && " · "}<strong style={{ color: "#1A1916" }}>{d.name}</strong>{d.note ? ` (${d.note})` : ""}</span>
              ))}
            </p>
          )}
        </>
      )}

      {pack.branchInfo && (
        <>
          <h2>Chi {pack.branch} đặt cung</h2>
          <p><strong>{pack.branchInfo.archetype}</strong> — {pack.branchInfo.tendencies}</p>
          <div className="print-key-value" style={{ fontSize: "10pt" }}>
            {pack.branchInfo.ngu_hanh && <><div className="k">Ngũ hành</div><div className="v">{pack.branchInfo.ngu_hanh}{pack.branchInfo.yang_yin ? ` (${pack.branchInfo.yang_yin})` : ""}</div></>}
            {pack.branchInfo.season && <><div className="k">Mùa</div><div className="v">{pack.branchInfo.season}</div></>}
            {pack.branchInfo.nhi_hop_partner && <><div className="k">Nhị hợp</div><div className="v">{pack.branchInfo.nhi_hop_partner} — {pack.branchInfo.nhi_hop_meaning}</div></>}
            {pack.branchInfo.luc_xung_partner && <><div className="k">Lục xung</div><div className="v">{pack.branchInfo.luc_xung_partner} — {pack.branchInfo.luc_xung_meaning}</div></>}
            {pack.branchInfo.luc_hai_partner && <><div className="k">Lục hại</div><div className="v">{pack.branchInfo.luc_hai_partner} — {pack.branchInfo.luc_hai_meaning}</div></>}
          </div>
        </>
      )}

      <h2>Sao trong cung</h2>
      <PrintStarsBlock pack={pack} />

      {out.length > 0 && (
        <>
          <h2>Phi hóa xuất</h2>
          {out.map((o, i) => (
            <div key={i} className={`print-phihoa-item ${o.isSelf ? "self" : "outgoing"}`}>
              <div className="print-phihoa-head">
                Hóa {MUTAGEN_VI[o.key]} ({o.starName}){" "}
                {o.isSelf ? "tự hóa" : o.targetPalace ? `→ cung ${o.targetPalace}` : "(không hiện)"}
              </div>
              <div className="print-phihoa-body">
                {o.isSelf && o.selfMeaning ? <Markdown text={o.selfMeaning} /> : null}
                {!o.isSelf && o.emitMeaning ? <Markdown text={o.emitMeaning} /> : null}
                {!o.emitMeaning && !o.selfMeaning && <em>(chưa có nội dung trong kho)</em>}
              </div>
            </div>
          ))}
        </>
      )}

      {inP.length > 0 && (
        <>
          <h2>Phi hóa nhập</h2>
          {inP.map((p, i) => (
            <div key={i} className="print-phihoa-item incoming">
              <div className="print-phihoa-head">
                Hóa {MUTAGEN_VI[p.key]} ({p.starName}) {p.sourcePalaceName ? `← từ cung ${p.sourcePalaceName}` : "(natal)"}
              </div>
              <div className="print-phihoa-body">
                {p.receiveMeaning ? <Markdown text={p.receiveMeaning} /> : <em>(chưa có nội dung)</em>}
              </div>
            </div>
          ))}
        </>
      )}

      <h2>Tam phương tứ chính</h2>
      {pack.related.map((r) => (
        <div key={r.role} style={{ marginBottom: "0.6em", fontSize: "10.5pt" }}>
          <strong>{r.role}:</strong> {r.palaceName} ({r.branch}) —{" "}
          {r.stars.length === 0 ? <em>không có sao</em> : r.stars.map((s, i) => (
            <span key={i}>{i > 0 && " · "}{s.name}{s.brightnessLabel ? ` (${BRIGHTNESS_SHORT[s.brightnessLabel] ?? s.brightnessLabel})` : ""}{s.mutagen ? `+${MUTAGEN_VI[s.mutagen]}` : ""}</span>
          ))}
        </div>
      ))}

      {pack.trietTuan.info.length > 0 && (
        <>
          <h2>Tuần · Triệt</h2>
          {pack.trietTuan.info.map((t, i) => (
            <div key={i} style={{ marginBottom: "0.5em", fontSize: "10.5pt" }}>
              <strong>{t.kind}</strong>{t.partnerBranch && ` — cặp với chi ${t.partnerBranch}`}
              {t.row && <>: <em>{t.row.archetype}</em> — {t.row.description}</>}
            </div>
          ))}
        </>
      )}

      <PrintLLMBlock title={`Cung ${pack.palaceName}`} text={llmText} />
    </section>
  );
}

function PrintStarsBlock({ pack }: { pack: PalaceKnowledgePack }) {
  return (
    <div className="print-stars-block">
      {pack.stars.major.length > 0 && (
        <div style={{ marginBottom: "0.5em" }}>
          <span className="print-star-tier-label">Chính tinh</span>
          {pack.stars.major.map((s, i) => (
            <div key={i} style={{ marginTop: "0.3em" }}>
              <strong>{s.name}</strong>
              {s.brightness && <span style={{ marginLeft: "0.4em", color: "#5A554F" }}>({s.brightness.vi_label})</span>}
              {s.natalMutagen && <span style={{ marginLeft: "0.4em", color: "#993C1D", fontWeight: 600 }}>+{MUTAGEN_VI[s.natalMutagen]}</span>}
              {s.info && <div style={{ fontSize: "10pt", color: "#1A1916" }}><em>{s.info.archetype}</em> — {s.info.description}</div>}
              {s.info?.light_side && <div style={{ fontSize: "9.5pt", color: "#3B6D11", marginTop: "0.2em" }}><strong>Mặt sáng:</strong> {s.info.light_side}</div>}
              {s.info?.shadow_side && <div style={{ fontSize: "9.5pt", color: "#A32D2D", marginTop: "0.2em" }}><strong>Mặt khuất:</strong> {s.info.shadow_side}</div>}
              {s.brightness?.meaning && <div style={{ fontSize: "9.5pt", color: "#5A554F", marginTop: "0.2em", fontStyle: "italic" }}>Độ sáng: {s.brightness.meaning}</div>}
            </div>
          ))}
        </div>
      )}
      {pack.stars.minor.length > 0 && (
        <div style={{ marginBottom: "0.5em" }}>
          <span className="print-star-tier-label">Phụ tinh</span>
          {pack.stars.minor.map((s, i) => (
            <span key={i} style={{ marginRight: "0.7em", fontSize: "10pt" }}>
              {i > 0 && "· "}
              <strong>{s.name}</strong>
              {s.brightnessLabel && ` (${BRIGHTNESS_SHORT[s.brightnessLabel] ?? s.brightnessLabel})`}
              {s.natalMutagen && ` +${MUTAGEN_VI[s.natalMutagen]}`}
              {s.info?.archetype && <span style={{ color: "#5A554F" }}> — {s.info.archetype}</span>}
            </span>
          ))}
        </div>
      )}
      {pack.stars.adjective.length > 0 && (
        <div style={{ fontSize: "9.5pt", color: "#5A554F" }}>
          <span className="print-star-tier-label">Thần sát · tạp diệu · vòng</span>
          {pack.stars.adjective.map((s, i) => (
            <span key={i}>{i > 0 && " · "}{s.name}{s.brightnessLabel ? ` (${BRIGHTNESS_SHORT[s.brightnessLabel] ?? s.brightnessLabel})` : ""}</span>
          ))}
        </div>
      )}
    </div>
  );
}

// ──────────────────────────────────────────────────────────────────────────
// Domain section

export function PrintDomainSection({
  domain,
  pack,
  llmText,
}: {
  domain: OverviewDomain;
  pack: DomainKnowledgePack;
  llmText: string | null;
}) {
  return (
    <section className="print-page-break">
      <h1>Khía cạnh: {DOMAIN_LABELS[domain]}</h1>
      <p style={{ fontStyle: "italic", color: "#5A554F" }}>{DOMAIN_DESCRIPTIONS[domain]}</p>

      <h2>Các cung trong khía cạnh</h2>
      <ul>
        {pack.palaces.map((p) => (
          <li key={p.palaceName}>
            <strong>{p.palaceName}</strong> ({p.branch}, can {p.stem}):{" "}
            {p.stars.major.length > 0 ? p.stars.major.map((s, i) => (
              <span key={i}>{i > 0 && ", "}{s.name}{s.brightness ? ` (${BRIGHTNESS_SHORT[s.brightness.vi_label] ?? s.brightness.vi_label})` : ""}{s.natalMutagen ? `+${MUTAGEN_VI[s.natalMutagen]}` : ""}</span>
            )) : <em>không có chính tinh</em>}
          </li>
        ))}
      </ul>

      {pack.internalFlows.length > 0 && (
        <>
          <h2>Phi hóa nội bộ trong khía cạnh</h2>
          <ul>
            {pack.internalFlows.map((f, i) => (
              <li key={i}>
                <strong>{f.fromPalace} → {f.toPalace}</strong>: Hóa {MUTAGEN_VI[f.key as MutagenKey] ?? f.key} ({f.starName})
              </li>
            ))}
          </ul>
        </>
      )}

      <PrintLLMBlock title={`Khía cạnh ${DOMAIN_LABELS[domain]}`} text={llmText} />
    </section>
  );
}

// ──────────────────────────────────────────────────────────────────────────
// Period section (đại hạn / lưu niên / tiểu hạn)

export function PrintPeriodSection({
  pack,
  title,
  llmText,
}: {
  pack: PeriodKnowledgePack;
  title: string;
  llmText: string | null;
}) {
  const shifted = pack.shiftedPalaces.filter((s) => s.shifted);
  return (
    <section className="print-page-break">
      <h1>{title}: {pack.label}</h1>
      <div className="print-meta-row">
        {pack.ageRange && <span><strong>Tuổi:</strong> {pack.ageRange[0]}-{pack.ageRange[1]}</span>}
        <span><strong>Năm tham chiếu:</strong> {pack.refYear}</span>
        {pack.periodStem && <span><strong>Thiên can giai đoạn:</strong> {pack.periodStem}</span>}
      </div>

      {pack.periodMingPalaceName && pack.periodMingBranch && (
        <>
          <h2>Mệnh giai đoạn</h2>
          <p>
            Cung Mệnh giai đoạn: <strong>{pack.periodMingPalaceName}</strong> (chi {pack.periodMingBranch}).
            {(() => {
              const at = pack.shiftedPalaces.find((s) => s.branch === pack.periodMingBranch);
              return at ? <> Vị trí natal tại đây là <strong>{at.natalName}</strong> — trong giai đoạn này khoác vai Mệnh.</> : null;
            })()}
          </p>
        </>
      )}

      {shifted.length > 0 && (
        <>
          <h2>Palace shifts (cung dịch chuyển)</h2>
          <ul style={{ fontSize: "10pt" }}>
            {shifted.map((s) => (
              <li key={s.branch}>
                Chi <strong>{s.branch}</strong>: natal {s.natalName} → giai đoạn <strong>{s.periodName}</strong>
              </li>
            ))}
          </ul>
        </>
      )}

      {pack.flyingMutagens.length > 0 && (
        <>
          <h2>4 Hóa phi tinh giai đoạn</h2>
          <ul>
            {pack.flyingMutagens.map((m, i) => (
              <li key={i}>
                <strong>Hóa {MUTAGEN_VI[m.key]}</strong> → {m.starName} → đáp xuống{" "}
                {m.periodPalaceName ? <strong>{m.periodPalaceName}</strong> : "(không hiện)"}
                {m.branch && ` (chi ${m.branch})`}
                {m.natalPalaceName && m.natalPalaceName !== m.periodPalaceName && (
                  <span style={{ color: "#5A554F" }}> [vị trí natal: {m.natalPalaceName}]</span>
                )}
              </li>
            ))}
          </ul>
        </>
      )}

      <PrintLLMBlock title={`${title} ${pack.label}`} text={llmText} />
    </section>
  );
}

// ──────────────────────────────────────────────────────────────────────────
// Glossary

export function PrintGlossary({ index }: { index: KnowledgeIndex }) {
  const stars = Array.from(index.starByName.values())
    .filter((s) => s.category === "major")
    .sort((a, b) => a.name.localeCompare(b.name, "vi"));
  const mutagens = Array.from(index.mutagenByKey.values());
  const brightness = Array.from(index.brightnessByKey.values()).sort((a, b) => (b.energy_level ?? 0) - (a.energy_level ?? 0));

  return (
    <section className="print-page-break">
      <h1>Phụ lục · Thuật ngữ</h1>

      <h2>14 chính tinh</h2>
      {stars.map((s) => (
        <div key={s.name} className="print-glossary-row">
          <div className="term">{s.name}</div>
          <div>
            <em>{s.archetype}</em>
            {s.description && <div style={{ marginTop: "0.2em" }}>{s.description}</div>}
            {s.light_side && <div style={{ marginTop: "0.2em", fontSize: "9.5pt", color: "#3B6D11" }}><strong>Mặt sáng:</strong> {s.light_side}</div>}
            {s.shadow_side && <div style={{ fontSize: "9.5pt", color: "#A32D2D" }}><strong>Mặt khuất:</strong> {s.shadow_side}</div>}
          </div>
        </div>
      ))}

      <h2>Tứ Hóa</h2>
      {mutagens.map((m) => (
        <div key={m.key} className="print-glossary-row">
          <div className="term">Hóa {m.vi_label}</div>
          <div>
            <em>{m.description}</em>
            {m.outgoing_meaning && <div style={{ marginTop: "0.2em" }}><strong>Phi xuất:</strong> {m.outgoing_meaning}</div>}
            {m.landing_meaning && <div><strong>Đáp xuống:</strong> {m.landing_meaning}</div>}
            {m.self_meaning && <div><strong>Tự hóa:</strong> {m.self_meaning}</div>}
          </div>
        </div>
      ))}

      <h2>Độ sáng (miếu — vượng — đắc — lợi — bình — hãm — hạn)</h2>
      {brightness.map((b) => (
        <div key={b.key} className="print-glossary-row">
          <div className="term">{b.vi_label}</div>
          <div>
            <em>{b.description}</em>
            {b.meaning && <div style={{ marginTop: "0.2em" }}>{b.meaning}</div>}
          </div>
        </div>
      ))}

      <h2>Thuật ngữ phái Việt</h2>
      <div className="print-glossary-row">
        <div className="term">Triệt</div>
        <div>Cánh cửa đột ngột đóng lại để mở hướng khác. Phái Việt đọc Triệt thành cặp 2 cung kề (Triệt Lộ + Không Vong).</div>
      </div>
      <div className="print-glossary-row">
        <div className="term">Tuần</div>
        <div>Giai đoạn lửng để chiêm nghiệm trước khi định hình. Phái Việt: Tuần ngăn 2 cung kề.</div>
      </div>
      <div className="print-glossary-row">
        <div className="term">Tam phương tứ chính</div>
        <div>Cấu hình 4 cung: cung tự + cung đối (cách 6) + 2 cung tam hợp (cách 4 và cách 8). Cát hung của 1 cung phải nhìn cả 4.</div>
      </div>
      <div className="print-glossary-row">
        <div className="term">Phi hóa</div>
        <div>4 Hóa Lộc/Quyền/Khoa/Kỵ &quot;bay&quot; từ thiên can cung mình tới các sao tương ứng trong lá số. Tạo dòng chảy năng lượng giữa các cung.</div>
      </div>
    </section>
  );
}
