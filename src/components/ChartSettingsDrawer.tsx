"use client";

/**
 * Cài đặt lá số — sửa thông tin sinh + tuỳ chọn an sao của MỘT lá số. Chỉ chủ lá số mở được.
 * Lưu qua server action updateChart; lưu xong các luận giải đã cache của lá số bị xoá (vì không còn đúng).
 */

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  DEFAULT_CHART_OPTIONS,
  TIME_BRANCHES,
  resolveChartOptions,
  validateBirthInput,
  type BirthInput,
  type CalendarType,
  type ChartOptions,
  type Gender,
} from "@/lib/iztro-service";
import { deleteChart, updateChart } from "@/lib/actions/chart";

interface OptionDef<K extends keyof ChartOptions> {
  key: K;
  label: string;
  hint: string;
  choices: { value: ChartOptions[K]; label: string }[];
}

const OPTION_DEFS: OptionDef<keyof ChartOptions>[] = [
  {
    key: "yearDivide",
    label: "Năm sinh can chi bắt đầu từ",
    hint: "Ảnh hưởng người sinh giữa Lập Xuân và Tết. Phái Việt thường lấy Lập Xuân.",
    choices: [
      { value: "exact", label: "Lập Xuân (tiết khí)" },
      { value: "normal", label: "Mùng 1 Tết" },
    ],
  },
  {
    key: "horoscopeDivide",
    label: "Đại hạn, lưu niên đổi năm từ",
    hint: "Mốc chuyển sang năm vận hạn mới khi xem Đại Hạn và Lưu Niên.",
    choices: [
      { value: "exact", label: "Lập Xuân (tiết khí)" },
      { value: "normal", label: "Mùng 1 Tết" },
    ],
  },
  {
    key: "ageDivide",
    label: "Tiểu hạn đổi theo",
    hint: "Tiểu hạn sang tuổi mới theo năm (âm lịch) hay đúng ngày sinh nhật.",
    choices: [
      { value: "normal", label: "Năm tự nhiên" },
      { value: "birthday", label: "Sinh nhật" },
    ],
  },
  {
    key: "dayDivide",
    label: "Giờ Tý muộn (23h–24h)",
    hint: "Sinh từ 23h đến nửa đêm: tính là giờ Tý của ngày hôm sau hay của chính ngày hôm đó.",
    choices: [
      { value: "forward", label: "Tính sang ngày hôm sau" },
      { value: "current", label: "Vẫn là ngày hôm đó" },
    ],
  },
  {
    key: "fixLeap",
    label: "Sinh tháng nhuận",
    hint: "Cách xếp người sinh trong tháng nhuận âm lịch.",
    choices: [
      { value: true, label: "Đến ngày 15 tính tháng trước, sau đó tính tháng sau" },
      { value: false, label: "Cả tháng tính theo tháng trước" },
    ],
  },
] as OptionDef<keyof ChartOptions>[];

export function ChartSettingsButton({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} className="btn compact-action" style={{ fontSize: 13 }}>
      Cài đặt lá số
    </button>
  );
}

export function ChartSettingsDrawer({
  open,
  onClose,
  chartId,
  input,
}: {
  open: boolean;
  onClose: () => void;
  chartId: string;
  input: BirthInput;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [form, setForm] = useState(() => toForm(input));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setForm(toForm(input));
      setErrors({});
      setServerError(null);
    }
  }, [open, input]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    if (open) {
      document.addEventListener("keydown", onKey);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setForm((f) => ({ ...f, [k]: v }));
  const setOpt = (k: keyof ChartOptions, v: ChartOptions[keyof ChartOptions]) =>
    setForm((f) => ({ ...f, options: { ...f.options, [k]: v } }));

  function handleSave() {
    const next = fromForm(form, input);
    const v = validateBirthInput(next);
    setErrors(v.errors);
    if (!v.ok) return;
    setServerError(null);
    startTransition(async () => {
      const res = await updateChart(chartId, next);
      if ("error" in res) {
        setServerError(res.error);
        return;
      }
      onClose();
      router.refresh();
    });
  }

  function handleDelete() {
    if (!confirm(`Xoá lá số "${input.name}"? Không khôi phục được.`)) return;
    setServerError(null);
    startTransition(async () => {
      // deleteChart redirect về trang chủ khi thành công; chỉ trả về khi lỗi.
      const res = await deleteChart(chartId);
      if (res && "error" in res) setServerError(res.error ?? "Chưa xoá được lá số.");
    });
  }

  return (
    <>
      <div
        onClick={onClose}
        style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 100, backdropFilter: "blur(2px)" }}
      />
      <aside
        role="dialog"
        aria-label="Cài đặt lá số"
        style={{
          position: "fixed",
          top: 0,
          right: 0,
          bottom: 0,
          width: "min(480px, 100vw)",
          background: "var(--paper)",
          borderLeft: "1px solid var(--line)",
          zIndex: 101,
          overflowY: "auto",
          boxShadow: "-8px 0 24px rgba(0,0,0,0.1)",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "16px 20px",
            borderBottom: "1px solid var(--line)",
            position: "sticky",
            top: 0,
            background: "var(--paper)",
            zIndex: 1,
          }}
        >
          <div style={{ fontFamily: "var(--serif)", fontSize: 18, fontWeight: 500 }}>Cài đặt lá số</div>
          <button
            onClick={onClose}
            aria-label="Đóng"
            style={{ background: "transparent", border: "none", fontSize: 22, color: "var(--ink-3)", cursor: "pointer", lineHeight: 1 }}
          >
            ×
          </button>
        </div>

        <div style={{ padding: "20px", flex: 1 }}>
          <Section title="Thông tin sinh">
            <Field label="Họ và tên" error={errors.name}>
              <input className="input" value={form.name} onChange={(e) => set("name", e.target.value)} />
            </Field>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <Field label="Giới tính">
                <select className="select" value={form.gender} onChange={(e) => set("gender", e.target.value as Gender)}>
                  <option value="male">Nam</option>
                  <option value="female">Nữ</option>
                </select>
              </Field>
              <Field label="Loại lịch">
                <select className="select" value={form.calendar} onChange={(e) => set("calendar", e.target.value as CalendarType)}>
                  <option value="solar">Dương lịch</option>
                  <option value="lunar">Âm lịch</option>
                </select>
              </Field>
            </div>
            <Field label="Ngày sinh" error={errors.date}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
                <input className="input" type="number" value={form.year} onChange={(e) => set("year", e.target.value)} placeholder="Năm" />
                <input className="input" type="number" value={form.month} onChange={(e) => set("month", e.target.value)} placeholder="Tháng" min={1} max={12} />
                <input className="input" type="number" value={form.day} onChange={(e) => set("day", e.target.value)} placeholder="Ngày" min={1} max={31} />
              </div>
            </Field>
            {form.calendar === "lunar" && (
              <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, marginBottom: 16 }}>
                <input type="checkbox" checked={form.isLeapMonth} onChange={(e) => set("isLeapMonth", e.target.checked)} />
                Tháng nhuận
              </label>
            )}
            <Field label="Giờ sinh" error={errors.time}>
              <select className="select" value={form.timeIndex} onChange={(e) => set("timeIndex", Number(e.target.value))}>
                {TIME_BRANCHES.map((b) => (
                  <option key={b.idx} value={b.idx}>Giờ {b.label}</option>
                ))}
              </select>
            </Field>
            <Field label="Nơi sinh (tuỳ chọn)">
              <input className="input" value={form.birthPlace} onChange={(e) => set("birthPlace", e.target.value)} />
            </Field>
          </Section>

          <Section title="Cách an sao">
            {OPTION_DEFS.map((def) => (
              <Field key={def.key} label={def.label}>
                <select
                  className="select"
                  value={String(form.options[def.key])}
                  onChange={(e) => {
                    const choice = def.choices.find((c) => String(c.value) === e.target.value);
                    if (choice) setOpt(def.key, choice.value);
                  }}
                >
                  {def.choices.map((c) => (
                    <option key={String(c.value)} value={String(c.value)}>
                      {c.label}
                      {c.value === DEFAULT_CHART_OPTIONS[def.key] ? " (mặc định)" : ""}
                    </option>
                  ))}
                </select>
                <div style={{ marginTop: 6, fontSize: 12, color: "var(--ink-3)", lineHeight: 1.5 }}>{def.hint}</div>
              </Field>
            ))}
            <button
              type="button"
              onClick={() => set("options", { ...DEFAULT_CHART_OPTIONS })}
              style={{ background: "transparent", border: "none", color: "var(--accent)", cursor: "pointer", fontSize: 13, padding: 0 }}
            >
              Đặt lại mặc định
            </button>
          </Section>

          <div style={{ fontSize: 12, color: "var(--ink-3)", lineHeight: 1.5, marginTop: 8 }}>
            Lưu thay đổi sẽ an lại lá số. Các luận giải chi tiết đã tạo cho lá số này sẽ được xoá vì không còn khớp.
          </div>
          {serverError && <div style={{ marginTop: 12, fontSize: 13, color: "var(--crimson)" }}>{serverError}</div>}

          <Section title="Xoá lá số">
            <div style={{ fontSize: 13, color: "var(--ink-2)", lineHeight: 1.5, marginBottom: 10 }}>
              Xoá vĩnh viễn lá số này cùng các luận giải đã tạo. Đường dẫn chia sẻ sẽ không còn mở được.
            </div>
            <button
              type="button"
              className="btn"
              disabled={pending}
              onClick={handleDelete}
              style={{ color: "var(--crimson)", borderColor: "var(--crimson)" }}
            >
              Xoá lá số
            </button>
          </Section>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: 8,
            padding: "14px 20px",
            borderTop: "1px solid var(--line)",
            position: "sticky",
            bottom: 0,
            background: "var(--paper)",
          }}
        >
          <button className="btn" onClick={onClose} disabled={pending}>Huỷ</button>
          <button className="btn btn-accent" onClick={handleSave} disabled={pending}>
            {pending ? "Đang lưu..." : "Lưu và an lại"}
          </button>
        </div>
      </aside>
    </>
  );
}

interface FormState {
  name: string;
  gender: Gender;
  calendar: CalendarType;
  year: string;
  month: string;
  day: string;
  timeIndex: number;
  isLeapMonth: boolean;
  birthPlace: string;
  options: ChartOptions;
}

function toForm(input: BirthInput): FormState {
  const [y = "", m = "", d = ""] = input.date.split("-");
  return {
    name: input.name,
    gender: input.gender,
    calendar: input.calendar,
    year: y,
    month: String(Number(m) || ""),
    day: String(Number(d) || ""),
    timeIndex: input.timeIndex,
    isLeapMonth: !!input.isLeapMonth,
    birthPlace: input.birthPlace ?? "",
    options: resolveChartOptions(input),
  };
}

function fromForm(f: FormState, prev: BirthInput): BirthInput {
  // Chỉ lưu các tuỳ chọn khác mặc định → lá số cũ không có options vẫn đọc như mặc định.
  const options: Partial<ChartOptions> = {};
  (Object.keys(DEFAULT_CHART_OPTIONS) as (keyof ChartOptions)[]).forEach((k) => {
    if (f.options[k] !== DEFAULT_CHART_OPTIONS[k]) (options as Record<string, unknown>)[k] = f.options[k];
  });
  const next: BirthInput = {
    ...prev,
    name: f.name.trim(),
    gender: f.gender,
    calendar: f.calendar,
    date: `${f.year.trim()}-${Number(f.month)}-${Number(f.day)}`,
    timeIndex: f.timeIndex,
    isLeapMonth: f.calendar === "lunar" ? f.isLeapMonth : undefined,
    birthPlace: f.birthPlace.trim() || undefined,
    options: Object.keys(options).length ? options : undefined,
  };
  return next;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 24 }}>
      <div className="label-eyebrow" style={{ marginBottom: 14 }}>{title}</div>
      {children}
    </div>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: "block", fontFamily: "var(--sans)", fontSize: 12, letterSpacing: 0.5, textTransform: "uppercase", color: "var(--ink-3)", marginBottom: 6 }}>
        {label}
      </label>
      {children}
      {error && <div style={{ marginTop: 6, fontSize: 13, color: "var(--crimson)" }}>{error}</div>}
    </div>
  );
}
