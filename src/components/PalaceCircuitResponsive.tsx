"use client";

/**
 * Responsive shell: chọn desktop hoặc mobile layout cho PalaceCircuit
 * dựa vào viewport width.
 *
 * Breakpoint: <= 768px → mobile dedicated layout (có sticky bottom CTA).
 * Desktop: không render analyze button — sidebar của PalaceScreen render thay.
 */

import PalaceCircuit from "./PalaceCircuit";
import PalaceCircuitMobile from "./PalaceCircuitMobile";
import { useMediaQuery } from "@/lib/use-media-query";
import type { PalaceKnowledgePack } from "@/lib/interpretation/knowledge-pack";

export interface PalaceCircuitResponsiveProps {
  pack: PalaceKnowledgePack;
  /** Mobile-only: mở drawer Phase 2. Desktop dùng sidebar bên ngoài. */
  onAnalyzeClick?: () => void;
  analyzeLoading?: boolean;
}

export default function PalaceCircuitResponsive({
  pack,
  onAnalyzeClick,
  analyzeLoading,
}: PalaceCircuitResponsiveProps) {
  const isMobile = useMediaQuery("(max-width: 768px)");
  if (isMobile) {
    return (
      <PalaceCircuitMobile
        pack={pack}
        onAnalyzeClick={onAnalyzeClick}
        analyzeLoading={analyzeLoading}
      />
    );
  }
  return <PalaceCircuit pack={pack} />;
}
