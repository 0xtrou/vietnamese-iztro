import { redirect } from "next/navigation";
import { headers } from "next/headers";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { getSessionUser } from "@/lib/auth/session";
import { pathWithQuery, signInHref } from "@/lib/auth/next-path";
import { getDB } from "@/lib/db/d1";
import { describeRedirect, redirectWith, validateAuthorize } from "@/lib/server/mcp/authorize";
import { SCOPE_WRITE, scopeString } from "@/lib/server/mcp/oauth";
import { BASE_PATH, withBase } from "@/lib/base-path";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Cho phép kết nối", robots: { index: false, follow: false } };

type SP = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

// ---------------------------------------------------------------- khung + icon

function Shell({ children }: { children: ReactNode }) {
  return (
    <main
      style={{
        minHeight: "calc(100dvh - 120px)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        padding: "40px 16px", color: "var(--ink)", fontFamily: "var(--sans)", boxSizing: "border-box",
      }}
    >
      <div
        style={{
          width: "100%", maxWidth: 440, background: "var(--paper-raised)", border: "1px solid var(--rule)", borderRadius: 16,
          padding: "28px 24px 22px", boxSizing: "border-box", boxShadow: "0 12px 32px rgba(0,0,0,0.08)",
        }}
      >
        {children}
      </div>
      <a href={withBase("/")} style={{ marginTop: 18, display: "inline-flex", alignItems: "center", gap: 8, color: "var(--ink-faint)", fontSize: 12, textDecoration: "none" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={withBase("/logo.svg")} alt="" width={16} height={16} />
        Tử Vi Đẩu Số
      </a>
    </main>
  );
}

const svg = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const IconEye = () => <svg {...svg}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></svg>;
const IconPen = () => <svg {...svg}><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>;
const IconBan = () => <svg {...svg}><circle cx="12" cy="12" r="9" /><path d="m5.6 5.6 12.8 12.8" /></svg>;
const IconCheck = () => <svg {...svg} width={14} height={14} strokeWidth={2.4}><path d="M20 6 9 17l-5-5" /></svg>;
const IconWarn = () => <svg {...svg} width={16} height={16}><path d="M12 9v4M12 17h.01" /><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" /></svg>;
const IconLink = () => <svg {...svg} width={16} height={16}><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" /><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" /></svg>;

function Tile({ children, label }: { children: ReactNode; label: string }) {
  return (
    <span
      aria-label={label}
      style={{
        width: 56, height: 56, borderRadius: 14, border: "1px solid var(--rule)", background: "var(--paper)", flexShrink: 0,
        display: "inline-flex", alignItems: "center", justifyContent: "center", overflow: "hidden",
        fontFamily: "var(--serif)", fontSize: 24, fontWeight: 500, color: "var(--ink)",
      }}
    >
      {children}
    </span>
  );
}

function Perm({ icon, title, desc, tone = "ink", control }: { icon: ReactNode; title: ReactNode; desc?: ReactNode; tone?: "ink" | "muted"; control?: ReactNode }) {
  return (
    <div style={{ display: "flex", gap: 12, alignItems: "flex-start", padding: "10px 0" }}>
      <span style={{ color: tone === "muted" ? "var(--ink-faint)" : "var(--accent)", display: "inline-flex", marginTop: 1, flexShrink: 0 }}>{icon}</span>
      <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0, flexGrow: 1 }}>
        <span style={{ fontSize: 14, fontWeight: 500, color: tone === "muted" ? "var(--ink-soft)" : "var(--ink)", overflowWrap: "anywhere" }}>{title}</span>
        {desc && <span style={{ fontSize: 12.5, color: "var(--ink-faint)", lineHeight: 1.45, overflowWrap: "anywhere" }}>{desc}</span>}
      </span>
      {control}
    </div>
  );
}

const eyebrow = { fontSize: 11, letterSpacing: 1.1, textTransform: "uppercase", fontWeight: 600, color: "var(--ink-faint)", margin: "18px 0 2px" } as const;
const btn = { flex: 1, minHeight: 46, borderRadius: 10, fontFamily: "var(--sans)", fontSize: 15, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap" } as const;

function ErrorCard({ title, message }: { title: string; message: string }) {
  return (
    <Shell>
      <h1 style={{ fontFamily: "var(--serif)", fontSize: 22, fontWeight: 500, margin: "0 0 8px" }}>{title}</h1>
      <p style={{ color: "var(--ink-soft)", margin: 0, fontSize: 14, lineHeight: 1.5 }}>{message}</p>
      <p style={{ color: "var(--ink-faint)", margin: "14px 0 0", fontSize: 12.5, lineHeight: 1.5 }}>
        Quay lại ứng dụng bạn đang dùng và thử kết nối lại. Nếu vẫn lỗi, gỡ connector rồi thêm lại.
      </p>
    </Shell>
  );
}

// ---------------------------------------------------------------- trang

export default async function AuthorizePage({ searchParams }: { searchParams: SP }) {
  const h = headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
  const origin = `${proto}://${host}${BASE_PATH}`; // gốc app (gồm basePath)

  const v = await validateAuthorize((k) => first(searchParams[k]), origin);
  if (!v.ok) {
    if ("redirectError" in v) {
      const e = v.redirectError;
      redirect(redirectWith(e.redirectUri, { error: e.error, error_description: e.description, state: e.state }));
    }
    return <ErrorCard title="Không thể kết nối" message={"fatal" in v ? v.fatal : ""} />;
  }

  const here = pathWithQuery("/oauth/authorize", searchParams);
  const user = await getSessionUser();
  if (!user) redirect(signInHref(here));

  const counts = await getDB()
    .prepare(
      `select count(*) as total, coalesce(sum(case when coalesce(s.enabled, 1) = 0 then 1 else 0 end), 0) as hidden
         from charts c left join mcp_settings s on s.chart_id = c.id where c.user_id = ?1 and c.hidden_at is null`,
    )
    .bind(user.id)
    .first<{ total: number; hidden: number }>();
  const total = counts?.total ?? 0;
  const hidden = counts?.hidden ?? 0;
  const visible = total - hidden;

  const { client, params } = v;
  const dest = describeRedirect(params.redirectUri);
  const verified = dest.known !== null;
  const wantsWrite = params.scopes.includes(SCOPE_WRITE);
  const initial = (client.client_name.trim()[0] ?? "?").toUpperCase();
  const who = user.name && user.name !== user.email ? user.name : null;

  return (
    <Shell>
      {/* Hai biểu tượng + nối */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginBottom: 20 }}>
        <Tile label={client.client_name}>
          {client.logo_uri ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={client.logo_uri} alt="" width={56} height={56} referrerPolicy="no-referrer" style={{ objectFit: "cover", width: "100%", height: "100%" }} />
          ) : (
            initial
          )}
        </Tile>
        <span aria-hidden style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "var(--ink-faint)" }}>
          <span style={{ width: 14, borderTop: "2px dotted var(--rule)" }} />
          <IconLink />
          <span style={{ width: 14, borderTop: "2px dotted var(--rule)" }} />
        </span>
        <Tile label="Tử Vi Đẩu Số">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={withBase("/logo.svg")} alt="" width={32} height={32} />
        </Tile>
      </div>

      <h1 style={{ fontFamily: "var(--serif)", fontSize: 22, lineHeight: 1.3, fontWeight: 500, margin: "0 0 8px", textAlign: "center", overflowWrap: "anywhere" }}>
        <strong style={{ fontWeight: 600 }}>{client.client_name}</strong> muốn truy cập tài khoản Tử Vi của bạn
      </h1>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, fontSize: 13, color: "var(--ink-soft)", minWidth: 0 }}>
        {verified && (
          <span title={`Địa chỉ quay về thuộc ${dest.known}`} style={{ width: 18, height: 18, borderRadius: 999, background: "var(--accent)", color: "var(--paper)", display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <IconCheck />
          </span>
        )}
        <span style={{ overflowWrap: "anywhere" }}>{dest.display}</span>
      </div>

      {!verified && !dest.local && (
        <div style={{ display: "flex", gap: 8, marginTop: 14, padding: "10px 12px", borderRadius: 10, background: "var(--accent-soft)", color: "var(--ink)", fontSize: 12.5, lineHeight: 1.45 }}>
          <span style={{ color: "var(--accent)", display: "inline-flex", flexShrink: 0, marginTop: 1 }}><IconWarn /></span>
          <span>Tên ứng dụng do chính nó tự khai. Chỉ cho phép nếu bạn vừa thêm connector này và tin <strong>{dest.display}</strong>.</span>
        </div>
      )}

      {/* Tài khoản */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 18, padding: "10px 12px", borderRadius: 12, border: "1px solid var(--rule)" }}>
        <span aria-hidden style={{ width: 36, height: 36, borderRadius: 999, background: "var(--paper-deep)", display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: 600, flexShrink: 0 }}>
          {(who ?? user.email)[0]?.toUpperCase()}
        </span>
        <span style={{ display: "flex", flexDirection: "column", minWidth: 0, flexGrow: 1 }}>
          {who && <span style={{ fontSize: 14, fontWeight: 500, overflowWrap: "anywhere" }}>{who}</span>}
          <span style={{ fontSize: who ? 12.5 : 14, color: who ? "var(--ink-faint)" : "var(--ink)", overflowWrap: "anywhere" }}>{user.email}</span>
        </span>
        <form method="POST" action={withBase(`/auth/signout?next=${encodeURIComponent(signInHref(here))}`)} style={{ flexShrink: 0 }}>
          <button type="submit" style={{ minHeight: 44, padding: "0 10px", border: "none", background: "transparent", color: "var(--accent)", fontFamily: "var(--sans)", fontSize: 13, fontWeight: 500, cursor: "pointer", whiteSpace: "nowrap" }}>
            Đổi tài khoản
          </button>
        </form>
      </div>

      <form method="POST" action={withBase("/oauth/consent")}>
        <input type="hidden" name="client_id" value={params.clientId} />
        <input type="hidden" name="redirect_uri" value={params.redirectUri} />
        <input type="hidden" name="state" value={params.state ?? ""} />
        <input type="hidden" name="code_challenge" value={params.codeChallenge} />
        <input type="hidden" name="resource" value={params.resource ?? ""} />
        <input type="hidden" name="scope" value={scopeString(params.scopes)} />

        <div style={eyebrow}>Ứng dụng sẽ có thể</div>
        <div style={{ borderBottom: "1px solid var(--line)" }}>
          <Perm
            icon={<IconEye />}
            title="Xem lá số trong tài khoản"
            desc={
              total === 0
                ? "Tài khoản chưa có lá số nào."
                : `${visible} lá số: thông tin sinh, 12 cung, vận hạn và luận giải đã lưu.${hidden ? ` ${hidden} lá số bạn đã ẩn khỏi agent sẽ không được thấy.` : ""}`
            }
          />
        </div>
        {wantsWrite && (
          <label style={{ display: "block", cursor: "pointer", borderBottom: "1px solid var(--line)" }}>
            <Perm
              icon={<IconPen />}
              title="Tạo lá số mới và sửa thông tin sinh"
              desc="Mỗi thay đổi lưu thành một phiên bản trong lịch sử, bạn khôi phục được bất cứ lúc nào."
              control={
                <input type="checkbox" name="allow_write" value="1" defaultChecked aria-label="Cho phép tạo và sửa lá số" style={{ width: 20, height: 20, marginTop: 1, accentColor: "var(--accent)", flexShrink: 0, cursor: "pointer" }} />
              }
            />
          </label>
        )}

        <div style={eyebrow}>Không bao giờ</div>
        <Perm
          icon={<IconBan />}
          tone="muted"
          title="Xoá lá số, đổi chế độ công khai, đọc nhật ký"
          desc="Agent cũng không thể dùng AI luận giải bằng hạn mức của bạn."
        />

        <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
          <button type="submit" name="decision" value="deny" formNoValidate style={{ ...btn, border: "1px solid var(--rule)", background: "transparent", color: "var(--ink)" }}>
            Từ chối
          </button>
          <button type="submit" name="decision" value="allow" style={{ ...btn, border: "none", background: "var(--ink)", color: "var(--paper)" }}>
            Cho phép
          </button>
        </div>

        <p style={{ color: "var(--ink-faint)", fontSize: 12, lineHeight: 1.5, margin: "14px 0 0", textAlign: "center" }}>
          Sau khi chọn, bạn sẽ được chuyển về <span style={{ color: "var(--ink-soft)" }}>{dest.display}</span>. Thu hồi bất cứ lúc nào ở Tài khoản → Kết nối agent.
          {" "}<a href={withBase("/privacy")} style={{ color: "var(--ink-soft)" }}>Quyền riêng tư</a>
        </p>
      </form>
    </Shell>
  );
}
