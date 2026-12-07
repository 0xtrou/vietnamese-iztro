"use client";

import { useEffect, useState } from "react";
import type { Astrolabe, PeriodInfo } from "@/lib/iztro-service";
import type { CachCucItem, PalaceCachCuc } from "@/lib/cach-cuc-compute";
import type { CachCucMatch } from "@/lib/cach-cuc-types";
import { withBase } from "@/lib/base-path";

export type { CachCucItem, SpecialPatternItem, PalaceCachCuc } from "@/lib/cach-cuc-compute";

export const CACH_TYPE_LABEL: Record<CachCucItem["cachType"], string> = {
  ky_cach: "Đắc cách",
  phan_vi_ky_cach: "Phản vi kỳ cách",
  pha_cach: "Phá cách",
  dac_cach_bi_pha: "Đắc cách hạn chế",
  dac_biet: "Cách đặc biệt",
  cach: "Cách",
};

export const CACH_CUC_ANCHOR = "cach-cuc";

/**
 * Cách cục tính NGAY TRONG TRÌNH DUYỆT (trình duyệt đã có astrolabe): tải một tệp luật tĩnh
 * public/data/cach-cuc.<KNOWLEDGE_VERSION>.json (CDN, không tốn CPU Worker) rồi khớp bằng engine thuần.
 * Cùng đường tính với route /api/chart/<id>/cach-cuc (src/lib/cach-cuc-compute.ts).
 */
let rulesPromise: Promise<CachCucMatch[]> | null = null;

function loadRules(): Promise<CachCucMatch[]> {
  if (!rulesPromise) {
    const ver = process.env.NEXT_PUBLIC_KNOWLEDGE_VERSION ?? "";
    rulesPromise = fetch(withBase(`/data/cach-cuc.${ver}.json`))
      .then((r) => (r.ok ? (r.json() as Promise<CachCucMatch[]>) : Promise.reject(new Error(String(r.status)))))
      .catch((e) => { rulesPromise = null; throw e; });
  }
  return rulesPromise;
}

const cache = new WeakMap<object, Map<string, Promise<PalaceCachCuc[]>>>();

function load(astrolabe: Astrolabe, period: PeriodInfo): Promise<PalaceCachCuc[]> {
  let perChart = cache.get(astrolabe);
  if (!perChart) { perChart = new Map(); cache.set(astrolabe, perChart); }
  const key = `${period.kind}|${period.kind === "natal" ? "" : period.refYear}`;
  let p = perChart.get(key);
  if (!p) {
    p = Promise.all([loadRules(), import("@/lib/cach-cuc-compute")]).then(([rules, m]) => m.computeChartCachCuc(astrolabe, period, rules));
    p.catch(() => perChart!.delete(key));
    perChart.set(key, p);
  }
  return p;
}

export type CachCucState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; byBranch: Map<string, PalaceCachCuc> };

/** Cách cục của cả lá số (tính phía client, cache theo astrolabe + giai đoạn). */
export function useCachCuc(astrolabe: Astrolabe | null, period: PeriodInfo): CachCucState {
  const [state, setState] = useState<CachCucState>({ status: "loading" });
  const kind = period.kind;
  const refYear = period.refYear;
  useEffect(() => {
    if (!astrolabe) { setState({ status: "error" }); return; }
    let alive = true;
    setState({ status: "loading" });
    load(astrolabe, period).then(
      (palaces) => { if (alive) setState({ status: "ready", byBranch: new Map(palaces.map((p) => [p.branch, p])) }); },
      () => { if (alive) setState({ status: "error" }); },
    );
    return () => { alive = false; };
    // period đổi theo kind/refYear; các trường khác của period suy ra từ hai trường này
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [astrolabe, kind, refYear]);
  return state;
}
