"use client";

import { cloneElement, useEffect, useId, useRef, useState, type FormEvent, type ReactElement } from "react";
import { TIME_BRANCHES, type BirthInput } from "@/lib/iztro-service";
import { readDraft, type BirthDraft, type DraftErrors } from "./birth-draft";

/** `bar`: một hàng ở đầu trang chủ, chưa hỏi tên; tên được hỏi lúc lưu. */
export function BirthForm({ draft, onChange, onSubmit, signedIn, submitting, bar }: {
  draft: BirthDraft;
  onChange: (d: BirthDraft) => void;
  onSubmit: (input: BirthInput) => void;
  signedIn?: boolean;
  submitting?: boolean;
  bar?: boolean;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<DraftErrors>({});
  const [failed, setFailed] = useState(0);

  // Bấm nút khi còn thiếu: rung đúng ô sai (Transitions.dev 12) và đưa con trỏ tới ô sai đầu tiên.
  useEffect(() => {
    if (!failed) return;
    const form = formRef.current!;
    const bad = Array.from(form.querySelectorAll<HTMLElement>(".t-input.is-error"));
    bad.forEach((el) => { el.classList.remove("is-shaking"); void el.offsetWidth; el.classList.add("is-shaking"); });
    form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    const t = setTimeout(() => bad.forEach((el) => el.classList.remove("is-shaking")), 300);
    return () => clearTimeout(t);
  }, [failed]);

  function submit(e: FormEvent) {
    e.preventDefault();
    if (submitting) return;
    const { input, errors: found } = readDraft(draft);
    if (bar) delete found.name;
    setErrors(found);
    if (Object.keys(found).length) setFailed((n) => n + 1);
    else onSubmit(input);
  }

  function set<K extends keyof BirthDraft>(key: K, value: BirthDraft[K], clears?: keyof DraftErrors) {
    onChange({ ...draft, [key]: value });
    if (clears && errors[clears]) setErrors({ ...errors, [clears]: undefined });
  }

  return (
    <form ref={formRef} id="birth-form" onSubmit={submit} noValidate className={bar ? "land-bar" : "home-form"}>
      <div role="group" aria-label="Ngày sinh">
        <div className="home-date">
          <Field label="Ngày" error={errors.date} errorId="birth-date-error">
            <input className="input" inputMode="numeric" maxLength={2} autoComplete="bday-day" value={draft.day} onChange={(e) => set("day", e.target.value, "date")} />
          </Field>
          <Field label="Tháng" error={errors.date} errorId="birth-date-error">
            <input className="input" inputMode="numeric" maxLength={2} autoComplete="bday-month" value={draft.month} onChange={(e) => set("month", e.target.value, "date")} />
          </Field>
          <Field label="Năm sinh" error={errors.date} errorId="birth-date-error">
            <input className="input" inputMode="numeric" maxLength={4} autoComplete="bday-year" value={draft.year} onChange={(e) => set("year", e.target.value, "date")} />
          </Field>
        </div>
        {errors.date && <p id="birth-date-error" className="home-error" role="alert">{errors.date}</p>}
      </div>

      <Field label="Giờ sinh" error={errors.time}>
        <select className="select" value={draft.timeIndex} onChange={(e) => set("timeIndex", e.target.value, "time")}>
          <option value="" disabled>Chọn giờ</option>
          {TIME_BRANCHES.map((b) => <option key={b.idx} value={b.idx}>Giờ {b.label}</option>)}
        </select>
      </Field>

      <div className="home-pair">
        <Field label="Giới tính" error={errors.gender}>
          <select className="select" value={draft.gender} onChange={(e) => set("gender", e.target.value as BirthDraft["gender"], "gender")}>
            <option value="" disabled>Chọn</option>
            <option value="male">Nam</option>
            <option value="female">Nữ</option>
          </select>
        </Field>
        <Field label="Loại lịch">
          <select className="select" value={draft.calendar} onChange={(e) => set("calendar", e.target.value as BirthDraft["calendar"], "date")}>
            <option value="solar">Dương lịch</option>
            <option value="lunar">Âm lịch</option>
          </select>
        </Field>
      </div>

      {draft.calendar === "lunar" && (
        <label className="home-check">
          <input type="checkbox" checked={draft.isLeapMonth} onChange={(e) => set("isLeapMonth", e.target.checked, "date")} />
          Sinh vào tháng nhuận
        </label>
      )}

      {!bar && (
        <Field label="Họ và tên" error={errors.name}>
          <input className="input" autoComplete="name" value={draft.name} onChange={(e) => set("name", e.target.value, "name")} />
        </Field>
      )}

      {signedIn && (
        <Field label="Nơi sinh (tuỳ chọn)">
          <input className="input" value={draft.birthPlace} onChange={(e) => set("birthPlace", e.target.value)} />
        </Field>
      )}

      <button type="submit" className="home-cta t-press t-loading-btn" data-state={submitting ? "loading" : "idle"} aria-busy={submitting || undefined}>
        <span className="t-loading-btn-label">{bar ? "Mở câu chuyện" : "Lưu hồ sơ"}</span>
        <span className="t-loading-btn-icon t-loading-btn-spin" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M10 2.5a7.5 7.5 0 1 1-7.5 7.5" /></svg>
        </span>
      </button>
      {!bar && <p className="home-note">Hồ sơ mới ở chế độ riêng tư. Bạn bật Công khai trong Cài đặt khi muốn chia sẻ.</p>}
    </form>
  );
}

/** Nhãn nối với ô nhập; lỗi được đọc kèm. `errorId`: lỗi chung của nhóm, do nhóm tự hiện. */
function Field({ label, error, errorId, children }: { label: string; error?: string; errorId?: string; children: ReactElement }) {
  const id = useId();
  const describedBy = errorId ?? `${id}-error`;
  return (
    <div className="home-field">
      <label htmlFor={id}>{label}</label>
      <div className={`t-input${error ? " is-error" : ""}`}>
        {cloneElement(children, { id, "aria-invalid": error ? true : undefined, "aria-describedby": error ? describedBy : undefined })}
      </div>
      {error && !errorId && <p id={describedBy} className="home-error" role="alert">{error}</p>}
    </div>
  );
}
