import { adminClient } from "@/lib/supabase/admin";
import type { CanXuongPublicInterpretation } from "@/lib/can-xuong-interpretation";

const PUBLIC_COLUMNS = [
  "total_chi",
  "weight_label_vi",
  "weight_label_zh",
  "liang_decimal",
  "band",
  "band_label_vi",
  "themes",
  "observation_text",
  "light_side",
  "shadow_side",
  "observation_hint",
  "safety_note",
  "table_version",
  "content_version",
].join(", ");

export async function loadCanXuongInterpretation(totalChi: number, tableVersion: string): Promise<CanXuongPublicInterpretation | null> {
  try {
    const { data, error } = await adminClient()
      .from("tuvi_can_xuong_interpretations")
      .select(PUBLIC_COLUMNS)
      .eq("total_chi", totalChi)
      .eq("table_version", tableVersion)
      .not("approved_at", "is", null)
      .maybeSingle();

    if (error) {
      console.warn(`[can-xuong-db] load failed: ${error.message}`);
      return null;
    }
    if (!data) return null;
    return data as unknown as CanXuongPublicInterpretation;
  } catch (error) {
    console.warn(`[can-xuong-db] unexpected load failure: ${error instanceof Error ? error.message : String(error)}`);
    return null;
  }
}
