"use client";

/**
 * Trang "Kết nối" của lá số (/chart/<id>/ket-noi) — phần agent RIÊNG lá số này:
 *  1. Công tắc agent thấy lá số này
 *  2. Lối tắt sang Tài khoản → Kết nối agent (địa chỉ MCP, ứng dụng, token — cấp tài khoản)
 *  3. Lịch sử thay đổi của lá số — xem ai sửa gì, khôi phục phiên bản cũ
 */
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getChartAgentVisibility, setMcpEnabled } from "@/lib/actions/mcp";
import { getChartVersions, restoreChartVersion } from "@/lib/actions/chart";
import type { ChartVersion } from "@/lib/server/chart-store";
import { TIME_BRANCHES, type BirthInput } from "@/lib/iztro-service";
import { Section, SpinBtn, Switch, clamp, fmtDate, ghostBtn, mono, small, solidBtn } from "@/components/agent/agent-ui";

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
    case "hide": return "Ẩn lá số";
    case "unhide": return "Mở lại lá số";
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
                      <SpinBtn style={ghostBtn} disabled={busy} onClick={() => setConfirm(null)}>Huỷ</SpinBtn>
                      <SpinBtn style={solidBtn} loading={busy} onClick={() => restore(v.version)}>{busy ? "Đang khôi phục…" : "Khôi phục"}</SpinBtn>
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
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    getChartAgentVisibility(chartId)
      .then((r) => { if (live) "error" in r ? setError(r.error) : setEnabled(r.enabled); })
      .catch(() => live && setError("Chưa tải được cài đặt."));
    return () => { live = false; };
  }, [chartId]);

  async function toggle() {
    if (enabled === null) return;
    setSaving(true);
    setError(null);
    try {
      const r = await setMcpEnabled(chartId, !enabled);
      if ("error" in r) setError(r.error);
      else setEnabled(!enabled);
    } catch {
      setError("Có lỗi, thử lại sau.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", borderRadius: 10, border: "1px solid var(--rule)" }}>
        <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0, flexGrow: 1 }}>
          <span style={{ ...clamp, fontSize: 14, fontWeight: 500 }}>Agent thấy lá số này</span>
          <span style={{ ...clamp, ...small }}>Tắt để ẩn riêng lá số này khỏi mọi ứng dụng và token</span>
        </span>
        {enabled === null ? (
          <span style={small}>{error ?? "Đang tải…"}</span>
        ) : (
          <Switch on={enabled} loading={saving} label="Cho agent thấy lá số này" onToggle={toggle} />
        )}
      </div>
      {error && enabled !== null && <div role="alert" style={{ fontSize: 13, color: "var(--crimson)" }}>{error}</div>}

      <Link
        href="/tai-khoan/ket-noi"
        style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", borderRadius: 10, border: "1px solid var(--rule)", background: "var(--paper-raised)", color: "var(--ink)", textDecoration: "none" }}
      >
        <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0, flexGrow: 1 }}>
          <span style={{ fontSize: 14, fontWeight: 500 }}>Địa chỉ MCP, ứng dụng và token</span>
          <span style={{ ...clamp, ...small }}>Dùng chung cho mọi lá số · quản lý ở Tài khoản → Kết nối agent</span>
        </span>
        <span aria-hidden style={{ color: "var(--accent)", fontSize: 18 }}>→</span>
      </Link>

      <Section title="Lịch sử thay đổi lá số">
        <History chartId={chartId} />
      </Section>
    </div>
  );
}
