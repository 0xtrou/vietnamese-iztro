"use client";

/**
 * Trang "Kết nối" của lá số (/dashboard/chart/<id>/ket-noi) — phần agent RIÊNG lá số này:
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
import { Accordion, Section, SpinBtn, Switch, fmtDate } from "@/components/agent/agent-ui";
import { IconChevronDown } from "@/components/nav/icons";
import { LlmBlockSkeleton } from "@/components/skeleton/LlmBlockSkeleton";

// ---------------------------------------------------------------- lịch sử

const ACTOR_LABEL = (v: ChartVersion) =>
  v.actorKind === "web" ? "Bạn trên web" : v.actorKind === "token" ? `Token “${v.actorName ?? ""}”` : v.actorName ?? "Ứng dụng";

function actionLabel(v: ChartVersion): string {
  switch (v.action) {
    case "create": return "Tạo hồ sơ";
    case "import": return "Nhập từ máy này";
    case "update": return "Sửa thông tin";
    case "visibility": return v.isPublic ? "Bật công khai" : "Chuyển riêng tư";
    case "restore": return `Khôi phục bản ${v.restoredFrom ?? "?"}`;
    case "hide": return "Ẩn hồ sơ";
    case "unhide": return "Mở lại hồ sơ";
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

  if (!versions) return error ? <p role="alert" className="pg-err">{error}</p> : <LlmBlockSkeleton lines={3} label="Đang tải lịch sử" />;
  if (versions.length === 0) return <p className="pg-dim">Chưa có lịch sử.</p>;
  const latest = versions[0];
  const shown = showAll ? versions : versions.slice(0, 6);

  return (
    <>
      {error && <p role="alert" className="pg-err">{error}</p>}
      <div className="pg-list">
        {shown.map((v, i) => {
          const changes = diff(versions[i + 1], v);
          const expanded = open === v.version;
          const canRestore = i > 0 && !sameData(v, latest);
          return (
            <Accordion
              key={v.version}
              open={expanded}
              onToggle={() => { setOpen(expanded ? null : v.version); setConfirm(null); }}
              head={
                <span style={{ display: "grid", gap: 2 }}>
                  <span style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "4px 10px" }}>
                    <span style={{ fontWeight: 500 }}>{actionLabel(v)}</span>
                    <span className="pg-dim">bản {v.version}</span>
                    {i === 0 && <span className="pg-badge on">Hiện tại</span>}
                  </span>
                  <span className="pg-dim pg-wrap">{ACTOR_LABEL(v)} · {fmtDate(v.createdAt, true)}{changes.length > 0 ? ` · ${changes.map((c) => c.label).join(", ")}` : ""}</span>
                </span>
              }
            >
              <dl style={{ display: "grid", gap: 6, margin: 0 }}>
                {(changes.length > 0 ? changes : fieldsOf(v.name, v.input).slice(0, 5).map(([label, to]) => ({ label, to, from: null }))).map((c) => (
                  <div key={c.label} style={{ display: "flex", flexWrap: "wrap", gap: "0 10px" }}>
                    <dt style={{ color: "var(--ink-faint)", minWidth: 96 }}>{c.label}</dt>
                    <dd className="pg-wrap" style={{ margin: 0 }}>{c.from !== null && <><del style={{ color: "var(--ink-faint)" }}>{c.from}</del>{" thành "}</>}{c.to}</dd>
                  </div>
                ))}
              </dl>
              {canRestore && (confirm === v.version ? (
                <div className="pg-panel" style={{ background: "var(--accent-soft)" }}>
                  <p>Đưa thông tin sinh về bản {v.version}? Bản hiện tại vẫn nằm trong lịch sử. Luận giải đã lưu của hồ sơ sẽ bị xoá vì không còn khớp. Chế độ công khai giữ nguyên.</p>
                  <div className="pg-actions">
                    <SpinBtn disabled={busy} onClick={() => setConfirm(null)}>Huỷ</SpinBtn>
                    <SpinBtn className="btn btn-primary" loading={busy} onClick={() => restore(v.version)}>{busy ? "Đang khôi phục…" : "Khôi phục"}</SpinBtn>
                  </div>
                </div>
              ) : (
                <SpinBtn style={{ justifySelf: "start" }} onClick={() => setConfirm(v.version)}>Khôi phục bản này</SpinBtn>
              ))}
            </Accordion>
          );
        })}
      </div>
      {versions.length > shown.length && (
        <SpinBtn style={{ justifySelf: "start" }} onClick={() => setShowAll(true)}>Xem thêm {versions.length - shown.length} bản</SpinBtn>
      )}
    </>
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
    <>
      <Section title="Quyền xem của agent" desc="Tắt để ẩn riêng hồ sơ này khỏi mọi ứng dụng và token. Nhật ký quan sát không bao giờ được chia sẻ với agent.">
        <div className="pg-list">
          <div className="pg-item">
            <span><b>Agent thấy hồ sơ này</b><span className="pg-dim">{enabled === null ? (error ? "Chưa rõ" : "Đang tải…") : enabled ? "Đang bật" : "Đang tắt"}</span></span>
            {enabled !== null && <Switch on={enabled} loading={saving} label="Cho agent thấy hồ sơ này" onToggle={toggle} />}
          </div>
          <Link href="/dashboard/tai-khoan/ket-noi" className="pg-item">
            <span><b>Địa chỉ MCP, ứng dụng và token</b><span className="pg-dim">Dùng chung cho mọi hồ sơ, quản lý ở Tài khoản</span></span>
            <IconChevronDown size={18} />
          </Link>
        </div>
        {error && <p role="alert" className="pg-err">{error}</p>}
      </Section>

      <Section title="Lịch sử thay đổi" desc="Mỗi lần sửa là một phiên bản. Mở một phiên bản để xem đã đổi gì và khôi phục.">
        <History chartId={chartId} />
      </Section>
    </>
  );
}
