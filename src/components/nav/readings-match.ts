import type { SavedReadingRef } from "@/lib/actions/readings";

/** Bộ lọc khớp một bản luận giải đã lưu với tầng + khung đang chọn. */
export interface ReadingFilter {
  layer: string;
  frame: string;
}

function base(refs: SavedReadingRef[], f: ReadingFilter, scope: string) {
  return refs.filter((r) => r.scope === scope && r.layer === f.layer && r.frame === f.frame);
}
const natal = (r: SavedReadingRef) => !!r.periodKey && r.periodKey.startsWith("natal:");

export function hasFrameReading(refs: SavedReadingRef[], f: ReadingFilter): boolean {
  return base(refs, f, "chart-frame-synthesis").some(natal);
}
export function hasDomainReading(refs: SavedReadingRef[], f: ReadingFilter, domain: string): boolean {
  return base(refs, f, "overview-synthesis").some((r) => r.domain === domain && natal(r));
}
export function hasPalaceReading(refs: SavedReadingRef[], f: ReadingFilter, branch: string): boolean {
  return base(refs, f, "palace-synthesis").some((r) => r.branch === branch && natal(r));
}
export function hasStarReading(refs: SavedReadingRef[], f: ReadingFilter, branch: string, star: string): boolean {
  return base(refs, f, "star").some((r) => r.branch === branch && r.domain === star && natal(r));
}
export function hasPeriodReading(refs: SavedReadingRef[], f: ReadingFilter, periodKey: string): boolean {
  return base(refs, f, "period-synthesis").some((r) => r.periodKey === periodKey);
}
export function countPeriodReadings(refs: SavedReadingRef[], f: ReadingFilter): number {
  return new Set(base(refs, f, "period-synthesis").map((r) => r.periodKey)).size;
}
export function countStarReadings(refs: SavedReadingRef[], f: ReadingFilter): number {
  return new Set(base(refs, f, "star").filter(natal).map((r) => `${r.branch}|${r.domain}`)).size;
}
