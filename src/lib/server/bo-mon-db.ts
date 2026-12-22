import { getDB, parseJsonColumns } from "@/lib/db/d1";
import { KNOWLEDGE_JSON_COLUMNS } from "@/lib/db/knowledge-json-columns";

export type Discipline = "hoangdao" | "thanso" | "caoly";

/** Một mục trong thư viện của ba bộ môn Hoàng Đạo, Thần số học, Cao Ly (content/bo_mon.jsonl). */
export interface BoMonEntry {
  key: string;
  discipline: Discipline;
  kind: string;
  title: string;
  essence: string;
  description: string;
  light_side: string | null;
  shadow_side: string | null;
  notes: Record<string, string> | null;
}
/** Khoá ngắn, bỏ tên bộ môn: "hanh_tinh/sun", "so/3", "canh/1". */
export type BoMonLibrary = Record<string, BoMonEntry>;

/** Lỗi D1 → thư viện rỗng: trang vẫn có phần tính. */
export async function loadBoMon(discipline: Discipline): Promise<BoMonLibrary> {
  try {
    const { results } = await getDB()
      .prepare("select key, discipline, kind, title, essence, description, light_side, shadow_side, notes from tuvi_bo_mon where discipline = ?1 order by rowid")
      .bind(discipline)
      .all<Record<string, unknown>>();
    return Object.fromEntries(results.map((r) => {
      const row = parseJsonColumns<BoMonEntry>(r, KNOWLEDGE_JSON_COLUMNS.tuvi_bo_mon);
      return [row.key.slice(discipline.length + 1), row];
    }));
  } catch (error) {
    console.warn(`[bo-mon-db] load failure: ${error instanceof Error ? error.message : String(error)}`);
    return {};
  }
}
