/**
 * lookup_knowledge — tra cứu kiến thức tĩnh (sao / cung / Tứ Hóa / độ sáng / chi / cách cục / vòng Tràng Sinh / Thân cư / Lai Nhân cung / Cân xương / Hoàng Đạo / Thần số học / Cao Ly) từ D1.
 * search_knowledge — tìm toàn văn (không dấu, nhiều từ, xếp hạng, trích đoạn) trên cùng các mục đó. Chỉ đọc.
 * Kho nhỏ (vài trăm mục) và đã cache trong isolate → tìm trong bộ nhớ, không cần bảng FTS.
 */

import { getDB, parseJsonColumns } from "@/lib/db/d1";
import { KNOWLEDGE_JSON_COLUMNS } from "@/lib/db/knowledge-json-columns";
import type { CanXuongPoem, CanXuongPublicInterpretation } from "@/lib/can-xuong-interpretation";
import { loadBoMon, type Discipline } from "@/lib/server/bo-mon-db";
import { loadKnowledgeDump } from "@/lib/server/knowledge-db";
import { PALACE_GROUPS, TRANG_SINH_TRIADS, type PalaceGroupKey, type TrangSinhTriadKey } from "@/lib/trang-sinh";

export const KNOWLEDGE_KINDS = ["star", "palace", "mutagen", "brightness", "branch", "cach_cuc", "trang_sinh", "than_cu", "lai_nhan", "can_xuong", "hoang_dao", "than_so", "cao_ly"] as const;
export type KnowledgeKind = (typeof KNOWLEDGE_KINDS)[number];

export function fold(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "d").toLowerCase().trim();
}

/** Tách từ sau khi bỏ dấu; "_" "|" "–" … đều là ranh giới. */
export function tokens(s: string): string[] {
  return fold(s).split(/[^a-z0-9]+/).filter(Boolean);
}

/** Trùng đúng tên thì lấy hết; không có thì tên chứa truy vấn, rồi tới tên có đủ mọi từ. */
function pick<T>(rows: T[], name: string, keys: (r: T) => string[]): { rows: T[]; exact: boolean } {
  const q = fold(name);
  const exact = rows.filter((r) => keys(r).some((k) => fold(k) === q));
  if (exact.length) return { rows: exact, exact: true };
  const sub = rows.filter((r) => keys(r).some((k) => fold(k).includes(q)));
  if (sub.length) return { rows: sub, exact: false };
  // Dự phòng: mọi từ của truy vấn đều có trong tên (không cần đúng thứ tự / liền nhau), vd "phu tuong" → "Phủ Tướng triều viên".
  const qt = tokens(name);
  if (!qt.length) return { rows: [], exact: false };
  return { rows: rows.filter((r) => keys(r).some((k) => { const kt = tokens(k); return qt.every((t) => kt.includes(t)); })), exact: false };
}

function md(title: string, fields: Record<string, unknown>): string {
  const lines = [`## ${title}`];
  for (const [k, v] of Object.entries(fields)) {
    if (v === null || v === undefined || v === "" || (Array.isArray(v) && v.length === 0)) continue;
    if (typeof v === "object" && !Array.isArray(v)) {
      lines.push(`- ${k}:`);
      for (const [kk, vv] of Object.entries(v as Record<string, unknown>)) lines.push(`  - ${kk}: ${String(vv)}`);
    } else lines.push(`- ${k}: ${Array.isArray(v) ? v.map((x) => (typeof x === "object" ? JSON.stringify(x) : String(x))).join("; ") : String(v)}`);
  }
  return lines.join("\n");
}

interface CachCucRow {
  name: string; vi_label: string; category: string; subcategory: string | null;
  required_stars: string[] | null; description: string; light_side: string | null;
  shadow_side: string | null; outcome_summary: string | null; archetype: string | null;
  tier: string | null; cach_type: string | null; ly_do_loai: string | null;
}
const CACH_TYPE_VI: Record<string, string> = { ky_cach: "Đắc cách", phan_vi_ky_cach: "Phản vi kỳ cách", pha_cach: "Phá cách", dac_cach_bi_pha: "Đắc cách hạn chế", dac_biet: "Cách đặc biệt", cach: "Cách (mô tả)" };
let cachCucCache: { at: number; rows: CachCucRow[] } | null = null;
async function loadCachCuc(): Promise<CachCucRow[]> {
  if (cachCucCache && Date.now() - cachCucCache.at < 5 * 60_000) return cachCucCache.rows;
  let rows: CachCucRow[] = [];
  try {
    const { results } = await getDB()
      .prepare("select name, vi_label, category, subcategory, required_stars, description, light_side, shadow_side, outcome_summary, archetype, tier, cach_type, ly_do_loai from tuvi_cach_cuc order by name")
      .all<Record<string, unknown>>();
    rows = results.map((r) => parseJsonColumns<CachCucRow>(r, KNOWLEDGE_JSON_COLUMNS.tuvi_cach_cuc));
  } catch { /* bảng chưa có */ }
  cachCucCache = { at: Date.now(), rows };
  return rows;
}

/** 51 mức cân lượng: luận giải đã duyệt + bài ca nam và bài ca nữ. Mỗi mức một mục. */
async function canXuongEntries(): Promise<Entry[]> {
  const all = async <T,>(sql: string, table: string): Promise<T[]> => {
    try {
      const { results } = await getDB().prepare(sql).all<Record<string, unknown>>();
      return results.map((r) => parseJsonColumns<T>(r, KNOWLEDGE_JSON_COLUMNS[table]));
    } catch { return []; /* bảng chưa có */ }
  };
  const [levels, nuReadings, poems] = await Promise.all([
    all<CanXuongPublicInterpretation>("select total_chi, weight_label_vi, band_label_vi, themes, observation_text, light_side, shadow_side, observation_hint from tuvi_can_xuong_interpretations where approved_at is not null order by total_chi", "tuvi_can_xuong_interpretations"),
    all<Pick<CanXuongPublicInterpretation, "total_chi" | "themes" | "observation_text" | "light_side" | "shadow_side" | "observation_hint">>("select total_chi, themes, observation_text, light_side, shadow_side, observation_hint from tuvi_can_xuong_nu", "tuvi_can_xuong_nu"),
    all<CanXuongPoem>("select total_chi, gender, lines_han_viet, lines_vi, summary_vi, variant_note from tuvi_can_xuong_poems", "tuvi_can_xuong_poems"),
  ]);
  return levels.map((r) => {
    const poem = (gender: CanXuongPoem["gender"]) => poems.find((p) => p.total_chi === r.total_chi && p.gender === gender);
    const [nam, nu] = [poem("male"), poem("female")];
    const docNu = nuReadings.find((x) => x.total_chi === r.total_chi);
    return {
      kind: "can_xuong", title: `Cân xương ${r.weight_label_vi}`, listName: r.weight_label_vi,
      keys: [r.weight_label_vi, `${Math.floor(r.total_chi / 10)}.${r.total_chi % 10}`, `Cân xương ${r.weight_label_vi}`],
      fields: {
        "Nhóm": r.band_label_vi, "Chủ đề nam": r.themes, "Chủ đề nữ": docNu?.themes,
        "Bài ca nam": nam?.lines_han_viet.join(" / "), "Nghĩa bài nam": nam?.lines_vi.join(" / "), "Dị bản bài nam": nam?.variant_note,
        "Bài ca nữ": nu?.lines_han_viet.join(" / "), "Nghĩa bài nữ": nu?.lines_vi.join(" / "), "Dị bản bài nữ": nu?.variant_note,
        "Quan sát (nam)": r.observation_text, "Thuận (nam)": r.light_side, "Nghịch (nam)": r.shadow_side, "Gợi ý quan sát (nam)": r.observation_hint,
        "Quan sát (nữ)": docNu?.observation_text, "Thuận (nữ)": docNu?.light_side, "Nghịch (nữ)": docNu?.shadow_side, "Gợi ý quan sát (nữ)": docNu?.observation_hint,
        "Lưu ý": "Bài ca là lời cổ dân gian, không phải kết luận số phận.",
      },
    };
  });
}

const DISCIPLINE: Partial<Record<KnowledgeKind, Discipline>> = { hoang_dao: "hoangdao", than_so: "thanso", cao_ly: "caoly" };
const NOTE_VI: Record<string, string> = {
  sun: "Mặt Trời ở cung này", moon: "Mặt Trăng ở cung này", asc: "Cung Mọc là cung này",
  color: "Màu", tone: "Nốt nhạc", birth: "Là số đường đời", name: "Là số sứ mệnh", vowel: "Là số linh hồn", old: "Nghĩa lời cổ",
  person: "Là số nhân cách", mature: "Là số trưởng thành", attitude: "Là số thái độ", day: "Là số năng lực tự nhiên", mind: "Là số tư duy lý trí", balance: "Là số cân bằng",
  approach: "Trong số tên gọi", cycle: "Trong chu kỳ đường đời", peak: "Ở đỉnh cao", missing: "Là chỉ số thiếu", passion: "Là chỉ số đam mê",
  one: "Có một lần trong ngày sinh", two: "Có hai lần", many: "Từ ba lần",
  verse: "Lời cổ", verse_mean: "Nghĩa lời cổ của cặp", today: "Đọc cho hôm nay", kids: "Con cái", kin: "Nội ngoại", quarrel: "Khi bất hoà",
  home: "Gia đình", strain: "Khi căng thẳng", try: "Thử trong tuần", learn: "Trẻ học và chơi", feel: "Lúc trẻ buồn, sợ, giận", adult: "Người lớn làm được",
  work: "Sự nghiệp", bond: "Tình cảm", money: "Tài chính", month: "Là tháng cá nhân", node: "La Hầu (Nút Bắc) ở cung này"
};
async function boMonEntries(kind: KnowledgeKind, discipline: Discipline): Promise<Entry[]> {
  return Object.values(await loadBoMon(discipline)).map((r) => ({
    kind, title: r.title, keys: [r.title, r.key], listName: r.title,
    source: r.citations?.map((c) => [c.year ? `${c.book} (${c.year})` : c.book, c.chapter, c.url].filter(Boolean).join(", ")).join("; ") || "Story viết, không trích từ sách nào",
    fields: {
      "Bản chất": r.essence, "Mô tả": r.description, "Thuận": r.light_side, "Nghịch": r.shadow_side,
      ...Object.fromEntries(Object.entries(r.notes ?? {}).flatMap(([k, v]) => (NOTE_VI[k] ? [[NOTE_VI[k], v]] : []))),
    },
  }));
}

interface Entry {
  kind: KnowledgeKind;
  /** Tiêu đề khi in ra. */
  title: string;
  /** Tên dùng để so khớp (lookup) và chấm điểm tên (search). */
  keys: string[];
  /** Dòng trong danh sách khi name rỗng. */
  listName: string;
  /** Tên đưa vào gợi ý lookup_knowledge (mặc định keys[0]). */
  refName?: string;
  fields: Record<string, unknown>;
  /** Sách nguồn, chỉ in khi tra; không đưa vào chỉ mục tìm. */
  source?: string;
}

async function entriesOf(kind: KnowledgeKind): Promise<Entry[]> {
  if (kind === "cach_cuc") {
    return (await loadCachCuc()).map((r) => ({
      kind, title: r.vi_label || r.name, keys: [r.name, r.vi_label], listName: r.vi_label || r.name, refName: r.vi_label || r.name,
      fields: { "Nhóm": [r.category, r.subcategory].filter(Boolean).join(" / "), "Hạng": r.tier === "kinh_dien" ? "Cách kinh điển" : "Phối hợp phụ", "Loại": CACH_TYPE_VI[r.cach_type ?? "cach"] ?? null, "Lý do xếp loại": r.ly_do_loai, "Sao cần có": r.required_stars, "Hình mẫu": r.archetype, "Mô tả": r.description, "Thuận": r.light_side, "Nghịch": r.shadow_side, "Tóm tắt": r.outcome_summary },
    }));
  }
  if (kind === "can_xuong") return canXuongEntries();
  const discipline = DISCIPLINE[kind];
  if (discipline) return boMonEntries(kind, discipline);
  const dump = await loadKnowledgeDump();
  switch (kind) {
    case "star":
      return dump.stars.map((r) => ({
        kind, title: `${r.name} (${r.category})`, keys: [r.name], listName: r.name,
        fields: { "Ngũ hành": r.ngu_hanh, "Hình mẫu": r.archetype, "Mô tả": r.description, "Thuận": r.light_side, "Nghịch": r.shadow_side, "Theo độ sáng": r.brightness_notes, "Hay đi cùng": r.partners },
      }));
    case "palace":
      return dump.palaces.map((r) => ({
        kind, title: `Cung ${r.name}`, keys: [r.name], listName: r.name,
        fields: { "Bản chất": r.essence, "Đời thường": r.domain, "Tâm lý": r.psychological, "Nghiệp duyên": r.spiritual, "Chiều đời sống": (r.dimensions ?? []).map((d) => `${d.name}: ${d.note}`) },
      }));
    case "mutagen":
      return dump.mutagens.map((r) => ({
        kind, title: `Hóa ${r.vi_label}`, keys: [r.key, r.vi_label], listName: r.vi_label, refName: r.vi_label,
        fields: { "Mô tả": r.description, "Phi hóa đi ra": r.outgoing_meaning, "Tự hóa": r.self_meaning, "Đáp vào": r.landing_meaning, "Thuận": r.light_side, "Nghịch": r.shadow_side },
      }));
    case "brightness":
      return dump.brightness.map((r) => ({
        kind, title: `Độ sáng ${r.vi_label}`, keys: [r.key, r.vi_label], listName: r.vi_label, refName: r.vi_label,
        fields: { "Sức phát": r.energy_level, "Mô tả": r.description, "Ý nghĩa": r.meaning },
      }));
    case "branch":
      return dump.branchRelations.map((r) => ({
        kind, title: `Chi ${r.branch}`, keys: [r.branch], listName: r.branch,
        fields: { "Hình mẫu": r.archetype, "Khuynh hướng": r.tendencies, "Ngũ hành": r.ngu_hanh, "Âm dương": r.yang_yin, "Mùa": r.season, [`Nhị hợp ${r.nhi_hop_partner ?? ""}`]: r.nhi_hop_meaning, [`Lục xung ${r.luc_xung_partner ?? ""}`]: r.luc_xung_meaning, [`Lục hại ${r.luc_hai_partner ?? ""}`]: r.luc_hai_meaning },
      }));
    case "trang_sinh": {
      // Tra sao (vd "Lâm Quan") hoặc bộ tam hợp (vd "quan_tu_duong", "Lâm Quan – Tử – Dưỡng", "quan_tu_duong|menh_tai_quan").
      const triadOf = (r: { key: string }) => r.key.split("|")[0] as TrangSinhTriadKey;
      const groupLabel = (r: { key: string }) => {
        const g = r.key.split("|")[1] as PalaceGroupKey;
        return g === "chung" ? "chung" : PALACE_GROUPS[g]?.label ?? g;
      };
      return (dump.trangSinh ?? []).map((r) =>
        r.kind === "star"
          ? {
              kind, title: `Sao Tràng Sinh: ${r.key} — ${r.title}`, keys: [r.key, r.title], listName: r.key,
              fields: { "Bản chất": r.essence, "Mô tả": r.description, "Thuận": r.light_side, "Nghịch": r.shadow_side, "Khi ở cung": r.palace_notes },
            }
          : {
              kind,
              title: `Bộ tam hợp ${TRANG_SINH_TRIADS[triadOf(r)]?.label ?? r.key} · ${groupLabel(r) === "chung" ? "bản chung" : `nhóm cung ${groupLabel(r)}`} — ${r.title}`,
              keys: [r.key, r.title, triadOf(r), TRANG_SINH_TRIADS[triadOf(r)]?.label ?? ""], listName: `${r.key} — ${r.title}`,
              fields: { "Ba sao": r.stars, "Bản chất": r.essence, "Mô tả": r.description, "Thuận": r.light_side, "Nghịch": r.shadow_side },
            },
      );
    }
    case "than_cu":
      // Thân cư 6 cung (Mệnh, Phúc Đức, Quan Lộc, Thiên Di, Tài Bạch, Phu Thê).
      return (dump.thanCu ?? []).map((r) => ({
        kind, title: `Thân cư ${r.key} — ${r.title}`, keys: [r.key, r.title], listName: `${r.key} — ${r.title}`,
        fields: { "Bản chất": r.essence, "Mô tả": r.description, "Thuận": r.light_side, "Nghịch": r.shadow_side },
      }));
    case "lai_nhan":
      return (dump.laiNhan ?? []).map((r) => ({
        kind, title: `Lai Nhân cung ở ${r.key}`, keys: [r.key, r.title], listName: r.key,
        fields: { "Bản chất": r.essence, "Mô tả": r.description, "Thuận": r.light_side, "Nghịch": r.shadow_side },
      }));
  }
  return [];
}

/** Trả markdown. `name` rỗng → liệt kê tên các mục của loại đó. `paginate` cắt một trang, nhận số mục mặc định. */
export async function lookupKnowledge(kind: KnowledgeKind, name: string, paginate: <T>(rows: T[], limit: number) => T[] = (rows, limit) => rows.slice(0, limit)): Promise<string> {
  const entries = await entriesOf(kind);
  const q = name.trim();
  if (!q) return `Các mục "${kind}" có trong kho kiến thức (${entries.length}):\n${paginate(entries, 100).map((e) => `- ${e.listName}`).join("\n")}`;
  // Thân cư: chấp nhận "Thân cư Quan Lộc".
  const qq = kind === "than_cu" ? q.replace(/^\s*thân\s*cư\s*/i, "") : kind === "lai_nhan" ? q.replace(/^lai\s*nhân(\s*cung)?(\s*(tại|ở))?\s*/i, "") : q;
  const found = pick(entries, qq, (e) => e.keys);
  const out = paginate(found.rows, found.exact ? 20 : 5).map((e) => md(e.title, { ...e.fields, "Nguồn": e.source }));
  if (!found.rows.length) return `Không tìm thấy "${q}" trong "${kind}". Gọi lại với name rỗng để xem danh sách, hoặc dùng search_knowledge để tìm theo nội dung.`;
  return out.join("\n\n") || `Hết kết quả: "${q}" có ${found.rows.length} mục.`;
}

// ─────────────────────────────────────────────────────────────────────────────
// Tìm toàn văn
// ─────────────────────────────────────────────────────────────────────────────

/** Văn bản phẳng của một giá trị field (mảng / object lồng → nối lại). */
function flat(v: unknown): string {
  if (v === null || v === undefined) return "";
  if (Array.isArray(v)) return v.map(flat).filter(Boolean).join("; ");
  if (typeof v === "object") return Object.entries(v as Record<string, unknown>).map(([k, x]) => `${k}: ${flat(x)}`).join("; ");
  return String(v);
}

export interface SearchDoc {
  kind: string;
  title: string;
  /** Gợi ý cách lấy đủ nội dung. */
  ref: string;
  keys: string[];
  fields: Record<string, string>;
}

export interface SearchHit {
  kind: string;
  title: string;
  ref: string;
  score: number;
  field: string;
  snippet: string;
}

/**
 * Hai bản chuẩn hoá GIỮ VỊ TRÍ (cùng độ dài UTF-16 với văn bản NFC gốc), để cắt trích đoạn từ văn bản gốc:
 *  - fold: bỏ dấu + thường ("Tử" → "tu") — cho từ khoá gõ không dấu;
 *  - lower: giữ dấu + thường ("Tử" → "tử") — cho từ khoá gõ có dấu (tránh "tu" khớp cả Tử / Tứ / Tư).
 * Chữ Việt dựng sẵn (NFC) → NFD = 1 chữ gốc + dấu, bỏ dấu là còn đúng 1 ký tự, nên làm cả chuỗi bằng hàm native
 * (nhanh). Văn bản lạ làm lệch độ dài → làm từng ký tự.
 */
interface Aligned { text: string; fold: string; lower: string }
function align(s: string): Aligned {
  const text = s.normalize("NFC");
  const lower = text.toLowerCase();
  const folded = text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[đĐ]/g, "d").toLowerCase();
  if (folded.length === text.length && lower.length === text.length) return { text, fold: folded, lower };
  let fs = "";
  let ls = "";
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const a = fold(ch);
    const b = ch.toLowerCase();
    fs += a.length === 1 ? a : a.length === 0 ? " " : a[0];
    ls += b.length === 1 ? b : b.length === 0 ? " " : b[0];
  }
  return { text, fold: fs, lower: ls };
}

const esc = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

interface Term { text: string; accented: boolean; re: RegExp }
function parseTerms(query: string): Term[] {
  const seen = new Set<string>();
  const out: Term[] = [];
  for (const raw of query.normalize("NFC").toLowerCase().split(/[^\p{L}\p{N}]+/u)) {
    if (!raw) continue;
    const f = fold(raw);
    const accented = f !== raw;
    const text = accented ? raw : f;
    if (!text || seen.has(text)) continue;
    seen.add(text);
    out.push({ text, accented, re: new RegExp(`(^|[^\\p{L}\\p{N}])${esc(text)}(?=$|[^\\p{L}\\p{N}])`, "gu") });
  }
  return out;
}
const view = (a: Aligned, t: Term) => (t.accented ? a.lower : a.fold);
function countWord(a: Aligned, t: Term): number {
  const s = view(a, t);
  if (!s.includes(t.text)) return 0; // lọc nhanh bằng indexOf trước khi chạy regex
  t.re.lastIndex = 0;
  let n = 0;
  while (t.re.exec(s) && n < 5) n++;
  return n || 0.5; // 0.5 = chỉ khớp một phần từ (vd "phat" trong "phatthanh")
}

interface Prepared {
  doc: SearchDoc;
  key: Aligned;
  keyFoldWords: Set<string>;
  keyLowerWords: Set<string>;
  keyFoldExact: Set<string>;
  fields: { k: string; a: Aligned }[];
  /** Toàn bộ tên + nội dung nối lại, để loại sớm mục thiếu từ. */
  allFold: string;
  allLower: string;
}
function prepare(doc: SearchDoc): Prepared {
  const key = align(doc.keys.join(" | "));
  const fields = Object.entries(doc.fields).map(([k, v]) => ({ k, a: align(v) }));
  return {
    doc, key, fields,
    keyFoldWords: new Set(key.fold.split(/[^\p{L}\p{N}]+/u).filter(Boolean)),
    keyLowerWords: new Set(key.lower.split(/[^\p{L}\p{N}]+/u).filter(Boolean)),
    keyFoldExact: new Set(doc.keys.map(fold)),
    allFold: [key.fold, ...fields.map((f) => f.a.fold)].join("\n"),
    allLower: [key.lower, ...fields.map((f) => f.a.lower)].join("\n"),
  };
}

function snippet(a: Aligned, terms: Term[], phraseAt: number): string {
  let at = phraseAt;
  if (at < 0) {
    for (const t of terms) {
      t.re.lastIndex = 0;
      const m = t.re.exec(view(a, t));
      if (m) { at = m.index + m[1].length; break; }
    }
  }
  if (at < 0) at = 0;
  const from = Math.max(0, at - 70);
  const to = Math.min(a.text.length, at + 150);
  return `${from > 0 ? "…" : ""}${a.text.slice(from, to).replace(/\s+/g, " ").trim()}${to < a.text.length ? "…" : ""}`;
}

/**
 * Chấm điểm: mọi từ phải xuất hiện (AND) ở tên hoặc nội dung. Từ gõ có dấu so đúng dấu, không dấu so bỏ dấu.
 * Tên: trùng từ +6, tiền tố +3. Nội dung: mỗi lần trùng nguyên từ +1 (tối đa 5 / field), khớp một phần +0.5.
 * Nguyên cụm (nhiều từ liền nhau): +20 ở tên, +8 mỗi field. Tên trùng hẳn truy vấn: +200.
 */
function rank(items: Prepared[], query: string, limit: number): SearchHit[] {
  const terms = parseTerms(query);
  if (!terms.length) return [];
  const phraseF = terms.length > 1 ? terms.map((t) => fold(t.text)).join(" ") : "";
  const phraseL = terms.length > 1 && terms.some((t) => t.accented) ? terms.map((t) => t.text).join(" ") : "";
  const qFold = fold(query);
  const phraseRe = phraseF
    ? new RegExp((phraseL ? terms.map((t) => t.text) : terms.map((t) => fold(t.text))).map(esc).join("[^\\p{L}\\p{N}]+"), "gu")
    : null;
  const hits: SearchHit[] = [];
  for (const it of items) {
    if (!terms.every((t) => (t.accented ? it.allLower : it.allFold).includes(t.text))) continue;
    let score = 0;
    let ok = true;
    const perField = it.fields.map(() => 0);
    for (const t of terms) {
      const words = t.accented ? it.keyLowerWords : it.keyFoldWords;
      let inKey = words.has(t.text) ? 6 : 0;
      if (!inKey) for (const w of words) if (w.startsWith(t.text)) { inKey = 3; break; }
      let inBody = 0;
      it.fields.forEach((f, i) => { const n = countWord(f.a, t); if (n >= 1) perField[i]++; inBody += n; });
      if (!inKey && !inBody) { ok = false; break; }
      score += inKey + inBody;
    }
    if (!ok) continue;
    let bestI = -1;
    let bestN = 0;
    let bestPhraseAt = -1;
    if (phraseRe) {
      const hasPhrase = (a: Aligned) => { phraseRe.lastIndex = 0; return phraseRe.test(phraseL ? a.lower : a.fold); };
      if (hasPhrase(it.key)) score += 20;
      it.fields.forEach((f, i) => { if (hasPhrase(f.a)) { score += 8; perField[i] += terms.length; } });
    }
    if (it.keyFoldExact.has(qFold)) score += 200; // gõ đúng tên → luôn đứng đầu
    perField.forEach((n, i) => { if (n > bestN) { bestN = n; bestI = i; } });
    if (bestI >= 0 && phraseRe) {
      const f = it.fields[bestI];
      phraseRe.lastIndex = 0;
      const m = phraseRe.exec(phraseL ? f.a.lower : f.a.fold); // tìm trên bản chưa gộp → vị trí khớp văn bản gốc
      if (m) bestPhraseAt = m.index;
    }
    const best = bestI >= 0 ? it.fields[bestI] : null;
    hits.push({
      kind: it.doc.kind, title: it.doc.title, ref: it.doc.ref, score: Math.round(score * 10) / 10,
      field: best ? best.k : "Tên",
      snippet: best ? snippet(best.a, terms, bestPhraseAt) : it.doc.keys.filter(Boolean).join(" · "),
    });
  }
  return hits.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title)).slice(0, limit);
}

export function searchDocs(docs: SearchDoc[], query: string, limit: number): SearchHit[] {
  return rank(docs.map(prepare), query, limit);
}

// Chỉ mục kho kiến thức: dựng một lần / loại, giữ 5 phút (cùng nhịp cache kiến thức).
const INDEX_TTL_MS = 5 * 60_000;
const indexCache = new Map<KnowledgeKind, { at: number; items: Prepared[] }>();

async function knowledgeIndex(kind: KnowledgeKind): Promise<Prepared[]> {
  const hit = indexCache.get(kind);
  if (hit && Date.now() - hit.at < INDEX_TTL_MS) return hit.items;
  const items = (await entriesOf(kind)).map((e) => {
    const fields: Record<string, string> = {};
    for (const [k, v] of Object.entries(e.fields)) { const t = flat(v); if (t) fields[k] = t; }
    return prepare({ kind, title: e.title, ref: `lookup_knowledge kind=${kind} name="${e.refName ?? e.keys.find(Boolean) ?? e.title}"`, keys: e.keys.filter(Boolean), fields });
  });
  indexCache.set(kind, { at: Date.now(), items });
  return items;
}

export function clearKnowledgeSearchCache() {
  indexCache.clear();
}

/** Tìm toàn văn trong kho kiến thức (lọc theo loại) + tài liệu thêm (vd luận giải đã lưu của một lá số). */
export async function searchKnowledge(query: string, opts: { kinds?: readonly KnowledgeKind[]; extra?: SearchDoc[]; limit: number }): Promise<SearchHit[]> {
  const items: Prepared[] = [];
  for (const k of opts.kinds ?? KNOWLEDGE_KINDS) items.push(...(await knowledgeIndex(k)));
  for (const d of opts.extra ?? []) items.push(prepare(d));
  return rank(items, query, opts.limit);
}

export function renderSearch(query: string, hits: SearchHit[], scopeNote: string, offset = 0): string {
  if (!hits.length && offset) return `Hết kết quả cho "${query}" (${scopeNote}).`;
  if (!hits.length) return `Không có kết quả cho "${query}" (${scopeNote}). Thử ít từ hơn, bỏ dấu, hoặc từ đồng nghĩa.`;
  const lines = [`# Kết quả tìm "${query}" (${hits.length}, ${scopeNote})`, ""];
  hits.forEach((h, i) => {
    lines.push(`${offset + i + 1}. **${h.title}** · ${h.kind} · điểm ${h.score}`, `   - ${h.field}: ${h.snippet}`, `   - Đọc đủ: ${h.ref}`);
  });
  return lines.join("\n");
}
