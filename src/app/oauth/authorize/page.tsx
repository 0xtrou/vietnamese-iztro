import { redirect } from "next/navigation";
import { headers } from "next/headers";
import type { Metadata } from "next";
import { getSessionUser } from "@/lib/auth/server";
import { signInHref } from "@/lib/auth/next-path";
import { getDB } from "@/lib/db/d1";
import { validateAuthorize, chartIdFromResource, redirectWith } from "@/lib/server/mcp/authorize";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Cấp quyền đọc lá số", robots: { index: false } };

type SP = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main style={{ maxWidth: 480, margin: "0 auto", padding: "48px 16px", color: "var(--ink)", fontFamily: "var(--sans)" }}>
      <div style={{ background: "var(--paper-raised)", border: "1px solid var(--rule)", borderRadius: 12, padding: 24 }}>{children}</div>
    </main>
  );
}

export default async function AuthorizePage({ searchParams }: { searchParams: SP }) {
  const v = await validateAuthorize((k) => first(searchParams[k]));
  if (!v.ok) {
    if ("redirectError" in v) {
      const e = v.redirectError;
      redirect(redirectWith(e.redirectUri, { error: e.error, error_description: e.description, state: e.state }));
    }
    return (
      <Shell>
        <h1 style={{ fontFamily: "var(--serif)", fontSize: 22, margin: "0 0 8px" }}>Không thể cấp quyền</h1>
        <p style={{ color: "var(--ink-soft)", margin: 0 }}>{"fatal" in v ? v.fatal : ""}</p>
      </Shell>
    );
  }

  const user = await getSessionUser();
  if (!user) {
    const qs = new URLSearchParams(
      Object.entries(searchParams).filter((e): e is [string, string] => typeof e[1] === "string"),
    ).toString();
    redirect(signInHref(`/oauth/authorize?${qs}`));
  }

  const h = headers();
  const proto = h.get("x-forwarded-proto") ?? (h.get("host")?.startsWith("localhost") ? "http" : "https");
  const origin = `${proto}://${h.get("x-forwarded-host") ?? h.get("host")}`;
  const bound = chartIdFromResource(v.params.resource, origin);

  const { results } = await getDB()
    .prepare("select id, name from charts where user_id = ?1 order by created_at desc limit 100")
    .bind(user.id)
    .all<{ id: string; name: string }>();
  const charts = bound ? results.filter((c) => c.id === bound) : results;

  return (
    <Shell>
      <h1 style={{ fontFamily: "var(--serif)", fontSize: 22, margin: "0 0 8px" }}>Cấp quyền đọc lá số</h1>
      <p style={{ margin: "0 0 4px" }}>
        <strong>{v.client.client_name}</strong> muốn kết nối với lá số của bạn.
      </p>
      <p style={{ color: "var(--ink-soft)", margin: "0 0 16px", fontSize: 14 }}>
        Quyền <strong>chỉ đọc</strong>: xem dữ liệu lá số, vận hạn và luận giải đã lưu. Không sửa, không xoá, không gọi AI luận giải mới.
      </p>
      {charts.length === 0 ? (
        <p style={{ color: "var(--crimson)" }}>
          {bound ? "Lá số này không thuộc tài khoản của bạn." : "Tài khoản chưa có lá số nào."}
        </p>
      ) : (
        <form method="POST" action="/oauth/consent">
          <input type="hidden" name="client_id" value={v.params.clientId} />
          <input type="hidden" name="redirect_uri" value={v.params.redirectUri} />
          <input type="hidden" name="state" value={v.params.state ?? ""} />
          <input type="hidden" name="code_challenge" value={v.params.codeChallenge} />
          <input type="hidden" name="resource" value={v.params.resource ?? ""} />
          <fieldset style={{ border: 0, padding: 0, margin: "0 0 16px" }}>
            <legend style={{ fontSize: 13, color: "var(--ink-faint)", marginBottom: 8 }}>Lá số được cấp quyền</legend>
            {charts.map((c, i) => (
              <label key={c.id} style={{ display: "flex", alignItems: "center", gap: 10, minHeight: 44, cursor: "pointer" }}>
                <input type="radio" name="chart_id" value={c.id} defaultChecked={i === 0} required />
                <span style={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.name}</span>
              </label>
            ))}
          </fieldset>
          <div style={{ display: "flex", gap: 8 }}>
            <button type="submit" name="decision" value="allow" style={{ flex: 1, minHeight: 44, border: 0, borderRadius: 8, background: "var(--accent)", color: "var(--paper)", fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap" }}>
              Cho phép
            </button>
            <button type="submit" name="decision" value="deny" formNoValidate style={{ flex: 1, minHeight: 44, border: "1px solid var(--rule)", borderRadius: 8, background: "transparent", color: "var(--ink)", cursor: "pointer", whiteSpace: "nowrap" }}>
              Từ chối
            </button>
          </div>
          <p style={{ color: "var(--ink-faint)", fontSize: 12, margin: "12px 0 0" }}>Đăng nhập là {user.email}. Thu hồi bất cứ lúc nào ở tab Kết nối của lá số.</p>
        </form>
      )}
    </Shell>
  );
}
