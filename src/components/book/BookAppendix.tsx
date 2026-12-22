"use client";

/**
 * Tab "Dữ kiện" trình bày như phần Phụ lục của cuốn sách: dùng chung khung đọc với bài luận (BookPages),
 * mỗi khối dữ kiện là một mục đánh số (I, II, III…)..
 * Nội dung khối giữ nguyên component cũ.
 */
import { Children, isValidElement, type ReactElement, type ReactNode } from "react";
import { BookPages, ROMAN, type BookOutlineItem } from "./BookReader";
import { BookShell, useBookSlot } from "./BookShell";

interface SectionProps extends BookOutlineItem {
  children: ReactNode;
}

export function BookAppendixSection({ children }: SectionProps) {
  return <>{children}</>;
}

type SectionEl = ReactElement<SectionProps>;

interface AppendixProps {
  eyebrow?: string;
  title: string;
  /** Dòng phụ dưới tiêu đề. */
  meta?: string;
  /** Đoạn mở đầu dưới tiêu đề (vd tóm lược cung). */
  intro?: ReactNode;
  children: ReactNode;
}

export function BookAppendix({ eyebrow, title, meta, intro, children }: AppendixProps) {
  const slot = useBookSlot();
  const sections = Children.toArray(children).filter(
    (c): c is SectionEl => isValidElement(c) && c.type === BookAppendixSection,
  );
  const pages = (
    <BookPages eyebrow={eyebrow} title={title} meta={meta} outline={sections.map((s) => s.props)}>
      {intro ? <div className="book-appendix-intro">{intro}</div> : null}
      {sections.map((s, i) => (
        <section key={s.props.id} id={s.props.id} className="book-appendix-section" aria-labelledby={`${s.props.id}-h`}>
          <h2 id={`${s.props.id}-h`} className="book-appendix-heading">
            <span className="book-appendix-num" aria-hidden>{ROMAN[i] ?? i + 1}</span>
            {s.props.title}
          </h2>
          <div className="book-appendix-body">{s.props.children}</div>
        </section>
      ))}
    </BookPages>
  );
  return slot ? pages : <BookShell>{pages}</BookShell>;
}
