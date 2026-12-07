"use client";

import Link from "next/link";
/**
 * Trang Tài khoản (/tai-khoan): hồ sơ · đăng nhập (passkey, email OTP, Google) · mã chống lừa đảo · phiên đăng nhập.
 * Không có mật khẩu.
 */
import { useCallback, useEffect, useRef, useState, type ButtonHTMLAttributes, type CSSProperties, type ReactNode } from "react";
import { authClient } from "@/lib/auth/client";
import { useSignOut } from "@/lib/auth/use-sign-out";
import {
  getAccountOverview,
  removeAvatar,
  requestAntiPhishingChallenge,
  revealAntiPhishingCode,
  setAntiPhishingCode,
  uploadAvatar,
  type AccountOverview,
} from "@/lib/actions/account";
import { ANTI_PHISHING_RE, DISPLAY_NAME_MAX } from "@/lib/account-rules";
import { AppNav } from "@/components/nav/AppNav";
import { AccountAgentConnect } from "@/components/agent/AccountAgentConnect";
import { withBase } from "@/lib/base-path";

// ---------------------------------------------------------------- style

const eyebrow: CSSProperties = { fontSize: 11, letterSpacing: 1.1, textTransform: "uppercase", fontWeight: 600, color: "var(--ink-faint)" };
const small: CSSProperties = { fontSize: 12.5, color: "var(--ink-faint)", lineHeight: 1.5 };
const ghost: CSSProperties = {
  minHeight: 44, padding: "0 14px", borderRadius: 8, border: "1px solid var(--rule)", background: "transparent", color: "var(--ink)",
  fontFamily: "var(--sans)", fontSize: 13, cursor: "pointer", whiteSpace: "nowrap", flexShrink: 0,
};
const solid: CSSProperties = { ...ghost, background: "var(--ink)", color: "var(--paper)", borderColor: "var(--ink)", fontWeight: 500 };
const danger: CSSProperties = { ...ghost, color: "var(--crimson)" };
const card: CSSProperties = { display: "flex", alignItems: "center", gap: 12, padding: "10px 12px", borderRadius: 10, border: "1px solid var(--rule)" };
const wrap: CSSProperties = { overflowWrap: "anywhere", minWidth: 0 };
const mono: CSSProperties = { fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace" };

function fmt(d: string | Date | null | undefined, time = false): string {
  if (!d) return "";
  const x = new Date(d);
  if (Number.isNaN(x.getTime())) return "";
  return x.toLocaleString("vi-VN", time ? { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" } : { day: "2-digit", month: "2-digit", year: "numeric" });
}

function Section({ title, desc, children }: { title: string; desc?: string; children: ReactNode }) {
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: 10, paddingTop: 22, borderTop: "1px solid var(--line)" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
        <h2 style={{ margin: 0, fontFamily: "var(--serif)", fontSize: 20, fontWeight: 500 }}>{title}</h2>
        {desc && <p style={{ ...small, margin: 0 }}>{desc}</p>}
      </div>
      {children}
    </section>
  );
}

function Msg({ kind, children }: { kind: "error" | "ok"; children: ReactNode }) {
  return (
    <div role={kind === "error" ? "alert" : "status"} style={{ fontSize: 13, lineHeight: 1.5, color: kind === "error" ? "var(--crimson)" : "var(--hoa-loc)" }}>
      {children}
    </div>
  );
}

/**
 * Nút hành động theo guideline spinner: đang chạy → spinner trước nhãn, khoá bấm, aria-busy.
 * Mỗi nút có trạng thái riêng (`loading`), không xoay cả nhóm.
 */
function Btn({ loading, children, style, disabled, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean }) {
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

// ---------------------------------------------------------------- hồ sơ

/** Thu nhỏ + cắt vuông ở trình duyệt → WebP 256px (server chỉ nhận ≤ 256 KB). */
async function toAvatarBlob(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const side = Math.min(bmp.width, bmp.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  ctx.drawImage(bmp, (bmp.width - side) / 2, (bmp.height - side) / 2, side, side, 0, 0, 256, 256);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", 0.86));
  if (blob && blob.type === "image/webp") return blob;
  const png = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/png"));
  if (!png) throw new Error("encode");
  return png;
}

function Profile({ data, onChange }: { data: AccountOverview; onChange: () => void }) {
  const [name, setName] = useState(data.name);
  const [image, setImage] = useState(data.image);
  const [pending, setPending] = useState<null | "name" | "upload" | "remove">(null);
  const busy = pending !== null;
  const setBusy = (v: false | "name" | "upload" | "remove") => setPending(v || null);
  const [msg, setMsg] = useState<{ kind: "error" | "ok"; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const initial = (name.trim() || data.email)[0]?.toUpperCase() ?? "?";

  async function saveName(e: React.FormEvent) {
    e.preventDefault();
    setBusy("name");
    setMsg(null);
    const clean = name.replace(/[\u0000-\u001f\u007f]/g, "").trim();
    if (!clean || clean.length > DISPLAY_NAME_MAX) {
      setBusy(false);
      setMsg({ kind: "error", text: `Tên từ 1 đến ${DISPLAY_NAME_MAX} ký tự.` });
      return;
    }
    const { error } = await authClient.updateUser({ name: clean });
    setBusy(false);
    if (error) setMsg({ kind: "error", text: error.status === 429 ? "Thao tác quá nhanh. Đợi một chút." : "Chưa lưu được tên. Thử lại sau." });
    else {
      setName(clean);
      setMsg({ kind: "ok", text: "Đã lưu tên." });
      onChange();
    }
  }

  async function pick(file: File | undefined) {
    if (!file) return;
    if (!/^image\/(png|jpeg|webp|gif|heic|heif|avif)$/.test(file.type) && file.type !== "") {
      setMsg({ kind: "error", text: "Chọn một tệp ảnh." });
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setMsg({ kind: "error", text: "Ảnh gốc quá lớn (tối đa 15 MB)." });
      return;
    }
    setBusy("upload");
    setMsg(null);
    try {
      const blob = await toAvatarBlob(file);
      const fd = new FormData();
      fd.set("file", blob, "avatar");
      const r = await uploadAvatar(fd);
      if ("error" in r) setMsg({ kind: "error", text: r.error });
      else if ((await authClient.updateUser({ image: r.image })).error) setMsg({ kind: "error", text: "Chưa lưu được ảnh. Thử lại sau." });
      else {
        setImage(r.image);
        setMsg({ kind: "ok", text: "Đã cập nhật ảnh đại diện." });
        onChange();
      }
    } catch {
      setMsg({ kind: "error", text: "Không đọc được ảnh này. Thử ảnh PNG hoặc JPEG khác." });
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function dropAvatar() {
    setBusy("remove");
    setMsg(null);
    const r = await removeAvatar();
    const err = "error" in r ? r.error : (await authClient.updateUser({ image: null })).error ? "Chưa xoá được ảnh. Thử lại sau." : null;
    setBusy(false);
    if (err) setMsg({ kind: "error", text: err });
    else {
      setImage(null);
      onChange();
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
        <span
          aria-hidden
          style={{
            width: 72, height: 72, borderRadius: 999, overflow: "hidden", flexShrink: 0, background: "var(--accent)", color: "#FFF8EE",
            display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: 600,
          }}
        >
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={withBase(image)} alt="" width={72} height={72} referrerPolicy="no-referrer" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : (
            initial
          )}
        </span>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/heic,image/heif,image/avif" hidden onChange={(e) => pick(e.target.files?.[0])} />
          <Btn style={ghost} loading={pending === "upload"} disabled={busy} onClick={() => fileRef.current?.click()}>
            {pending === "upload" ? "Đang tải ảnh…" : image ? "Đổi ảnh" : "Tải ảnh lên"}
          </Btn>
          {image && <Btn style={danger} loading={pending === "remove"} disabled={busy} onClick={dropAvatar}>{pending === "remove" ? "Đang xoá…" : "Xoá ảnh"}</Btn>}
        </div>
      </div>
      <form onSubmit={saveName} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <label htmlFor="acc-name" style={{ fontSize: 13, fontWeight: 500 }}>Tên hiển thị</label>
        <div style={{ display: "flex", gap: 8 }}>
          <input id="acc-name" className="input" value={name} maxLength={DISPLAY_NAME_MAX} onChange={(e) => setName(e.target.value)} style={{ minWidth: 0, minHeight: 44 }} autoComplete="name" />
          <Btn type="submit" style={solid} loading={pending === "name"} disabled={busy || !name.trim() || name.trim() === data.name}>{pending === "name" ? "Đang lưu…" : "Lưu"}</Btn>
        </div>
      </form>
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <span style={{ fontSize: 13, fontWeight: 500 }}>Email</span>
        <span style={{ ...wrap, fontSize: 14 }}>{data.email}</span>
        <span style={small}>Tham gia từ {fmt(data.createdAt)}. Email dùng để nhận mã đăng nhập và không đổi được ở đây.</span>
      </div>
      {msg && <Msg kind={msg.kind}>{msg.text}</Msg>}
    </div>
  );
}

// ---------------------------------------------------------------- passkey

interface PasskeyRow { id: string; name?: string | null; createdAt: string | Date; backedUp: boolean; deviceType: string }

function defaultPasskeyName(): string {
  const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
  const os = /iPhone|iPad/.test(ua) ? "iPhone/iPad" : /Mac OS X/.test(ua) ? "Mac" : /Android/.test(ua) ? "Android" : /Windows/.test(ua) ? "Windows" : /Linux/.test(ua) ? "Linux" : "thiết bị này";
  return `Passkey trên ${os}`;
}

function Passkeys() {
  const [list, setList] = useState<PasskeyRow[] | null>(null);
  const [pending, setPending] = useState<null | "add" | string>(null); // "add" hoặc id passkey đang xoá
  const busy = pending !== null;
  const [msg, setMsg] = useState<{ kind: "error" | "ok"; text: string } | null>(null);
  const [supported, setSupported] = useState(true);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await authClient.passkey.listUserPasskeys();
    if (error) setMsg({ kind: "error", text: "Chưa tải được danh sách passkey." });
    else setList((data ?? []) as PasskeyRow[]);
  }, []);
  useEffect(() => {
    setSupported(typeof window !== "undefined" && !!window.PublicKeyCredential);
    load();
  }, [load]);

  async function add() {
    setPending("add");
    setMsg(null);
    try {
      const res = await authClient.passkey.addPasskey({ name: defaultPasskeyName() });
      const error = res && "error" in res ? res.error : null;
      if (error) {
        const code = (error as { code?: string }).code;
        setMsg({ kind: "error", text: code === "PREVIOUSLY_REGISTERED" ? "Thiết bị này đã có passkey cho tài khoản." : code === "REGISTRATION_CANCELLED" ? "Đã huỷ thêm passkey." : "Chưa thêm được passkey." });
      } else {
        setMsg({ kind: "ok", text: "Đã thêm passkey. Lần sau đăng nhập không cần chờ email." });
        await load();
      }
    } finally {
      setPending(null);
    }
  }

  async function remove(id: string) {
    setPending(id);
    setMsg(null);
    const { error } = await authClient.passkey.deletePasskey({ id });
    setPending(null);
    setConfirmId(null);
    if (error) setMsg({ kind: "error", text: "Chưa xoá được passkey." });
    else await load();
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {list === null && <span style={small}>Đang tải…</span>}
      {list?.length === 0 && <span style={small}>Chưa có passkey. Passkey dùng vân tay, khuôn mặt hoặc mã khoá máy để đăng nhập, không cần email.</span>}
      {list?.map((p) => (
        <div key={p.id} style={{ ...card, flexWrap: "wrap" }}>
          <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0, flex: "1 1 180px" }}>
            <span style={{ ...wrap, fontSize: 14, fontWeight: 500 }}>{p.name || "Passkey"}</span>
            <span style={small}>Thêm {fmt(p.createdAt)} · {p.backedUp ? "đồng bộ giữa các thiết bị" : "chỉ trên thiết bị này"}</span>
          </span>
          {confirmId === p.id ? (
            <span style={{ display: "flex", gap: 6 }}>
              <Btn style={ghost} disabled={busy} onClick={() => setConfirmId(null)}>Huỷ</Btn>
              <Btn style={{ ...danger, borderColor: "var(--crimson)" }} loading={pending === p.id} disabled={busy} onClick={() => remove(p.id)}>{pending === p.id ? "Đang xoá…" : "Xoá passkey"}</Btn>
            </span>
          ) : (
            <Btn style={danger} disabled={busy} onClick={() => setConfirmId(p.id)}>Xoá</Btn>
          )}
        </div>
      ))}
      {supported ? (
        <Btn style={{ ...ghost, alignSelf: "flex-start" }} loading={pending === "add"} disabled={busy} onClick={add}>{pending === "add" ? "Đang chờ thiết bị…" : "Thêm passkey"}</Btn>
      ) : (
        <span style={small}>Trình duyệt này không hỗ trợ passkey.</span>
      )}
      {msg && <Msg kind={msg.kind}>{msg.text}</Msg>}
    </div>
  );
}

// ---------------------------------------------------------------- mã chống lừa đảo

function AntiPhishing({ data, onChange }: { data: AccountOverview; onChange: () => void }) {
  const [mode, setMode] = useState<null | "set" | "remove">(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [otp, setOtp] = useState("");
  const [pending, setPending] = useState<null | "send" | "confirm" | "reveal">(null);
  const busy = pending !== null;
  const [msg, setMsg] = useState<{ kind: "error" | "ok"; text: string } | null>(null);
  const [revealed, setRevealed] = useState<string | null>(null);
  const ap = data.antiPhishing;

  function start(m: "set" | "remove") {
    setMode(m);
    setSentTo(null);
    setCode("");
    setOtp("");
    setMsg(null);
  }

  async function send() {
    setPending("send");
    setMsg(null);
    const r = await requestAntiPhishingChallenge();
    setPending(null);
    if ("error" in r) setMsg({ kind: "error", text: r.error });
    else setSentTo(r.email);
  }

  async function confirm(e: React.FormEvent) {
    e.preventDefault();
    if (mode === "set" && !ANTI_PHISHING_RE.test(code)) {
      setMsg({ kind: "error", text: "Mã gồm 4–20 ký tự: chữ không dấu, số hoặc dấu gạch dưới." });
      return;
    }
    setPending("confirm");
    setMsg(null);
    const r = await setAntiPhishingCode(mode === "remove" ? null : code, otp);
    setPending(null);
    if ("error" in r) setMsg({ kind: "error", text: r.error });
    else {
      setMode(null);
      setRevealed(null);
      setMsg({ kind: "ok", text: mode === "remove" ? "Đã xoá mã chống lừa đảo." : "Đã lưu. Từ giờ mọi thư của chúng tôi sẽ có mã này ở đầu thư." });
      onChange();
    }
  }

  async function toggleReveal() {
    if (revealed) return setRevealed(null);
    setPending("reveal");
    try {
      const r = await revealAntiPhishingCode();
      if ("code" in r && r.code) setRevealed(r.code);
    } finally {
      setPending(null);
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ ...card, flexWrap: "wrap" }}>
        <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0, flex: "1 1 180px" }}>
          {ap.set ? (
            <>
              <span style={{ ...mono, fontSize: 16, letterSpacing: 1 }}>{revealed ?? ap.masked}</span>
              <span style={small}>Đặt lúc {fmt(ap.updatedAt, true)}</span>
            </>
          ) : (
            <span style={{ fontSize: 14 }}>Chưa đặt mã</span>
          )}
        </span>
        <span style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {ap.set && <Btn style={ghost} loading={pending === "reveal"} disabled={busy} onClick={toggleReveal}>{revealed ? "Ẩn" : "Hiện"}</Btn>}
          <Btn style={ap.set ? ghost : solid} disabled={busy} onClick={() => start("set")}>{ap.set ? "Đổi mã" : "Đặt mã"}</Btn>
          {ap.set && <Btn style={danger} disabled={busy} onClick={() => start("remove")}>Xoá</Btn>}
        </span>
      </div>

      {mode && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10, padding: 14, borderRadius: 12, border: "1px solid var(--rule)", background: "var(--paper-raised)" }}>
          <span style={{ fontSize: 14, fontWeight: 600 }}>{mode === "remove" ? "Xoá mã chống lừa đảo" : ap.set ? "Đổi mã chống lừa đảo" : "Đặt mã chống lừa đảo"}</span>
          {!sentTo ? (
            <>
              <span style={small}>Để bảo vệ tài khoản, cần xác minh bằng mã gửi tới email của bạn{ap.set ? " (thư này có mã chống lừa đảo hiện tại)" : ""}.</span>
              <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                <Btn style={ghost} disabled={busy} onClick={() => setMode(null)}>Huỷ</Btn>
                <Btn style={solid} loading={pending === "send"} disabled={busy} onClick={send}>{pending === "send" ? "Đang gửi…" : "Gửi mã xác minh"}</Btn>
              </div>
            </>
          ) : (
            <form onSubmit={confirm} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {mode === "set" && (
                <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <span style={{ fontSize: 13, fontWeight: 500 }}>Mã chống lừa đảo mới</span>
                  <input className="input" value={code} onChange={(e) => setCode(e.target.value.replace(/\s/g, "").slice(0, 20))} placeholder="vd TraXanh_2026" autoComplete="off" spellCheck={false} style={{ ...mono, minHeight: 44 }} />
                  <span style={small}>4–20 ký tự: chữ không dấu, số, dấu gạch dưới. Chọn thứ chỉ bạn nhận ra, đừng dùng thông tin cá nhân.</span>
                </label>
              )}
              <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <span style={{ fontSize: 13, fontWeight: 500 }}>Mã xác minh đã gửi tới {sentTo}</span>
                <input className="input" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="••••••" style={{ ...mono, minHeight: 44, letterSpacing: 6 }} />
              </label>
              <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", flexWrap: "wrap" }}>
                <Btn style={ghost} loading={pending === "send"} disabled={busy} onClick={send}>{pending === "send" ? "Đang gửi…" : "Gửi lại mã"}</Btn>
                <Btn style={ghost} disabled={busy} onClick={() => setMode(null)}>Huỷ</Btn>
                <Btn type="submit" style={mode === "remove" ? { ...danger, borderColor: "var(--crimson)" } : solid} loading={pending === "confirm"} disabled={busy || otp.length !== 6}>
                  {pending === "confirm" ? (mode === "remove" ? "Đang xoá…" : "Đang lưu…") : mode === "remove" ? "Xoá mã" : "Lưu mã"}
                </Btn>
              </div>
            </form>
          )}
        </div>
      )}
      {msg && <Msg kind={msg.kind}>{msg.text}</Msg>}
    </div>
  );
}

// ---------------------------------------------------------------- phiên đăng nhập

interface SessionRow { id: string; token: string; createdAt: string | Date; updatedAt: string | Date; ipAddress?: string | null; userAgent?: string | null }

function describeUA(ua: string | null | undefined): string {
  if (!ua) return "Thiết bị không rõ";
  const browser = /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /Firefox\//.test(ua) ? "Firefox" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "Trình duyệt";
  const os = /iPhone|iPad/.test(ua) ? "iOS" : /Android/.test(ua) ? "Android" : /Mac OS X/.test(ua) ? "macOS" : /Windows/.test(ua) ? "Windows" : /Linux/.test(ua) ? "Linux" : "";
  return os ? `${browser} · ${os}` : browser;
}

function Sessions({ currentId }: { currentId: string | null }) {
  const [list, setList] = useState<SessionRow[] | null>(null);
  const [pending, setPending] = useState<null | "others" | string>(null); // "others" hoặc token phiên đang đăng xuất
  const busy = pending !== null;
  const [msg, setMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await authClient.listSessions();
    if (error) setMsg("Chưa tải được danh sách phiên.");
    else setList(((data ?? []) as SessionRow[]).sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt)));
  }, []);
  useEffect(() => { load(); }, [load]);

  async function revoke(token: string) {
    setPending(token);
    const { error } = await authClient.revokeSession({ token });
    setPending(null);
    if (error) setMsg("Chưa đăng xuất được phiên này.");
    else await load();
  }
  async function revokeOthers() {
    setPending("others");
    const { error } = await authClient.revokeOtherSessions();
    setPending(null);
    if (error) setMsg("Chưa đăng xuất được các thiết bị khác.");
    else await load();
  }

  const others = (list ?? []).filter((s) => s.id !== currentId);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {list === null && <span style={small}>Đang tải…</span>}
      {list?.map((s) => {
        const current = s.id === currentId;
        return (
          <div key={s.id} style={{ ...card, flexWrap: "wrap" }}>
            <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0, flex: "1 1 180px" }}>
              <span style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <span style={{ fontSize: 14, fontWeight: 500 }}>{describeUA(s.userAgent)}</span>
                {current && <span style={{ fontSize: 11, fontWeight: 600, color: "var(--accent)", whiteSpace: "nowrap" }}>Phiên này</span>}
              </span>
              <span style={{ ...small, ...wrap }}>{s.ipAddress ? `${s.ipAddress} · ` : ""}hoạt động {fmt(s.updatedAt, true)}</span>
            </span>
            {!current && <Btn style={danger} loading={pending === s.token} disabled={busy} onClick={() => revoke(s.token)}>{pending === s.token ? "Đang đăng xuất…" : "Đăng xuất"}</Btn>}
          </div>
        );
      })}
      {others.length > 0 && (
        <Btn style={{ ...danger, alignSelf: "flex-start" }} loading={pending === "others"} disabled={busy} onClick={revokeOthers}>{pending === "others" ? "Đang đăng xuất…" : "Đăng xuất mọi thiết bị khác"}</Btn>
      )}
      {msg && <Msg kind="error">{msg}</Msg>}
    </div>
  );
}

// ---------------------------------------------------------------- trang

export type AccountTab = "profile" | "signin" | "security" | "devices" | "connect";

export const ACCOUNT_TABS: { key: AccountTab; href: string; label: string }[] = [
  { key: "profile", href: "/tai-khoan", label: "Hồ sơ" },
  { key: "signin", href: "/tai-khoan/dang-nhap", label: "Đăng nhập" },
  { key: "security", href: "/tai-khoan/bao-mat", label: "Bảo mật" },
  { key: "devices", href: "/tai-khoan/thiet-bi", label: "Thiết bị" },
  { key: "connect", href: "/tai-khoan/ket-noi", label: "Kết nối agent" },
];

function Tabs({ active }: { active: AccountTab }) {
  const navRef = useRef<HTMLElement>(null);
  // Hàng tab cuộn ngang trên điện thoại: đưa tab đang mở vào giữa (chỉ cuộn hàng tab, không cuộn trang).
  useEffect(() => {
    const nav = navRef.current;
    const el = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!nav || !el) return;
    nav.scrollLeft = Math.max(0, el.offsetLeft - (nav.clientWidth - el.offsetWidth) / 2);
  }, [active]);
  return (
    <nav ref={navRef} aria-label="Mục tài khoản" className="acc-tabs" style={{ position: "relative", display: "flex", gap: 4, borderBottom: "1px solid var(--line)", overflowX: "auto", scrollbarWidth: "none" }}>
      {ACCOUNT_TABS.map((t) => {
        const on = t.key === active;
        return (
          <Link
            key={t.key}
            href={t.href}
            aria-current={on ? "page" : undefined}
            style={{
              minHeight: 44, padding: "0 14px", display: "inline-flex", alignItems: "center", flexShrink: 0, textDecoration: "none", whiteSpace: "nowrap",
              borderBottom: `2px solid ${on ? "var(--accent)" : "transparent"}`, marginBottom: -1,
              color: on ? "var(--ink)" : "var(--ink-faint)", fontSize: 14, fontWeight: on ? 600 : 400,
            }}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function AccountScreen({ initial, tab }: { initial: AccountOverview; tab: AccountTab }) {
  const [data, setData] = useState(initial);
  const { data: session } = authClient.useSession();
  const { signOut, pending: signingOut } = useSignOut();
  const refresh = useCallback(async () => {
    const r = await getAccountOverview();
    if (!("error" in r)) setData(r);
  }, []);
  useEffect(() => setData(initial), [initial]);

  return (
    <>
      <AppNav />
      <main style={{ maxWidth: 640, margin: "0 auto", padding: "28px 16px 56px", boxSizing: "border-box", color: "var(--ink)", fontFamily: "var(--sans)", display: "flex", flexDirection: "column", gap: 22 }}>
        <header style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <div style={eyebrow}>Tài khoản</div>
            <h1 style={{ margin: "6px 0 0", fontFamily: "var(--serif)", fontSize: 30, fontWeight: 500, ...wrap }}>{data.name || data.email}</h1>
          </div>
          <Tabs active={tab} />
        </header>

        {tab === "profile" && (
          <Section title="Hồ sơ">
            <Profile data={data} onChange={refresh} />
          </Section>
        )}

        {tab === "signin" && (
          <Section title="Đăng nhập" desc="Không dùng mật khẩu. Đăng nhập bằng passkey hoặc mã 6 số gửi qua email.">
            <span style={eyebrow}>Passkey</span>
            <Passkeys />
            <span style={{ ...eyebrow, marginTop: 8 }}>Cách khác</span>
            <div style={card}>
              <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0, flex: 1 }}>
                <span style={{ fontSize: 14, fontWeight: 500 }}>Mã qua email</span>
                <span style={{ ...small, ...wrap }}>Luôn bật · {data.email}</span>
              </span>
            </div>
            {data.providers.includes("google") && (
              <div style={card}>
                <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0, flex: 1 }}>
                  <span style={{ fontSize: 14, fontWeight: 500 }}>Google</span>
                  <span style={small}>Đã liên kết</span>
                </span>
              </div>
            )}
          </Section>
        )}

        {tab === "security" && (
          <Section
            title="Mã chống lừa đảo"
            desc="Mã riêng bạn đặt sẽ hiện ở đầu mọi thư chúng tôi gửi (mã đăng nhập, thông báo bảo mật). Thư nào không có đúng mã này là giả mạo — đừng bấm link hay nhập mã trong thư đó."
          >
            <AntiPhishing data={data} onChange={refresh} />
          </Section>
        )}

        {tab === "connect" && (
          <Section
            title="Kết nối agent"
            desc="Cho Claude, ChatGPT hay agent khác đọc (và nếu bạn cho phép, tạo/sửa) lá số qua MCP. Không agent nào xoá được lá số hay đọc nhật ký."
          >
            <AccountAgentConnect />
          </Section>
        )}

        {tab === "devices" && (
          <>
            <Section title="Phiên đăng nhập" desc="Các thiết bị đang đăng nhập tài khoản. Đăng xuất thiết bị bạn không nhận ra.">
              <Sessions currentId={session?.session?.id ?? null} />
            </Section>
            <Section title="Đăng xuất">
              <Btn style={{ ...danger, alignSelf: "flex-start" }} loading={signingOut} onClick={signOut}>
                {signingOut ? "Đang đăng xuất…" : "Đăng xuất khỏi thiết bị này"}
              </Btn>
            </Section>
          </>
        )}
      </main>
    </>
  );
}
