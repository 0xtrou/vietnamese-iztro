"use client";

/**
 * Responsive shell: chọn desktop hoặc mobile layout cho PalaceCircuit
 * dựa vào viewport width.
 *
 * Breakpoint: <= 768px → mobile dedicated layout (tabs).
 * Synthesis panel render bên ngoài (trong sidebar PalaceScreen) — không còn drawer.
 */

import PalaceCircuit from "./PalaceCircuit";
import PalaceCircuitMobile from "./PalaceCircuitMobile";
import { useMediaQuery } from "@/lib/use-media-query";
import type { PalaceKnowledgePack } from "@/lib/interpretation/knowledge-pack";

export interface PalaceCircuitResponsiveProps {
  pack: PalaceKnowledgePack;
}

export default function PalaceCircuitResponsive({
  pack,
}: PalaceCircuitResponsiveProps) {
  const isMobile = useMediaQuery("(max-width: 768px)");
  if (isMobile) {
    return <PalaceCircuitMobile pack={pack} />;
  }
  return <PalaceCircuit pack={pack} />;
}
