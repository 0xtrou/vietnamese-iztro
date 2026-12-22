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
import { Section, SpinBtn, Switch } from "@/components/agent/agent-ui";
import { useScrollToHash } from "@/components/detail/anchors";
import { clearJournal } from "@/lib/local-store";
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

function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="pg-field">
      <span>{label}</span>
      {children}
      {hint && <span className="pg-dim">{hint}</span>}
      {error && <span role="alert" className="pg-err">{error}</span>}
    </label>
  );
}

export interface ChartTabApi {
  save: () => void;
  pending: boolean;
}

/** Trang "Thông tin" của lá số (/dashboard/chart/<id>/thong-tin): sửa thông tin sinh, cách an sao, chia sẻ, xoá. Chủ lá số. */
export function ChartInfoSettings({
  chartId,
  input,
  isPublic,
}: {
  chartId: string;
  input: BirthInput;
  isPublic: boolean | null;
}) {
  useScrollToHash();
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
    if (!confirm(`Xoá hồ sơ "${input.name}"? Không khôi phục được.`)) return;
    setServerError(null);
    startTransition(async () => {
      // Thành công: deleteChart chuyển về trang chủ và trả undefined. Mất mạng thì ném lỗi, không tới dòng xoá nhật ký.
      const res = await deleteChart(chartId);
      if (res && "error" in res) { setServerError(res.error ?? "Chưa xoá được hồ sơ."); return; }
      clearJournal(chartId);
    });
  }

  function handleHide() {
    if (!confirm(`Ẩn hồ sơ "${input.name}"? Hồ sơ biến mất khỏi danh sách, trang của hồ sơ và link chia sẻ. Dữ liệu, lịch sử và luận giải vẫn giữ.`)) return;
    setServerError(null);
    startTransition(async () => {
      const res = await hideChart(chartId);
      if ("error" in res) { setServerError(res.error); return; }
      router.push("/dashboard");
      router.refresh();
    });
  }

  return (
    <>
      <Section title="Thông tin sinh" desc="Nhập một lần, mọi bộ môn cùng dùng. Cần đủ ngày và giờ sinh.">
        <Field label="Họ và tên" error={errors.name}>
          <input className="input" value={form.name} onChange={(e) => set("name", e.target.value)} />
        </Field>
        <div className="pg-cols">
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
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 16 }}>
          <Field label="Ngày sinh"><input className="input" type="number" value={form.day} onChange={(e) => set("day", e.target.value)} min={1} max={31} /></Field>
          <Field label="Tháng"><input className="input" type="number" value={form.month} onChange={(e) => set("month", e.target.value)} min={1} max={12} /></Field>
          <Field label="Năm"><input className="input" type="number" value={form.year} onChange={(e) => set("year", e.target.value)} /></Field>
        </div>
        {errors.date && <p role="alert" className="pg-err">{errors.date}</p>}
        {form.calendar === "lunar" && (
          <label style={{ display: "flex", alignItems: "center", gap: 10, minHeight: 44 }}>
            <input type="checkbox" checked={form.isLeapMonth} onChange={(e) => set("isLeapMonth", e.target.checked)} style={{ width: 20, height: 20, accentColor: "var(--accent)" }} />
            Tháng nhuận
          </label>
        )}
        <div className="pg-cols">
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
        </div>
      </Section>

      <Section
        id="cach-an-sao"
        title="Cách an sao"
        desc="Các mốc tính khi lập lá số Tử Vi. Không chắc thì giữ mặc định."
        aside={<SpinBtn onClick={() => set("options", { ...DEFAULT_CHART_OPTIONS })}>Đặt lại mặc định</SpinBtn>}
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
      </Section>

      {/* Thanh lưu dính đáy trang (trên tab bar mobile). */}
      <div className="settings-savebar">
        <span role="status" className={serverError ? "pg-err" : saved ? "pg-ok" : "pg-dim"} style={{ flex: 1, minWidth: 0 }}>
          {serverError ?? (saved ? "Đã lưu và an lại lá số." : "Lưu thay đổi sẽ an lại lá số và xoá luận giải đã lưu (lịch sử vẫn khôi phục được).")}
        </span>
        <SpinBtn className="btn btn-accent" onClick={handleSave} loading={pending}>{pending ? "Đang lưu…" : "Lưu và an lại"}</SpinBtn>
      </div>

      {pub !== null && (
        <Section id="chia-se" title="Chia sẻ">
          <div className="pg-list">
            <div className="pg-item">
              <span>
                <b>{pub ? "Công khai" : "Riêng tư"}</b>
                <span className="pg-dim">
                  {pub
                    ? "Ai có link đều xem được hồ sơ và bản llm.md. Luận giải chi tiết vẫn chỉ bạn đọc."
                    : "Chỉ bạn xem được hồ sơ (và agent bạn cấp quyền ở trang Kết nối)."}
                </span>
              </span>
              <Switch on={pub} loading={pubPending} label="Công khai hồ sơ" onToggle={togglePublic} />
            </div>
          </div>
          {pubError && <p role="alert" className="pg-err">{pubError}</p>}
        </Section>
      )}

      <Section title="Ẩn hoặc xoá">
        <div className="pg-list">
          <div className="pg-item">
            <span><b>Ẩn hồ sơ</b><span className="pg-dim">Ẩn khỏi danh sách, trang của hồ sơ, link chia sẻ và agent. Không xoá dữ liệu.</span></span>
            <SpinBtn disabled={pending} onClick={handleHide}>Ẩn hồ sơ</SpinBtn>
          </div>
          <div className="pg-item">
            <span><b>Xoá hồ sơ</b><span className="pg-dim">Xoá vĩnh viễn hồ sơ này cùng các luận giải đã tạo và nhật ký trên thiết bị này. Link chia sẻ sẽ không còn mở được.</span></span>
            <SpinBtn className="btn btn-danger" disabled={pending} onClick={handleDelete}>Xoá hồ sơ</SpinBtn>
          </div>
        </div>
      </Section>
    </>
  );
}
