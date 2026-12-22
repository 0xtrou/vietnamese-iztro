"use client";

/**
 * Đường dẫn của trang cung ("← Lá số / Nhóm … / Cung · Can Chi" + chip giai đoạn + nút cung trước / sau).
 * Dùng chung cho PalaceScreen và khung chờ khi chuyển trang (InstantNav), nên hai bên hiện giống hệt nhau.
 */
import Link from "next/link";
import type { Astrolabe, PeriodInfo } from "@/lib/iztro-service";
import { MIEN_LABEL, mienOf } from "@/lib/mien";
import { BRANCH_RING, Crumb, DetailBar, StepButton, periodQuery } from "./DetailBar";

export function PalaceDetailBar({
  astrolabe,
  chartId,
  branch,
  period,
  stepsOnly,
}: {
  astrolabe: Astrolabe;
  chartId: string;
  branch: string;
  period: PeriodInfo;
  /** Chỉ hai nút cung trước / sau kèm tên (ngăn trái của khung đọc sách). */
  stepsOnly?: boolean;
}) {
  const palace = astrolabe.palaces.find((p) => p.earthlyBranch === branch);
  const q = periodQuery(period);
  const mien = palace ? mienOf(palace.name) : null;
  const bi = BRANCH_RING.indexOf(branch);
  const prevBranch = bi >= 0 ? BRANCH_RING[(bi + 11) % 12] : null;
  const nextBranch = bi >= 0 ? BRANCH_RING[(bi + 1) % 12] : null;
  const palaceHref = (b: string) => `/dashboard/chart/${chartId}/palace/${encodeURIComponent(b)}${q}`;
  const nameAt = (b: string) => astrolabe.palaces.find((p) => p.earthlyBranch === b)?.name ?? b;

  if (stepsOnly) {
    return prevBranch && nextBranch ? (
      <div className="nav-drawer-steps">
        <Link href={palaceHref(prevBranch)} aria-label={`Cung trước: ${nameAt(prevBranch)}`}><span aria-hidden>‹</span>{nameAt(prevBranch)}</Link>
        <Link href={palaceHref(nextBranch)} aria-label={`Cung sau: ${nameAt(nextBranch)}`}>{nameAt(nextBranch)}<span aria-hidden>›</span></Link>
      </div>
    ) : null;
  }

  return (
    <DetailBar
      backHref={`/dashboard/chart/${chartId}${q}`}
      period={period}
      trail={[
        mien ? <Crumb key="m">Nhóm {MIEN_LABEL[mien]}</Crumb> : null,
        palace ? (
          <Crumb key="p" strong>
            {palace.name}
            {" · "}
            {palace.heavenlyStem} {palace.earthlyBranch}
          </Crumb>
        ) : (
          <Crumb key="p" strong>{branch}</Crumb>
        ),
      ].filter(Boolean)}
      right={
        prevBranch && nextBranch ? (
          <span style={{ display: "inline-flex", gap: 6, flexShrink: 0 }}>
            <StepButton dir="prev" href={palaceHref(prevBranch)} label={`Cung trước: ${nameAt(prevBranch)}`} />
            <StepButton dir="next" href={palaceHref(nextBranch)} label={`Cung sau: ${nameAt(nextBranch)}`} />
          </span>
        ) : undefined
      }
    />
  );
}
