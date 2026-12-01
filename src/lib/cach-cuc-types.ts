/**
 * Kiểu dữ liệu cách cục dùng chung client + server (không import gì phía server).
 * Hàng luật (CachCucMatch) đi từ content/cach_cuc.jsonl → D1 (server) hoặc public/data/cach-cuc.<ver>.json (client).
 */
import type { BranchConstraints } from "@/lib/cach-cuc-engine";

export type CachTier = "kinh_dien" | "phu";
export type CachTypeKey = "ky_cach" | "phan_vi_ky_cach" | "pha_cach" | "dac_cach_bi_pha" | "dac_biet" | "cach";

export interface CachCucMatch {
  name: string;
  vi_label: string;
  category: string;
  subcategory?: string | null;
  required_stars: string[];
  brightness_conditions: Record<string, string | string[]> | null;
  excluded_stars: string[] | null;
  position_type: string;
  branch_constraints: BranchConstraints | null;
  modifiers?: unknown[] | null;
  description: string;
  light_side: string | null;
  shadow_side: string | null;
  outcome_summary: string | null;
  archetype?: string | null;
  /** kinh_dien: cách có tên truyền thống (hiện trên ô cung); phu: phối hợp mô tả (chỉ ở trang cung). */
  tier: CachTier;
  /** ky_cach (đẹp) | phan_vi_ky_cach (hãm/sát gặp điều kiện hóa đẹp) | pha_cach (cách bị phá) | dac_cach_bi_pha (đắc cách hạn chế: gặp Tuần/Triệt án ngữ) | cach (mô tả). */
  cach_type: CachTypeKey;
  /** Một câu vì sao cách này thuộc loại đó, kèm nguồn ngắn; bắt buộc ở tier kinh_dien. */
  ly_do_loai: string | null;
}

/** Cách đã khớp tại một cung: kèm dữ kiện cụ thể theo lá số (vì sao thành cách) và chi cung khớp. */
export interface CachCucHit extends CachCucMatch {
  /** Chi của cung mà cách thành lập (với luận giải chung nhiều cung: cung khớp đầu tiên). */
  branch: string;
  /** Từng dòng dữ kiện: cung, sao tọa thủ / chiếu từ cung nào, độ sáng, sao không được có mặt (explainRuleMatch). */
  evidence: string[];
  /** Tên các cách khác (cùng cung) đã được gộp vào cách này (xem cach-cuc-dedup.ts). */
  merged?: string[];
  /** true: mục phái sinh do hậu xử lý (vd đắc cách bị Tuần/Triệt án ngữ), không phải một dòng của kho luật. */
  derived?: boolean;
}

/** Các trường hàng luật mà UI + engine thật sự dùng — tệp tĩnh public/data/cach-cuc.<ver>.json chỉ giữ chừng này. */
export const CACH_CUC_STATIC_FIELDS = [
  "name", "vi_label", "category", "required_stars", "brightness_conditions", "excluded_stars", "position_type",
  "branch_constraints", "description", "light_side", "shadow_side", "outcome_summary", "tier", "cach_type", "ly_do_loai",
] as const;
