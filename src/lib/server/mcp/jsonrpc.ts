/** JSON-RPC 2.0 + MCP Streamable HTTP (spec 2025-06-18), stateless, không SDK. */

import { SERVER_INFO } from "./meta";
import { callTool, isToolName, toolsFor, type ToolContext } from "./tools";

export const SUPPORTED_PROTOCOLS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"] as const;
export const INSTRUCTIONS =
  "Story: máy chủ lá số Tử Vi Đẩu Số của MỘT tài khoản. Trong ứng dụng, mỗi chart_id là một hồ sơ (một người). Bắt đầu bằng list_charts để lấy chart_id; get_chart / get_palace / get_period để đào sâu, get_timeline cho dòng Đại hạn / Lưu niên / Tiểu hạn nhiều năm, get_can_xuong cho Cân xương (lăng kính dân gian, kèm bài ca theo giới tính), get_discipline cho lá số Hoàng Đạo, Thần số học và Cao Ly Đầu Hình của cùng hồ sơ, lookup_knowledge để tra khái niệm theo tên (kind=can_xuong tra bài ca nam / nữ của từng mức cân lượng, kind=lai_nhan tra Lai Nhân cung theo tên cung, kind=hoang_dao / than_so / cao_ly tra ba bộ môn kia), search_knowledge để tìm theo nội dung. " +
  "TRƯỚC khi luận phần nào, đọc skill của phần đó bằng get_skill (tu-vi, van-han, hoang-dao, than-so, can-xuong, cao-ly, tre-em). Hồ sơ có child = true là trẻ dưới 16 tuổi: đọc skill tre-em trước, không ghép Cao Ly. Mỗi phản hồi của tool có khối cuối {\"story\": …}: server và library là phiên bản máy chủ và thư viện, chart là phiên bản hồ sơ (gửi lại làm expected_version khi sửa), skills là bài nên đọc, page.hasMore = true nghĩa là danh sách còn trang sau (gọi lại với offset = page.nextOffset). Khối này dành cho agent, không đọc cho người dùng. " +
  "get_lens cho biết cách luận (khung + tầng) chủ đang chọn cho lá số; đọc theo cách luận đó (get_palace layer=lens). " +
  "Khung đọc: phản chiếu, không phải bói — mô tả khuôn mẫu hành vi để tự quan sát, không dự đoán sự kiện, không khẳng định bản chất con người, kết bằng một quan sát trần thuật (không kết bằng câu hỏi). " +
  "Nếu kết nối có quyền ghi: create_chart / update_chart tạo hoặc sửa lá số (mỗi lần sửa là một phiên bản, chủ khôi phục được; moment là giờ đồng hồ và nơi sinh cho Hoàng Đạo); set_lens đổi cách luận; hide_chart ẩn lá số (khỏi web và list_charts, không xoá), list_hidden_charts / unhide_chart xem và mở lại lá số đã ẩn. Không có thao tác xoá, không gọi LLM. Xác nhận với người dùng trước khi sửa, ẩn hoặc mở lại lá số.";

export interface JsonRpcResponse {
  jsonrpc: "2.0";
  id: string | number | null;
  result?: unknown;
  error?: { code: number; message: string; data?: unknown };
}

const err = (id: JsonRpcResponse["id"], code: number, message: string): JsonRpcResponse => ({ jsonrpc: "2.0", id, error: { code, message, data: { server: SERVER_INFO.version } } });
const ok = (id: JsonRpcResponse["id"], result: object): JsonRpcResponse => ({ jsonrpc: "2.0", id, result: { ...result, _meta: { "engineer.solo.story/server": SERVER_INFO.version } } });

/** null = không có phản hồi (notification / response từ client → HTTP 202). */
export async function handleMessage(msg: unknown, ctx: ToolContext): Promise<JsonRpcResponse | null> {
  if (typeof msg !== "object" || msg === null || Array.isArray(msg)) return err(null, -32600, "Invalid Request");
  const m = msg as { jsonrpc?: unknown; id?: unknown; method?: unknown; params?: unknown; result?: unknown; error?: unknown };
  if (m.jsonrpc !== "2.0") return err(null, -32600, "Invalid Request");
  const hasId = typeof m.id === "string" || typeof m.id === "number";

  if (typeof m.method !== "string") {
    // Response của client gửi cho server — chấp nhận và bỏ qua.
    if (hasId && ("result" in m || "error" in m)) return null;
    return err(hasId ? (m.id as string | number) : null, -32600, "Invalid Request");
  }
  if (!hasId) return null; // notification (notifications/initialized, notifications/cancelled…)
  const id = m.id as string | number;
  const params = (typeof m.params === "object" && m.params !== null ? m.params : {}) as Record<string, unknown>;

  switch (m.method) {
    case "initialize": {
      const asked = typeof params.protocolVersion === "string" ? params.protocolVersion : "";
      const version = (SUPPORTED_PROTOCOLS as readonly string[]).includes(asked) ? asked : SUPPORTED_PROTOCOLS[0];
      return ok(id, {
        protocolVersion: version,
        capabilities: { tools: { listChanged: false } },
        serverInfo: SERVER_INFO,
        instructions: INSTRUCTIONS,
      });
    }
    case "ping":
      return ok(id, {});
    case "tools/list":
      return ok(id, { tools: toolsFor(ctx.principal) });
    case "tools/call": {
      const name = params.name;
      if (typeof name !== "string" || !isToolName(name)) return err(id, -32602, `Unknown tool: ${String(name)}`);
      const args = params.arguments;
      if (args !== undefined && (typeof args !== "object" || args === null || Array.isArray(args))) return err(id, -32602, "arguments phải là object");
      return ok(id, await callTool(name, (args ?? {}) as Record<string, unknown>, ctx));
    }
    default:
      return err(id, -32601, `Method not found: ${m.method}`);
  }
}
