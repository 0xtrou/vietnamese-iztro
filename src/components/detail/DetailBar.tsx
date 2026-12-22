"use client";

/**
 * Dải phụ của các trang chi tiết (cung / luận giải chung / cân xương):
 * đường dẫn + chip giai đoạn + (tuỳ chọn) nút chuyển cung trước/sau.
 * Dùng làm `subBar` của <AppNav />.
 */
import type { ReactNode } from "react";
import Link from "next/link";
import type { BirthInput, PeriodInfo } from "@/lib/iztro-service";

export const BRANCH_RING = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];

/** "1988-3-2" → "2/3/1988". */
export const viDate = (iso: string) => iso.split("-").map(Number).reverse().join("/");

/** Thông tin lá số cho <AppNav chart=…/>. */
export function chartNavInfo(chartId: string, input: BirthInput) {
  const parts = [
    input.gender === "male" ? "Nam" : "Nữ",
    `${input.calendar === "solar" ? "DL" : "AL"} ${viDate(input.date)}`,
  ];
  return { id: chartId, name: input.name, subtitle: parts.join(" · ") };
}

/** Query giữ giai đoạn đang xem trên URL. */
export function periodQuery(period: PeriodInfo): string {
  const qs = new URLSearchParams();
  if (period.kind !== "natal") {
    qs.set("periodKind", period.kind);
    qs.set("refYear", String(period.refYear));
  }
  const s = qs.toString();
  return s ? `?${s}` : "";
}

/** Nhãn điều hướng ngắn ("← Lá số"): 1 dòng. */
const crumbBase = {
  whiteSpace: "nowrap" as const,
  overflow: "hidden",
  textOverflow: "ellipsis",
  minWidth: 0,
};

/** Mục đường dẫn chứa tên cung/sao: cho xuống dòng, không cắt. */
const crumbWrap = {
  whiteSpace: "normal" as const,
  overflowWrap: "anywhere" as const,
  minWidth: 0,
};

export function Crumb({ children, strong }: { children: ReactNode; strong?: boolean }) {
  return (
    <span
      style={{
        ...crumbWrap,
        flexShrink: strong ? 1 : 1,
        color: strong ? "var(--ink)" : "var(--ink-soft)",
        fontWeight: strong ? 600 : 400,
      }}
    >
      {children}
    </span>
  );
}

export function Sep() {
  return (
    <span aria-hidden style={{ color: "var(--ink-faint)", flexShrink: 0 }}>
      /
    </span>
  );
}

export function PeriodChip({ period }: { period: PeriodInfo }) {
  return (
    <span
      title="Giai đoạn đang xem"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: "4px 10px",
        borderRadius: 999,
        border: "1px solid var(--rule)",
        background: "var(--paper-raised)",
        color: "var(--ink-soft)",
        fontSize: 12,
        flexShrink: 0,
        maxWidth: "100%",
      }}
    >
      <span style={{ width: 6, height: 6, borderRadius: 999, background: "var(--accent)", flexShrink: 0 }} />
      {period.label}
      {period.kind !== "natal" ? ` · ${period.refYear}` : ""}
    </span>
  );
}

export function StepButton({
  href,
  label,
  dir,
}: {
  href: string;
  label: string;
  dir: "prev" | "next";
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      title={label}
      style={{
        width: 44,
        height: 44,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 10,
        border: "1px solid var(--rule)",
        background: "var(--paper-raised)",
        color: "var(--ink)",
        flexShrink: 0,
      }}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d={dir === "prev" ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"} />
      </svg>
    </Link>
  );
}

export function DetailBar({
  backHref,
  backLabel = "Lá số",
  trail,
  period,
  right,
}: {
  backHref: string;
  backLabel?: string;
  /** Các mục đường dẫn sau "← Lá số". */
  trail: ReactNode[];
  period?: PeriodInfo;
  right?: ReactNode;
}) {
  return (
    <div
      style={{
        borderBottom: "1px solid var(--rule-soft)",
        background: "var(--paper)",
      }}
    >
      <div
        style={{
          maxWidth: 1440,
          margin: "0 auto",
          padding: "8px var(--page-x)",
          display: "flex",
          alignItems: "center",
          gap: 10,
          fontSize: 13,
          minWidth: 0,
          flexWrap: "wrap",
        }}
      >
        <nav
          aria-label="Đường dẫn"
          style={{ display: "flex", alignItems: "center", flexWrap: "wrap", columnGap: 8, rowGap: 0, minWidth: 0, flex: "1 1 220px" }}
        >
          <Link
            href={backHref}
            style={{
              ...crumbBase,
              flexShrink: 0,
              display: "inline-flex",
              alignItems: "center",
              minHeight: 44,
              color: "var(--accent)",
              fontWeight: 500,
            }}
          >
            ← {backLabel}
          </Link>
          {trail.map((t, i) => (
            <span key={i} style={{ display: "contents" }}>
              <Sep />
              {t}
            </span>
          ))}
        </nav>
        {period && <PeriodChip period={period} />}
        {right}
      </div>
    </div>
  );
}
