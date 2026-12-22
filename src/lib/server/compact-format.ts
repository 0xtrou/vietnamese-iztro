/**
 * Compact-format helpers cho LLM prompt.
 *
 * Mục đích: nén bản đồ sao + phi hóa flow vào ~5K tokens (giảm 70% so với verbose),
 * đủ chỗ cho meaning text + citation rules + anti-fabrication.
 *
 * Quy ước:
 *  - Cung tag:    [<TênCung>|<chi>|<can>]
 *  - Sao:         <Tên>(<độ sáng>)+<Hóa><⟲tự hóa>
 *  - Độ sáng:     M=Miếu V=Vượng Đ=Đắc B=Bình H=Hãm  (5 cấp chuẩn — voice-guide v1.2)
 *  - Tier prefix: ⊕ Cát · ⊖ Sát · ◇ Phụ · ○ Vòng
 *  - Triệt/Tuần:  ⊘Triệt↔<chi đối> · ⊙Tuần↔<chi đối>
 *  - Phi hóa:     <Hóa>→<đích cung> via <sao>  (⟲ = tự hóa)
 *
 * Citation cú pháp (LLM dùng khi viết):
 *  [Cung]   [Cung×Sao]   [Cung→Cung]+Hóa   [Cung⟵Cung]+Hóa   [Cung↔Cung]
 */

import {
  resolveOutgoingPhiHoa,
  resolveTrietTuanPairs,
  mutagenToKey,
  type Astrolabe,
  type Palace,
  type PeriodInfo,
  type MutagenKey,
} from "@/lib/iztro-service";

// ── Brightness shorthand ────────────────────────────────────────────────────
// 5-cấp chuẩn (voice-guide v1.2): Miếu > Vượng > Đắc > Bình > Hãm.
// Legacy iztro labels (Lợi/Bất/Hạ/Hạn) đã được normalize về 5 cấp:
//   Lợi → Đắc (round up); Bất / Hạ / Hạn → Hãm (round down).
const BRIGHTNESS_SHORT: Record<string, string> = {
  "Miếu": "M", "Vượng": "V", "Đắc": "Đ", "Bình": "B", "Hãm": "H",
  // Legacy aliases
  "Lợi": "Đ",
  "Bất": "H", "Bất đắc": "H",
  "Hạ": "H", "Hạ địa": "H",
  "Hạn": "H",
};

function shortB(b?: string | null): string {
  if (!b) return "";
  return BRIGHTNESS_SHORT[b] ?? b;
}

// ── Mutagen labels ─────────────────────────────────────────────────────────
const MUTAGEN_VI: Record<MutagenKey, string> = {
  loc: "Lộc", quyen: "Quyền", khoa: "Khoa", ki: "Kỵ",
};

// ── Star tier classification ────────────────────────────────────────────────
const TIER_CAT = new Set([
  "Tả Phù", "Hữu Bật", "Văn Xương", "Văn Khúc",
  "Thiên Khôi", "Thiên Việt", "Lộc Tồn",
]);

const TIER_SAT = new Set([
  "Hỏa Tinh", "Linh Tinh", "Đà La", "Kình Dương",
]);

const TIER_PHU = new Set([
  "Thiên Mã", "Hồng Loan", "Hỉ Thần", "Hỷ Thần",
  "Long Trì", "Phượng Các", "Long Đức", "Thiên Đức",
  "Thiên Quan", "Thiên Phúc",
  "Tam Thai", "Bát Tọa", "Thai Phụ", "Đài Phụ", "Phong Cáo",
  "Thiên Khốc", "Thiên Hư", "Cô Thần", "Quả Tú",
  "Thiên Hình", "Thiên Riêu", "Thiên Diêu", "Đẩu Quân", "Phá Toái", "Phỉ Liêm",
  "Hóa Lộc", "Hóa Quyền", "Hóa Khoa", "Hóa Kỵ",
]);

const TRIET_TUAN_NAMES = new Set([
  "Triệt Lộ", "Triệt", "Không Vong", "Tuần Không", "Tuần",
]);

interface RawStar {
  name: string;
  brightness?: string;
  mutagen?: string;
}

function fmtStar(s: RawStar): string {
  const parts = [s.name];
  if (s.brightness) parts.push(`(${shortB(s.brightness)})`);
  if (s.mutagen) {
    const k = mutagenToKey(s.mutagen);
    if (k) parts.push(`+${MUTAGEN_VI[k]}`);
  }
  return parts.join("");
}

interface PalaceStarBucket {
  chinh: RawStar[];
  cat: RawStar[];
  sat: RawStar[];
  phu: RawStar[];
  vong: string[];      // ring stars — chỉ tên
  trietTuan: string[]; // ⊘Triệt↔<chi> · ⊙Tuần↔<chi>
}

function bucketize(
  palace: Palace,
  trietPair: [string, string] | null,
  tuanPair: [string, string] | null,
): PalaceStarBucket {
  const b: PalaceStarBucket = {
    chinh: [], cat: [], sat: [], phu: [], vong: [], trietTuan: [],
  };
  for (const s of palace.majorStars) {
    b.chinh.push({
      name: String(s.name),
      brightness: (s as { brightness?: string }).brightness,
      mutagen: (s as { mutagen?: string }).mutagen,
    });
  }
  for (const s of palace.minorStars) {
    const rs: RawStar = {
      name: String(s.name),
      brightness: (s as { brightness?: string }).brightness,
      mutagen: (s as { mutagen?: string }).mutagen,
    };
    if (TIER_CAT.has(rs.name)) b.cat.push(rs);
    else if (TIER_SAT.has(rs.name)) b.sat.push(rs);
    else b.phu.push(rs);
  }
  for (const s of palace.adjectiveStars) {
    const n = String(s.name);
    if (TRIET_TUAN_NAMES.has(n)) continue;
    if (TIER_PHU.has(n)) b.phu.push({ name: n });
    else b.vong.push(n);
  }
  if (trietPair && trietPair.includes(palace.earthlyBranch)) {
    const partner = trietPair.find((x) => x !== palace.earthlyBranch);
    b.trietTuan.push(`⊘Triệt↔${partner}`);
  }
  if (tuanPair && tuanPair.includes(palace.earthlyBranch)) {
    const partner = tuanPair.find((x) => x !== palace.earthlyBranch);
    b.trietTuan.push(`⊙Tuần↔${partner}`);
  }
  return b;
}

function fmtPalaceLine(palace: Palace, bucket: PalaceStarBucket): string {
  const tag = `[${palace.name}|${palace.earthlyBranch}|${palace.heavenlyStem}]`;
  const groups: string[] = [];
  groups.push(bucket.chinh.length === 0 ? "(vô chính tinh)" : bucket.chinh.map(fmtStar).join(" · "));
  if (bucket.cat.length > 0) groups.push("⊕ " + bucket.cat.map(fmtStar).join(" · "));
  if (bucket.sat.length > 0) groups.push("⊖ " + bucket.sat.map(fmtStar).join(" · "));
  if (bucket.phu.length > 0) groups.push("◇ " + bucket.phu.map(fmtStar).join(" · "));
  if (bucket.vong.length > 0) groups.push("○ " + bucket.vong.join(" · "));
  if (bucket.trietTuan.length > 0) groups.push(bucket.trietTuan.join(" · "));
  return `${tag} ${groups.join(" │ ")}`;
}

// ──────────────────────────────────────────────────────────────────────────
// Public exports

export const COMPACT_LEGEND = [
  "═══ QUY ƯỚC RÚT GỌN ═══",
  "Cú pháp sao:  <Tên>(<độ sáng>)+<Hóa natal><⟲tự hóa>",
  "Độ sáng:      M=Miếu V=Vượng Đ=Đắc B=Bình H=Hãm  (5 cấp chuẩn)",
  "Hóa natal:    +Lộc · +Quyền · +Khoa · +Kỵ",
  "Tự hóa:       sao⟲ (cung tự sinh Hóa qua chính can mình)",
  "Tier sao:     ⊕ Cát · ⊖ Sát · ◇ Phụ · ○ Vòng (Tướng/Tử/Thái Tuế/Tràng Sinh)",
  "Triệt/Tuần:   ⊘Triệt↔<chi đối>  ·  ⊙Tuần↔<chi đối>",
  "Phi hóa:      <Hóa>→<đích cung> via <sao mang Hóa>  (⟲ = tự hóa)",
  "Cung tag:     [<TênCung>|<chi>|<can>]",
  "Tràng Sinh:   <TênCung>(<chi>)=<sao vòng Tràng Sinh>  (khối VÒNG TRÀNG SINH, nếu có)",
].join("\n");

/** Bản đồ 12 cung — mỗi cung 1 dòng. */
export function buildCompactStarMap(astrolabe: Astrolabe): string {
  const tt = resolveTrietTuanPairs(astrolabe);
  const triet = (tt.triet?.branches ?? null) as [string, string] | null;
  const tuan = (tt.tuan?.branches ?? null) as [string, string] | null;
  const lines: string[] = ["═══ BẢN ĐỒ SAO 12 CUNG ═══"];
  for (const p of astrolabe.palaces) {
    lines.push(fmtPalaceLine(p, bucketize(p, triet, tuan)));
  }
  return lines.join("\n");
}

/** Phi hóa OUT cho 12 cung — mỗi cung 1 dòng × 4 mũi tên. */
export function buildCompactPhiHoaOutMap(
  astrolabe: Astrolabe,
  period: PeriodInfo,
): string {
  const lines: string[] = ["═══ PHI HÓA XUẤT (12 cung × 4 Hóa) ═══"];
  for (const p of astrolabe.palaces) {
    const out = resolveOutgoingPhiHoa(astrolabe, p, period.palaceNamesByBranchIndex);
    const arrows = out.map((o) => {
      const tgt = o.isSelf ? `${p.name}⟲` : (o.targetPalace ?? "?");
      return `${MUTAGEN_VI[o.key]}→${tgt} via ${o.starName}`;
    });
    lines.push(`[${p.name}|${p.heavenlyStem}] ${arrows.join(" │ ")}`);
  }
  return lines.join("\n");
}

/** Tam phương tứ chính của 1 focal palace — 4 dòng (Tự + Đối + Tam-3 + Tam-9). */
export function buildCompactTamPhuong(
  astrolabe: Astrolabe,
  focalPalaceName: string,
): string {
  const tt = resolveTrietTuanPairs(astrolabe);
  const triet = (tt.triet?.branches ?? null) as [string, string] | null;
  const tuan = (tt.tuan?.branches ?? null) as [string, string] | null;
  const focalIdx = astrolabe.palaces.findIndex((p) => p.name === focalPalaceName);
  if (focalIdx < 0) return "";
  const focal = astrolabe.palaces[focalIdx];
  const opp = astrolabe.palaces[(focalIdx + 6) % 12];
  const trine1 = astrolabe.palaces[(focalIdx + 4) % 12];
  const trine2 = astrolabe.palaces[(focalIdx + 8) % 12];
  const lines: string[] = [`═══ TAM PHƯƠNG TỨ CHÍNH của [${focalPalaceName}] ═══`];
  for (const [role, p] of [
    ["Tự", focal] as const,
    ["Đối", opp] as const,
    ["Tam-3", trine1] as const,
    ["Tam-9", trine2] as const,
  ]) {
    lines.push(`${role}:  ${fmtPalaceLine(p, bucketize(p, triet, tuan))}`);
  }
  return lines.join("\n");
}

/** Phi hóa NHẬP vào 1 focal palace — list các mũi tên từ 11 cung khác. */
export function buildCompactPhiHoaIn(
  astrolabe: Astrolabe,
  focalPalaceName: string,
  period: PeriodInfo,
): string {
  const lines: string[] = [`═══ PHI HÓA NHẬP vào [${focalPalaceName}] ═══`];
  for (const src of astrolabe.palaces) {
    if (src.name === focalPalaceName) continue;
    const out = resolveOutgoingPhiHoa(astrolabe, src, period.palaceNamesByBranchIndex);
    for (const o of out) {
      if (o.targetPalace === focalPalaceName && !o.isSelf) {
        lines.push(`${MUTAGEN_VI[o.key]}⟵${src.name}(${src.heavenlyStem}) via ${o.starName}`);
      }
    }
  }
  return lines.join("\n");
}

/**
 * Cú pháp chip dẫn — BẮT BUỘC, mỗi ý ít nhất một chip (giao diện render thành AnnotationChip = phần căn cứ).
 * e9df9ef từng hạ xuống "tùy chọn, 1-2 chip mỗi đoạn" nên LLM bỏ hẳn căn cứ; khôi phục 2026-12-01.
 */
export const CITATION_RULES = [
  "═══ CÚ PHÁP CHIP DẪN (BẮT BUỘC — đây là phần căn cứ hiện trên giao diện) ═══",
  "MỖI Ý phải có ít nhất một chip, đặt ngay sau vế căn cứ; mỗi đoạn thường 2-5 chip. Chip phải khớp đúng dữ liệu ở trên (cung, sao, độ sáng, Hóa). Cú pháp:",
  "  [Cung×Sao]              → 1 sao tại 1 cung vd: [Mệnh×Thái Dương(H)]",
  "  [Cung→Cung]+Hóa         → 1 phi hóa OUT    vd: [Mệnh→Phu Thê]+Quyền",
  "  [Cung⟵Cung]+Hóa         → 1 phi hóa IN     vd: [Mệnh⟵Phụ Mẫu]+Lộc",
  "  [Cung↔Cung]             → đối/tam hợp      vd: [Mệnh↔Thiên Di]",
  "  [Cung↔Cung]+Triệt/Tuần  → trục Triệt/Tuần  vd: [Mệnh↔Huynh Đệ]+Tuần",
  "Cách cục nêu bằng tên in đậm (**Tên cách**) kèm chip của sao làm nên cách.",
  "KHÔNG đặt nhãn [Tên cung] đứng riêng làm đầu câu.",
].join("\n");

export const ANTI_FABRICATION = [
  "═══ CHỐNG BỊA ═══",
  "1. KHÔNG nhắc sao KHÔNG có trong BẢN ĐỒ SAO trên (ngoại lệ: 12 sao vòng Tràng Sinh chỉ nằm trong khối VÒNG TRÀNG SINH nếu có; sao lưu của năm chỉ nằm trong khối SAO LƯU nếu có).",
  "2. KHÔNG đặt tên cách cục cổ điển (Tử Phủ Vũ Tướng, ...) trừ khi đủ điều kiện:",
  "   Tử Phủ Vũ Tướng = Tử Vi TỌA THỦ Mệnh + Thiên Phủ, Vũ Khúc, Thiên Tướng trong tam phương tứ chính.",
  "   Sát Phá Liêm Tham chỉ là tên một bộ sao, không phải cách cục cổ điển.",
  "3. KHÔNG phán sự kiện cụ thể theo năm, KHÔNG nói tuổi thọ, KHÔNG định mệnh. Chỉ nói xu hướng theo nhân quả, nhiều nhánh, có mốc vận hạn lấy từ khối VẬN HẠN.",
  "4. KHÔNG khẳng định bản chất linh hồn (\"bạn LÀ Old Soul\").",
  "5. Khi không chắc → nói chung hơn, KHÔNG bịa thêm.",
].join("\n");
