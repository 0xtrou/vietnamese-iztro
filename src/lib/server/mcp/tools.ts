/** Định nghĩa + thực thi các tool MCP. TẤT CẢ chỉ đọc; không tool nào ghi hay gọi LLM. */

import { getDB } from "@/lib/db/d1";
import { exportChart, exportPalace, exportPeriod, PERIOD_KINDS, BRANCHES } from "@/lib/server/chart-export";
import type { PeriodKind } from "@/lib/iztro-service";
import type { ChartRow } from "@/lib/actions/chart";
import type { Principal } from "./access";
import { KNOWLEDGE_KINDS, lookupKnowledge, type KnowledgeKind } from "./knowledge-lookup";

export interface ToolContext {
  chart: ChartRow;
  principal: Principal;
}

export interface ToolResult {
  content: { type: "text"; text: string }[];
  isError?: boolean;
}

const periodProps = {
  periodKind: {
    type: "string", enum: PERIOD_KINDS, default: "natal",
    description: "Giai đoạn: natal (Bản Mệnh), decadal (Đại Hạn), yearly (Lưu Niên), ageYearly (Tiểu Hạn).",
  },
  refYear: { type: "integer", minimum: 1900, maximum: 2200, description: "Năm tham chiếu (mặc định năm hiện tại). Bỏ qua khi periodKind=natal." },
  format: { type: "string", enum: ["markdown", "json"], default: "markdown", description: "Định dạng kết quả." },
} as const;

const READ_ONLY = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } as const;

export const TOOLS = [
  {
    name: "get_chart",
    title: "Tổng quan lá số",
    description:
      "Toàn bộ dữ liệu cấu trúc của lá số: thông tin sinh, khung lá số, 12 cung (mọi sao, độ sáng, ngũ hành, Hóa natal, tự hóa, 4 vòng, vòng Tràng Sinh + bốn bộ tam hợp ↔ nhóm cung, Tuần/Triệt, tuổi Đại hạn, cụm sao, trục, tam hợp, cách cục), khối Cung Thân (Thân cư cung nào, sao tại cung, văn xuôi Thân cư), bảy mục luận giải chung (bốn khía cạnh + Cung Thân, Mệnh – Tài – Quan, Mệnh – Tật Ách – Thân) và giai đoạn đang xem. Khung đọc: phản chiếu, không phải bói.",
    inputSchema: { type: "object", properties: periodProps, additionalProperties: false },
    annotations: READ_ONLY,
  },
  {
    name: "get_palace",
    title: "Một cung",
    description: "Chi tiết một cung kèm văn xuôi kiến thức (bản chất cung, mô tả sao, sao Tràng Sinh + bộ tam hợp, ý nghĩa phi hóa, cụm sao, cách cục). `branch` là chi (Tý…Hợi) hoặc tên cung theo giai đoạn (vd Tài Bạch).",
    inputSchema: {
      type: "object",
      properties: { branch: { type: "string", description: `Chi cung (${BRANCHES.join(", ")}) hoặc tên cung.` }, ...periodProps },
      required: ["branch"], additionalProperties: false,
    },
    annotations: READ_ONLY,
  },
  {
    name: "get_period",
    title: "Vận hạn",
    description: "Giai đoạn đang chọn: tuổi, can giai đoạn, Mệnh giai đoạn, phi hóa giai đoạn và nơi đáp, cung đổi tên, lưu sao của năm.",
    inputSchema: { type: "object", properties: periodProps, additionalProperties: false },
    annotations: READ_ONLY,
  },
  {
    name: "list_saved_readings",
    title: "Luận giải đã lưu",
    description: "Danh sách luận giải LLM đã lưu của lá số. Chỉ dành cho chủ lá số (cần token / OAuth).",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: READ_ONLY,
  },
  {
    name: "get_saved_reading",
    title: "Đọc một luận giải đã lưu",
    description: "Nội dung một luận giải đã lưu theo `id` lấy từ list_saved_readings. Chỉ dành cho chủ lá số.",
    inputSchema: { type: "object", properties: { id: { type: "string" } }, required: ["id"], additionalProperties: false },
    annotations: READ_ONLY,
  },
  {
    name: "lookup_knowledge",
    title: "Tra cứu kiến thức",
    description: "Tra kho kiến thức: sao, cung, Tứ Hóa, độ sáng, chi, cách cục, trang_sinh (12 sao vòng Tràng Sinh hoặc bộ tam hợp: tra theo tên sao, id bộ như quan_tu_duong, hoặc tên bộ), than_cu (Thân cư 6 cung: Mệnh, Phúc Đức, Quan Lộc, Thiên Di, Tài Bạch, Phu Thê). Bỏ trống `name` để liệt kê các mục.",
    inputSchema: {
      type: "object",
      properties: {
        kind: { type: "string", enum: KNOWLEDGE_KINDS },
        name: { type: "string", description: "Tên cần tra (không phân biệt dấu/hoa thường)." },
      },
      required: ["kind"], additionalProperties: false,
    },
    annotations: READ_ONLY,
  },
] as const;

export class ToolArgError extends Error {}

function text(t: string): ToolResult {
  return { content: [{ type: "text", text: t }] };
}
function fail(t: string): ToolResult {
  return { content: [{ type: "text", text: t }], isError: true };
}

function periodArgs(a: Record<string, unknown>) {
  const kind = (a.periodKind ?? "natal") as PeriodKind;
  if (!PERIOD_KINDS.includes(kind)) throw new ToolArgError("periodKind không hợp lệ");
  const refYear = a.refYear === undefined ? new Date().getFullYear() : a.refYear;
  if (typeof refYear !== "number" || !Number.isInteger(refYear) || refYear < 1900 || refYear > 2200) throw new ToolArgError("refYear không hợp lệ");
  const format = a.format === undefined ? "markdown" : a.format;
  if (format !== "markdown" && format !== "json") throw new ToolArgError("format không hợp lệ");
  return { opts: { periodKind: kind, refYear }, format: format as "markdown" | "json" };
}

const pretty = (v: unknown) => JSON.stringify(v, null, 1);
const OWNER_ONLY = "Cần token hoặc OAuth của chủ lá số để đọc luận giải đã lưu.";

export function isToolName(n: string): boolean {
  return TOOLS.some((t) => t.name === n);
}

export async function callTool(name: string, args: Record<string, unknown>, ctx: ToolContext): Promise<ToolResult> {
  try {
    switch (name) {
      case "get_chart": {
        const { opts, format } = periodArgs(args);
        const r = await exportChart(ctx.chart, { ...opts, level: "overview" });
        return text(format === "json" ? pretty(r.json) : r.markdown);
      }
      case "get_palace": {
        const { opts, format } = periodArgs(args);
        if (typeof args.branch !== "string" || !args.branch.trim() || args.branch.length > 40) throw new ToolArgError("Thiếu branch");
        const r = await exportPalace(ctx.chart, args.branch, opts);
        if (!r) return fail(`Không có cung "${args.branch}". Dùng chi (${BRANCHES.join(", ")}) hoặc tên cung.`);
        return text(format === "json" ? pretty(r.json) : r.markdown);
      }
      case "get_period": {
        const { opts, format } = periodArgs(args);
        const r = await exportPeriod(ctx.chart, opts);
        return text(format === "json" ? pretty(r.json) : r.markdown);
      }
      case "list_saved_readings": {
        if (!ctx.principal.isOwner) return fail(OWNER_ONLY);
        const { results } = await getDB()
          .prepare(
            `select cache_key, scope, layer, frame, branch, domain, period_key, prompt_version, created_at, length(text) as chars
               from llm_cache where chart_id = ?1 order by created_at desc limit 300`,
          )
          .bind(ctx.chart.id)
          .all<Record<string, unknown>>();
        return text(pretty(results.map(({ cache_key, ...rest }) => ({ id: cache_key, ...rest }))));
      }
      case "get_saved_reading": {
        if (!ctx.principal.isOwner) return fail(OWNER_ONLY);
        if (typeof args.id !== "string" || !args.id || args.id.length > 300) throw new ToolArgError("Thiếu id");
        const row = await getDB()
          .prepare("select scope, layer, frame, branch, domain, period_key, prompt_version, created_at, text from llm_cache where cache_key = ?1 and chart_id = ?2")
          .bind(args.id, ctx.chart.id)
          .first<Record<string, unknown>>();
        if (!row) return fail("Không tìm thấy luận giải này.");
        const { text: body, ...meta } = row;
        return text(`${pretty(meta)}\n\n${String(body)}`);
      }
      case "lookup_knowledge": {
        const kind = args.kind as KnowledgeKind;
        if (!KNOWLEDGE_KINDS.includes(kind)) throw new ToolArgError("kind không hợp lệ");
        const n = args.name === undefined ? "" : args.name;
        if (typeof n !== "string" || n.length > 80) throw new ToolArgError("name không hợp lệ");
        return text(await lookupKnowledge(kind, n));
      }
      default:
        return fail("Tool không tồn tại");
    }
  } catch (e) {
    if (e instanceof ToolArgError) return fail(e.message);
    console.error("[mcp] tool failed", name, e);
    return fail("Không xử lý được yêu cầu. Thử lại sau.");
  }
}
