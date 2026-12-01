"use client";

/**
 * "Khung lá số" ở ô trung tâm: khung lá số (giữ đủ nội dung ChartCenterInfoCard + Tứ Hóa phi tinh + Đang xem)
 * và link "Luận giải chung". mode "mini" cho điện thoại (ô giữa nhỏ) — bản đầy đủ nằm ở card dưới bản đồ.
 */
import type { CSSProperties } from "react";
import {
  MUTAGEN_LABELS,
  TIME_BRANCHES,
  type Astrolabe,
  type BirthInput,
  type PeriodInfo,
  type PhiHoaLanding,
} from "@/lib/iztro-service";
import { buildChartCenterInfo } from "@/lib/chart-center-info";
import { ChartCenterInfoCard } from "@/components/ChartCenterInfoCard";
import { HOA_VAR } from "@/lib/mien";
import { ChartComboTotal } from "@/components/cach-cuc/ChartComboTotal";
import { calculateCanXuongFromBirthInput } from "@/lib/can-xuong";
import { CAN_XUONG_CA, CAN_XUONG_NGHIA } from "@/lib/can-xuong-ca";
import { laiNhanCung } from "@/lib/lai-nhan";

const eyebrow: CSSProperties = {
  fontSize: 11, letterSpacing: 1.2, textTransform: "uppercase", color: "var(--ink-soft)", fontWeight: 600, marginBottom: 4,
};

function CompassGlyph({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" stroke="var(--ink-faint)" strokeWidth="1.3" aria-hidden="true">
      <circle cx="32" cy="32" r="28" />
      <circle cx="32" cy="32" r="20" strokeDasharray="2 3" />
      <path d="M32 4 L36 32 L32 60 L28 32 Z" />
      <path d="M4 32 L32 28 L60 32 L32 36 Z" />
    </svg>
  );
}

function CenterInfo({ astrolabe }: { astrolabe: Astrolabe }) {
  const info = buildChartCenterInfo(astrolabe);
  if (!info) {
    return (
      <div style={{ fontSize: 12, color: "var(--ink-soft)", lineHeight: 1.6 }}>
        <div>Mệnh cục: <strong style={{ color: "var(--ink)" }}>{astrolabe.fiveElementsClass}</strong></div>
        <div>
          Mệnh tại: <strong style={{ color: "var(--ink)" }}>{astrolabe.earthlyBranchOfSoulPalace}</strong>
          {" · "}Thân tại: <strong style={{ color: "var(--ink)" }}>{astrolabe.earthlyBranchOfBodyPalace}</strong>
        </div>
      </div>
    );
  }
  return <ChartCenterInfoCard info={info} variant="compact" />;
}

/** Cân xương (cân lượng + lời ca) và Lai Nhân cung — tham chiếu cổ truyền, không phải lời phán. */
function CanXuongLaiNhan({ astrolabe, input }: { astrolabe: Astrolabe; input: BirthInput }) {
  let weight: string | null = null;
  let band: string | null = null;
  let ca: string | null = null;
  let nghia: string | null = null;
  try {
    const r = calculateCanXuongFromBirthInput(input);
    const row = CAN_XUONG_CA[r.totalChi];
    weight = row?.weight ?? r.formatted;
    band = row?.band ?? null;
    ca = row?.ca ?? null;
    nghia = CAN_XUONG_NGHIA[r.totalChi] ?? null;
  } catch {
    /* ngày sinh ngoài bảng: bỏ qua */
  }
  const lai = laiNhanCung(astrolabe);
  if (!weight && !lai) return null;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 0 }}>
      {weight && (
        <div style={{ minWidth: 0 }}>
          <div style={eyebrow}>Cân xương</div>
          <div style={{ fontFamily: "var(--serif)", fontSize: 16, fontWeight: 500 }}>
            {weight}
            {band && <span style={{ fontFamily: "var(--sans)", fontSize: 12, color: "var(--ink-soft)", fontWeight: 400 }}> · {band}</span>}
          </div>
          {(nghia || ca) && (
            <div
              title={nghia && ca ? `Nguyên văn (Hán Việt): ${ca}` : undefined}
              style={{ marginTop: 3, fontSize: 12, fontStyle: "italic", color: "var(--ink-soft)", lineHeight: 1.5, overflowWrap: "anywhere" }}
            >
              Lời ca: {nghia ?? ca}
            </div>
          )}
        </div>
      )}
      {lai && (
        <div style={{ minWidth: 0 }}>
          <div style={eyebrow}>Lai Nhân cung</div>
          <div style={{ fontSize: 13, color: "var(--ink)" }}>
            <strong style={{ fontWeight: 600 }}>{lai.name}</strong> ({lai.branch})
            <span style={{ color: "var(--ink-soft)" }}> · can {lai.stem} trùng can năm sinh</span>
          </div>
        </div>
      )}
    </div>
  );
}

interface CompassProps {
  astrolabe: Astrolabe;
  input: BirthInput;
  period: PeriodInfo;
  phiHoa: PhiHoaLanding[];
  onOverview: () => void;
}

/** Nội dung đầy đủ — dùng trong ô giữa (desktop) và card "Khung lá số" (điện thoại). */
export function CompassFull({ astrolabe, input, period, phiHoa, onOverview }: CompassProps) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, minWidth: 0 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: "12px 22px" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 10, minWidth: 0 }}>
          <div style={{ display: "flex", gap: 10, alignItems: "center", minWidth: 0 }}>
            <span style={{ flexShrink: 0 }}><CompassGlyph size={40} /></span>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontFamily: "var(--serif)", fontSize: 19, fontWeight: 500, overflowWrap: "anywhere" }}>
                {input.name}
              </div>
              <div style={{ fontSize: 11.5, color: "var(--ink-soft)", marginTop: 2, lineHeight: 1.45 }}>
                {input.calendar === "solar" ? "DL" : "AL"} {input.date}
                {" · "}{TIME_BRANCHES[input.timeIndex]?.label ?? "Chưa rõ giờ sinh"}
                {" · "}{input.gender === "male" ? "Nam" : "Nữ"}
                {input.birthPlace && ` · ${input.birthPlace}`}
              </div>
            </div>
          </div>
          <CenterInfo astrolabe={astrolabe} />
          <CanXuongLaiNhan astrolabe={astrolabe} input={input} />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10, minWidth: 0 }}>
          <div>
            <div style={eyebrow}>Đang xem</div>
            <div style={{ fontFamily: "var(--serif)", fontSize: 16, fontWeight: 500 }}>{period.label}</div>
            {period.heavenlyStem && (
              <div style={{ fontSize: 12, color: "var(--ink-soft)", marginTop: 2 }}>Thiên can: {period.heavenlyStem}</div>
            )}
          </div>
          <div>
            <div style={eyebrow}>{period.kind === "natal" ? "Tứ Hóa Bản Mệnh" : "Phi Hóa"}</div>
            {phiHoa.length === 0 ? (
              <div style={{ fontSize: 12, color: "var(--ink-soft)" }}>(Không có hóa tinh ở vận hạn này)</div>
            ) : (
              <div style={{ display: "grid", gap: 5 }}>
                {phiHoa.map((ph, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, minWidth: 0 }}>
                    <span
                      style={{
                        flexShrink: 0, fontSize: 10, fontWeight: 600, minWidth: 40, textAlign: "center", padding: "1px 6px",
                        borderRadius: 999, color: HOA_VAR[ph.key], border: `1px solid ${HOA_VAR[ph.key]}`,
                      }}
                    >
                      {MUTAGEN_LABELS[ph.key]}
                    </span>
                    <span style={{ minWidth: 0, overflowWrap: "anywhere" }}>
                      <strong>{ph.starName}</strong>
                      {ph.palaceName && <span style={{ color: "var(--ink-soft)" }}> · {ph.palaceName}</span>}
                    </span>
                  </div>
                ))}
              </div>
            )}
            {period.kind !== "natal" && (
              <div style={{ marginTop: 6, fontSize: 11, fontStyle: "italic", color: "var(--ink-soft)", lineHeight: 1.5 }}>
                Bốn hóa từ thiên can {period.heavenlyStem} của vận hạn này nhập về vị trí các sao tương ứng.
              </div>
            )}
          </div>
        </div>
      </div>
      <ChartComboTotal astrolabe={astrolabe} period={period} />
      <div>
        <button
          type="button"
          onClick={onOverview}
          style={{
            minHeight: 44, padding: "0 16px", borderRadius: 8, border: "1px solid var(--accent)", background: "transparent",
            color: "var(--accent)", fontFamily: "var(--sans)", fontSize: 13, fontWeight: 500, cursor: "pointer", whiteSpace: "nowrap",
          }}
        >
          Luận giải chung
        </button>
      </div>
    </div>
  );
}

/** Ô giữa — desktop: bản đầy đủ (ô tự cao theo nội dung). */
export function CompassCell({ astrolabe, input, period, phiHoa, onOverview, mini }: CompassProps & { mini: boolean }) {
  const base: CSSProperties = {
    gridRow: "2 / span 2", gridColumn: "2 / span 2", border: "1px solid var(--rule)", borderRadius: 12,
    background: "var(--paper-raised)", boxSizing: "border-box", minWidth: 0, minHeight: 0, position: "relative", zIndex: 2,
  };
  if (mini) {
    return (
      <div style={{ ...base, padding: 8, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 3, textAlign: "center" }}>
        <CompassGlyph size={30} />
        <div style={{ fontFamily: "var(--serif)", fontSize: 14, fontWeight: 500, maxWidth: "100%", overflowWrap: "anywhere" }}>
          {input.name}
        </div>
        <div style={{ fontSize: 11, color: "var(--ink-soft)", maxWidth: "100%", overflowWrap: "anywhere" }}>
          {String(astrolabe.fiveElementsClass)}
        </div>
        <div style={{ fontSize: 11.5, fontWeight: 500, maxWidth: "100%", overflowWrap: "anywhere" }}>
          {period.label}
        </div>
        <ChartComboTotal astrolabe={astrolabe} period={period} size="tiny" />
        <button
          type="button"
          onClick={onOverview}
          style={{
            minHeight: 44, padding: "0 10px", borderRadius: 8, border: "none", background: "transparent",
            color: "var(--accent)", fontFamily: "var(--sans)", fontSize: 12, fontWeight: 500, cursor: "pointer", whiteSpace: "nowrap",
            textDecoration: "underline", textUnderlineOffset: 3,
          }}
        >
          Luận giải chung
        </button>
      </div>
    );
  }
  return (
    <div style={{ ...base, padding: "16px 20px", }}>
      <CompassFull astrolabe={astrolabe} input={input} period={period} phiHoa={phiHoa} onOverview={onOverview} />
    </div>
  );
}
