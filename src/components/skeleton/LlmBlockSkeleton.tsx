import { Skel } from "./Skel";

/**
 * Khối luận giải LLM đang tải / đang dò cache: vài dòng chữ shimmer, cùng nhịp dòng (line-height 1.7, 14px)
 * với `.prose-llm` để khi chữ thật hiện ra không nhảy bố cục.
 * Dùng trong PalaceScreen (SynthesisPanel), OverviewScreen (DomainPhase2 / ChartFrameSynthesis), PeriodCards.
 */
const WIDTHS = ["100%", "96%", "100%", "88%", "100%", "62%"];

export function LlmBlockSkeleton({ lines = 6, label }: { lines?: number; label?: string }) {
  const n = Math.max(1, Math.min(lines, 12));
  return (
    <div role="status" aria-busy="true" aria-label={label ?? "Đang tải luận giải"} data-llm-skeleton>
      {Array.from({ length: n }).map((_, i) => (
        // Mỗi dòng cao đúng 1 dòng prose (14px × 1.7 ≈ 24px), thanh shimmer 12px nằm giữa.
        <div key={i} style={{ height: 24, display: "flex", alignItems: "center", marginBottom: i === n - 1 ? 0 : i === 3 ? 12 : 0 }}>
          <Skel w={i === n - 1 ? "62%" : WIDTHS[i % WIDTHS.length]} h={12} r={4} />
        </div>
      ))}
    </div>
  );
}
