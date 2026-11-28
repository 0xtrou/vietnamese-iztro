import { getDB, parseJsonColumns } from "@/lib/db/d1";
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
    const row = await getDB()
      .prepare(
        `select ${PUBLIC_COLUMNS} from tuvi_can_xuong_interpretations
         where total_chi = ?1 and table_version = ?2 and approved_at is not null`,
      )
      .bind(totalChi, tableVersion)
      .first<Record<string, unknown>>();
    if (!row) return null;
    return parseJsonColumns<CanXuongPublicInterpretation>(row, ["themes"]);
  } catch (error) {
    console.warn(`[can-xuong-db] unexpected load failure: ${error instanceof Error ? error.message : String(error)}`);
    return null;
  }
}
