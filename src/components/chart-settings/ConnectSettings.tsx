"use client";

/**
 * Trang "Kết nối" của lá số (/chart/<id>/ket-noi) — gom mọi thứ về agent vào MỘT chỗ:
 *  1. Công tắc agent thấy lá số này (theo lá số)
 *  2. Địa chỉ MCP chung của tài khoản + cách thêm vào Claude / ChatGPT / app khác
 *  3. Ứng dụng đã kết nối (OAuth) — thu hồi
 *  4. Token thủ công — tạo qua bước xác nhận quyền, thu hồi
 *  5. Lịch sử thay đổi của lá số — xem ai sửa gì, khôi phục phiên bản cũ
 */
import { useCallback, useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  createMcpToken,
  getMcpSettings,
  revokeMcpClient,
  revokeMcpToken,
  setMcpEnabled,
  type McpGrantInfo,
  type McpSettings,
} from "@/lib/actions/mcp";
import { getChartVersions, restoreChartVersion } from "@/lib/actions/chart";
import type { ChartVersion } from "@/lib/server/chart-store";
import { TIME_BRANCHES, type BirthInput } from "@/lib/iztro-service";

const eyebrow: CSSProperties = { fontSize: 11, letterSpacing: 1.1, textTransform: "uppercase", fontWeight: 600, color: "var(--ink-faint)", whiteSpace: "nowrap" };
const small: CSSProperties = { fontSize: 12, color: "var(--ink-faint)", lineHeight: 1.45 };
const ghostBtn: CSSProperties = {
  minHeight: 44, padding: "0 14px", borderRadius: 8, border: "1px solid var(--rule)", background: "transparent",
  color: "var(--ink)", fontFamily: "var(--sans)", fontSize: 13, cursor: "pointer", whiteSpace: "nowrap", flexShrink: 0,
};
const solidBtn: CSSProperties = { ...ghostBtn, background: "var(--ink)", color: "var(--paper)", borderColor: "var(--ink)", fontWeight: 500 };
const mono: CSSProperties = { fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", fontSize: 12.5 };
// Không cắt "…" (tên token, địa chỉ MCP, token là dữ liệu cần đọc/chép đủ): cho xuống dòng.
const clamp: CSSProperties = { whiteSpace: "normal", overflowWrap: "anywhere", minWidth: 0 };
const card: CSSProperties = { display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", borderRadius: 10, border: "1px solid var(--rule)" };

function fmtDate(s: string | null, withTime = false): string | null {
  if (!s) return null;
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleString("vi-VN", withTime
    ? { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }
    : { day: "2-digit", month: "2-digit", year: "numeric" });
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

function ScopeBadge({ write }: { write: boolean }) {
  return (
    <span
      style={{
        fontSize: 11, fontWeight: 600, padding: "1px 8px", borderRadius: 999, whiteSpace: "nowrap", flexShrink: 0,
        border: `1px solid ${write ? "var(--accent)" : "var(--rule)"}`, color: write ? "var(--accent)" : "var(--ink-soft)",
      }}
    >
      {write ? "Đọc + sửa" : "Chỉ đọc"}
    </span>
  );
}

function GrantRow({ g, onRevoke, busy }: { g: McpGrantInfo; onRevoke: () => void; busy: boolean }) {
  return (
    <div style={card}>
      <span style={{ display: "flex", flexDirection: "column", gap: 3, minWidth: 0, flexGrow: 1 }}>
        <span style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "2px 8px", minWidth: 0 }}>
          <span style={{ ...clamp, fontSize: 14, fontWeight: 500 }}>{g.name}</span>
          <ScopeBadge write={g.canWrite} />
        </span>
        <span style={{ ...clamp, ...small }}>{metaLine(g.createdAt, g.lastUsedAt)}</span>
      </span>
      <button type="button" style={{ ...ghostBtn, color: "var(--crimson)" }} disabled={busy} onClick={onRevoke}>Thu hồi</button>
    </div>
  );
}

function Section({ title, children, aside }: { title: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, minHeight: 20 }}>
        <span style={eyebrow}>{title}</span>
        {aside}
      </div>
      {children}
    </section>
  );
}

// ---------------------------------------------------------------- token: bước xác nhận quyền

function TokenConsent({ busy, onCancel, onCreate }: { busy: boolean; onCancel: () => void; onCreate: (name: string, write: boolean) => void }) {
  const [name, setName] = useState("");
  const [write, setWrite] = useState(false);
  const [agree, setAgree] = useState(false);
  const opt = (on: boolean): CSSProperties => ({
    display: "flex", gap: 10, alignItems: "flex-start", padding: "10px 12px", borderRadius: 10, cursor: "pointer",
    border: `1px solid ${on ? "var(--accent)" : "var(--rule)"}`, background: on ? "var(--accent-soft)" : "transparent",
  });
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10, padding: 14, borderRadius: 12, border: "1px solid var(--rule)", background: "var(--paper-raised)" }}>
      <span style={{ fontSize: 14, fontWeight: 600 }}>Tạo token cho tài khoản</span>
      <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Tên token, vd Claude Code trên laptop" aria-label="Tên token" maxLength={60} style={{ minWidth: 0, minHeight: 44 }} />
      <div role="radiogroup" aria-label="Quyền của token" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <label style={opt(!write)}>
          <input type="radio" name="tok-scope" checked={!write} onChange={() => setWrite(false)} style={{ marginTop: 3, accentColor: "var(--accent)" }} />
          <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
            <span style={{ fontSize: 14, fontWeight: 500 }}>Chỉ đọc</span>
            <span style={small}>Xem lá số, vận hạn, luận giải đã lưu, lịch sử.</span>
          </span>
        </label>
        <label style={opt(write)}>
          <input type="radio" name="tok-scope" checked={write} onChange={() => setWrite(true)} style={{ marginTop: 3, accentColor: "var(--accent)" }} />
          <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
            <span style={{ fontSize: 14, fontWeight: 500 }}>Đọc + tạo, sửa lá số</span>
            <span style={small}>Mỗi lần sửa thành một phiên bản, khôi phục được ở mục Lịch sử.</span>
          </span>
        </label>
      </div>
      <div style={{ ...small, color: "var(--ink-soft)", padding: "8px 10px", borderRadius: 8, background: "var(--paper-deep)" }}>
        Token dùng được cho <strong>mọi lá số</strong> mà bạn không ẩn khỏi agent, không hết hạn cho tới khi bạn thu hồi.
        Không token nào xoá được lá số, đổi chế độ công khai hay đọc nhật ký. Ai có token là có quyền này — đừng dán vào nơi công khai.
      </div>
      <label style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: 13, cursor: "pointer", lineHeight: 1.45 }}>
        <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} style={{ width: 18, height: 18, marginTop: 1, accentColor: "var(--accent)", flexShrink: 0 }} />
        <span>Tôi hiểu và đồng ý cấp quyền {write ? "đọc + tạo, sửa" : "chỉ đọc"} cho token này.</span>
      </label>
      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
        <button type="button" style={ghostBtn} onClick={onCancel} disabled={busy}>Huỷ</button>
        <button type="button" style={{ ...solidBtn, opacity: agree ? 1 : 0.5 }} disabled={!agree || busy} onClick={() => onCreate(name.trim() || "Token thủ công", write)}>
          Tạo token
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- lịch sử

const ACTOR_LABEL = (v: ChartVersion) =>
  v.actorKind === "web" ? "Bạn trên web" : v.actorKind === "token" ? `Token “${v.actorName ?? ""}”` : v.actorName ?? "Ứng dụng";

function actionLabel(v: ChartVersion): string {
  switch (v.action) {
    case "create": return "Tạo lá số";
    case "import": return "Nhập từ máy này";
    case "update": return "Sửa thông tin";
    case "visibility": return v.isPublic ? "Bật công khai" : "Chuyển riêng tư";
    case "restore": return `Khôi phục bản ${v.restoredFrom ?? "?"}`;
    default: return "Thay đổi";
  }
}

const OPTION_LABEL: Record<string, string> = {
  yearDivide: "Năm can chi", horoscopeDivide: "Đổi năm vận hạn", ageDivide: "Tiểu hạn", dayDivide: "Giờ Tý muộn", fixLeap: "Tháng nhuận",
};
function fieldsOf(name: string, i: BirthInput): [string, string][] {
  const out: [string, string][] = [
    ["Tên", name],
    ["Giới tính", i.gender === "female" ? "Nữ" : "Nam"],
    ["Ngày sinh", `${i.date} (${i.calendar === "lunar" ? `âm lịch${i.isLeapMonth ? ", nhuận" : ""}` : "dương lịch"})`],
    ["Giờ sinh", TIME_BRANCHES[i.timeIndex]?.label ?? String(i.timeIndex)],
    ["Nơi sinh", i.birthPlace ?? "—"],
  ];
  for (const [k, label] of Object.entries(OPTION_LABEL)) {
    const v = (i.options as Record<string, unknown> | undefined)?.[k];
    out.push([label, v === undefined ? "mặc định" : String(v)]);
  }
  return out;
}
function diff(prev: ChartVersion | undefined, cur: ChartVersion): { label: string; from: string; to: string }[] {
  if (!prev) return [];
  const a = fieldsOf(prev.name, prev.input);
  const b = fieldsOf(cur.name, cur.input);
  return b.flatMap(([label, to], i) => (a[i][1] !== to ? [{ label, from: a[i][1], to }] : []));
}
const sameData = (a: ChartVersion, b: ChartVersion) => JSON.stringify(fieldsOf(a.name, a.input)) === JSON.stringify(fieldsOf(b.name, b.input));

function History({ chartId }: { chartId: string }) {
  const router = useRouter();
  const [versions, setVersions] = useState<ChartVersion[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const [confirm, setConfirm] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const load = useCallback(async () => {
    try {
      const r = await getChartVersions(chartId);
      if ("error" in r) setError(r.error);
      else {
        setError(null);
        setVersions(r.versions);
      }
    } catch {
      setError("Chưa tải được lịch sử.");
    }
  }, [chartId]);
  useEffect(() => { load(); }, [load]);

  async function restore(version: number) {
    setBusy(true);
    try {
      const r = await restoreChartVersion(chartId, version);
      if ("error" in r) setError(r.error);
      else {
        setConfirm(null);
        await load();
        router.refresh();
      }
    } catch {
      setError("Chưa khôi phục được.");
    } finally {
      setBusy(false);
    }
  }

  if (!versions) return <span style={small}>{error ?? "Đang tải…"}</span>;
  if (versions.length === 0) return <span style={small}>Chưa có lịch sử.</span>;
  const latest = versions[0];
  const shown = showAll ? versions : versions.slice(0, 6);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      {error && <span style={{ fontSize: 13, color: "var(--crimson)" }}>{error}</span>}
      {shown.map((v, i) => {
        const prev = versions[versions.indexOf(v) + 1];
        const changes = diff(prev, v);
        const expanded = open === v.version;
        const canRestore = i > 0 && !sameData(v, latest);
        return (
          <div key={v.version} style={{ borderRadius: 10, border: "1px solid var(--rule)", background: i === 0 ? "var(--paper-deep)" : "transparent" }}>
            <button
              type="button"
              aria-expanded={expanded}
              onClick={() => { setOpen(expanded ? null : v.version); setConfirm(null); }}
              style={{ display: "flex", alignItems: "flex-start", gap: 10, width: "100%", minHeight: 44, padding: "8px 12px", border: "none", background: "transparent", color: "var(--ink)", fontFamily: "var(--sans)", textAlign: "left", cursor: "pointer" }}
            >
              <span style={{ ...mono, fontSize: 12, color: "var(--ink-faint)", minWidth: 26, paddingTop: 2, flexShrink: 0 }}>v{v.version}</span>
              <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0, flexGrow: 1 }}>
                <span style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "2px 8px" }}>
                  <span style={{ fontSize: 14, fontWeight: 500 }}>{actionLabel(v)}</span>
                  {i === 0 && <span style={{ fontSize: 11, color: "var(--accent)", fontWeight: 600, whiteSpace: "nowrap" }}>Hiện tại</span>}
                </span>
                <span style={{ ...clamp, ...small }}>{ACTOR_LABEL(v)} · {fmtDate(v.createdAt, true)}</span>
                {!expanded && changes.length > 0 && (
                  <span style={{ ...clamp, ...small, color: "var(--ink-soft)" }}>{changes.map((c) => c.label).join(", ")}</span>
                )}
              </span>
            </button>
            {expanded && (
              <div style={{ display: "flex", flexDirection: "column", gap: 8, padding: "0 12px 12px 48px" }}>
                {changes.length > 0 ? (
                  <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    {changes.map((c) => (
                      <div key={c.label} style={{ ...clamp, fontSize: 12.5, lineHeight: 1.45 }}>
                        <span style={{ color: "var(--ink-faint)" }}>{c.label}: </span>
                        <span style={{ textDecoration: "line-through", color: "var(--ink-faint)" }}>{c.from}</span>
                        {" → "}
                        <span>{c.to}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                    {fieldsOf(v.name, v.input).slice(0, 5).map(([k, val]) => (
                      <div key={k} style={{ ...clamp, fontSize: 12.5 }}><span style={{ color: "var(--ink-faint)" }}>{k}: </span>{val}</div>
                    ))}
                  </div>
                )}
                {canRestore && (confirm === v.version ? (
                  <div style={{ display: "flex", flexDirection: "column", gap: 8, padding: 10, borderRadius: 8, background: "var(--accent-soft)" }}>
                    <span style={{ fontSize: 12.5, lineHeight: 1.45 }}>
                      Đưa thông tin sinh về bản v{v.version}? Bản hiện tại vẫn nằm trong lịch sử. Luận giải AI đã lưu của lá số sẽ bị xoá vì không còn khớp. Chế độ công khai giữ nguyên.
                    </span>
                    <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                      <button type="button" style={ghostBtn} disabled={busy} onClick={() => setConfirm(null)}>Huỷ</button>
                      <button type="button" style={solidBtn} disabled={busy} onClick={() => restore(v.version)}>Khôi phục</button>
                    </div>
                  </div>
                ) : (
                  <button type="button" style={{ ...ghostBtn, alignSelf: "flex-start" }} onClick={() => setConfirm(v.version)}>Khôi phục bản này</button>
                ))}
              </div>
            )}
          </div>
        );
      })}
      {versions.length > shown.length && (
        <button type="button" style={{ ...ghostBtn, alignSelf: "flex-start" }} onClick={() => setShowAll(true)}>Xem thêm {versions.length - shown.length} bản</button>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- tab

export function ConnectSettings({ chartId }: { chartId: string }) {
  const [data, setData] = useState<McpSettings | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newToken, setNewToken] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [guide, setGuide] = useState(false);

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
      }
    } catch {
      setError("Chưa tải được cài đặt kết nối.");
    } finally {
      setLoading(false);
    }
  }, [chartId]);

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

  async function makeToken(name: string, write: boolean) {
    setBusy(true);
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
      setBusy(false);
    }
  }

  if (loading && !data) return <div style={{ ...small, fontSize: 13 }}>Đang tải…</div>;

  if (!data) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ fontSize: 14, fontWeight: 500 }}>Kết nối agent chưa dùng được</div>
        <div style={small}>{error}</div>
        <button type="button" style={{ ...ghostBtn, alignSelf: "flex-start" }} onClick={load}>Thử lại</button>
      </div>
    );
  }

  const endpointShown = data.endpoint.replace(/^https?:\/\//, "");

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", borderRadius: 10, border: "1px solid var(--rule)" }}>
        <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0, flexGrow: 1 }}>
          <span style={{ ...clamp, fontSize: 14, fontWeight: 500 }}>Agent thấy lá số này</span>
          <span style={{ ...clamp, ...small }}>Tắt để ẩn riêng lá số này khỏi mọi ứng dụng và token</span>
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={data.enabled}
          aria-label="Cho agent thấy lá số này"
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

      <Section title="Địa chỉ MCP · cả tài khoản">
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span title={data.endpoint} style={{ ...clamp, ...mono, flexGrow: 1, padding: "0 12px", minHeight: 44, display: "flex", alignItems: "center", borderRadius: 8, background: "var(--paper-deep)", border: "1px solid var(--rule)" }}>
            {endpointShown}
          </span>
          <CopyButton text={data.endpoint} />
        </div>
        <span style={small}>Một địa chỉ cho mọi lá số. Dán vào connector của Claude, ChatGPT… rồi đăng nhập để đồng ý.</span>
        <button type="button" aria-expanded={guide} onClick={() => setGuide(!guide)} style={{ ...ghostBtn, minHeight: 36, alignSelf: "flex-start", border: "none", padding: 0, color: "var(--accent)", fontWeight: 500 }}>
          {guide ? "Ẩn hướng dẫn" : "Cách thêm vào ứng dụng"}
        </button>
        {guide && (
          <ul style={{ margin: 0, paddingLeft: 18, display: "flex", flexDirection: "column", gap: 6, fontSize: 13, lineHeight: 1.5, color: "var(--ink-soft)" }}>
            <li><strong style={{ color: "var(--ink)" }}>Claude</strong>: Cài đặt → Connectors → Thêm connector tuỳ chỉnh → dán địa chỉ trên → Kết nối.</li>
            <li><strong style={{ color: "var(--ink)" }}>ChatGPT</strong>: Cài đặt → Apps &amp; Connectors → Nâng cao → bật Developer mode → Tạo → dán địa chỉ, chọn xác thực OAuth.</li>
            <li><strong style={{ color: "var(--ink)" }}>Claude Code, Cursor, VS Code…</strong>: thêm máy chủ HTTP với địa chỉ trên; app sẽ mở trang đồng ý. Hoặc dùng token thủ công ở dưới qua header <span style={mono}>Authorization: Bearer …</span></li>
          </ul>
        )}
      </Section>

      <Section title="Ứng dụng đã kết nối">
        {data.clients.length === 0 && <span style={small}>Chưa có ứng dụng nào.</span>}
        {data.clients.map((c) => (
          <GrantRow key={c.id} g={c} busy={busy} onRevoke={() => run(() => revokeMcpClient(c.id))} />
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
        {creating && <TokenConsent busy={busy} onCancel={() => setCreating(false)} onCreate={makeToken} />}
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
          <GrantRow key={t.id} g={t} busy={busy} onRevoke={() => run(() => revokeMcpToken(t.id))} />
        ))}
      </Section>

      <Section title="Lịch sử thay đổi lá số">
        <History chartId={chartId} />
      </Section>
    </div>
  );
}
