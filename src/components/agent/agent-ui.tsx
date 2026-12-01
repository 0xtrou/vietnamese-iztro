"use client";

/** UI dùng chung cho kết nối agent: tab Tài khoản → Kết nối agent và trang Kết nối của lá số. */
import { useState, type ButtonHTMLAttributes, type CSSProperties, type ReactNode } from "react";
import type { McpGrantInfo } from "@/lib/actions/mcp";

export const eyebrow: CSSProperties = { fontSize: 11, letterSpacing: 1.1, textTransform: "uppercase", fontWeight: 600, color: "var(--ink-faint)", whiteSpace: "nowrap" };
export const small: CSSProperties = { fontSize: 12, color: "var(--ink-faint)", lineHeight: 1.45 };
export const ghostBtn: CSSProperties = {
  minHeight: 44, padding: "0 14px", borderRadius: 8, border: "1px solid var(--rule)", background: "transparent",
  color: "var(--ink)", fontFamily: "var(--sans)", fontSize: 13, cursor: "pointer", whiteSpace: "nowrap", flexShrink: 0,
};
export const solidBtn: CSSProperties = { ...ghostBtn, background: "var(--ink)", color: "var(--paper)", borderColor: "var(--ink)", fontWeight: 500 };
export const mono: CSSProperties = { fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", fontSize: 12.5 };
// Không cắt "…" (tên token, địa chỉ MCP, token là dữ liệu cần đọc/chép đủ): cho xuống dòng.
export const clamp: CSSProperties = { whiteSpace: "normal", overflowWrap: "anywhere", minWidth: 0 };
export const card: CSSProperties = { display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", borderRadius: 10, border: "1px solid var(--rule)" };

export function fmtDate(s: string | null, withTime = false): string | null {
  if (!s) return null;
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleString("vi-VN", withTime
    ? { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }
    : { day: "2-digit", month: "2-digit", year: "numeric" });
}
export function metaLine(createdAt: string, lastUsedAt: string | null) {
  const c = fmtDate(createdAt);
  const u = fmtDate(lastUsedAt);
  return `${c ? `Tạo ${c}` : "Đã tạo"} · ${u ? `dùng gần nhất ${u}` : "chưa dùng"}`;
}

export function CopyButton({ text, label = "Sao chép" }: { text: string; label?: string }) {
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

export function ScopeBadge({ write }: { write: boolean }) {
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

export function GrantRow({ g, onRevoke, busy, loading }: { g: McpGrantInfo; onRevoke: () => void; busy: boolean; loading?: boolean }) {
  return (
    <div style={card}>
      <span style={{ display: "flex", flexDirection: "column", gap: 3, minWidth: 0, flexGrow: 1 }}>
        <span style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "2px 8px", minWidth: 0 }}>
          <span style={{ ...clamp, fontSize: 14, fontWeight: 500 }}>{g.name}</span>
          <ScopeBadge write={g.canWrite} />
        </span>
        <span style={{ ...clamp, ...small }}>{metaLine(g.createdAt, g.lastUsedAt)}</span>
      </span>
      <SpinBtn style={{ ...ghostBtn, color: "var(--crimson)" }} loading={loading} disabled={busy} onClick={onRevoke}>{loading ? "Đang thu hồi…" : "Thu hồi"}</SpinBtn>
    </div>
  );
}

export function Section({ title, children, aside }: { title: string; children: ReactNode; aside?: ReactNode }) {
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

export function TokenConsent({ busy, onCancel, onCreate }: { busy: boolean; onCancel: () => void; onCreate: (name: string, write: boolean) => void }) {
  // busy = đang tạo token (nút Tạo token hiện spinner).
  const [name, setName] = useState("");
  const [write, setWrite] = useState(false);
  const [agree, setAgree] = useState(false);
  const opt = (on: boolean): CSSProperties => ({
    display: "flex", gap: 10, alignItems: "flex-start", padding: "10px 12px", borderRadius: on ? 0 : 10, cursor: "pointer",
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
        <SpinBtn style={{ ...solidBtn, opacity: agree || busy ? 1 : 0.5 }} loading={busy} disabled={!agree} onClick={() => onCreate(name.trim() || "Token thủ công", write)}>
          {busy ? "Đang tạo…" : "Tạo token"}
        </SpinBtn>
      </div>
    </div>
  );
}


/** Nút hành động theo guideline spinner: đang chạy → spinner trước nhãn, khoá bấm, aria-busy. */
export function SpinBtn({ loading, children, style, disabled, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean }) {
  return (
    <button
      type="button"
      {...rest}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      style={{ ...style, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8, opacity: disabled && !loading ? 0.55 : 1 }}
    >
      {loading && <span className="spinner" aria-hidden="true" />}
      {children}
    </button>
  );
}

/** Công tắc bật/tắt; đang lưu → spinner nhỏ bên cạnh. */
export function Switch({ on, loading, disabled, label, onToggle }: { on: boolean; loading?: boolean; disabled?: boolean; label: string; onToggle: () => void }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
      {loading && <span className="spinner" aria-hidden="true" style={{ color: "var(--ink-faint)" }} />}
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={label}
        aria-busy={loading || undefined}
        disabled={disabled || loading}
        onClick={onToggle}
        style={{
          width: 48, height: 28, borderRadius: 999, border: "none", padding: 3, cursor: "pointer", flexShrink: 0,
          background: on ? "var(--accent)" : "var(--rule)", display: "flex", justifyContent: on ? "flex-end" : "flex-start",
          opacity: disabled && !loading ? 0.55 : 1,
        }}
      >
        <span style={{ width: 22, height: 22, borderRadius: 999, background: "var(--paper)" }} />
      </button>
    </span>
  );
}
