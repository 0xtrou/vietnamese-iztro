/**
 * Server-side knowledge fetcher.
 * Source of truth = D1 knowledge tables (migrations/0002_knowledge.sql).
 * Module-scope cache only for perf — invalidated when KNOWLEDGE_VERSION bumps
 * or via invalidateKnowledgeCache().
 */

import { getDB, parseJsonColumns } from "@/lib/db/d1";
import { KNOWLEDGE_JSON_COLUMNS } from "@/lib/db/knowledge-json-columns";
import type {
  KnowledgeDump,
  StarRow,
  PalaceRow,
  MutagenRow,
  BrightnessRow,
  BranchRelationRow,
  PhiHoaEmitRow,
  PhiHoaReceiveRow,
  FrameRow,
  LayerFrameRow,
  TrangSinhRow,
  ThanCuRow,
  LaiNhanRow,
} from "@/lib/interpretation/knowledge-types";

/** Bump khi shape table thay đổi (kèm migration). */
// TĂNG mỗi khi seed lại knowledge (0002_knowledge.sql): /api/knowledge cache body theo version
// (isolate + Cloudflare Cache API), không bump thì client nhận bản cũ.
export const KNOWLEDGE_VERSION = "k37"; // k37: thêm Lai Nhân cung (12 cung). k36: viết lại lời 444 cách cục theo giọng cổ thư / Thái Thứ Lang (STYLE.md §4.3). k35: phân biệt Tử Vũ Phủ Tướng Liêm / Phủ Tướng / Tử Vũ Liêm Sát Phá Tham / Sát Phá Tham. k34: 8 bộ chính tinh mọi cung theo tam hợp, 4 tam hợp vòng Thái Tuế (Đào Không Sát đắc cách, Âm Long Trực), Mã ngộ Tràng Sinh, Tuần Triệt chỉ xung chiếu không tính. k33: rà câu chữ content (bỏ năng lượng / nhịp / tín hiệu / dòng chảy / vận hành / đòn bẩy / định vị / phiên bản…, viết lại theo lời Tử Vi, 347 dòng). k32: nhãn nhóm Cân xương theo lời cổ (Ly tổ tự lập · Tiền trở hậu hanh · Tự lập thành gia · Phúc lộc hưng gia · Phúc trạch thâm hậu). k31: Tứ Linh chầu (đắc cách), đắc vòng Thái Tuế / Lộc Tồn xét mọi cung, lời ca cân xương tiếng Việt. k30: đắc cách Mệnh đắc vòng Thái Tuế (Tuế Hổ Phù, sửa sao Quan Phù) và Mệnh đắc vòng Lộc Tồn (Lộc Tướng Ấn). k29: thêm Hóa Khoa cư Tật Ách (đắc cách); gộp k28 hai nhánh — đắc Tam Không là phản vi kỳ cách, gộp thẻ vô chính diệu có Tuần/Triệt vào; Tuần Triệt đồng cung thành Cách đặc biệt (dac_biet). k27: cung vô chính diệu gặp Tuần/Triệt án ngữ là phản vi kỳ cách ở mọi cung (luật chung + 4 luật riêng đổi loại). k26: dedup cách cục, phá cách phái sinh, câu kết nói thẳng, Lộc Mã giao trì, Thiên Phủ Tuần Triệt mọi cung; k25: engine cách cục thêm điều kiện cung Thân, can / chi năm sinh, âm dương, giới tính; +26 luật (Phủ Ấn củng Thân, ứng hợp tuổi, nam nữ), Hổ hàm kiếm / Lộc Tồn Tý Ngọ / Xương Vũ đồng cung / Tử Phủ gặp Tuần Triệt xét cả cung Thân; k24: +34 đắc cách, +17 phản vi kỳ cách, tier giáp cách; k23: đổi cặp nhãn sáng / khuất cũ thành "Thuận / Nghịch" ở mọi mô tả và nhãn; k22: viết lại các cách vô chính diệu đắc Tam Không / kiến Không bằng thuật ngữ Tử Vi (tọa thủ, án ngữ, tam hợp chiếu, mượn chính tinh xung chiếu), bỏ "dạng (a)/(b)", nguồn chỉ ở ghi chú và lý do loại; k21: bỏ "cộng hưởng" / "tín hiệu" trong 3 cách đào hoa, tài lộc và nhãn Long Đức Thiên Đức; k20: viết lại tầng Tâm linh bằng từ nhân quả / nghiệp duyên / phúc đức / tu tâm, bỏ khung cũ; k19: cột ly_do_loai (vì sao là kỳ cách / phản vi kỳ cách / phá cách) cho mọi cách kinh điển, thêm luật Tuần, Triệt án ngữ cung Tật Ách (cứu giải, Tân Biên 11.1.10) và Tật Ách vô chính diệu; k18: cách cục có tier (kinh_dien | phu) + cach_type (ky_cach | phan_vi_ky_cach | pha_cach | cach) ở mọi dòng, thêm 20 luật phản vi kỳ cách / phá cách / vô chính diệu theo Tân Biên; k17: đắc Tam Không gồm dạng (a) Tuần/Triệt thủ và dạng (b) một Không thủ hai Không tam hợp, kiến Không là phần còn lại, cho cả cung khác Mệnh; k16: Tam Không lấy Sơn Chu + lyso.vn làm chính (đắc, kiến Không, cung khác), Tân Biên bổ sung (hậu tố TB); k15: đắc Tam Không theo đúng Tân Biên (Địa Không tính, Song Lộc, Phúc Đức, Điền Trạch), bỏ kiến Không; k14: Vô chính diệu đắc Tam Không, kiến Không (4 cách cục); k13: viết lại giọng Tràng Sinh (12 sao, 20 bộ, 55 cách cục); k12: Tử Phủ Vũ Tướng self_stars, nghĩa gốc cung, Hỏa/Linh theo TTL. k11: đối chiếu Tân Biên (sao, độ sáng, cách cục 322, sao mới); k10: + bảng tuvi_than_cu (Thân cư 6 cung); k9: + bảng tuvi_trang_sinh (vòng Tràng Sinh: 12 sao + 4 bộ tam hợp × nhóm cung); k8: bảng độ sáng 14 chính tinh theo phái Việt

interface CacheEntry {
  dump: KnowledgeDump;
  loadedAt: number;
}

let cached: CacheEntry | null = null;
const TTL_MS = 5 * 60_000; // 5 phút — content tĩnh, edit qua dashboard hiếm khi cần instant

export async function loadKnowledgeDump(): Promise<KnowledgeDump> {
  const now = Date.now();
  if (cached && now - cached.loadedAt < TTL_MS) {
    return cached.dump;
  }

  const db = getDB();
  const q = (table: string, cols: string) => db.prepare(`select ${cols} from ${table}`);
  const specs: [string, string][] = [
    ["tuvi_stars", "name, category, ngu_hanh, archetype, description, light_side, shadow_side, brightness_notes, partners"],
    ["tuvi_palaces", "name, essence, domain, psychological, spiritual, dimensions"],
    ["tuvi_mutagens", "key, vi_label, description, outgoing_meaning, self_meaning, landing_meaning, light_side, shadow_side"],
    ["tuvi_brightness", "key, vi_label, energy_level, description, meaning"],
    ["tuvi_branch_relations", "branch, archetype, tendencies, ngu_hanh, yang_yin, season, nhi_hop_partner, nhi_hop_meaning, luc_xung_partner, luc_xung_meaning, luc_hai_partner, luc_hai_meaning"],
    ["tuvi_phi_hoa_emit", "source_palace, target_palace, mutagen_key, meaning"],
    ["tuvi_phi_hoa_receive", "target_palace, source_palace, mutagen_key, meaning"],
    ["tuvi_frames", "key, vi_label, description"],
    ["tuvi_layer_frames", "frame_key, layer_key, vi_label, description"],
    ["tuvi_trang_sinh", "kind, key, title, essence, description, light_side, shadow_side, palace_notes, stars"],
    ["tuvi_than_cu", "key, title, essence, description, light_side, shadow_side"],
    ["tuvi_lai_nhan", "key, title, essence, description, light_side, shadow_side"],
  ];
  // batch() = 1 round-trip cho 12 query; lỗi bảng nào thì throw (giữ hành vi cũ).
  const results = await db.batch<Record<string, unknown>>(specs.map(([t, c]) => q(t, c)));
  const [stars, palaces, mutagens, brightness, branchRel, emit, receive, frames, layerFrames, trangSinh, thanCu, laiNhan] = results.map(
    (r, i) => (r.results ?? []).map((row) => parseJsonColumns<unknown>(row, KNOWLEDGE_JSON_COLUMNS[specs[i][0]] ?? [])),
  );

  const dump: KnowledgeDump = {
    version: KNOWLEDGE_VERSION,
    stars: stars as StarRow[],
    palaces: palaces as PalaceRow[],
    mutagens: mutagens as MutagenRow[],
    brightness: brightness as BrightnessRow[],
    branchRelations: branchRel as BranchRelationRow[],
    phiHoaEmit: emit as PhiHoaEmitRow[],
    phiHoaReceive: receive as PhiHoaReceiveRow[],
    frames: frames as FrameRow[],
    layerFrames: layerFrames as LayerFrameRow[],
    trangSinh: trangSinh as TrangSinhRow[],
    thanCu: thanCu as ThanCuRow[],
    laiNhan: laiNhan as LaiNhanRow[],
  };

  cached = { dump, loadedAt: now };
  return dump;
}

export function invalidateKnowledgeCache() {
  cached = null;
}
