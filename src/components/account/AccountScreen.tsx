"use client";

import Link from "next/link";
/**
 * Trang Tài khoản (/dashboard/tai-khoan): hồ sơ · đăng nhập (passkey, email OTP, Google) · mã chống lừa đảo · phiên đăng nhập.
 * Không có mật khẩu.
 */
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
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
import { Section, SpinBtn, fmtDate } from "@/components/agent/agent-ui";
import { LlmBlockSkeleton } from "@/components/skeleton/LlmBlockSkeleton";
import { withBase } from "@/lib/base-path";

function Msg({ kind, children }: { kind: "error" | "ok"; children: ReactNode }) {
  return <p role={kind === "error" ? "alert" : "status"} className={kind === "error" ? "pg-err" : "pg-ok"}>{children}</p>;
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
  const [msg, setMsg] = useState<{ at: "name" | "image"; kind: "error" | "ok"; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const initial = (name.trim() || data.email)[0]?.toUpperCase() ?? "?";

  async function saveName(e: React.FormEvent) {
    e.preventDefault();
    setBusy("name");
    setMsg(null);
    const clean = name.replace(/[\u0000-\u001f\u007f]/g, "").trim();
    if (!clean || clean.length > DISPLAY_NAME_MAX) {
      setBusy(false);
      setMsg({ at: "name", kind: "error", text: `Tên từ 1 đến ${DISPLAY_NAME_MAX} ký tự.` });
      return;
    }
    const { error } = await authClient.updateUser({ name: clean });
    setBusy(false);
    if (error) setMsg({ at: "name", kind: "error", text: error.status === 429 ? "Thao tác quá nhanh. Đợi một chút." : "Chưa lưu được tên. Thử lại sau." });
    else {
      setName(clean);
      setMsg({ at: "name", kind: "ok", text: "Đã lưu tên." });
      onChange();
    }
  }

  async function pick(file: File | undefined) {
    if (!file) return;
    if (!/^image\/(png|jpeg|webp|gif|heic|heif|avif)$/.test(file.type) && file.type !== "") {
      setMsg({ at: "image", kind: "error", text: "Chọn một tệp ảnh." });
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setMsg({ at: "image", kind: "error", text: "Ảnh gốc quá lớn (tối đa 15 MB)." });
      return;
    }
    setBusy("upload");
    setMsg(null);
    try {
      const blob = await toAvatarBlob(file);
      const fd = new FormData();
      fd.set("file", blob, "avatar");
      const r = await uploadAvatar(fd);
      if ("error" in r) setMsg({ at: "image", kind: "error", text: r.error });
      else if ((await authClient.updateUser({ image: r.image })).error) setMsg({ at: "image", kind: "error", text: "Chưa lưu được ảnh. Thử lại sau." });
      else {
        setImage(r.image);
        setMsg({ at: "image", kind: "ok", text: "Đã cập nhật ảnh đại diện." });
        onChange();
      }
    } catch {
      setMsg({ at: "image", kind: "error", text: "Không đọc được ảnh này. Thử ảnh PNG hoặc JPEG khác." });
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
    if (err) setMsg({ at: "image", kind: "error", text: err });
    else {
      setImage(null);
      onChange();
    }
  }

  return (
    <>
      <Section title="Ảnh đại diện" desc="Ảnh được cắt vuông và thu nhỏ trước khi tải lên.">
        <div style={{ display: "flex", alignItems: "center", gap: 20, flexWrap: "wrap" }}>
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
            <SpinBtn loading={pending === "upload"} disabled={busy} onClick={() => fileRef.current?.click()}>
              {pending === "upload" ? "Đang tải ảnh…" : image ? "Đổi ảnh" : "Tải ảnh lên"}
            </SpinBtn>
            {image && <SpinBtn className="btn btn-danger" loading={pending === "remove"} disabled={busy} onClick={dropAvatar}>{pending === "remove" ? "Đang xoá…" : "Xoá ảnh"}</SpinBtn>}
          </div>
        </div>
        {msg && msg.at === "image" && <Msg kind={msg.kind}>{msg.text}</Msg>}
      </Section>
      <Section title="Tên hiển thị">
        <form onSubmit={saveName} style={{ display: "flex", gap: 10 }}>
          <input aria-label="Tên hiển thị" className="input" value={name} maxLength={DISPLAY_NAME_MAX} onChange={(e) => setName(e.target.value)} style={{ minWidth: 0 }} autoComplete="name" />
          <SpinBtn type="submit" className="btn btn-primary" loading={pending === "name"} disabled={busy || !name.trim() || name.trim() === data.name}>{pending === "name" ? "Đang lưu…" : "Lưu"}</SpinBtn>
        </form>
        {msg && msg.at === "name" && <Msg kind={msg.kind}>{msg.text}</Msg>}
      </Section>
      <Section title="Email" desc="Dùng để nhận mã đăng nhập và không đổi được ở đây.">
        <p className="pg-wrap" style={{ fontSize: 17 }}>{data.email}</p>
        <p className="pg-dim">Tham gia từ {fmtDate(data.createdAt)}.</p>
      </Section>
    </>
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
    <>
      {list === null && !msg && <LlmBlockSkeleton lines={2} label="Đang tải danh sách passkey" />}
      {list?.length === 0 && <p>Chưa có passkey nào.</p>}
      {!!list?.length && (
        <div className="pg-list">
          {list.map((p) => (
            <div key={p.id} className="pg-item">
              <span>
                <b>{p.name || "Passkey"}</b>
                <span className="pg-dim">Thêm {fmtDate(p.createdAt)} · {p.backedUp ? "đồng bộ giữa các thiết bị" : "chỉ trên thiết bị này"}</span>
              </span>
              {confirmId === p.id ? (
                <span className="pg-actions">
                  <SpinBtn disabled={busy} onClick={() => setConfirmId(null)}>Huỷ</SpinBtn>
                  <SpinBtn className="btn btn-danger" loading={pending === p.id} disabled={busy} onClick={() => remove(p.id)}>{pending === p.id ? "Đang xoá…" : "Xoá passkey"}</SpinBtn>
                </span>
              ) : (
                <SpinBtn className="btn btn-danger" disabled={busy} onClick={() => setConfirmId(p.id)}>Xoá</SpinBtn>
              )}
            </div>
          ))}
        </div>
      )}
      {supported ? (
        <SpinBtn style={{ justifySelf: "start" }} loading={pending === "add"} disabled={busy} onClick={add}>{pending === "add" ? "Đang chờ thiết bị…" : "Thêm passkey"}</SpinBtn>
      ) : (
        <p className="pg-dim">Trình duyệt này không hỗ trợ passkey.</p>
      )}
      {msg && <Msg kind={msg.kind}>{msg.text}</Msg>}
    </>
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
    <>
      <div className="pg-list">
        <div className="pg-item">
          {ap.set ? (
            <span>
              <span className="pg-mono" style={{ fontSize: 17, letterSpacing: 1 }}>{revealed ?? ap.masked}</span>
              <span className="pg-dim">Đặt lúc {fmtDate(ap.updatedAt, true)}</span>
            </span>
          ) : (
            <span><b>Chưa đặt mã</b></span>
          )}
          <span className="pg-actions">
            {ap.set && <SpinBtn loading={pending === "reveal"} disabled={busy} onClick={toggleReveal}>{revealed ? "Ẩn" : "Hiện"}</SpinBtn>}
            <SpinBtn className={ap.set ? "btn btn-ghost" : "btn btn-primary"} disabled={busy} onClick={() => start("set")}>{ap.set ? "Đổi mã" : "Đặt mã"}</SpinBtn>
            {ap.set && <SpinBtn className="btn btn-danger" disabled={busy} onClick={() => start("remove")}>Xoá</SpinBtn>}
          </span>
        </div>
      </div>

      {mode && (
        <div className="pg-panel">
          <h3>{mode === "remove" ? "Xoá mã chống lừa đảo" : ap.set ? "Đổi mã chống lừa đảo" : "Đặt mã chống lừa đảo"}</h3>
          {!sentTo ? (
            <>
              <p>Để bảo vệ tài khoản, cần xác minh bằng mã gửi tới email của bạn{ap.set ? " (thư này có mã chống lừa đảo hiện tại)" : ""}.</p>
              <div className="pg-actions">
                <SpinBtn disabled={busy} onClick={() => setMode(null)}>Huỷ</SpinBtn>
                <SpinBtn className="btn btn-primary" loading={pending === "send"} disabled={busy} onClick={send}>{pending === "send" ? "Đang gửi…" : "Gửi mã xác minh"}</SpinBtn>
              </div>
            </>
          ) : (
            <form onSubmit={confirm} style={{ display: "grid", gap: 14 }}>
              {mode === "set" && (
                <label className="pg-field">
                  <span>Mã chống lừa đảo mới</span>
                  <input className="input pg-mono" value={code} onChange={(e) => setCode(e.target.value.replace(/\s/g, "").slice(0, 20))} placeholder="vd TraXanh_2026" autoComplete="off" spellCheck={false} />
                  <span className="pg-dim">4–20 ký tự: chữ không dấu, số, dấu gạch dưới. Chọn thứ chỉ bạn nhận ra, đừng dùng thông tin cá nhân.</span>
                </label>
              )}
              <label className="pg-field">
                <span>Mã xác minh đã gửi tới {sentTo}</span>
                <input className="input pg-mono" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="••••••" style={{ letterSpacing: 6 }} />
              </label>
              <div className="pg-actions">
                <SpinBtn loading={pending === "send"} disabled={busy} onClick={send}>{pending === "send" ? "Đang gửi…" : "Gửi lại mã"}</SpinBtn>
                <SpinBtn disabled={busy} onClick={() => setMode(null)}>Huỷ</SpinBtn>
                <SpinBtn type="submit" className={mode === "remove" ? "btn btn-danger" : "btn btn-primary"} loading={pending === "confirm"} disabled={busy || otp.length !== 6}>
                  {pending === "confirm" ? (mode === "remove" ? "Đang xoá…" : "Đang lưu…") : mode === "remove" ? "Xoá mã" : "Lưu mã"}
                </SpinBtn>
              </div>
            </form>
          )}
        </div>
      )}
      {msg && <Msg kind={msg.kind}>{msg.text}</Msg>}
    </>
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
    <>
      {list === null && !msg && <LlmBlockSkeleton lines={3} label="Đang tải danh sách phiên" />}
      {!!list?.length && (
        <div className="pg-list">
          {list.map((s) => {
            const current = s.id === currentId;
            return (
              <div key={s.id} className="pg-item">
                <span>
                  <span><b>{describeUA(s.userAgent)}</b> {current && <span className="pg-badge on">Phiên này</span>}</span>
                  <span className="pg-dim">{s.ipAddress ? `${s.ipAddress} · ` : ""}hoạt động {fmtDate(s.updatedAt, true)}</span>
                </span>
                {!current && <SpinBtn className="btn btn-danger" loading={pending === s.token} disabled={busy} onClick={() => revoke(s.token)}>{pending === s.token ? "Đang đăng xuất…" : "Đăng xuất"}</SpinBtn>}
              </div>
            );
          })}
        </div>
      )}
      {others.length > 0 && (
        <SpinBtn className="btn btn-danger" style={{ justifySelf: "start" }} loading={pending === "others"} disabled={busy} onClick={revokeOthers}>{pending === "others" ? "Đang đăng xuất…" : "Đăng xuất mọi thiết bị khác"}</SpinBtn>
      )}
      {msg && <Msg kind="error">{msg}</Msg>}
    </>
  );
}

// ---------------------------------------------------------------- trang

export type AccountTab = "profile" | "signin" | "security" | "devices" | "connect";

export const ACCOUNT_TABS: { key: AccountTab; href: string; label: string }[] = [
  { key: "profile", href: "/dashboard/tai-khoan", label: "Hồ sơ" },
  { key: "signin", href: "/dashboard/tai-khoan/dang-nhap", label: "Đăng nhập" },
  { key: "security", href: "/dashboard/tai-khoan/bao-mat", label: "Bảo mật" },
  { key: "devices", href: "/dashboard/tai-khoan/thiet-bi", label: "Thiết bị" },
  { key: "connect", href: "/dashboard/tai-khoan/ket-noi", label: "Kết nối agent" },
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
    <nav ref={navRef} aria-label="Mục tài khoản" className="pg-tabs">
      {ACCOUNT_TABS.map((t) => (
        <Link key={t.key} href={t.href} aria-current={t.key === active ? "page" : undefined}>{t.label}</Link>
      ))}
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
      <main className="pg">
        <header className="pg-head" style={{ gap: 22 }}>
          <h1>{data.name || data.email}</h1>
          <Tabs active={tab} />
        </header>

        {tab === "profile" && <Profile data={data} onChange={refresh} />}

        {tab === "signin" && (
          <>
            <Section title="Passkey" desc="Đăng nhập bằng vân tay, khuôn mặt hoặc mã khoá máy, không cần email.">
              <Passkeys />
            </Section>
            <Section title="Cách khác" desc="Tài khoản không dùng mật khẩu.">
              <div className="pg-list">
                <div className="pg-item">
                  <span><b>Mã 6 số qua email</b><span className="pg-dim">{data.email}</span></span>
                  <span className="pg-badge">Luôn bật</span>
                </div>
                {data.providers.includes("google") && (
                  <div className="pg-item">
                    <span><b>Google</b></span>
                    <span className="pg-badge">Đã liên kết</span>
                  </div>
                )}
              </div>
            </Section>
          </>
        )}

        {tab === "security" && (
          <Section
            title="Mã chống lừa đảo"
            desc="Mã riêng bạn đặt sẽ hiện ở đầu mọi thư chúng tôi gửi (mã đăng nhập, thông báo bảo mật). Thư nào không có đúng mã này là giả mạo, đừng bấm link hay nhập mã trong thư đó."
          >
            <AntiPhishing data={data} onChange={refresh} />
          </Section>
        )}

        {tab === "connect" && (
          <>
            <p style={{ maxWidth: "62ch", marginBottom: 28, fontSize: 17, color: "var(--ink-soft)" }}>
              Cho Claude, ChatGPT hay agent khác đọc (và nếu bạn cho phép, tạo hoặc sửa) hồ sơ qua MCP. Không agent nào xoá được hồ sơ hay đọc nhật ký.
            </p>
            <AccountAgentConnect />
          </>
        )}

        {tab === "devices" && (
          <>
            <Section title="Phiên đăng nhập" desc="Các thiết bị đang đăng nhập tài khoản. Đăng xuất thiết bị bạn không nhận ra.">
              <Sessions currentId={session?.session?.id ?? null} />
            </Section>
            <Section title="Đăng xuất">
              <SpinBtn className="btn btn-danger" style={{ justifySelf: "start" }} loading={signingOut} onClick={signOut}>
                {signingOut ? "Đang đăng xuất…" : "Đăng xuất khỏi thiết bị này"}
              </SpinBtn>
            </Section>
          </>
        )}
      </main>
    </>
  );
}
