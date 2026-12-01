"use client";

/**
 * Tab Tài khoản → Kết nối agent (/tai-khoan/ket-noi): mọi thứ về agent ở cấp TÀI KHOẢN.
 *  1. Địa chỉ MCP chung + cách thêm vào Claude / ChatGPT / app khác
 *  2. Ứng dụng đã kết nối (OAuth) — thu hồi
 *  3. Token thủ công — tạo qua bước xác nhận quyền, thu hồi
 *  4. Lá số agent thấy — bật/tắt từng lá số
 * Lịch sử thay đổi của từng lá số nằm ở trang Kết nối của lá số đó.
 */
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  createMcpToken,
  getAccountMcp,
  revokeMcpClient,
  revokeMcpToken,
  setMcpEnabled,
  type AccountMcp,
} from "@/lib/actions/mcp";
import { CopyButton, GrantRow, Section, SpinBtn, Switch, TokenConsent, card, clamp, ghostBtn, mono, small } from "./agent-ui";

export function AccountAgentConnect() {
  const [data, setData] = useState<AccountMcp | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  /** Hành động đang chạy: "client:<id>" | "token:<id>" | "chart:<id>" | "create". */
  const [pending, setPending] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [newToken, setNewToken] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [guide, setGuide] = useState(false);
  const busy = pending !== null;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await getAccountMcp();
      if ("error" in r) {
        setError(r.error);
        setData(null);
      } else {
        setError(null);
        setData(r);
      }
    } catch {
      setError("Chưa tải được cài đặt kết nối.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function run(key: string, fn: () => Promise<{ error: string } | object>) {
    setPending(key);
    setActionError(null);
    try {
      const r = await fn();
      if ("error" in r) setActionError(String((r as { error: string }).error));
      else await load();
    } catch {
      setActionError("Có lỗi, thử lại sau.");
    } finally {
      setPending(null);
    }
  }

  async function makeToken(name: string, write: boolean) {
    setPending("create");
    setActionError(null);
    try {
      const r = await createMcpToken(name, write, true);
      if ("error" in r) setActionError(r.error);
      else {
        setNewToken(r.token);
        setCreating(false);
        await load();
      }
    } catch {
      setActionError("Có lỗi, thử lại sau.");
    } finally {
      setPending(null);
    }
  }

  if (loading && !data) return <div style={{ ...small, fontSize: 13 }}>Đang tải…</div>;

  if (!data) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ fontSize: 14, fontWeight: 500 }}>Kết nối agent chưa dùng được</div>
        <div style={small}>{error}</div>
        <SpinBtn style={{ ...ghostBtn, alignSelf: "flex-start" }} loading={loading} onClick={load}>Thử lại</SpinBtn>
      </div>
    );
  }

  const endpointShown = data.endpoint.replace(/^https?:\/\//, "");
  const visible = data.charts.filter((c) => c.enabled).length;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {actionError && <div role="alert" style={{ fontSize: 13, color: "var(--crimson)" }}>{actionError}</div>}

      <Section title="Địa chỉ MCP">
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span title={data.endpoint} style={{ ...clamp, ...mono, flexGrow: 1, padding: "0 12px", minHeight: 44, display: "flex", alignItems: "center", borderRadius: 8, background: "var(--paper-deep)", border: "1px solid var(--rule)" }}>
            {endpointShown}
          </span>
          <CopyButton text={data.endpoint} />
        </div>
        <span style={small}>Một địa chỉ cho mọi lá số trong tài khoản. Dán vào connector của Claude, ChatGPT… rồi đăng nhập để đồng ý.</span>
        <button type="button" aria-expanded={guide} onClick={() => setGuide(!guide)} style={{ ...ghostBtn, minHeight: 36, alignSelf: "flex-start", border: "none", padding: 0, color: "var(--accent)", fontWeight: 500 }}>
          {guide ? "Ẩn hướng dẫn" : "Cách thêm vào ứng dụng"}
        </button>
        {guide && (
          <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 6, fontSize: 13, lineHeight: 1.5, color: "var(--ink-soft)" }}>
            <li><strong style={{ color: "var(--ink)" }}>Claude</strong>: Cài đặt → Connectors → Thêm connector tuỳ chỉnh → dán địa chỉ trên → Kết nối.</li>
            <li><strong style={{ color: "var(--ink)" }}>ChatGPT</strong>: Cài đặt → Apps &amp; Connectors → Nâng cao → bật Developer mode → Tạo → dán địa chỉ, chọn xác thực OAuth.</li>
            <li><strong style={{ color: "var(--ink)" }}>Claude Code, Cursor, VS Code…</strong>: thêm máy chủ HTTP với địa chỉ trên; app sẽ mở trang đồng ý. Hoặc dùng token thủ công ở dưới qua header <span style={mono}>Authorization: Bearer …</span></li>
          </ul>
        )}
      </Section>

      <Section title="Ứng dụng đã kết nối">
        {data.clients.length === 0 && <span style={small}>Chưa có ứng dụng nào.</span>}
        {data.clients.map((c) => (
          <GrantRow key={c.id} g={c} busy={busy} loading={pending === `client:${c.id}`} onRevoke={() => run(`client:${c.id}`, () => revokeMcpClient(c.id))} />
        ))}
      </Section>

      <Section
        title="Token thủ công"
        aside={!creating && (
          <button type="button" style={{ ...ghostBtn, minHeight: 32, padding: "0 10px", fontSize: 12.5 }} disabled={busy} onClick={() => { setCreating(true); setNewToken(null); }}>
            Tạo token
          </button>
        )}
      >
        {creating && <TokenConsent busy={pending === "create"} onCancel={() => setCreating(false)} onCreate={makeToken} />}
        {newToken && (
          <div style={{ display: "flex", flexDirection: "column", gap: 8, padding: "10px 12px", borderRadius: 10, border: "1px solid var(--accent)", background: "var(--accent-soft)" }}>
            <span style={{ fontSize: 12, fontWeight: 600 }}>Token mới · chỉ hiện một lần</span>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ ...clamp, ...mono, flexGrow: 1 }}>{newToken}</span>
              <CopyButton text={newToken} />
            </div>
            <span style={small}>Gửi kèm header <span style={mono}>Authorization: Bearer {"<token>"}</span> tới {endpointShown}.</span>
          </div>
        )}
        {data.tokens.length === 0 && !newToken && !creating && <span style={small}>Chưa có token nào.</span>}
        {data.tokens.map((t) => (
          <GrantRow key={t.id} g={t} busy={busy} loading={pending === `token:${t.id}`} onRevoke={() => run(`token:${t.id}`, () => revokeMcpToken(t.id))} />
        ))}
      </Section>

      <Section title={`Lá số agent thấy · ${visible}/${data.charts.length}`}>
        {data.charts.length === 0 && <span style={small}>Tài khoản chưa có lá số nào.</span>}
        {data.charts.map((c) => (
          <div key={c.id} style={card}>
            <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0, flexGrow: 1 }}>
              <span style={{ ...clamp, fontSize: 14, fontWeight: 500 }}>{c.name}</span>
              <Link href={`/chart/${c.id}/ket-noi`} style={{ ...small, color: "var(--accent)", textDecoration: "none", alignSelf: "flex-start" }}>
                Lịch sử thay đổi
              </Link>
            </span>
            <Switch
              on={c.enabled}
              loading={pending === `chart:${c.id}`}
              disabled={busy}
              label={`Cho agent thấy lá số ${c.name}`}
              onToggle={() => run(`chart:${c.id}`, () => setMcpEnabled(c.id, !c.enabled))}
            />
          </div>
        ))}
        <span style={small}>Lá số tắt sẽ ẩn khỏi mọi ứng dụng và token (agent nhận "không tìm thấy").</span>
      </Section>
    </div>
  );
}
