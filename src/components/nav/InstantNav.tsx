"use client";

/**
 * Header + đường dẫn THẬT trong lúc chờ trang mới (loading.tsx, khung chờ của shell lazy).
 *
 * Khi đã xem lá số này trong tab (AppNav đã ghi nhớ qua nav-cache), dựng lại AppNav và DetailBar từ URL:
 * tab đang mở, tên cung, giai đoạn (periodKind / refYear) — nên header đứng yên và đường dẫn đổi ngay lập tức,
 * chỉ phần nội dung còn shimmer. Chưa có gì để nhớ (mở trang lần đầu) thì trả null để skeleton cũ hiện như trước.
 */
import { useMemo } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { computeAstrolabe, resolvePeriod, type PeriodKind } from "@/lib/iztro-service";
import { PERIOD_KINDS } from "@/lib/period-kinds";
import { recallNav } from "@/lib/nav-cache";
import { AppNav, type AppNavTab } from "./AppNav";
import { FEATURES } from "./features";
import { Crumb, DetailBar, chartNavInfo, periodQuery } from "../detail/DetailBar";
import { PalaceDetailBar } from "../detail/PalaceDetailBar";

const SECTION_TAB: Record<string, AppNavTab> = {
  "": "map",
  "tong-quan": "home",
  palace: "palace",
  overview: "overview",
  "van-han": "vanhan",
  "can-xuong": "canxuong",
  "hoang-dao": "hoangdao",
  "than-so": "thanso",
  "cao-ly": "caoly",
  "cach-luan": "lens",
  "thong-tin": "info",
  "ket-noi": "connect",
  "nhat-ky": "journal",
};

/** Phân tích URL /dashboard/chart/<id>/<section>/<branch>; null nếu không phải trang lá số. */
export function parseChartPath(pathname: string | null): { chartId: string; section: string; branch: string | null } | null {
  const m = /^\/dashboard\/chart\/([^/]+)(?:\/([^/]+))?(?:\/([^/]+))?\/?$/.exec(pathname ?? "");
  if (!m) return null;
  return { chartId: m[1], section: m[2] ?? "", branch: m[3] ? decodeURIComponent(m[3]) : null };
}

/** Có header thật để vẽ ngay cho URL hiện tại không (khung chờ dùng để ẩn DetailBarSkeleton). */
export function useHasInstantNav(): boolean {
  const pathname = usePathname();
  const p = parseChartPath(pathname);
  return !!(p && recallNav(p.chartId) && p.section in SECTION_TAB);
}

export function InstantNav({ fallback = null }: { fallback?: React.ReactNode }) {
  const pathname = usePathname();
  const search = useSearchParams();
  const route = parseChartPath(pathname);
  const memo = route ? recallNav(route.chartId) : null;

  const astrolabe = useMemo(() => (memo ? computeAstrolabe(memo.input) : null), [memo]);
  const kindRaw = search?.get("periodKind") ?? "natal";
  const refYearRaw = search?.get("refYear");
  const period = useMemo(() => {
    if (!astrolabe) return null;
    const kind = (PERIOD_KINDS.includes(kindRaw as PeriodKind) ? kindRaw : "natal") as PeriodKind;
    const year = refYearRaw ? parseInt(refYearRaw) : new Date().getFullYear();
    const refDate = kind === "natal" ? new Date() : new Date(`${year}-06-15`);
    return resolvePeriod(astrolabe, kind, refDate);
  }, [astrolabe, kindRaw, refYearRaw]);

  if (!route || !memo || !astrolabe || !period || !(route.section in SECTION_TAB)) return <>{fallback}</>;

  const { chartId, section, branch } = route;
  const feature = FEATURES.find((f) => f.path === section);
  let subBar: React.ReactNode = undefined;
  if (section === "palace" && branch) {
    subBar = <PalaceDetailBar astrolabe={astrolabe} chartId={chartId} branch={branch} period={period} />;
  } else if (section === "overview") {
    subBar = (
      <DetailBar backHref={`/dashboard/chart/${chartId}${periodQuery(period)}`} period={period} trail={[<Crumb key="o" strong>Luận giải chung</Crumb>]} />
    );
  } else if (feature) {
    subBar = <DetailBar backHref={`/dashboard/chart/${chartId}/tong-quan`} backLabel="Tổng quan" trail={[<Crumb key="c" strong>{feature.label}</Crumb>]} />;
  }

  return (
    <AppNav
      chart={chartNavInfo(chartId, memo.input)}
      active={SECTION_TAB[section]}
      isOwner={memo.isOwner}
      input={memo.input}
      subBar={subBar}
    />
  );
}
