import { COMBO_KINDS } from "@/lib/bo-mon-keys";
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
  /** Chỉ có khi lấy cả bộ môn (tra cứu); trang web không cần. */
  citations?: { book: string; year: number | null; url: string | null; chapter: string | null }[];
}
/** Khoá ngắn, bỏ tên bộ môn: "hanh_tinh/sun", "so/3", "canh/1". */
export type BoMonLibrary = Record<string, BoMonEntry>;

/**
 * `combos`: khoá ngắn của các mục ghép cần lấy (bo-mon-keys.ts); các mục chung luôn có, trừ khi `only` (hồ sơ trẻ em). Bỏ trống là lấy cả bộ môn.
 * Lỗi D1 → thư viện rỗng: trang vẫn có phần tính.
 */
export async function loadBoMon(discipline: Discipline, combos?: string[], only = false): Promise<BoMonLibrary> {
  try {
    const { results } = await getDB()
      .prepare(`select key, discipline, kind, title, essence, description, light_side, shadow_side, notes${combos ? "" : ", citations"} from tuvi_bo_mon where discipline = ?1
        and (?2 is null or key in (select value from json_each(?2)) or (?4 = 0 and kind not in (select value from json_each(?3)))) order by rowid`)
      .bind(discipline, combos ? JSON.stringify(combos.map((k) => `${discipline}/${k}`)) : null, JSON.stringify(COMBO_KINDS), only ? 1 : 0)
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
