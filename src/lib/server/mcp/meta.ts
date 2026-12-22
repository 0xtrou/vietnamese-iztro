/** Phiên bản + tham chiếu skill đi kèm mọi phản hồi MCP (ADR 0018). */
import { getDB } from "@/lib/db/d1";
import type { KnowledgeKind } from "./knowledge-lookup";
import { SKILLS, type SkillId } from "./skills";

export const SERVER_INFO = { name: "tuvi", title: "Story", version: "2.2.0" };

let library: { at: number; version: string } | null = null;
/** Phiên bản thư viện nằm cùng dữ liệu trong D1 (content:build ghi), không nằm trong code. null = chưa đọc được. */
export async function libraryVersion(): Promise<string | null> {
  if (library && Date.now() - library.at < 5 * 60_000) return library.version;
  try {
    const row = await getDB().prepare("select version from tuvi_library limit 1").first<{ version: string }>();
    if (!row) return null;
    library = { at: Date.now(), version: row.version };
    return row.version;
  } catch (error) {
    console.warn(`[mcp] library version: ${error instanceof Error ? error.message : String(error)}`);
    return null;
  }
}

export interface Page { offset: number; limit: number; hasMore: boolean; nextOffset?: number }

/** Điều một lần gọi tool để lại cho phần `story` ở cuối phản hồi. */
export interface Trace {
  chart?: { id: string; version: number | null };
  /** Hồ sơ đang đọc là của trẻ em: đưa skill tre-em lên đầu. */
  child?: boolean;
  page?: Page;
  skills?: SkillId[];
}

const ALL = Object.keys(SKILLS) as SkillId[];
const BY_KIND: Partial<Record<string, SkillId>> = { can_xuong: "can-xuong", hoang_dao: "hoang-dao", than_so: "than-so", cao_ly: "cao-ly" };
const BY_DISCIPLINE: Record<string, SkillId> = { hoangdao: "hoang-dao", thanso: "than-so", caoly: "cao-ly" };
export const skillOfKind = (kind: KnowledgeKind | string): SkillId => BY_KIND[kind] ?? "tu-vi";

function skillsFor(tool: string, args: Record<string, unknown>): SkillId[] {
  switch (tool) {
    case "list_charts": case "get_skill": case "search_knowledge": return ALL;
    case "get_timeline": case "get_period": return ["van-han", "tu-vi"];
    case "get_chart": case "get_palace": return args.periodKind && args.periodKind !== "natal" ? ["tu-vi", "van-han"] : ["tu-vi"];
    case "list_saved_readings": case "get_saved_reading": return ["tu-vi", "van-han"];
    case "get_can_xuong": return ["can-xuong"];
    case "get_discipline": { const id = BY_DISCIPLINE[String(args.discipline)]; return id ? [id] : ["hoang-dao", "than-so", "cao-ly"]; }
    case "lookup_knowledge": return [skillOfKind(String(args.kind))];
    default: return ["tu-vi"];
  }
}

export async function storyMeta(tool: string, args: Record<string, unknown>, trace: Trace) {
  return {
    server: SERVER_INFO.version,
    library: await libraryVersion(),
    ...(trace.chart && { chart: trace.chart }),
    ...(trace.page && { page: trace.page }),
    skills: [...new Set<SkillId>([...(trace.child ? ["tre-em" as const] : []), ...(trace.skills ?? skillsFor(tool, args))])].map((id) => ({ id, version: SKILLS[id].version, title: SKILLS[id].title, read: `get_skill id=${id}` })),
  };
}
