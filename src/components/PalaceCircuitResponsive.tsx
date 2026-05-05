"use client";

/**
 * Responsive shell: chọn desktop hoặc mobile layout cho PalaceCircuit
 * dựa vào viewport width.
 *
 * Breakpoint: <= 768px → mobile dedicated layout.
 */

import PalaceCircuit from "./PalaceCircuit";
import PalaceCircuitMobile from "./PalaceCircuitMobile";
import { useMediaQuery } from "@/lib/use-media-query";
import type { PalaceKnowledgePack } from "@/lib/interpretation/knowledge-pack";

export interface PalaceCircuitResponsiveProps {
  pack: PalaceKnowledgePack;
  onAnalyzeClick?: () => void;
  analyzeLoading?: boolean;
}

export default function PalaceCircuitResponsive(props: PalaceCircuitResponsiveProps) {
  const isMobile = useMediaQuery("(max-width: 768px)");
  if (isMobile) {
    return <PalaceCircuitMobile {...props} />;
  }
  return <PalaceCircuit {...props} />;
}
