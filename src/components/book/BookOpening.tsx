"use client";

import type { ReactNode } from "react";
import { LlmBlockSkeleton } from "@/components/skeleton/LlmBlockSkeleton";
import { useBookSlot } from "./BookShell";
import { useBookPrefs } from "./useBookPrefs";

/** Trang mở đầu của một bài chưa luận: tên bài, vài dòng giới thiệu và nút bắt đầu; cùng khổ giấy với BookReader.
 * Trong BookStack thì là một khối gọn nằm ngay chỗ của chương. */
export function BookOpening({
  eyebrow,
  title,
  meta,
  note,
  action,
  probing,
  loading,
  error,
  onStart,
}: {
  eyebrow: string;
  title: string;
  meta?: string;
  note: string;
  /** Chữ trên nút, vd "Luận chi tiết cung này". */
  action: string;
  /** Đang dò bản đã lưu. */
  probing: boolean;
  /** Đã bấm luận, chưa có chữ nào về. */
  loading: boolean;
  error: string | null;
  onStart: () => void;
}) {
  const [prefs] = useBookPrefs();
  const slot = useBookSlot();
  const { prev, next } = slot?.chapter ?? {};
  const body: ReactNode = (
    <>
      <div className="book-opening-body">
        {error ? (
          <p role="alert" className="book-opening-error">{error}</p>
        ) : probing || loading ? (
          <LlmBlockSkeleton lines={3} label={loading ? "Đang luận giải" : "Đang kiểm tra bản luận đã lưu"} />
        ) : (
          <p>{note}</p>
        )}
      </div>
      {probing && !loading && !error ? null : (
        <button type="button" className={`btn ${slot?.stacked ? "btn-ghost" : "btn-accent"} book-opening-start`} disabled={loading} onClick={onStart}>
          {loading ? <><span className="spinner" /> Đang luận, thường mất 30–60 giây</> : error ? "Luận lại" : action}
        </button>
      )}
    </>
  );
  if (slot?.stacked) {
    return (
      <div data-mute className="book-stack-empty">
        <header className="book-stack-head"><h2 className="book-title">{title}</h2></header>
        {body}
      </div>
    );
  }
  return (
    <div className="book" data-theme={prefs.theme}>
      <div className="book-sheet book-opening">
        <header className="book-chapter">
          <div className="book-eyebrow">{eyebrow}</div>
          <h1 className="book-title">{title}</h1>
          {meta ? <div className="book-meta">{meta}</div> : null}
          <div className="book-ornament" aria-hidden />
        </header>
        {body}
      </div>
      {slot?.screen && (prev || next) ? (
        <div className="book-footer">
          <button type="button" className="book-bar-btn book-turn" aria-label="Chương trước" disabled={!prev} onClick={prev}>‹</button>
          <span className="book-footer-mid">Chưa luận</span>
          <button type="button" className="book-bar-btn book-turn" aria-label="Chương sau" disabled={!next} onClick={next}>›</button>
        </div>
      ) : null}
    </div>
  );
}
