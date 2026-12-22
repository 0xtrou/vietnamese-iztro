"use client";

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
import { deleteChart, hideChart, setChartPublic, updateChart } from "@/lib/actions/chart";

interface OptionDef {
  key: keyof ChartOptions;
  label: string;
  hint: string;
  choices: { value: ChartOptions[keyof ChartOptions]; label: string }[];
}

export const OPTION_DEFS = [
  {
    key: "yearDivide",
    label: "Năm sinh can chi bắt đầu từ",
    hint: "Ảnh hưởng người sinh giữa Lập Xuân và Tết. Tử Vi phái Việt (Tân Biên) lấy năm âm lịch, đổi từ mùng 1 Tết.",
    choices: [
      { value: "normal", label: "Mùng 1 Tết" },
      { value: "exact", label: "Lập Xuân (tiết khí)" },
    ],
  },
  {
    key: "horoscopeDivide",
    label: "Đại hạn, lưu niên đổi năm từ",
    hint: "Mốc chuyển sang năm vận hạn mới khi xem Đại Hạn và Lưu Niên. Mặc định theo năm âm lịch (mùng 1 Tết).",
    choices: [
      { value: "normal", label: "Mùng 1 Tết" },
      { value: "exact", label: "Lập Xuân (tiết khí)" },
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
] as OptionDef[];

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
  return {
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
}

const eyebrow: React.CSSProperties = { fontSize: 11, letterSpacing: 1.1, textTransform: "uppercase", fontWeight: 600, color: "var(--ink-faint)", whiteSpace: "nowrap" };

function Section({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, minHeight: 24 }}>
        <span style={eyebrow}>{title}</span>
        {action}
      </div>
      {children}
    </section>
  );
}

function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6, minWidth: 0 }}>
      <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: "var(--ink-soft)", minWidth: 0 }}>
        <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", minWidth: 0 }}>{label}</span>
        {hint && (
          <span
            title={hint}
            aria-label={hint}
            role="img"
            tabIndex={0}
            style={{ width: 18, height: 18, borderRadius: 999, border: "1px solid var(--ink-faint)", color: "var(--ink-faint)", fontSize: 11, display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0, cursor: "help" }}
          >
            ?
          </span>
        )}
      </label>
      {children}
      {error && <div style={{ fontSize: 13, color: "var(--crimson)" }}>{error}</div>}
    </div>
  );
}

const linkBtn: React.CSSProperties = { background: "transparent", border: "none", color: "var(--accent)", cursor: "pointer", fontSize: 13, padding: 0, fontFamily: "inherit", whiteSpace: "nowrap" };

export interface ChartTabApi {
  save: () => void;
  pending: boolean;
}

/** Trang "Thông tin" của lá số (/chart/<id>/thong-tin): sửa thông tin sinh, cách an sao, chia sẻ, xoá. Chủ lá số. */
export function ChartInfoSettings({
  chartId,
  input,
  isPublic,
}: {
  chartId: string;
  input: BirthInput;
  isPublic: boolean | null;
}) {
  const router = useRouter();
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();
  const [form, setForm] = useState(() => toForm(input));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [pub, setPub] = useState<boolean | null>(isPublic);
  const [pubPending, setPubPending] = useState(false);
  const [pubError, setPubError] = useState<string | null>(null);
  useEffect(() => setPub(isPublic), [isPublic]);

  async function togglePublic() {
    if (pub === null) return;
    const next = !pub;
    setPubPending(true);
    setPubError(null);
    const res = await setChartPublic(chartId, next);
    setPubPending(false);
    if ("error" in res) { setPubError(res.error); return; }
    setPub(next);
    router.refresh();
  }

  useEffect(() => {
    setForm(toForm(input));
    setErrors({});
    setServerError(null);
  }, [input]);

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => { setSaved(false); setForm((f) => ({ ...f, [k]: v })); };
  const setOpt = (k: keyof ChartOptions, v: ChartOptions[keyof ChartOptions]) => { setSaved(false); setForm((f) => ({ ...f, options: { ...f.options, [k]: v } })); };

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
      setSaved(true);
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

  function handleHide() {
    if (!confirm(`Ẩn lá số "${input.name}"? Lá số biến mất khỏi danh sách, trang lá số và link chia sẻ. Dữ liệu, lịch sử và luận giải vẫn giữ.`)) return;
    setServerError(null);
    startTransition(async () => {
      const res = await hideChart(chartId);
      if ("error" in res) { setServerError(res.error); return; }
      router.push("/");
      router.refresh();
    });
  }

  // Thanh lưu dính đáy trang (trên tab bar mobile).
  const saveBar = (
    <div className="settings-savebar">
      <span style={{ fontSize: 12, color: saved ? "var(--hoa-loc)" : "var(--ink-faint)", flex: 1, minWidth: 0, lineHeight: 1.4 }}>
        {saved ? "Đã lưu và an lại lá số." : "Đổi thông tin sẽ xoá luận giải đã lưu (lịch sử vẫn khôi phục được)."}
      </span>
      <button className="btn btn-accent" onClick={handleSave} disabled={pending} style={{ whiteSpace: "nowrap", flexShrink: 0, minHeight: 44 }}>
        {pending ? "Đang lưu…" : "Lưu và an lại"}
      </button>
    </div>
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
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
            <input className="input" type="number" value={form.year} onChange={(e) => set("year", e.target.value)} placeholder="Năm" aria-label="Năm" />
            <input className="input" type="number" value={form.month} onChange={(e) => set("month", e.target.value)} placeholder="Tháng" aria-label="Tháng" min={1} max={12} />
            <input className="input" type="number" value={form.day} onChange={(e) => set("day", e.target.value)} placeholder="Ngày" aria-label="Ngày" min={1} max={31} />
          </div>
        </Field>
        {form.calendar === "lunar" && (
          <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, minHeight: 32 }}>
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

      <Section
        title="Cách an sao"
        action={
          <button type="button" style={linkBtn} onClick={() => set("options", { ...DEFAULT_CHART_OPTIONS })}>
            Đặt lại mặc định
          </button>
        }
      >
        {OPTION_DEFS.map((def) => (
          <Field key={def.key} label={def.label} hint={def.hint}>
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
          </Field>
        ))}
        <div style={{ fontSize: 12, color: "var(--ink-faint)", lineHeight: 1.5, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
          Lưu thay đổi sẽ an lại lá số. Các luận giải chi tiết đã tạo cho lá số này sẽ bị xoá vì không còn khớp.
        </div>
      </Section>

      {serverError && <div style={{ fontSize: 13, color: "var(--crimson)" }}>{serverError}</div>}
      {saveBar}

      {pub !== null && (
        <Section title="Chia sẻ">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "10px 12px", borderRadius: 10, border: "1px solid var(--rule)" }}>
            <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
              <span style={{ fontSize: 14, fontWeight: 500, whiteSpace: "nowrap" }}>{pub ? "Công khai" : "Riêng tư"}</span>
              <span style={{ fontSize: 12, color: "var(--ink-faint)", lineHeight: 1.45 }}>
                {pub
                  ? "Ai có link đều xem được lá số và bản llm.md. Luận giải chi tiết vẫn chỉ bạn đọc."
                  : "Chỉ bạn xem được lá số (và agent bạn cấp quyền ở trang Kết nối)."}
              </span>
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={pub}
              aria-label="Công khai lá số"
              disabled={pubPending}
              onClick={togglePublic}
              style={{ width: 46, height: 28, borderRadius: 999, border: "none", background: pub ? "var(--accent)" : "var(--rule)", position: "relative", flexShrink: 0, cursor: "pointer" }}
            >
              <span style={{ position: "absolute", top: 3, left: pub ? 21 : 3, width: 22, height: 22, borderRadius: 999, background: "#FFFFFF", transition: "left 120ms" }} />
            </button>
          </div>
          {pubError && <div style={{ fontSize: 13, color: "var(--crimson)" }}>{pubError}</div>}
        </Section>
      )}

      <Section title="Ẩn lá số">
        <div style={{ fontSize: 13, color: "var(--ink-soft)", lineHeight: 1.5, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
          Ẩn khỏi danh sách, trang lá số, link chia sẻ và agent. Không xoá dữ liệu.
        </div>
        <button
          type="button"
          className="btn"
          disabled={pending}
          onClick={handleHide}
          style={{ border: "1px solid var(--rule)", justifyContent: "center", minHeight: 44, whiteSpace: "nowrap" }}
        >
          Ẩn lá số
        </button>
      </Section>

      <Section title="Xoá lá số">
        <div style={{ fontSize: 13, color: "var(--ink-soft)", lineHeight: 1.5, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
          Xoá vĩnh viễn lá số này cùng các luận giải đã tạo. Link chia sẻ sẽ không còn mở được.
        </div>
        <button
          type="button"
          className="btn"
          disabled={pending}
          onClick={handleDelete}
          style={{ color: "var(--crimson)", border: "1px solid var(--crimson)", justifyContent: "center", minHeight: 44, whiteSpace: "nowrap" }}
        >
          Xoá lá số
        </button>
      </Section>
    </div>
  );
}
