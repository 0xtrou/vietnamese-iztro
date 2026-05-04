"use client";

import { useRouter } from "next/navigation";
import { ScienceScreen } from "@/components/ScienceScreen";

export default function SciencePage() {
  const router = useRouter();
  return <ScienceScreen onBack={() => router.back()} />;
}
