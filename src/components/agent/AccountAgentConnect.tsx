"use client";

/**
 * Tab Tài khoản → Kết nối agent (/dashboard/tai-khoan/ket-noi): mọi thứ về agent ở cấp TÀI KHOẢN.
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
import { LlmBlockSkeleton } from "@/components/skeleton/LlmBlockSkeleton";
import { Accordion, CopyButton, GrantRow, Section, SpinBtn, Switch, TokenConsent } from "./agent-ui";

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

  if (loading && !data) return <Section title="Địa chỉ MCP"><LlmBlockSkeleton lines={3} label="Đang tải cài đặt kết nối" /></Section>;

  if (!data) {
    return (
      <Section title="Kết nối agent chưa dùng được" desc={error}>
        <SpinBtn style={{ justifySelf: "start" }} loading={loading} onClick={load}>Thử lại</SpinBtn>
      </Section>
    );
  }

  const endpointShown = data.endpoint.replace(/^https?:\/\//, "");
  const visible = data.charts.filter((c) => c.enabled).length;

  return (
    <>
      {actionError && <p role="alert" className="pg-err" style={{ marginBottom: 20 }}>{actionError}</p>}

      <Section title="Địa chỉ MCP" desc="Một địa chỉ cho mọi hồ sơ trong tài khoản. Dán vào connector của Claude, ChatGPT… rồi đăng nhập để đồng ý.">
        <div className="pg-list">
          <div className="pg-item">
            <span className="pg-mono">{endpointShown}</span>
            <CopyButton text={data.endpoint} />
          </div>
          <Accordion open={guide} onToggle={() => setGuide(!guide)} head={<b style={{ fontWeight: 500 }}>Cách thêm vào ứng dụng</b>}>
            <p><strong>Claude</strong>: Cài đặt → Connectors → Thêm connector tuỳ chỉnh → dán địa chỉ trên → Kết nối.</p>
            <p><strong>ChatGPT</strong>: Cài đặt → Apps &amp; Connectors → Nâng cao → bật Developer mode → Tạo → dán địa chỉ, chọn xác thực OAuth.</p>
            <p><strong>Claude Code, Cursor, VS Code…</strong>: thêm máy chủ HTTP với địa chỉ trên; app sẽ mở trang đồng ý. Hoặc dùng token thủ công ở dưới qua header <span className="pg-mono">Authorization: Bearer …</span></p>
          </Accordion>
        </div>
      </Section>

      <Section title="Ứng dụng đã kết nối" desc="Những ứng dụng bạn đã đồng ý cho truy cập hồ sơ.">
        {data.clients.length === 0 ? <p className="pg-dim">Chưa có ứng dụng nào.</p> : (
          <div className="pg-list">
            {data.clients.map((c) => (
              <GrantRow key={c.id} g={c} busy={busy} loading={pending === `client:${c.id}`} onRevoke={() => run(`client:${c.id}`, () => revokeMcpClient(c.id))} />
            ))}
          </div>
        )}
      </Section>

      <Section
        title="Token thủ công"
        desc="Dành cho công cụ không mở được trang đồng ý."
        aside={!creating && <SpinBtn disabled={busy} onClick={() => { setCreating(true); setNewToken(null); }}>Tạo token</SpinBtn>}
      >
        {creating && <TokenConsent busy={pending === "create"} onCancel={() => setCreating(false)} onCreate={makeToken} />}
        {newToken && (
          <div className="pg-panel" style={{ borderColor: "var(--accent)", background: "var(--accent-soft)" }}>
            <b style={{ fontWeight: 500 }}>Token mới, chỉ hiện một lần</b>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span className="pg-mono pg-wrap" style={{ flexGrow: 1 }}>{newToken}</span>
              <CopyButton text={newToken} />
            </div>
            <span className="pg-dim pg-wrap">Gửi kèm header <span className="pg-mono">Authorization: Bearer {"<token>"}</span> tới {endpointShown}.</span>
          </div>
        )}
        {data.tokens.length === 0 && !newToken && !creating && <p className="pg-dim">Chưa có token nào.</p>}
        {data.tokens.length > 0 && (
          <div className="pg-list">
            {data.tokens.map((t) => (
              <GrantRow key={t.id} g={t} busy={busy} loading={pending === `token:${t.id}`} onRevoke={() => run(`token:${t.id}`, () => revokeMcpToken(t.id))} />
            ))}
          </div>
        )}
      </Section>

      <Section title="Hồ sơ agent thấy" desc={`Đang bật ${visible} trên ${data.charts.length} hồ sơ. Hồ sơ tắt sẽ ẩn khỏi mọi ứng dụng và token (agent nhận "không tìm thấy").`}>
        {data.charts.length === 0 ? <p className="pg-dim">Tài khoản chưa có hồ sơ nào.</p> : (
          <div className="pg-list">
            {data.charts.map((c) => (
              <div key={c.id} className="pg-item">
                <span>
                  <b>{c.name}</b>
                  <Link href={`/dashboard/chart/${c.id}/ket-noi`} style={{ color: "var(--accent)", fontSize: 14, justifySelf: "start" }}>Lịch sử thay đổi</Link>
                </span>
                <Switch
                  on={c.enabled}
                  loading={pending === `chart:${c.id}`}
                  disabled={busy}
                  label={`Cho agent thấy hồ sơ ${c.name}`}
                  onToggle={() => run(`chart:${c.id}`, () => setMcpEnabled(c.id, !c.enabled))}
                />
              </div>
            ))}
          </div>
        )}
      </Section>
    </>
  );
}
