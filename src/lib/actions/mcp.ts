"use server";

/**
 * HỢP ĐỒNG server actions cho tab "Kết nối" (MCP). Agent Backend thay phần thân,
 * KHÔNG đổi chữ ký. Tất cả owner-only.
 */

export interface McpTokenInfo {
  id: string;
  name: string;
  createdAt: string;
  lastUsedAt: string | null;
}

export interface McpClientInfo {
  id: string;
  name: string;
  createdAt: string;
  lastUsedAt: string | null;
}

export interface McpSettings {
  enabled: boolean;
  /** URL đầy đủ, vd https://iztro.solo.engineer/mcp/chart/<id> */
  endpoint: string;
  /** Lá số public: agent đọc không cần token. */
  isPublic: boolean;
  tokens: McpTokenInfo[];
  clients: McpClientInfo[];
}

export async function getMcpSettings(chartId: string): Promise<McpSettings | { error: string }> {
  void chartId;
  return { error: "Chưa có" };
}

export async function setMcpEnabled(chartId: string, enabled: boolean): Promise<{ ok: true } | { error: string }> {
  void chartId; void enabled;
  return { error: "Chưa có" };
}

/** Trả token thô MỘT lần; server chỉ lưu hash. */
export async function createMcpToken(chartId: string, name: string): Promise<{ id: string; token: string } | { error: string }> {
  void chartId; void name;
  return { error: "Chưa có" };
}

export async function revokeMcpToken(chartId: string, tokenId: string): Promise<{ ok: true } | { error: string }> {
  void chartId; void tokenId;
  return { error: "Chưa có" };
}

export async function revokeMcpClient(chartId: string, clientId: string): Promise<{ ok: true } | { error: string }> {
  void chartId; void clientId;
  return { error: "Chưa có" };
}
