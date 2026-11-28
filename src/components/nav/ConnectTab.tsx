"use client";

import { useCallback, useEffect, useState } from "react";
import {
  createMcpToken,
  getMcpSettings,
  revokeMcpClient,
  revokeMcpToken,
  setMcpEnabled,
  type McpSettings,
} from "@/lib/actions/mcp";

const eyebrow: React.CSSProperties = { fontSize: 11, letterSpacing: 1.1, textTransform: "uppercase", fontWeight: 600, color: "var(--ink-faint)", whiteSpace: "nowrap" };
const small: React.CSSProperties = { fontSize: 12, color: "var(--ink-faint)", lineHeight: 1.45 };
const ghostBtn: React.CSSProperties = {
  minHeight: 44, padding: "0 14px", borderRadius: 8, border: "1px solid var(--rule)", background: "transparent",
  color: "var(--ink)", fontFamily: "var(--sans)", fontSize: 13, cursor: "pointer", whiteSpace: "nowrap", flexShrink: 0,
};
const mono: React.CSSProperties = { fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", fontSize: 12.5 };
// Không cắt "…" (tên token, địa chỉ MCP, token là dữ liệu cần đọc/chép đủ): cho xuống dòng.
const clamp: React.CSSProperties = { whiteSpace: "normal", overflowWrap: "anywhere", minWidth: 0 };

function fmtDate(s: string | null): string | null {
  if (!s) return null;
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });
}
function metaLine(createdAt: string, lastUsedAt: string | null) {
  const c = fmtDate(createdAt);
  const u = fmtDate(lastUsedAt);
  return `${c ? `Tạo ${c}` : "Đã tạo"} · ${u ? `dùng gần nhất ${u}` : "chưa dùng"}`;
}

function CopyButton({ text, label = "Sao chép" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      style={ghostBtn}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setDone(true);
          setTimeout(() => setDone(false), 1500);
        } catch {
          /* clipboard bị chặn: bỏ qua */
        }
      }}
    >
      {done ? "Đã chép" : label}
    </button>
  );
}

function Row({ title, meta, onRevoke, busy }: { title: string; meta: string; onRevoke: () => void; busy: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", borderRadius: 10, border: "1px solid var(--rule)" }}>
      <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0, flexGrow: 1 }}>
        <span style={{ ...clamp, fontSize: 14, fontWeight: 500 }}>{title}</span>
        <span style={{ ...clamp, ...small }}>{meta}</span>
      </span>
      <button type="button" style={{ ...ghostBtn, color: "var(--crimson)" }} disabled={busy} onClick={onRevoke}>Thu hồi</button>
    </div>
  );
}

export function ConnectTab({ chartId, onPublic }: { chartId: string; onPublic?: (isPublic: boolean) => void }) {
  const [data, setData] = useState<McpSettings | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [tokenName, setTokenName] = useState("");
  const [newToken, setNewToken] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await getMcpSettings(chartId);
      if ("error" in r) {
        setError(r.error);
        setData(null);
      } else {
        setError(null);
        setData(r);
        onPublic?.(r.isPublic);
      }
    } catch {
      setError("Chưa tải được cài đặt kết nối.");
    } finally {
      setLoading(false);
    }
  }, [chartId, onPublic]);

  useEffect(() => {
    load();
  }, [load]);

  async function run(fn: () => Promise<{ error: string } | object>) {
    setBusy(true);
    setActionError(null);
    try {
      const r = await fn();
      if ("error" in r) setActionError(String((r as { error: string }).error));
      else await load();
    } catch {
      setActionError("Có lỗi, thử lại sau.");
    } finally {
      setBusy(false);
    }
  }

  async function makeToken() {
    setBusy(true);
    setActionError(null);
    try {
      const r = await createMcpToken(chartId, tokenName.trim() || "Token thủ công");
      if ("error" in r) setActionError(r.error);
      else {
        setNewToken(r.token);
        setTokenName("");
        await load();
      }
    } catch {
      setActionError("Có lỗi, thử lại sau.");
    } finally {
      setBusy(false);
    }
  }

  if (loading && !data) return <div style={{ ...small, fontSize: 13 }}>Đang tải…</div>;

  if (!data) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ fontSize: 14, fontWeight: 500 }}>Kết nối agent chưa dùng được</div>
        <div style={{ ...small, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{error}</div>
        <button type="button" style={{ ...ghostBtn, alignSelf: "flex-start" }} onClick={load}>Thử lại</button>
      </div>
    );
  }

  const endpointShown = data.endpoint.replace(/^https?:\/\//, "");

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", borderRadius: 10, border: "1px solid var(--rule)" }}>
        <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0, flexGrow: 1 }}>
          <span style={{ ...clamp, fontSize: 14, fontWeight: 500 }}>Cho agent đọc lá số này</span>
          <span style={{ ...clamp, ...small }}>Chỉ đọc · không sửa · không gọi LLM mới</span>
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={data.enabled}
          aria-label="Bật MCP cho lá số"
          disabled={busy}
          onClick={() => run(() => setMcpEnabled(chartId, !data.enabled))}
          style={{
            width: 48, height: 28, borderRadius: 999, border: "none", padding: 3, cursor: "pointer", flexShrink: 0,
            background: data.enabled ? "var(--accent)" : "var(--rule)", display: "flex", justifyContent: data.enabled ? "flex-end" : "flex-start",
          }}
        >
          <span style={{ width: 22, height: 22, borderRadius: 999, background: "var(--paper)" }} />
        </button>
      </div>

      {actionError && <div style={{ fontSize: 13, color: "var(--crimson)" }}>{actionError}</div>}

      <section style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <span style={eyebrow}>Địa chỉ MCP</span>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span title={data.endpoint} style={{ ...clamp, ...mono, flexGrow: 1, padding: "0 12px", minHeight: 44, display: "flex", alignItems: "center", borderRadius: 8, background: "var(--paper-deep)", border: "1px solid var(--rule)" }}>
            {endpointShown}
          </span>
          <CopyButton text={data.endpoint} />
        </div>
        <span style={{ ...small, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
          Dán vào connector của Claude, ChatGPT… rồi đăng nhập để đồng ý.
        </span>
        {data.isPublic && <span style={{ ...small, color: "var(--ink-soft)" }}>Lá số công khai: agent đọc không cần token.</span>}
      </section>

      <section style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <span style={eyebrow}>Đang kết nối (OAuth)</span>
        {data.clients.length === 0 && <span style={small}>Chưa có agent nào đồng ý kết nối.</span>}
        {data.clients.map((c) => (
          <Row key={c.id} title={c.name} meta={metaLine(c.createdAt, c.lastUsedAt)} busy={busy} onRevoke={() => run(() => revokeMcpClient(chartId, c.id))} />
        ))}
      </section>

      <section style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <span style={eyebrow}>Token thủ công</span>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <input
            className="input"
            value={tokenName}
            onChange={(e) => setTokenName(e.target.value)}
            placeholder="Tên token (tuỳ chọn)"
            aria-label="Tên token"
            style={{ minWidth: 0, minHeight: 44 }}
          />
          <button type="button" style={{ ...ghostBtn, background: "var(--ink)", color: "var(--paper)", borderColor: "var(--ink)" }} disabled={busy} onClick={makeToken}>
            Tạo token
          </button>
        </div>
        {newToken && (
          <div style={{ display: "flex", flexDirection: "column", gap: 6, padding: "10px 12px", borderRadius: 10, border: "1px solid var(--accent)", background: "var(--accent-soft)" }}>
            <span style={{ fontSize: 12, fontWeight: 600, whiteSpace: "nowrap" }}>Token mới · chỉ hiện một lần</span>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ ...clamp, ...mono, flexGrow: 1 }}>{newToken}</span>
              <CopyButton text={newToken} />
            </div>
          </div>
        )}
        {data.tokens.length === 0 && !newToken && <span style={small}>Chưa có token nào.</span>}
        {data.tokens.map((t) => (
          <Row key={t.id} title={t.name} meta={metaLine(t.createdAt, t.lastUsedAt)} busy={busy} onRevoke={() => run(() => revokeMcpToken(chartId, t.id))} />
        ))}
      </section>
    </div>
  );
}
