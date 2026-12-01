/** lookup_knowledge — tra cứu kiến thức tĩnh (sao / cung / Tứ Hóa / độ sáng / chi / cách cục / vòng Tràng Sinh / Thân cư) từ D1. Chỉ đọc. */

import { getDB, parseJsonColumns } from "@/lib/db/d1";
import { KNOWLEDGE_JSON_COLUMNS } from "@/lib/db/knowledge-json-columns";
import { loadKnowledgeDump } from "@/lib/server/knowledge-db";
import { PALACE_GROUPS, TRANG_SINH_TRIADS, type PalaceGroupKey, type TrangSinhTriadKey } from "@/lib/trang-sinh";

export const KNOWLEDGE_KINDS = ["star", "palace", "mutagen", "brightness", "branch", "cach_cuc", "trang_sinh", "than_cu"] as const;
export type KnowledgeKind = (typeof KNOWLEDGE_KINDS)[number];

export function fold(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "d").toLowerCase().trim();
}

function pick<T>(rows: T[], name: string, keys: (r: T) => string[]): T[] {
  const q = fold(name);
  const exact = rows.filter((r) => keys(r).some((k) => fold(k) === q));
  if (exact.length) return exact;
  return rows.filter((r) => keys(r).some((k) => fold(k).includes(q))).slice(0, 5);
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

/** Trả markdown. `name` rỗng → liệt kê tên các mục của loại đó. */
export async function lookupKnowledge(kind: KnowledgeKind, name: string): Promise<string> {
  const dump = kind === "cach_cuc" ? null : await loadKnowledgeDump();
  const q = name.trim();
  let out: string[] = [];
  let names: string[] = [];

  switch (kind) {
    case "star": {
      const rows = dump!.stars;
      names = rows.map((r) => r.name);
      out = (q ? pick(rows, q, (r) => [r.name]) : []).map((r) =>
        md(`${r.name} (${r.category})`, { "Ngũ hành": r.ngu_hanh, "Hình mẫu": r.archetype, "Mô tả": r.description, "Thuận": r.light_side, "Nghịch": r.shadow_side, "Theo độ sáng": r.brightness_notes, "Hay đi cùng": r.partners }));
      break;
    }
    case "palace": {
      const rows = dump!.palaces;
      names = rows.map((r) => r.name);
      out = (q ? pick(rows, q, (r) => [r.name]) : []).map((r) =>
        md(`Cung ${r.name}`, { "Bản chất": r.essence, "Đời thường": r.domain, "Tâm lý": r.psychological, "Nghiệp duyên": r.spiritual, "Chiều đời sống": (r.dimensions ?? []).map((d) => `${d.name}: ${d.note}`) }));
      break;
    }
    case "mutagen": {
      const rows = dump!.mutagens;
      names = rows.map((r) => r.vi_label);
      out = (q ? pick(rows, q, (r) => [r.key, r.vi_label]) : []).map((r) =>
        md(`Hóa ${r.vi_label}`, { "Mô tả": r.description, "Phi hóa đi ra": r.outgoing_meaning, "Tự hóa": r.self_meaning, "Đáp vào": r.landing_meaning, "Thuận": r.light_side, "Nghịch": r.shadow_side }));
      break;
    }
    case "brightness": {
      const rows = dump!.brightness;
      names = rows.map((r) => r.vi_label);
      out = (q ? pick(rows, q, (r) => [r.key, r.vi_label]) : []).map((r) =>
        md(`Độ sáng ${r.vi_label}`, { "Mức năng lượng": r.energy_level, "Mô tả": r.description, "Ý nghĩa": r.meaning }));
      break;
    }
    case "branch": {
      const rows = dump!.branchRelations;
      names = rows.map((r) => r.branch);
      out = (q ? pick(rows, q, (r) => [r.branch]) : []).map((r) =>
        md(`Chi ${r.branch}`, { "Hình mẫu": r.archetype, "Khuynh hướng": r.tendencies, "Ngũ hành": r.ngu_hanh, "Âm dương": r.yang_yin, "Mùa": r.season, [`Nhị hợp ${r.nhi_hop_partner ?? ""}`]: r.nhi_hop_meaning, [`Lục xung ${r.luc_xung_partner ?? ""}`]: r.luc_xung_meaning, [`Lục hại ${r.luc_hai_partner ?? ""}`]: r.luc_hai_meaning }));
      break;
    }
    case "trang_sinh": {
      // Tra sao (vd "Lâm Quan") hoặc bộ tam hợp (vd "quan_tu_duong", "Lâm Quan – Tử – Dưỡng", "quan_tu_duong|menh_tai_quan").
      const rows = dump!.trangSinh ?? [];
      const triadOf = (r: { key: string }) => r.key.split("|")[0] as TrangSinhTriadKey;
      const groupLabel = (r: { key: string }) => {
        const g = r.key.split("|")[1] as PalaceGroupKey;
        return g === "chung" ? "chung" : PALACE_GROUPS[g]?.label ?? g;
      };
      names = rows.map((r) => (r.kind === "star" ? r.key : `${r.key} — ${r.title}`));
      out = (q ? pick(rows, q, (r) => (r.kind === "star" ? [r.key, r.title] : [r.key, r.title, triadOf(r), TRANG_SINH_TRIADS[triadOf(r)]?.label ?? ""])) : []).map((r) =>
        r.kind === "star"
          ? md(`Sao Tràng Sinh: ${r.key} — ${r.title}`, { "Bản chất": r.essence, "Mô tả": r.description, "Thuận": r.light_side, "Nghịch": r.shadow_side, "Khi ở cung": r.palace_notes })
          : md(`Bộ tam hợp ${TRANG_SINH_TRIADS[triadOf(r)]?.label ?? r.key} · ${groupLabel(r) === "chung" ? "bản chung" : `nhóm cung ${groupLabel(r)}`} — ${r.title}`, { "Ba sao": r.stars, "Bản chất": r.essence, "Mô tả": r.description, "Thuận": r.light_side, "Nghịch": r.shadow_side }));
      break;
    }
    case "than_cu": {
      // Thân cư 6 cung (Mệnh, Phúc Đức, Quan Lộc, Thiên Di, Tài Bạch, Phu Thê). Tra "Quan Lộc" hoặc "Thân cư Quan Lộc".
      const rows = dump!.thanCu ?? [];
      names = rows.map((r) => `${r.key} — ${r.title}`);
      const qq = q.replace(/^\s*thân\s*cư\s*/i, "");
      out = (q ? pick(rows, qq, (r) => [r.key, r.title]) : []).map((r) =>
        md(`Thân cư ${r.key} — ${r.title}`, { "Bản chất": r.essence, "Mô tả": r.description, "Thuận": r.light_side, "Nghịch": r.shadow_side }));
      break;
    }
    case "cach_cuc": {
      const rows = await loadCachCuc();
      names = rows.map((r) => r.vi_label || r.name);
      out = (q ? pick(rows, q, (r) => [r.name, r.vi_label]) : []).map((r) =>
        md(r.vi_label || r.name, { "Nhóm": [r.category, r.subcategory].filter(Boolean).join(" / "), "Hạng": r.tier === "kinh_dien" ? "Cách kinh điển" : "Phối hợp phụ", "Loại": CACH_TYPE_VI[r.cach_type ?? "cach"] ?? null, "Lý do xếp loại": r.ly_do_loai, "Sao cần có": r.required_stars, "Hình mẫu": r.archetype, "Mô tả": r.description, "Thuận": r.light_side, "Nghịch": r.shadow_side, "Tóm tắt": r.outcome_summary }));
      break;
    }
  }
  if (!q) return `Các mục "${kind}" có trong kho kiến thức (${names.length}):\n${names.map((n) => `- ${n}`).join("\n")}`;
  if (!out.length) return `Không tìm thấy "${q}" trong "${kind}". Gọi lại với name rỗng để xem danh sách.`;
  return out.join("\n\n");
}
