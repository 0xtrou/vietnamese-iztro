"use client";

import Link from "next/link";
/** Rút gọn cho panel Luận cung: essence của sao + nhãn bộ tam hợp + link "Xem đủ" tới #trang-sinh của trang cung. */
import { useMemo } from "react";
import type { Astrolabe, PeriodInfo } from "@/lib/iztro-service";
import { useKnowledge } from "@/lib/knowledge-context";
import { Skel, SkelRegion } from "@/components/skeleton/Skel";
import { periodQuery } from "@/components/detail/DetailBar";
import { TRANG_SINH_TRIADS, trangSinhAt } from "@/lib/trang-sinh";
import { TS_ANCHOR, palaceHrefOf, starRowOf } from "./shared";

export function TrangSinhCompact({
  astrolabe, branch, period, chartId,
}: { astrolabe: Astrolabe; branch: string; period: PeriodInfo; chartId: string | null }) {
  const { status, index } = useKnowledge();
  const t = useMemo(() => trangSinhAt(astrolabe, branch), [astrolabe, branch]);
  if (!t) return null;
  const row = starRowOf(index, t.stage);
  const loading = status === "loading" || status === "idle";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 13, minWidth: 0 }}>
      <div style={{ fontFamily: "var(--serif)", fontSize: 17, fontWeight: 500 }}>
        {t.stage}
        <span style={{ fontSize: 12, color: "var(--ink-soft)", fontWeight: 400 }}> · bộ tam hợp {TRANG_SINH_TRIADS[t.triad].label}</span>
      </div>
      {loading ? (
        <SkelRegion label="Đang tải luận giải sao vòng Tràng Sinh"><Skel h={36} /></SkelRegion>
      ) : row?.essence ? (
        <div style={{ color: "var(--ink)", lineHeight: 1.55 }}>{row.essence}</div>
      ) : null}
      {chartId && (
        <Link href={palaceHrefOf(chartId, branch, periodQuery(period), TS_ANCHOR)} style={{ color: "var(--accent)", fontSize: 13, minHeight: 32, display: "inline-flex", alignItems: "center", alignSelf: "flex-start" }}>
          Xem đủ
        </Link>
      )}
    </div>
  );
}
