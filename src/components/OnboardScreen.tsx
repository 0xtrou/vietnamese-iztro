"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  BirthInput,
  CalendarType,
  Gender,
  TIME_BRANCHES,
  validateBirthInput,
  loadCharts,
  deleteChart,
  SavedChart,
} from "@/lib/iztro-service";
import { deleteChart as deleteDbChart, hideChart as hideDbChart, type ChartRow } from "@/lib/actions/chart";
import { AppNav } from "./nav/AppNav";
import { Skel, SkelRegion } from "./skeleton/Skel";

// Gợi ý theo từng trình duyệt: số lá số lần trước, để skeleton có đúng số hàng (không nhảy layout).
const COUNT_KEY = "tuvi:db-chart-count";
function lastChartCount(): number {
  try {
    const n = Number(localStorage.getItem(COUNT_KEY));
    return Number.isFinite(n) && n > 0 ? Math.min(Math.floor(n), 8) : 0;
  } catch {
    return 0;
  }
}

// Kích thước dòng tiêu đề / dòng meta của hàng lá số thật (serif 17px, sans 13px) — để skeleton khớp.
const ROW_TITLE_H = 25.5;
const ROW_META_H = 19.5;

interface OnboardProps {
  /** Receive validated input. Parent decides where to persist (DB / localStorage) + nav. */
  onSubmit: (input: BirthInput) => void;
  /** Optional pre-loaded DB charts (when signed in). Listed above localStorage charts. */
  dbCharts?: ChartRow[] | null;
  /** Gọi sau khi xoá lá số DB xong (để cha cập nhật danh sách). */
  onDbDeleted?: (id: string) => void;
  /** Click DB chart → navigate (router.push("/chart/[id]")). */
  onPickDb?: (id: string) => void;
  /** Show CTA hint if not signed in. */
  signedIn?: boolean;
  /** Disable submit while server action runs. */
  submitting?: boolean;
}

export function OnboardScreen({ onSubmit, dbCharts, onDbDeleted, onPickDb, signedIn, submitting }: OnboardProps) {
  const [name, setName] = useState("");
  const [gender, setGender] = useState<Gender>("male");
  const [calendar, setCalendar] = useState<CalendarType>("solar");
  const [year, setYear] = useState("1995");
  const [month, setMonth] = useState("8");
  const [day, setDay] = useState("16");
  const [timeIndex, setTimeIndex] = useState(2);
  const [isLeapMonth, setIsLeapMonth] = useState(false);
  const [birthPlace, setBirthPlace] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [savedCharts, setSavedCharts] = useState<SavedChart[]>([]);

  const [deletingId, setDeletingId] = useState<string | null>(null);
  // Form an lá số ẩn cho đến khi bấm CTA "Tạo lá số mới" / "Tạo lá số đầu tiên".
  const [showForm, setShowForm] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const hasCharts = (dbCharts?.length ?? 0) > 0 || savedCharts.length > 0;
  const listLoading = dbCharts === null;
  function openForm() {
    setShowForm(true);
    requestAnimationFrame(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      nameRef.current?.focus({ preventScroll: true });
    });
  }
  const ctaStyle: React.CSSProperties = {
    minHeight: 44, padding: "0 18px", borderRadius: 8, border: "none", background: "var(--accent)", color: "#FFF8EE",
    fontFamily: "var(--sans)", fontSize: 14, fontWeight: 500, cursor: "pointer", whiteSpace: "nowrap", display: "inline-flex", alignItems: "center", gap: 6,
  };
  const [skelRows] = useState(lastChartCount);

  useEffect(() => {
    setSavedCharts(loadCharts());
  }, []);

  useEffect(() => {
    if (!dbCharts) return;
    try { localStorage.setItem(COUNT_KEY, String(dbCharts.length)); } catch { /* bỏ qua */ }
  }, [dbCharts]);

  function buildInput(): BirthInput {
    return {
      name: name.trim(),
      gender,
      calendar,
      date: `${year}-${month}-${day}`,
      timeIndex,
      isLeapMonth: calendar === "lunar" ? isLeapMonth : undefined,
      birthPlace: birthPlace.trim() || undefined,
    };
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const input = buildInput();
    const v = validateBirthInput(input);
    if (!v.ok) {
      setErrors(v.errors);
      return;
    }
    setErrors({});
    onSubmit(input);
  }

  function loadSaved(chart: SavedChart) {
    onSubmit(chart.input);
  }

  function removeSaved(id: string, e: React.MouseEvent) {
    e.stopPropagation();
    if (!confirm("Xoá lá số này?")) return;
    deleteChart(id);
    setSavedCharts(loadCharts());
  }

  return (
    <div style={{ minHeight: "100vh", background: "var(--paper)" }}>
      <AppNav />

      <main className="screen-main" style={{ maxWidth: 760 }}>
        <div style={{ marginBottom: 40 }}>
          <div className="label-eyebrow" style={{ marginBottom: 8 }}>Lá số của bạn</div>
          <h1 style={{ fontFamily: "var(--serif)", fontSize: "clamp(26px, 6vw, 38px)", fontWeight: 500, lineHeight: 1.15, margin: 0, letterSpacing: -0.3 }}>
            An lá số <em style={{ fontStyle: "italic", color: "var(--accent)" }}>Tử Vi</em>
          </h1>
          <p style={{ marginTop: 16, fontSize: 16, color: "var(--ink-2)", maxWidth: 520 }}>
            Lá số được an theo lịch pháp chuẩn. Phần luận giải là <strong>gợi ý quan sát</strong>, không phải lời tiên đoán.
          </p>
        </div>

        {dbCharts === null && skelRows > 0 && (
          <section style={{ marginBottom: 36 }}>
            <div className="label-eyebrow" style={{ marginBottom: 12 }}>Lá số trong tài khoản</div>
            <SkelRegion label="Đang tải danh sách lá số" style={{ display: "grid", gap: 8 }}>
              {Array.from({ length: skelRows }, (_, i) => (
                <div key={i} className="surface" style={{ padding: "12px 16px", borderRadius: 12, background: "var(--paper-raised)", minWidth: 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ height: ROW_TITLE_H, display: "flex", alignItems: "center" }}><Skel w="45%" h={16} /></div>
                      <div style={{ height: ROW_META_H, marginTop: 2, display: "flex", alignItems: "center" }}><Skel w="65%" h={12} /></div>
                    </div>
                    <span aria-hidden="true" style={{ width: 44, height: 44, flexShrink: 0 }} />
                  </div>
                </div>
              ))}
            </SkelRegion>
          </section>
        )}

        {dbCharts && dbCharts.length > 0 && (
          <section style={{ marginBottom: 36 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10, marginBottom: 12 }}>
              <div className="label-eyebrow">Lá số trong tài khoản</div>
              {!showForm && <button type="button" onClick={openForm} data-cta style={ctaStyle}>+ Tạo lá số mới</button>}
            </div>
            <div style={{ display: "grid", gap: 8 }}>
              {dbCharts.map((c) => (
                <div
                  key={c.id}
                  onClick={() => onPickDb?.(c.id)}
                  data-cta
                  className="surface"
                  style={{ padding: "12px 16px", cursor: "pointer", borderRadius: 12, background: "var(--paper-raised)", minWidth: 0 }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontFamily: "var(--serif)", fontSize: 17, fontWeight: 500, overflowWrap: "anywhere" }}>{c.name || c.input.name}</div>
                      <div style={{ fontSize: 13, color: "var(--ink-3)", marginTop: 2 }}>
                        {c.input.calendar === "solar" ? "DL" : "AL"} {c.input.date}
                        {" · "}{TIME_BRANCHES[c.input.timeIndex]?.label}
                        {" · "}{c.input.gender === "male" ? "Nam" : "Nữ"}
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", flexShrink: 0 }}>
                    <button
                      type="button"
                      aria-label={`Ẩn lá số ${c.name || c.input.name}`}
                      title="Ẩn khỏi danh sách (không xoá)"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (deletingId) return;
                        if (!confirm(`Ẩn lá số "${c.name || c.input.name}"? Lá số biến mất khỏi danh sách và link chia sẻ, dữ liệu vẫn giữ.`)) return;
                        setDeletingId(c.id);
                        hideDbChart(c.id)
                          .then((r) => { if ("ok" in r) onDbDeleted?.(c.id); else alert(r.error); })
                          .catch(() => {})
                          .finally(() => setDeletingId(null));
                      }}
                      disabled={deletingId === c.id}
                      style={{ background: "transparent", border: "none", color: "var(--ink-3)", cursor: "pointer", fontSize: 13, padding: "4px 6px", flexShrink: 0, minHeight: 44, minWidth: 44, whiteSpace: "nowrap" }}
                    >
                      Ẩn
                    </button>
                    <button
                      type="button"
                      aria-label={`Xoá lá số ${c.name || c.input.name}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (deletingId) return;
                        if (!confirm(`Xoá lá số "${c.name || c.input.name}"? Không khôi phục được.`)) return;
                        setDeletingId(c.id);
                        deleteDbChart(c.id)
                          .then(() => onDbDeleted?.(c.id))
                          .catch(() => {})
                          .finally(() => setDeletingId(null));
                      }}
                      disabled={deletingId === c.id}
                      style={{ background: "transparent", border: "none", color: "var(--ink-3)", cursor: "pointer", fontSize: 13, padding: "4px 6px", flexShrink: 0, minHeight: 44, minWidth: 44, whiteSpace: "nowrap" }}
                    >
                      {deletingId === c.id ? <span className="spinner" aria-label="Đang xử lý" /> : "Xoá"}
                    </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {savedCharts.length > 0 && (
          <section style={{ marginBottom: 36 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10, marginBottom: 12 }}>
              <div className="label-eyebrow">
                {signedIn ? "Lá số trong trình duyệt này (đang đưa vào tài khoản)" : "Lá số đã lưu trong trình duyệt này"}
              </div>
              {!showForm && !(dbCharts && dbCharts.length > 0) && <button type="button" onClick={openForm} data-cta style={ctaStyle}>+ Tạo lá số mới</button>}
            </div>
            <div style={{ display: "grid", gap: 8 }}>
              {savedCharts.map((c) => (
                <div
                  key={c.id}
                  onClick={() => loadSaved(c)}
                  className="surface saved-chart-row"
                  style={{ padding: "12px 16px", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, borderRadius: 12, background: "var(--paper-raised)", minWidth: 0 }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontFamily: "var(--serif)", fontSize: 17, fontWeight: 500, overflowWrap: "anywhere" }}>{c.input.name}</div>
                    <div style={{ fontSize: 13, color: "var(--ink-3)", marginTop: 2 }}>
                      {c.input.calendar === "solar" ? "DL" : "AL"} {c.input.date}
                      {" · "}{TIME_BRANCHES[c.input.timeIndex]?.label}
                      {" · "}{c.input.gender === "male" ? "Nam" : "Nữ"}
                      {c.input.birthPlace && ` · ${c.input.birthPlace}`}
                    </div>
                  </div>
                  <button
                    onClick={(e) => removeSaved(c.id, e)}
                    className="compact-action"
                    style={{ background: "transparent", border: "none", color: "var(--ink-3)", cursor: "pointer", fontSize: 13, padding: 6, minWidth: 44, minHeight: 44, flexShrink: 0 }}
                    title="Xoá lá số này"
                  >✕</button>
                </div>
              ))}
            </div>
          </section>
        )}

        {!signedIn && (
          <div style={{ marginBottom: 24, padding: "12px 16px", border: "1px solid var(--rule)", borderLeft: "3px solid var(--accent)", borderRadius: 12, background: "var(--paper-raised)", fontSize: 13, color: "var(--ink-2)", lineHeight: 1.5 }}>
            <strong style={{ color: "var(--ink)" }}>Gợi ý:</strong> đăng nhập để lưu lá số vào tài khoản và chia sẻ bằng đường dẫn riêng.{" "}
            <Link href="/auth/signin" style={{ color: "var(--accent)", textDecoration: "underline" }}>Đăng nhập</Link>
          </div>
        )}

        {!hasCharts && !listLoading && !showForm && (
          <section className="surface" style={{ marginBottom: 24, padding: "28px 24px", borderRadius: 14, background: "var(--paper-raised)", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 12 }}>
            <div className="label-eyebrow">Lá số của bạn</div>
            <p style={{ margin: 0, fontSize: 15, color: "var(--ink-2)", lineHeight: 1.55 }}>Bạn chưa có lá số nào. Nhập ngày giờ sinh để an lá số đầu tiên.</p>
            <button type="button" onClick={openForm} data-cta style={ctaStyle}>Tạo lá số đầu tiên</button>
          </section>
        )}

        {showForm && (
        <form ref={formRef} onSubmit={handleSubmit} className="surface onboard-form" style={{ padding: 24, borderRadius: 14, background: "var(--paper-raised)", scrollMarginTop: 16 }}>
          <div className="label-eyebrow" style={{ marginBottom: 18 }}>Thông tin an lá số</div>

          <Field label="Họ và tên" error={errors.name}>
            <input ref={nameRef} className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Vd. Trần Văn A" />
          </Field>

          <div className="form-2col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <Field label="Giới tính">
              <select className="select" value={gender} onChange={(e) => setGender(e.target.value as Gender)}>
                <option value="male">Nam</option>
                <option value="female">Nữ</option>
              </select>
            </Field>
            <Field label="Loại lịch">
              <select className="select" value={calendar} onChange={(e) => setCalendar(e.target.value as CalendarType)}>
                <option value="solar">Dương lịch</option>
                <option value="lunar">Âm lịch</option>
              </select>
            </Field>
          </div>

          <Field label="Ngày sinh" error={errors.date}>
            <div className="form-3col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
              <input className="input" type="number" value={year} onChange={(e) => setYear(e.target.value)} placeholder="Năm" />
              <input className="input" type="number" value={month} onChange={(e) => setMonth(e.target.value)} placeholder="Tháng" min={1} max={12} />
              <input className="input" type="number" value={day} onChange={(e) => setDay(e.target.value)} placeholder="Ngày" min={1} max={31} />
            </div>
          </Field>

          {calendar === "lunar" && (
            <Field label="">
              <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14 }}>
                <input type="checkbox" checked={isLeapMonth} onChange={(e) => setIsLeapMonth(e.target.checked)} />
                Tháng nhuận
              </label>
            </Field>
          )}

          <Field label="Giờ sinh" error={errors.time}>
            <select className="select" value={timeIndex} onChange={(e) => setTimeIndex(Number(e.target.value))}>
              {TIME_BRANCHES.map((b) => (
                <option key={b.idx} value={b.idx}>Giờ {b.label}</option>
              ))}
            </select>
          </Field>

          <Field label="Nơi sinh (tuỳ chọn)">
            <input className="input" value={birthPlace} onChange={(e) => setBirthPlace(e.target.value)} placeholder="Vd. TP.HCM, Việt Nam" />
          </Field>

          <div style={{ marginTop: 20, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <div style={{ fontSize: 12, color: "var(--ink-3)", maxWidth: 360 }}>
              {signedIn
                ? "Lá số được lưu riêng tư trong tài khoản; bật Công khai trong Cài đặt lá số để chia sẻ."
                : "Đăng nhập để lưu lá số lâu dài và có đường dẫn chia sẻ riêng."}
            </div>
            <button type="submit" className="btn btn-accent" disabled={submitting} style={{ marginLeft: "auto" }}>
              {submitting && <span className="spinner" aria-hidden="true" />}
              {submitting ? "Đang an…" : "An lá số"}
            </button>
          </div>
        </form>
        )}
      </main>
    </div>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 16 }}>
      {label && (
        <label style={{ display: "block", fontFamily: "var(--sans)", fontSize: 12, letterSpacing: 0.5, textTransform: "uppercase", color: "var(--ink-3)", marginBottom: 6 }}>
          {label}
        </label>
      )}
      {children}
      {error && <div style={{ marginTop: 6, fontSize: 13, color: "var(--crimson)" }}>{error}</div>}
    </div>
  );
}
