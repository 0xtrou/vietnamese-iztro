"use client";

import type { ChartCenterInfo } from "@/lib/chart-center-info";

interface Props {
  info: ChartCenterInfo;
  /** "compact" — gọn, dùng trong khung giữa chart grid (column layout).
   *  "wide" — rộng, dùng trong overview screen (row layout). */
  variant?: "compact" | "wide";
}

export function ChartCenterInfoCard({ info, variant = "compact" }: Props) {
  const isWide = variant === "wide";
  const Row = ({ label, value }: { label: string; value: React.ReactNode }) => (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: isWide ? "100px 1fr" : "70px 1fr",
        gap: 6,
        alignItems: "baseline",
      }}
    >
      <span
        style={{
          fontSize: 11,
          color: "var(--ink-faint)",
          letterSpacing: 0.4,
        }}
      >
        {label}
      </span>
      <span
        style={{
          fontSize: isWide ? 13 : 12,
          color: "var(--ink)",
          fontWeight: 500,
        }}
      >
        {value}
      </span>
    </div>
  );

  return (
    <div
      style={{
        fontSize: 12,
        color: "var(--ink-soft)",
        lineHeight: 1.6,
        display: "flex",
        flexDirection: "column",
        gap: 3,
      }}
    >
      <Row label="Năm sinh" value={info.hoaGiapYear} />
      <Row
        label="Âm Dương"
        value={
          <>
            {info.amDuongGioiTinh}
            {info.amDuongNghichLy && (
              <span
                style={{
                  color: "var(--ink-faint)",
                  fontWeight: 400,
                  fontStyle: "italic",
                }}
              >
                {" "}· nghịch lý
              </span>
            )}
          </>
        }
      />
      <Row
        label="Mệnh"
        value={`${info.menhNapAm} (${info.menhNapAmElement})`}
      />
      <Row
        label="Cục"
        value={
          <>
            {info.cuc}
            <div
              style={{
                fontSize: 11,
                color: "var(--ink-faint)",
                fontWeight: 400,
                fontStyle: "italic",
              }}
            >
              {info.menhCucRelation}
            </div>
            {info.thanCuMenh ? (
              <div
                style={{
                  fontSize: 11,
                  color: "var(--ink-faint)",
                  fontWeight: 400,
                  fontStyle: "italic",
                }}
              >
                Thân cư Mệnh
              </div>
            ) : info.thanPalaceName ? (
              <div
                style={{
                  fontSize: 11,
                  color: "var(--ink-faint)",
                  fontWeight: 400,
                  fontStyle: "italic",
                }}
              >
                Thân cư {info.thanPalaceName}
              </div>
            ) : null}
          </>
        }
      />
      <Row label="Mệnh chủ" value={info.menhChu} />
      <Row label="Thân chủ" value={info.thanChu} />
    </div>
  );
}
