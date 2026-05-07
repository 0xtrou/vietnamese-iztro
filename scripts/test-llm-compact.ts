#!/usr/bin/env -S npx tsx
/**
 * Test compact prompt với LLM thật.
 *
 * 1. Compose system + user prompt như script sample-prompt-compact.ts
 * 2. POST lên LLM endpoint OpenAI-compatible
 * 3. Stream response → in ra console + ghi file
 * 4. Audit citation coverage
 */

import { createClient } from "@supabase/supabase-js";
import { readFileSync, writeFileSync } from "fs";
import { resolve } from "path";

const raw = readFileSync(resolve(__dirname, "..", ".env.local"), "utf8");
for (const l of raw.split("\n")) {
  const m = /^([A-Z_]+)=(.*)$/.exec(l.trim());
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
}

import {
  computeAstrolabe,
  resolvePeriod,
  resolveOutgoingPhiHoa,
  resolveTrietTuanPairs,
  mutagenToKey,
  type Astrolabe,
  type Palace,
  type PeriodInfo,
  type MutagenKey,
} from "../src/lib/iztro-service";
import { buildChartCenterInfo } from "../src/lib/chart-center-info";

const BRIGHTNESS_SHORT: Record<string, string> = {
  "Miếu":"M","Vượng":"V","Đắc":"Đ","Lợi":"L","Bình":"B","Hãm":"H","Bất":"H","Hạn":"Hạ",
};
const shortB = (b?:string|null) => b ? (BRIGHTNESS_SHORT[b] ?? b) : "";

const MUTAGEN_VI: Record<MutagenKey,string> = { loc:"Lộc", quyen:"Quyền", khoa:"Khoa", ki:"Kỵ" };

const TIER_CAT = new Set(["Tả Phù","Hữu Bật","Văn Xương","Văn Khúc","Thiên Khôi","Thiên Việt","Lộc Tồn"]);
const TIER_SAT = new Set(["Hỏa Tinh","Linh Tinh","Đà La","Kình Dương"]);
const TIER_PHU = new Set([
  "Thiên Mã","Hồng Loan","Hỉ Thần","Hỷ Thần","Long Trì","Phượng Các","Long Đức","Thiên Đức",
  "Thiên Quan","Thiên Phúc","Tam Thai","Bát Tọa","Đài Phụ","Phong Cáo","Thiên Khốc","Thiên Hư",
  "Cô Thần","Quả Tú","Thiên Hình","Thiên Diêu","Đẩu Quân","Phá Toái","Phỉ Liêm",
  "Hóa Lộc","Hóa Quyền","Hóa Khoa","Hóa Kỵ",
]);
const TRIET_TUAN_NAMES = new Set(["Triệt Lộ","Triệt","Không Vong","Tuần Không","Tuần"]);

interface RawStar { name:string; brightness?:string; mutagen?:string }
const fmtStar = (s:RawStar) => {
  const p = [s.name];
  if (s.brightness) p.push(`(${shortB(s.brightness)})`);
  if (s.mutagen) {
    const k = mutagenToKey(s.mutagen);
    if (k) p.push(`+${MUTAGEN_VI[k]}`);
  }
  return p.join("");
};

function bucketize(palace: Palace, triet:[string,string]|null, tuan:[string,string]|null) {
  const b = { chinh:[] as RawStar[], cat:[] as RawStar[], sat:[] as RawStar[], phu:[] as RawStar[], vong:[] as string[], trietTuan:[] as string[] };
  for (const s of palace.majorStars) b.chinh.push({ name:String(s.name), brightness:(s as {brightness?:string}).brightness, mutagen:(s as {mutagen?:string}).mutagen });
  for (const s of palace.minorStars) {
    const rs:RawStar = { name:String(s.name), brightness:(s as {brightness?:string}).brightness, mutagen:(s as {mutagen?:string}).mutagen };
    if (TIER_CAT.has(rs.name)) b.cat.push(rs);
    else if (TIER_SAT.has(rs.name)) b.sat.push(rs);
    else b.phu.push(rs);
  }
  for (const s of palace.adjectiveStars) {
    const n = String(s.name);
    if (TRIET_TUAN_NAMES.has(n)) continue;
    if (TIER_PHU.has(n)) b.phu.push({ name:n });
    else b.vong.push(n);
  }
  if (triet && triet.includes(palace.earthlyBranch)) b.trietTuan.push(`⊘Triệt↔${triet.find(x=>x!==palace.earthlyBranch)}`);
  if (tuan && tuan.includes(palace.earthlyBranch)) b.trietTuan.push(`⊙Tuần↔${tuan.find(x=>x!==palace.earthlyBranch)}`);
  return b;
}

const fmtPalaceLine = (p: Palace, b: ReturnType<typeof bucketize>) => {
  const tags = [`[${p.name}|${p.earthlyBranch}|${p.heavenlyStem}]`];
  const g: string[] = [];
  g.push(b.chinh.length === 0 ? "(vô chính tinh)" : b.chinh.map(fmtStar).join(" · "));
  if (b.cat.length) g.push("⊕ " + b.cat.map(fmtStar).join(" · "));
  if (b.sat.length) g.push("⊖ " + b.sat.map(fmtStar).join(" · "));
  if (b.phu.length) g.push("◇ " + b.phu.map(fmtStar).join(" · "));
  if (b.vong.length) g.push("○ " + b.vong.join(" · "));
  if (b.trietTuan.length) g.push(b.trietTuan.join(" · "));
  return tags.join(" ") + " " + g.join(" │ ");
};

(async () => {
  const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth:{persistSession:false} });
  const { data: users } = await sb.auth.admin.listUsers();
  const user = users?.users.find((u) => u.email === "khangtran.btc@gmail.com");
  if (!user) throw new Error("user not found");
  const { data: charts } = await sb.from("charts").select("id,input").eq("user_id", user.id).order("created_at",{ascending:false}).limit(1);
  const chart = charts![0];
  const astrolabe = computeAstrolabe(chart.input);
  const period = resolvePeriod(astrolabe, "natal", new Date());
  const tt = resolveTrietTuanPairs(astrolabe);
  const focal = astrolabe.palaces.find((p) => p.name === "Mệnh")!;
  const center = buildChartCenterInfo(astrolabe);

  const [emit, receive] = await Promise.all([
    sb.from("tuvi_phi_hoa_emit").select("source_palace,target_palace,mutagen_key,meaning"),
    sb.from("tuvi_phi_hoa_receive").select("target_palace,source_palace,mutagen_key,meaning"),
  ]);
  const emitMap = new Map((emit.data ?? []).map((r) => [`${r.source_palace}|${r.target_palace}|${r.mutagen_key}`, r.meaning]));
  const receiveMap = new Map((receive.data ?? []).map((r) => [`${r.target_palace}|${r.source_palace}|${r.mutagen_key}`, r.meaning]));

  // ── BUILD PROMPTS ──
  const triet = tt.triet?.branches as [string,string]|undefined ?? null;
  const tuan = tt.tuan?.branches as [string,string]|undefined ?? null;
  const lines: string[] = [];

  lines.push("# LUẬN GIẢI CUNG MỆNH — định dạng rút gọn", "");
  lines.push("═══ QUY ƯỚC RÚT GỌN ═══");
  lines.push("Cú pháp sao:  <Tên>(<độ sáng>)+<Hóa natal><⟲tự hóa>");
  lines.push("Độ sáng:      M=Miếu V=Vượng Đ=Đắc L=Lợi B=Bình H=Hãm Hạ=Hạn");
  lines.push("Hóa natal:    +Lộc · +Quyền · +Khoa · +Kỵ");
  lines.push("Tier sao:     ⊕ Cát · ⊖ Sát · ◇ Phụ · ○ Vòng");
  lines.push("Triệt/Tuần:   ⊘Triệt↔<chi đối> · ⊙Tuần↔<chi đối>");
  lines.push("Phi hóa:      <Hóa>→<đích cung> via <sao>  (⟲ = tự hóa)");
  lines.push("Cung tag:     [<TênCung>|<chi>|<can>]", "");

  if (center) {
    lines.push("═══ KHUNG LÁ SỐ ═══");
    lines.push(`Năm sinh ${center.hoaGiapYear} · ${center.amDuongGioiTinh}${center.amDuongNghichLy?"(nghịch)":"(thuận)"} · Mệnh ${center.menhNapAm}(${center.menhNapAmElement}) · Cục ${center.cuc} · ${center.menhCucRelation}`);
    lines.push(`Thân: ${center.thanCuMenh?"cư Mệnh":`cư ${center.thanPalaceName}(${center.bodyBranch})`} · Mệnh chủ: ${center.menhChu} · Thân chủ: ${center.thanChu}`, "");
  }

  lines.push("═══ BẢN ĐỒ SAO 12 CUNG ═══");
  for (const p of astrolabe.palaces) lines.push(fmtPalaceLine(p, bucketize(p, triet, tuan)));
  lines.push("");

  lines.push("═══ PHI HÓA XUẤT (12 cung × 4 Hóa) ═══");
  for (const p of astrolabe.palaces) {
    const out = resolveOutgoingPhiHoa(astrolabe, p, period.palaceNamesByBranchIndex);
    const arrows = out.map((o) => {
      const tgt = o.isSelf ? `${p.name}⟲` : (o.targetPalace ?? "?");
      return `${MUTAGEN_VI[o.key]}→${tgt} via ${o.starName}`;
    });
    lines.push(`[${p.name}|${p.heavenlyStem}] ${arrows.join(" │ ")}`);
  }
  lines.push("");

  const focalIdx = astrolabe.palaces.findIndex((p)=>p.name==="Mệnh");
  const tpct = [
    ["Tự", focal] as const,
    ["Đối", astrolabe.palaces[(focalIdx+6)%12]] as const,
    ["Tam-3", astrolabe.palaces[(focalIdx+4)%12]] as const,
    ["Tam-9", astrolabe.palaces[(focalIdx+8)%12]] as const,
  ];
  lines.push(`═══ TAM PHƯƠNG TỨ CHÍNH của [${focal.name}] ═══`);
  for (const [role, p] of tpct) lines.push(`${role}:  ${fmtPalaceLine(p, bucketize(p, triet, tuan))}`);
  lines.push("");

  lines.push(`═══ PHI HÓA NHẬP vào [${focal.name}] ═══`);
  for (const src of astrolabe.palaces) {
    if (src.name === focal.name) continue;
    const out = resolveOutgoingPhiHoa(astrolabe, src, period.palaceNamesByBranchIndex);
    for (const o of out) {
      if (o.targetPalace === focal.name && !o.isSelf) {
        lines.push(`${MUTAGEN_VI[o.key]}⟵${src.name}(${src.heavenlyStem}) via ${o.starName}`);
      }
    }
  }
  lines.push("");

  lines.push(`═══ Ý NGHĨA PHI HÓA — chi tiết cung [${focal.name}] ═══`, "");

  lines.push("## Phi hóa xuất từ Mệnh");
  const focalOut = resolveOutgoingPhiHoa(astrolabe, focal, period.palaceNamesByBranchIndex);
  for (const o of focalOut) {
    const tgt = o.isSelf ? "Mệnh" : (o.targetPalace ?? "?");
    const meaning = emitMap.get(`${focal.name}|${tgt}|${o.key}`);
    lines.push(`### ${MUTAGEN_VI[o.key]}→${tgt} via ${o.starName}${o.isSelf?" (TỰ HÓA)":""}`);
    lines.push(meaning ?? "(chưa có nội dung)", "");
  }

  lines.push("## Phi hóa nhập vào Mệnh");
  for (const src of astrolabe.palaces) {
    if (src.name === focal.name) continue;
    const out = resolveOutgoingPhiHoa(astrolabe, src, period.palaceNamesByBranchIndex);
    for (const o of out) {
      if (o.targetPalace === focal.name && !o.isSelf) {
        const meaning = receiveMap.get(`${focal.name}|${src.name}|${o.key}`);
        lines.push(`### ${MUTAGEN_VI[o.key]}⟵${src.name} via ${o.starName}`);
        lines.push(meaning ?? "(chưa có nội dung)", "");
      }
    }
  }

  // Citation rules
  lines.push("═══ QUY TẮC CITATION ═══");
  lines.push("Khi viết, cite cụ thể bằng cú pháp:");
  lines.push("  [Cung]  [Cung×Sao]  [Cung→Cung]+Hóa  [Cung⟵Cung]+Hóa  [Cung↔Cung]");
  lines.push("");
  lines.push("PHẢI cite ít nhất:");
  lines.push("  - TẤT CẢ chính tinh trong cung Mệnh");
  lines.push("  - TẤT CẢ chính tinh + sát/cát tại 3 cung tam phương tứ chính");
  lines.push("  - 4/4 mũi tên Phi hóa OUT từ Mệnh");
  lines.push("  - TẤT CẢ Phi hóa IN vào Mệnh");
  lines.push("  - Triệt/Tuần nếu có", "");
  lines.push("═══ ANTI-FABRICATION ═══");
  lines.push("1. KHÔNG nhắc sao KHÔNG có trong BẢN ĐỒ SAO trên.");
  lines.push("2. KHÔNG đặt tên cách cục cổ điển trừ khi đủ 4 sao đó hiện trong tam phương tứ chính.");
  lines.push("3. KHÔNG tiên đoán năm/sự kiện cụ thể.");
  lines.push("4. KHÔNG khẳng định bản chất linh hồn.");
  lines.push("5. Khi không chắc → cite nhiều, KHÔNG bịa thêm.", "");
  lines.push("═══ NHIỆM VỤ ═══");
  lines.push("Luận giải cung Mệnh theo 4 phần với heading markdown:");
  lines.push("## Bản chất cách cục");
  lines.push("## Tương tác giữa các phần");
  lines.push("## Bài học cốt lõi");
  lines.push("## Câu hỏi mở");
  lines.push("ĐỘ DÀI: 350-550 từ. Coverage citation ≥ 80%.");

  const userPrompt = lines.join("\n");
  const systemPrompt = [
    "Bạn là cố vấn Tử Vi Đẩu Số viết theo phong cách luận giải quan sát — KHÔNG bói toán.",
    "",
    "QUY TẮC NGÔN NGỮ: thuần Việt. Thuật ngữ Tử Vi giữ nguyên (Mệnh, Tử Vi, Hóa Lộc, miếu/vượng/đắc/hãm, tam phương tứ chính, ...).",
    "",
    "TRIẾT LÝ KHUNG (Bài học): Cung Mệnh = lớp học chính linh hồn đến học. Khó khăn = khảo nghiệm. Mục tiêu: thấy → chấp nhận → chuyển hóa.",
    "",
    "TẦNG ĐỌC (Tâm lý): vô thức, cách cục cảm xúc, cơ chế phản ứng tự động, mặt khuất nội tâm.",
    "",
    "Tuân thủ:",
    "1. Cite cụ thể bằng cú pháp [Cung×Sao], [Cung→Cung]+Hóa, ... khi đề cập sao/cung/Hóa.",
    "2. KHÔNG nhắc sao không có trong bản đồ.",
    "3. KHÔNG tiên đoán, KHÔNG nhãn cát/hung.",
    "4. Kết bằng câu hỏi mở.",
  ].join("\n");

  console.log("=== Calling LLM ===");
  console.log(`System: ${systemPrompt.length} chars`);
  console.log(`User:   ${userPrompt.length} chars`);
  console.log(`Model:  ${process.env.LLM_MODEL}`);
  console.log("");

  const startedAt = Date.now();
  const res = await fetch(`${process.env.LLM_BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${process.env.LLM_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.LLM_MODEL,
      stream: true,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    }),
  });

  if (!res.ok || !res.body) {
    console.error("LLM error:", res.status, await res.text().catch(()=>""));
    process.exit(1);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buf = "";
  let acc = "";
  process.stdout.write("=== STREAMING ===\n\n");
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    const ls = buf.split("\n");
    buf = ls.pop() ?? "";
    for (const raw of ls) {
      const line = raw.trim();
      if (!line.startsWith("data:")) continue;
      const data = line.slice(5).trim();
      if (data === "[DONE]") continue;
      try {
        const j = JSON.parse(data);
        const delta = j?.choices?.[0]?.delta?.content ?? "";
        if (delta) {
          acc += delta;
          process.stdout.write(delta);
        }
      } catch {/* skip */}
    }
  }
  const elapsed = Date.now() - startedAt;
  process.stdout.write("\n\n=== END ===\n");
  console.log(`\nTime: ${elapsed}ms · Output: ${acc.length} chars ≈ ${Math.round(acc.length/3.5)} tokens`);

  // Citation audit
  const citationRe = /\[[^\]\n]+\]/g;
  const citations = acc.match(citationRe) ?? [];
  console.log(`Citations found: ${citations.length}`);
  console.log("Sample citations:", citations.slice(0, 15).join(" "));

  writeFileSync("/tmp/llm-output-compact.md", `# LLM output\n\n${acc}\n\n---\nCitations: ${citations.length}\nTime: ${elapsed}ms\n`);
  console.log("\nFull output saved to /tmp/llm-output-compact.md");
})();
