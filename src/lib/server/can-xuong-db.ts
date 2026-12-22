import { getDB, parseJsonColumns } from "@/lib/db/d1";
import { KNOWLEDGE_JSON_COLUMNS } from "@/lib/db/knowledge-json-columns";
import { calculateCanXuongFromBirthInput } from "@/lib/can-xuong";
import type { BirthInput } from "@/lib/iztro-service";
import type { CanXuongPoem, CanXuongPublicInterpretation, CanXuongReading } from "@/lib/can-xuong-interpretation";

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

async function loadCanXuongInterpretation(totalChi: number, tableVersion: string): Promise<CanXuongPublicInterpretation | null> {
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

async function loadCanXuongPoem(totalChi: number, gender: CanXuongPoem["gender"]): Promise<CanXuongPoem | null> {
  try {
    const row = await getDB()
      .prepare("select total_chi, gender, lines_han_viet, lines_vi, summary_vi, variant_note from tuvi_can_xuong_poems where total_chi = ?1 and gender = ?2")
      .bind(totalChi, gender)
      .first<Record<string, unknown>>();
    return row ? parseJsonColumns<CanXuongPoem>(row, KNOWLEDGE_JSON_COLUMNS.tuvi_can_xuong_poems) : null;
  } catch (error) {
    console.warn(`[can-xuong-db] poem load failure: ${error instanceof Error ? error.message : String(error)}`);
    return null;
  }
}

/** Tính cân lượng + đọc bài ca theo giới tính + luận giải. Lỗi D1 → phần đó null, kết quả tính vẫn có. */
export async function loadCanXuongReading(input: BirthInput): Promise<CanXuongReading> {
  const result = calculateCanXuongFromBirthInput(input);
  const [interpretation, poem] = await Promise.all([
    loadCanXuongInterpretation(result.totalChi, result.version),
    loadCanXuongPoem(result.totalChi, input.gender),
  ]);
  return { result, poem, interpretation };
}
