/**
 * Định nghĩa + thực thi tool MCP cấp tài khoản.
 *  - Đọc (scope charts:read): list_charts, get_chart, get_palace, get_period, list_chart_history,
 *    list_saved_readings, get_saved_reading, lookup_knowledge.
 *  - Ghi (scope charts:write): create_chart, update_chart. Mọi lần ghi tạo một phiên bản trong lịch sử,
 *    chủ khôi phục được ở trang Kết nối của lá số. KHÔNG có tool xoá, không đổi chế độ công khai, không gọi LLM.
 */

import { getDB } from "@/lib/db/d1";
import { exportChart, exportPalace, exportPeriod, PERIOD_KINDS, BRANCHES } from "@/lib/server/chart-export";
import { TIME_BRANCHES, type PeriodKind } from "@/lib/iztro-service";
import { createChartFor, listVersions, sanitizeBirthInput, updateChartFor, type Actor } from "@/lib/server/chart-store";
import { listAgentCharts, loadAgentChart, type AgentChart, type Principal } from "./access";
import { KNOWLEDGE_KINDS, lookupKnowledge, type KnowledgeKind } from "./knowledge-lookup";
import { SCOPE_READ, SCOPE_WRITE } from "./oauth";

export interface ToolContext {
  principal: Principal;
}

export interface ToolResult {
  content: { type: "text"; text: string }[];
  isError?: boolean;
}

const chartIdProp = {
  chart_id: { type: "string", description: "id lá số (lấy từ list_charts)." },
} as const;

const periodProps = {
  periodKind: {
    type: "string", enum: PERIOD_KINDS, default: "natal",
    description: "Giai đoạn: natal (Bản Mệnh), decadal (Đại Hạn), yearly (Lưu Niên), ageYearly (Tiểu Hạn).",
  },
  refYear: { type: "integer", minimum: 1900, maximum: 2200, description: "Năm tham chiếu (mặc định năm hiện tại). Bỏ qua khi periodKind=natal." },
  format: { type: "string", enum: ["markdown", "json"], default: "markdown", description: "Định dạng kết quả." },
} as const;

const birthProps = {
  name: { type: "string", maxLength: 100, description: "Tên hiển thị của lá số." },
  gender: { type: "string", enum: ["male", "female"] },
  calendar: { type: "string", enum: ["solar", "lunar"], description: "Ngày sinh theo dương lịch (solar) hay âm lịch (lunar)." },
  date: { type: "string", pattern: "^\\d{4}-\\d{1,2}-\\d{1,2}$", description: "Ngày sinh YYYY-M-D, năm 1900–2100." },
  timeIndex: {
    type: "integer", minimum: 0, maximum: 12,
    description: `Giờ sinh: ${TIME_BRANCHES.map((t) => `${t.idx} = ${t.label}`).join("; ")}.`,
  },
  isLeapMonth: { type: "boolean", description: "Tháng nhuận (chỉ khi calendar=lunar)." },
  birthPlace: { type: "string", maxLength: 120, description: "Nơi sinh (tuỳ chọn, chỉ để ghi nhớ)." },
  options: {
    type: "object", additionalProperties: false,
    description: "Tuỳ chọn an sao (bỏ trống = mặc định phái Việt).",
    properties: {
      yearDivide: { type: "string", enum: ["exact", "normal"], description: "Năm can chi đổi từ Lập Xuân (exact) hay mùng 1 Tết (normal)." },
      horoscopeDivide: { type: "string", enum: ["exact", "normal"], description: "Đại hạn/lưu niên đổi năm từ Lập Xuân hay mùng 1 Tết." },
      ageDivide: { type: "string", enum: ["normal", "birthday"], description: "Tiểu hạn đổi theo năm âm lịch hay sinh nhật." },
      dayDivide: { type: "string", enum: ["forward", "current"], description: "Giờ Tý muộn tính sang ngày sau (forward) hay vẫn ngày đó (current)." },
      fixLeap: { type: "boolean", description: "Tháng nhuận: nửa đầu tính tháng trước, nửa sau tính tháng sau." },
    },
  },
} as const;

const READ_ONLY = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } as const;
const WRITE = { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false } as const;

export const TOOLS = [
  {
    name: "list_charts",
    title: "Danh sách lá số",
    description: "Các lá số trong tài khoản mà chủ cho agent thấy: id, tên, thông tin sinh, phiên bản hiện tại. Gọi đầu tiên để lấy chart_id.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: READ_ONLY,
  },
  {
    name: "get_chart",
    title: "Tổng quan lá số",
    description:
      "Toàn bộ dữ liệu cấu trúc của một lá số: thông tin sinh, khung lá số, 12 cung (mọi sao, độ sáng, ngũ hành, Hóa natal, tự hóa, 4 vòng, vòng Tràng Sinh + bốn bộ tam hợp ↔ nhóm cung, Tuần/Triệt, tuổi Đại hạn, cụm sao, trục, tam hợp, cách cục), khối Cung Thân (Thân cư cung nào, sao tại cung, văn xuôi Thân cư), bảy mục luận giải chung (bốn khía cạnh + Cung Thân, Mệnh – Tài – Quan, Mệnh – Tật Ách – Thân) và giai đoạn đang xem. Khung đọc: phản chiếu, không phải bói.",
    inputSchema: { type: "object", properties: { ...chartIdProp, ...periodProps }, required: ["chart_id"], additionalProperties: false },
    annotations: READ_ONLY,
  },
  {
    name: "get_palace",
    title: "Một cung",
    description: "Chi tiết một cung kèm văn xuôi kiến thức (bản chất cung, mô tả sao, sao Tràng Sinh + bộ tam hợp, ý nghĩa phi hóa, cụm sao, cách cục). `branch` là chi (Tý…Hợi) hoặc tên cung theo giai đoạn (vd Tài Bạch).",
    inputSchema: {
      type: "object",
      properties: { ...chartIdProp, branch: { type: "string", description: `Chi cung (${BRANCHES.join(", ")}) hoặc tên cung.` }, ...periodProps },
      required: ["chart_id", "branch"], additionalProperties: false,
    },
    annotations: READ_ONLY,
  },
  {
    name: "get_period",
    title: "Vận hạn",
    description: "Giai đoạn đang chọn của một lá số: tuổi, can giai đoạn, Mệnh giai đoạn, phi hóa giai đoạn và nơi đáp, cung đổi tên, lưu sao của năm.",
    inputSchema: { type: "object", properties: { ...chartIdProp, ...periodProps }, required: ["chart_id"], additionalProperties: false },
    annotations: READ_ONLY,
  },
  {
    name: "list_chart_history",
    title: "Lịch sử thay đổi",
    description: "Các phiên bản của một lá số (mới nhất trước): ai sửa (web / token / ứng dụng), lúc nào, thông tin sinh ở mỗi phiên bản.",
    inputSchema: { type: "object", properties: chartIdProp, required: ["chart_id"], additionalProperties: false },
    annotations: READ_ONLY,
  },
  {
    name: "list_saved_readings",
    title: "Luận giải đã lưu",
    description: "Danh sách luận giải AI đã lưu của một lá số.",
    inputSchema: { type: "object", properties: chartIdProp, required: ["chart_id"], additionalProperties: false },
    annotations: READ_ONLY,
  },
  {
    name: "get_saved_reading",
    title: "Đọc một luận giải đã lưu",
    description: "Nội dung một luận giải đã lưu theo `id` lấy từ list_saved_readings.",
    inputSchema: { type: "object", properties: { ...chartIdProp, id: { type: "string" } }, required: ["chart_id", "id"], additionalProperties: false },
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
  {
    name: "create_chart",
    title: "Tạo lá số",
    description: "Tạo lá số mới trong tài khoản (riêng tư). Cần quyền ghi. Hỏi lại người dùng nếu thiếu giờ sinh hoặc không rõ dương/âm lịch — đừng đoán.",
    inputSchema: { type: "object", properties: birthProps, required: ["name", "gender", "calendar", "date", "timeIndex"], additionalProperties: false },
    annotations: WRITE,
  },
  {
    name: "update_chart",
    title: "Sửa lá số",
    description:
      "Sửa thông tin sinh / tuỳ chọn an sao của một lá số. Chỉ gửi field cần đổi; field khác giữ nguyên. Cần quyền ghi. Mỗi lần sửa tạo phiên bản mới (khôi phục được) và xoá luận giải AI đã lưu của lá số. Không đổi được chế độ công khai, không xoá được lá số.",
    inputSchema: {
      type: "object",
      properties: {
        ...chartIdProp,
        ...birthProps,
        expected_version: { type: "integer", minimum: 1, description: "Phiên bản bạn đã đọc (từ list_charts). Nếu lá số đã đổi, lệnh bị từ chối thay vì ghi đè." },
      },
      required: ["chart_id"], additionalProperties: false,
    },
    annotations: WRITE,
  },
] as const;

type ToolName = (typeof TOOLS)[number]["name"];
const WRITE_TOOLS: ToolName[] = ["create_chart", "update_chart"];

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
const NOT_FOUND = "Không tìm thấy lá số này (hoặc chủ đã ẩn nó khỏi agent). Gọi list_charts để xem các chart_id hợp lệ.";

export function isToolName(n: string): boolean {
  return TOOLS.some((t) => t.name === n);
}

/** Tool mà principal được dùng (ẩn tool ghi khi không có scope ghi). */
export function toolsFor(principal: Principal) {
  const canWrite = principal.scopes.includes(SCOPE_WRITE);
  return TOOLS.filter((t) => canWrite || !WRITE_TOOLS.includes(t.name));
}

async function requireChart(ctx: ToolContext, args: Record<string, unknown>): Promise<AgentChart> {
  if (typeof args.chart_id !== "string" || !args.chart_id) throw new ToolArgError("Thiếu chart_id. Gọi list_charts để lấy.");
  const c = await loadAgentChart(ctx.principal.userId, args.chart_id);
  if (!c) throw new ToolArgError(NOT_FOUND);
  return c;
}

function birthSummary(c: AgentChart) {
  const i = c.chart.input;
  return {
    id: c.chart.id,
    name: c.chart.name,
    version: c.version,
    gender: i.gender,
    calendar: i.calendar,
    date: i.date,
    timeIndex: i.timeIndex,
    time: TIME_BRANCHES[i.timeIndex]?.label,
    ...(i.isLeapMonth ? { isLeapMonth: true } : {}),
    ...(i.birthPlace ? { birthPlace: i.birthPlace } : {}),
    ...(i.options && Object.keys(i.options).length ? { options: i.options } : {}),
    isPublic: c.chart.is_public,
    updatedAt: c.chart.updated_at,
  };
}

const BIRTH_KEYS = ["name", "gender", "calendar", "date", "timeIndex", "isLeapMonth", "birthPlace", "options"] as const;

export async function callTool(name: string, args: Record<string, unknown>, ctx: ToolContext): Promise<ToolResult> {
  const { principal } = ctx;
  if (!principal.scopes.includes(SCOPE_READ)) return fail("Token không có quyền đọc.");
  if (WRITE_TOOLS.includes(name as ToolName) && !principal.scopes.includes(SCOPE_WRITE)) {
    return fail("Kết nối này chỉ có quyền đọc. Chủ tài khoản cần cấp lại quyền tạo/sửa lá số.");
  }
  const actor: Actor = { kind: principal.kind, name: principal.actorName };
  try {
    switch (name) {
      case "list_charts": {
        const charts = await listAgentCharts(principal.userId);
        if (!charts.length) return text("Tài khoản chưa có lá số nào mà agent được thấy.");
        return text(pretty(charts.map(birthSummary)));
      }
      case "get_chart": {
        const { opts, format } = periodArgs(args);
        const c = await requireChart(ctx, args);
        const r = await exportChart(c.chart, { ...opts, level: "overview" });
        return text(format === "json" ? pretty(r.json) : r.markdown);
      }
      case "get_palace": {
        const { opts, format } = periodArgs(args);
        if (typeof args.branch !== "string" || !args.branch.trim() || args.branch.length > 40) throw new ToolArgError("Thiếu branch");
        const c = await requireChart(ctx, args);
        const r = await exportPalace(c.chart, args.branch, opts);
        if (!r) return fail(`Không có cung "${args.branch}". Dùng chi (${BRANCHES.join(", ")}) hoặc tên cung.`);
        return text(format === "json" ? pretty(r.json) : r.markdown);
      }
      case "get_period": {
        const { opts, format } = periodArgs(args);
        const c = await requireChart(ctx, args);
        const r = await exportPeriod(c.chart, opts);
        return text(format === "json" ? pretty(r.json) : r.markdown);
      }
      case "list_chart_history": {
        const c = await requireChart(ctx, args);
        const versions = (await listVersions(principal.userId, c.chart.id, 50)) ?? [];
        return text(pretty(versions.map((v) => ({
          version: v.version, action: v.action, at: v.createdAt,
          by: v.actorKind === "web" ? "web" : `${v.actorKind}:${v.actorName ?? ""}`,
          ...(v.restoredFrom ? { restoredFrom: v.restoredFrom } : {}),
          name: v.name, input: v.input,
        }))));
      }
      case "list_saved_readings": {
        const c = await requireChart(ctx, args);
        const { results } = await getDB()
          .prepare(
            `select cache_key, scope, layer, frame, branch, domain, period_key, prompt_version, created_at, length(text) as chars
               from llm_cache where chart_id = ?1 order by created_at desc limit 300`,
          )
          .bind(c.chart.id)
          .all<Record<string, unknown>>();
        return text(pretty(results.map(({ cache_key, ...rest }) => ({ id: cache_key, ...rest }))));
      }
      case "get_saved_reading": {
        if (typeof args.id !== "string" || !args.id || args.id.length > 300) throw new ToolArgError("Thiếu id");
        const c = await requireChart(ctx, args);
        const row = await getDB()
          .prepare("select scope, layer, frame, branch, domain, period_key, prompt_version, created_at, text from llm_cache where cache_key = ?1 and chart_id = ?2")
          .bind(args.id, c.chart.id)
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
      case "create_chart": {
        const s = sanitizeBirthInput(args);
        if (!s.ok) throw new ToolArgError(s.error);
        const r = await createChartFor(principal.userId, s.input, actor);
        if ("error" in r) return fail(r.error);
        const c = await loadAgentChart(principal.userId, r.id);
        return text(`Đã tạo lá số (riêng tư, phiên bản 1).\n${pretty(c ? birthSummary(c) : { id: r.id })}`);
      }
      case "update_chart": {
        const c = await requireChart(ctx, args);
        const changed = BIRTH_KEYS.filter((k) => args[k] !== undefined);
        if (!changed.length) throw new ToolArgError("Không có field nào để sửa.");
        const merged: Record<string, unknown> = { ...c.chart.input, name: c.chart.name };
        for (const k of changed) merged[k] = args[k];
        if (args.options !== undefined && args.options !== null && typeof args.options === "object") {
          merged.options = { ...(c.chart.input.options ?? {}), ...(args.options as object) };
        }
        const s = sanitizeBirthInput(merged);
        if (!s.ok) throw new ToolArgError(s.error);
        const expected = args.expected_version;
        if (expected !== undefined && (typeof expected !== "number" || !Number.isInteger(expected))) throw new ToolArgError("expected_version phải là số nguyên");
        const r = await updateChartFor(principal.userId, c.chart.id, s.input, actor, { expectedVersion: expected as number | undefined });
        if ("error" in r) return fail(r.error);
        const after = await loadAgentChart(principal.userId, c.chart.id);
        return text(`Đã sửa ${changed.join(", ")} → phiên bản ${r.version}. Chủ có thể khôi phục bản trước ở trang Kết nối của lá số.\n${pretty(after ? birthSummary(after) : { id: c.chart.id })}`);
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
