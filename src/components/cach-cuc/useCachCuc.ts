"use client";

import { useEffect, useState } from "react";
import type { PeriodInfo } from "@/lib/iztro-service";

export interface CachCucItem {
  name: string;
  label: string;
  category: string;
  tier: "kinh_dien" | "phu";
  cachType: "ky_cach" | "phan_vi_ky_cach" | "pha_cach" | "cach";
  /** Dữ kiện cụ thể theo lá số: vì sao thành cách (cung, sao tọa thủ / chiếu từ cung nào, độ sáng…). */
  evidence: string[];
  /** Một câu vì sao thuộc loại này (đắc cách / phản vi kỳ cách / phá cách / cách). */
  lyDoLoai: string | null;
  description: string;
  outcomeSummary: string | null;
  lightSide: string | null;
  shadowSide: string | null;
}

export interface SpecialPatternItem {
  id: string;
  name: string;
  evidence: string;
  evidenceLines?: string[];
  lyDoLoai?: string | null;
  tier?: "kinh_dien" | "phu";
  cachType?: CachCucItem["cachType"];
  layers: Partial<Record<string, { title: string; body: string }>> | null;
}

export interface PalaceCachCuc {
  branch: string;
  palaceName: string;
  cachCuc: CachCucItem[];
  specialPatterns: SpecialPatternItem[];
}

export const CACH_TYPE_LABEL: Record<CachCucItem["cachType"], string> = {
  ky_cach: "Đắc cách",
  phan_vi_ky_cach: "Phản vi kỳ cách",
  pha_cach: "Phá cách",
  cach: "Cách",
};

export const CACH_CUC_ANCHOR = "cach-cuc";

const cache = new Map<string, Promise<PalaceCachCuc[]>>();

function load(chartId: string, kind: string, refYear: number): Promise<PalaceCachCuc[]> {
  const key = `${chartId}|${kind}|${kind === "natal" ? "" : refYear}`;
  let p = cache.get(key);
  if (!p) {
    const qs = `periodKind=${encodeURIComponent(kind)}&refYear=${refYear}`;
    p = fetch(`/api/chart/${chartId}/cach-cuc?${qs}`)
      .then((r) => (r.ok ? (r.json() as Promise<{ palaces: PalaceCachCuc[] }>) : Promise.reject(new Error(String(r.status)))))
      .then((j) => j.palaces);
    p.catch(() => cache.delete(key));
    cache.set(key, p);
  }
  return p;
}

export type CachCucState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; byBranch: Map<string, PalaceCachCuc> };

/** Tải lười cách cục của cả lá số (một request, cache theo chart + giai đoạn). */
export function useCachCuc(chartId: string | null, period: PeriodInfo): CachCucState {
  const [state, setState] = useState<CachCucState>({ status: "loading" });
  const kind = period.kind;
  const refYear = period.refYear;
  useEffect(() => {
    if (!chartId) { setState({ status: "error" }); return; }
    let alive = true;
    setState({ status: "loading" });
    load(chartId, kind, refYear).then(
      (palaces) => { if (alive) setState({ status: "ready", byBranch: new Map(palaces.map((p) => [p.branch, p])) }); },
      () => { if (alive) setState({ status: "error" }); },
    );
    return () => { alive = false; };
  }, [chartId, kind, refYear]);
  return state;
}
