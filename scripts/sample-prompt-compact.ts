#!/usr/bin/env -S npx tsx
/**
 * Compose 1 sample COMPACT prompt cho palace-synthesis (Mệnh)
 * dùng lá số thật của user khangtran.btc@gmail.com.
 *
 * Format compact:
 *  - Quy ước rút gọn header
 *  - Star map 12 cung (Tier 1-5 đầy đủ, 1 dòng/cung)
 *  - Phi hóa OUT 12 cung (4 mũi tên/dòng)
 *  - Phi hóa IN focal palace (table)
 *  - Tam phương tứ chính (cung tự + đối + 2 tam hợp)
 *  - Meaning text (giữ phi hóa OUT + IN của cung Mệnh đầy đủ)
 *  - Citation rules + checklist
 *
 * Run: npx tsx scripts/sample-prompt-compact.ts
 */

import { createClient } from "@supabase/supabase-js";
import { readFileSync, writeFileSync } from "fs";
import { resolve } from "path";

// Load env
const raw = readFileSync(resolve(__dirname, "..", ".env.local"), "utf8");
for (const l of raw.split("\n")) {
  const m = /^([A-Z_]+)=(.*)$/.exec(l.trim());
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
}

import {
  computeAstrolabe,
  resolvePeriod,
  branchIndex,
  resolveOutgoingPhiHoa,
  getPalaceRings,
  resolveTrietTuanPairs,
  mutagenToKey,
  type Astrolabe,
  type Palace,
  type PeriodInfo,
  type MutagenKey,
} from "../src/lib/iztro-service";
import { buildKnowledgeIndex, type KnowledgeIndex } from "../src/lib/interpretation/knowledge-types";
import { buildChartCenterInfo } from "../src/lib/chart-center-info";

// ── Brightness shorthand ───────────────────────────────────────────────────
const BRIGHTNESS_SHORT: Record<string, string> = {
  "Miếu": "M", "Vượng": "V", "Đắc": "Đ", "Lợi": "L",
  "Bình": "B", "Hãm": "H", "Bất": "H", "Hạn": "Hạ",
};
function shortB(b?: string | null): string {
  if (!b) return "";
  return BRIGHTNESS_SHORT[b] ?? b;
}

const MUTAGEN_VI: Record<MutagenKey, string> = {
  loc: "Lộc", quyen: "Quyền", khoa: "Khoa", ki: "Kỵ",
};

// ── Star tier classification ───────────────────────────────────────────────
const TIER_CHINH = new Set([
  "Tử Vi", "Thiên Cơ", "Thái Dương", "Vũ Khúc", "Thiên Đồng", "Liêm Trinh",
  "Thiên Phủ", "Thái Âm", "Tham Lang", "Cự Môn", "Thiên Tướng", "Thiên Lương",
  "Thất Sát", "Phá Quân",
]);
const TIER_CAT = new Set([
  "Tả Phù", "Hữu Bật", "Văn Xương", "Văn Khúc",
  "Thiên Khôi", "Thiên Việt", "Lộc Tồn",
]);
const TIER_SAT = new Set([
  "Hỏa Tinh", "Linh Tinh", "Đà La", "Kình Dương",
]);
const TIER_PHU = new Set([
  "Thiên Mã", "Hồng Loan", "Hỉ Thần", "Hỷ Thần", "Long Trì", "Phượng Các",
  "Long Đức", "Thiên Đức", "Thiên Quan", "Thiên Phúc",
  "Tam Thai", "Bát Tọa", "Đài Phụ", "Phong Cáo",
  "Thiên Khốc", "Thiên Hư", "Cô Thần", "Quả Tú",
  "Thiên Hình", "Thiên Diêu", "Đẩu Quân", "Phá Toái", "Phỉ Liêm",
  "Hóa Lộc", "Hóa Quyền", "Hóa Khoa", "Hóa Kỵ",
]);
const TRIET_TUAN_NAMES = new Set(["Triệt Lộ", "Triệt", "Không Vong", "Tuần Không", "Tuần"]);
const RING_STAR_PREFIXES = ["Tướng", "Tử", "Thái Tuế", "Trường Sinh", "Mộc Dục", "Quan Đới", "Lâm Quan", "Đế Vượng", "Suy", "Bệnh", "Tử", "Mộ", "Tuyệt", "Thai", "Dưỡng"];

// ── Format 1 star compactly ────────────────────────────────────────────────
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
  trietTuan: string[]; // Triệt/Tuần markers
}

function bucketize(palace: Palace, trietPair: [string, string] | null, tuanPair: [string, string] | null): PalaceStarBucket {
  const bucket: PalaceStarBucket = {
    chinh: [], cat: [], sat: [], phu: [], vong: [], trietTuan: [],
  };
  for (const s of palace.majorStars) {
    bucket.chinh.push({ name: String(s.name), brightness: (s as { brightness?: string }).brightness, mutagen: (s as { mutagen?: string }).mutagen });
  }
  for (const s of palace.minorStars) {
    const rs: RawStar = { name: String(s.name), brightness: (s as { brightness?: string }).brightness, mutagen: (s as { mutagen?: string }).mutagen };
    if (TIER_CAT.has(rs.name)) bucket.cat.push(rs);
    else if (TIER_SAT.has(rs.name)) bucket.sat.push(rs);
    else bucket.phu.push(rs);
  }
  for (const s of palace.adjectiveStars) {
    const name = String(s.name);
    if (TRIET_TUAN_NAMES.has(name)) continue; // handled separately
    if (TIER_PHU.has(name)) {
      bucket.phu.push({ name });
    } else {
      bucket.vong.push(name);
    }
  }
  // Triệt/Tuần markers
  if (trietPair && trietPair.includes(palace.earthlyBranch)) {
    const partner = trietPair.find((b) => b !== palace.earthlyBranch);
    bucket.trietTuan.push(`⊘Triệt↔${partner}`);
  }
  if (tuanPair && tuanPair.includes(palace.earthlyBranch)) {
    const partner = tuanPair.find((b) => b !== palace.earthlyBranch);
    bucket.trietTuan.push(`⊙Tuần↔${partner}`);
  }
  return bucket;
}

function fmtPalaceLine(palace: Palace, bucket: PalaceStarBucket): string {
  const tags = [`[${palace.name}|${palace.earthlyBranch}|${palace.heavenlyStem}]`];
  const groups: string[] = [];
  if (bucket.chinh.length === 0) groups.push("(vô chính tinh)");
  else groups.push(bucket.chinh.map(fmtStar).join(" · "));
  if (bucket.cat.length > 0) groups.push("⊕ " + bucket.cat.map(fmtStar).join(" · "));
  if (bucket.sat.length > 0) groups.push("⊖ " + bucket.sat.map(fmtStar).join(" · "));
  if (bucket.phu.length > 0) groups.push("◇ " + bucket.phu.map(fmtStar).join(" · "));
  if (bucket.vong.length > 0) groups.push("○ " + bucket.vong.join(" · "));
  if (bucket.trietTuan.length > 0) groups.push(bucket.trietTuan.join(" · "));
  return tags.join(" ") + " " + groups.join(" │ ");
}

// ── Phi hóa OUT 1 line per palace ─────────────────────────────────────────
function fmtPhiHoaOutLine(astrolabe: Astrolabe, palace: Palace, period: PeriodInfo): string {
  const out = resolveOutgoingPhiHoa(astrolabe, palace, period.palaceNamesByBranchIndex);
  const arrows = out.map((o) => {
    const target = o.isSelf ? `${palace.name}⟲` : (o.targetPalace ?? "?");
    return `${MUTAGEN_VI[o.key]}→${target} via ${o.starName}`;
  });
  return `[${palace.name}|${palace.heavenlyStem}] ${arrows.join(" │ ")}`;
}

// ── MAIN ──────────────────────────────────────────────────────────────────
const USER_EMAIL = "khangtran.btc@gmail.com";

(async () => {
  const sb = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!,
    { auth: { persistSession: false } },
  );

  // 1. Fetch user's chart
  const { data: users } = await sb.auth.admin.listUsers();
  const user = users?.users.find((u) => u.email === USER_EMAIL);
  if (!user) {
    console.error("User not found:", USER_EMAIL);
    process.exit(1);
  }
  const { data: charts, error: cErr } = await sb
    .from("charts")
    .select("id, input")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1);
  if (cErr || !charts || charts.length === 0) {
    console.error("No chart found");
    process.exit(1);
  }
  const chart = charts[0];
  const input = chart.input;
  console.log("Chart input:", JSON.stringify(input, null, 2));

  // 2. Compute astrolabe
  const astrolabe = computeAstrolabe(input);
  const period = resolvePeriod(astrolabe, "natal", new Date());
  const trietTuan = resolveTrietTuanPairs(astrolabe);
  const trietPair = trietTuan.triet?.branches ?? null;
  const tuanPair = trietTuan.tuan?.branches ?? null;
  const centerInfo = buildChartCenterInfo(astrolabe);

  // Focal palace = Mệnh
  const focalPalace = astrolabe.palaces.find((p) => p.name === "Mệnh")!;

  // 3. Fetch DB knowledge for phi hóa meaning lookup
  const [emit, receive] = await Promise.all([
    sb.from("tuvi_phi_hoa_emit").select("source_palace, target_palace, mutagen_key, meaning"),
    sb.from("tuvi_phi_hoa_receive").select("target_palace, source_palace, mutagen_key, meaning"),
  ]);
  const emitMap = new Map<string, string>();
  for (const r of (emit.data ?? [])) {
    emitMap.set(`${r.source_palace}|${r.target_palace}|${r.mutagen_key}`, r.meaning);
  }
  const receiveMap = new Map<string, string>();
  for (const r of (receive.data ?? [])) {
    receiveMap.set(`${r.target_palace}|${r.source_palace}|${r.mutagen_key}`, r.meaning);
  }

  // 4. Compose compact prompt
  const lines: string[] = [];

  // Header — quy ước
  lines.push("# LUẬN GIẢI CUNG MỆNH — định dạng rút gọn");
  lines.push("");
  lines.push("═══ QUY ƯỚC RÚT GỌN ═══");
  lines.push("Cú pháp sao:  <Tên>(<độ sáng>)+<Hóa natal><⟲tự hóa>");
  lines.push("Độ sáng:      M=Miếu V=Vượng Đ=Đắc L=Lợi B=Bình H=Hãm Hạ=Hạn");
  lines.push("Hóa natal:    +Lộc · +Quyền · +Khoa · +Kỵ");
  lines.push("Tự hóa:       sao⟲ (cung tự sinh Hóa qua chính can mình)");
  lines.push("Tier sao:     ⊕ Cát · ⊖ Sát · ◇ Phụ · ○ Vòng (Tướng/Tử/Thái Tuế/Trường Sinh)");
  lines.push("Triệt/Tuần:   ⊘Triệt↔<chi đối>  ·  ⊙Tuần↔<chi đối>");
  lines.push("Phi hóa:      <Hóa>→<đích cung> via <sao mang Hóa>  (⟲ = tự hóa)");
  lines.push("Cung tag:     [<TênCung>|<chi>|<can>]");
  lines.push("");

  // Khung lá số
  if (centerInfo) {
    lines.push("═══ KHUNG LÁ SỐ ═══");
    lines.push(`Năm sinh ${centerInfo.hoaGiapYear} · ${centerInfo.amDuongGioiTinh}${centerInfo.amDuongNghichLy ? "(nghịch)" : "(thuận)"} · Mệnh ${centerInfo.menhNapAm}(${centerInfo.menhNapAmElement}) · Cục ${centerInfo.cuc} · ${centerInfo.menhCucRelation}`);
    lines.push(`Thân: ${centerInfo.thanCuMenh ? "cư Mệnh" : `cư ${centerInfo.thanPalaceName}(${centerInfo.bodyBranch})`} · Mệnh chủ: ${centerInfo.menhChu} · Thân chủ: ${centerInfo.thanChu}`);
    lines.push("");
  }

  // Star map 12 cung
  lines.push("═══ BẢN ĐỒ SAO 12 CUNG ═══");
  for (const p of astrolabe.palaces) {
    const bucket = bucketize(p, trietPair as [string, string] | null, tuanPair as [string, string] | null);
    lines.push(fmtPalaceLine(p, bucket));
  }
  lines.push("");

  // Phi hóa OUT 12 cung
  lines.push("═══ PHI HÓA XUẤT (12 cung × 4 Hóa) ═══");
  for (const p of astrolabe.palaces) {
    lines.push(fmtPhiHoaOutLine(astrolabe, p, period));
  }
  lines.push("");

  // Tam phương tứ chính của focal
  const focalIdx = astrolabe.palaces.findIndex((p) => p.name === "Mệnh");
  const oppPalace = astrolabe.palaces[(focalIdx + 6) % 12];
  const trine1 = astrolabe.palaces[(focalIdx + 4) % 12];
  const trine2 = astrolabe.palaces[(focalIdx + 8) % 12];
  lines.push(`═══ TAM PHƯƠNG TỨ CHÍNH của [${focalPalace.name}] ═══`);
  for (const [role, p] of [["Tự", focalPalace], ["Đối", oppPalace], ["Tam-3", trine1], ["Tam-9", trine2]] as const) {
    const bucket = bucketize(p as Palace, trietPair as [string, string] | null, tuanPair as [string, string] | null);
    lines.push(`${role}:  ${fmtPalaceLine(p as Palace, bucket)}`);
  }
  lines.push("");

  // Phi hóa IN của focal — bắn từ 11 cung khác → focal
  lines.push(`═══ PHI HÓA NHẬP vào [${focalPalace.name}] ═══`);
  for (const src of astrolabe.palaces) {
    if (src.name === focalPalace.name) continue;
    const out = resolveOutgoingPhiHoa(astrolabe, src, period.palaceNamesByBranchIndex);
    for (const o of out) {
      if (o.targetPalace === focalPalace.name && !o.isSelf) {
        lines.push(`${MUTAGEN_VI[o.key]}⟵${src.name}(${src.heavenlyStem}) via ${o.starName}`);
      }
    }
  }
  lines.push("");

  // ── Meaning text — chỉ phi hóa OUT + IN của Mệnh
  lines.push(`═══ Ý NGHĨA PHI HÓA — chi tiết cung [${focalPalace.name}] ═══`);
  lines.push("");

  lines.push("## Phi hóa xuất từ Mệnh");
  const focalOut = resolveOutgoingPhiHoa(astrolabe, focalPalace, period.palaceNamesByBranchIndex);
  for (const o of focalOut) {
    const tgt = o.isSelf ? "Mệnh" : (o.targetPalace ?? "?");
    const key = `${focalPalace.name}|${tgt}|${o.key}`;
    const meaning = emitMap.get(key);
    lines.push(`### ${MUTAGEN_VI[o.key]}→${tgt} via ${o.starName}${o.isSelf ? " (TỰ HÓA)" : ""}`);
    lines.push(meaning ?? "(chưa có nội dung)");
    lines.push("");
  }

  lines.push("## Phi hóa nhập vào Mệnh");
  for (const src of astrolabe.palaces) {
    if (src.name === focalPalace.name) continue;
    const out = resolveOutgoingPhiHoa(astrolabe, src, period.palaceNamesByBranchIndex);
    for (const o of out) {
      if (o.targetPalace === focalPalace.name && !o.isSelf) {
        const key = `${focalPalace.name}|${src.name}|${o.key}`;
        const meaning = receiveMap.get(key);
        lines.push(`### ${MUTAGEN_VI[o.key]}⟵${src.name} via ${o.starName}`);
        lines.push(meaning ?? "(chưa có nội dung)");
        lines.push("");
      }
    }
  }

  // Citation rules
  lines.push("═══ QUY TẮC CITATION ═══");
  lines.push("Khi viết, cite cụ thể:");
  lines.push("  [Cung]                       → 1 cung      vd: [Mệnh]");
  lines.push("  [Cung×Sao]                   → 1 sao tại 1 cung  vd: [Mệnh×Thất Sát(V)]");
  lines.push("  [Cung→Cung]+Hóa              → 1 mũi tên phi hóa OUT  vd: [Mệnh→Phu Thê]+Quyền");
  lines.push("  [Cung⟵Cung]+Hóa              → 1 mũi tên phi hóa IN   vd: [Mệnh⟵Phụ Mẫu]+Lộc");
  lines.push("  [Cung↔Cung]                  → đối/tam hợp  vd: [Mệnh↔Thiên Di]");
  lines.push("");
  lines.push("PHẢI cite ít nhất:");
  lines.push("  - TẤT CẢ chính tinh trong cung Mệnh");
  lines.push("  - TẤT CẢ chính tinh + sát/cát tại 3 cung tam phương tứ chính (Đối + Tam-3 + Tam-9)");
  lines.push("  - 4/4 mũi tên Phi hóa OUT từ Mệnh");
  lines.push("  - TẤT CẢ Phi hóa IN vào Mệnh");
  lines.push("  - Triệt/Tuần nếu có");
  lines.push("");
  lines.push("═══ ANTI-FABRICATION ═══");
  lines.push("1. KHÔNG nhắc sao KHÔNG có trong BẢN ĐỒ SAO trên.");
  lines.push("2. KHÔNG đặt tên cách cục cổ điển (Tử Phủ Vũ Tướng, ...) trừ khi đủ điều kiện:");
  lines.push("   Tử Phủ Vũ Tướng = Tử Vi TỌA THỦ Mệnh + Thiên Phủ, Vũ Khúc, Thiên Tướng trong tam phương tứ chính.");
  lines.push("   Sát Phá Liêm Tham chỉ là tên một bộ sao, không phải cách cục cổ điển.");
  lines.push("3. KHÔNG tiên đoán năm/sự kiện cụ thể.");
  lines.push("4. KHÔNG khẳng định bản chất linh hồn (\"bạn LÀ Old Soul\").");
  lines.push("5. Khi không chắc → cite nhiều, KHÔNG bịa thêm.");
  lines.push("");
  lines.push("═══ NHIỆM VỤ ═══");
  lines.push("Luận giải cung Mệnh theo 4 phần:");
  lines.push("## Bản chất cách cục    [2-3 câu — cite chính tinh + brightness]");
  lines.push("## Tương tác giữa các phần  [3-5 câu — cite cụm sao × phi hóa × tam phương]");
  lines.push("## Bài học cốt lõi      [3-5 câu]");
  lines.push("## Câu hỏi mở           [1-2 câu — không hứa, không đoán]");
  lines.push("");
  lines.push("ĐỘ DÀI: 350-550 từ. Coverage citation ≥ 80%.");

  const output = lines.join("\n");
  writeFileSync("/tmp/sample-prompt-compact.md", output);
  console.log("\n✓ Written to /tmp/sample-prompt-compact.md");
  console.log(`  Length: ${output.length} chars ≈ ${Math.round(output.length / 3.5)} tokens`);
})();
