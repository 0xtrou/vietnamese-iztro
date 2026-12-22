"use client";

/** UI dùng chung cho Tài khoản và ba trang thiết lập của lá số. Kiểu dáng ở components/page.css. */
import { useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import type { McpGrantInfo } from "@/lib/actions/mcp";
import { IconChevronDown } from "@/components/nav/icons";

export function fmtDate(s: string | Date | null | undefined, withTime = false): string | null {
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

/** Một mục của trang: tên + mô tả bên trái, phần làm việc bên phải (điện thoại: xếp dọc). */
export function Section({ id, title, desc, aside, children }: { id?: string; title: string; desc?: ReactNode; aside?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="pg-row">
      <header>
        <h2>{title}</h2>
        {desc && <p>{desc}</p>}
        {aside}
      </header>
      <div>{children}</div>
    </section>
  );
}

export function Accordion({ open, onToggle, head, children }: { open: boolean; onToggle: () => void; head: ReactNode; children: ReactNode }) {
  return (
    <div className="t-acc" data-open={open}>
      <button type="button" className="t-acc-head" aria-expanded={open} onClick={onToggle}>
        {head}
        <span className="t-acc-chevron"><IconChevronDown size={18} /></span>
      </button>
      <div className="t-acc-panel"><div className="t-acc-panel-inner"><div className="t-acc-body">{children}</div></div></div>
    </div>
  );
}

export function CopyButton({ text, label = "Sao chép" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="btn btn-ghost"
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

export function GrantRow({ g, onRevoke, busy, loading }: { g: McpGrantInfo; onRevoke: () => void; busy: boolean; loading?: boolean }) {
  return (
    <div className="pg-item">
      <span>
        <span><b>{g.name}</b> <span className={`pg-badge${g.canWrite ? " on" : ""}`}>{g.canWrite ? "Đọc + sửa" : "Chỉ đọc"}</span></span>
        <span className="pg-dim">{metaLine(g.createdAt, g.lastUsedAt)}</span>
      </span>
      <SpinBtn className="btn btn-danger" loading={loading} disabled={busy} onClick={onRevoke}>{loading ? "Đang thu hồi…" : "Thu hồi"}</SpinBtn>
    </div>
  );
}

// ---------------------------------------------------------------- token: bước xác nhận quyền

export function TokenConsent({ busy, onCancel, onCreate }: { busy: boolean; onCancel: () => void; onCreate: (name: string, write: boolean) => void }) {
  // busy = đang tạo token (nút Tạo token hiện spinner).
  const [name, setName] = useState("");
  const [write, setWrite] = useState(false);
  const [agree, setAgree] = useState(false);
  return (
    <div className="pg-panel">
      <h3>Tạo token cho tài khoản</h3>
      <label className="pg-field">
        <span>Tên token</span>
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="vd Claude Code trên laptop" maxLength={60} />
      </label>
      <div role="radiogroup" aria-label="Quyền của token" style={{ display: "grid", gap: 8 }}>
        <label className="pg-pick">
          <input type="radio" name="tok-scope" checked={!write} onChange={() => setWrite(false)} style={{ width: 18, height: 18, marginTop: 4, flexShrink: 0, accentColor: "var(--accent)" }} />
          <span><b>Chỉ đọc</b>Xem hồ sơ, vận hạn, luận giải đã lưu, lịch sử.</span>
        </label>
        <label className="pg-pick">
          <input type="radio" name="tok-scope" checked={write} onChange={() => setWrite(true)} style={{ width: 18, height: 18, marginTop: 4, flexShrink: 0, accentColor: "var(--accent)" }} />
          <span><b>Đọc + tạo, sửa hồ sơ</b>Mỗi lần sửa thành một phiên bản, khôi phục được ở mục Lịch sử.</span>
        </label>
      </div>
      <p className="pg-dim">
        Token dùng được cho <strong>mọi hồ sơ</strong> mà bạn không ẩn khỏi agent, không hết hạn cho tới khi bạn thu hồi.
        Không token nào xoá được hồ sơ, đổi chế độ công khai hay đọc nhật ký. Ai có token là có quyền này, đừng dán vào nơi công khai.
      </p>
      <label style={{ display: "flex", gap: 12, alignItems: "flex-start", fontSize: 14, cursor: "pointer" }}>
        <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} style={{ width: 20, height: 20, marginTop: 1, accentColor: "var(--accent)", flexShrink: 0 }} />
        <span>Tôi hiểu và đồng ý cấp quyền {write ? "đọc + tạo, sửa" : "chỉ đọc"} cho token này.</span>
      </label>
      <div className="pg-actions">
        <SpinBtn onClick={onCancel} disabled={busy}>Huỷ</SpinBtn>
        <SpinBtn className="btn btn-primary" loading={busy} disabled={!agree} onClick={() => onCreate(name.trim() || "Token thủ công", write)}>
          {busy ? "Đang tạo…" : "Tạo token"}
        </SpinBtn>
      </div>
    </div>
  );
}

/** Nút hành động theo guideline spinner: đang chạy → spinner trước nhãn, khoá bấm, aria-busy. */
export function SpinBtn({ loading, children, disabled, className = "btn btn-ghost", ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean }) {
  return (
    <button type="button" {...rest} className={className} disabled={disabled || loading} aria-busy={loading || undefined}>
      {loading && <span className="spinner" aria-hidden="true" />}
      {children}
    </button>
  );
}

/** Công tắc bật/tắt; đang lưu → spinner nhỏ bên cạnh. */
export function Switch({ on, loading, disabled, label, onToggle }: { on: boolean; loading?: boolean; disabled?: boolean; label: string; onToggle: () => void }) {
  const [touched, setTouched] = useState(false); // chưa bấm lần nào thì không chạy hiệu ứng lúc mở trang
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
      {loading && <span className="spinner" aria-hidden="true" style={{ color: "var(--ink-faint)" }} />}
      <button
        type="button"
        role="switch"
        className={`t-toggle${touched ? " is-init" : ""}`}
        data-on={on}
        aria-checked={on}
        aria-label={label}
        aria-busy={loading || undefined}
        disabled={disabled || loading}
        onClick={() => { setTouched(true); onToggle(); }}
      >
        <span className="t-toggle-thumb" />
      </button>
    </span>
  );
}
