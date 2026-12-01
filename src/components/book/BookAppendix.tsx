"use client";

/**
 * Tab "Dữ kiện" trình bày như phần Phụ lục của cuốn sách: cùng khổ giấy, nền, kiểu chữ với khung đọc,
 * mỗi khối dữ kiện là một mục đánh số (I, II, III…). Mục lục phụ lục và chọn nền nằm ở sidebar.
 * Nội dung khối giữ nguyên component cũ.
 */
import { Children, isValidElement, type ReactElement, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useBookPrefs } from "./useBookPrefs";
import { BookShell, BookTocItem, useBookSlot } from "./BookShell";

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

export function BookAppendixSection({ children }: { id: string; title: string; children: ReactNode }) {
  return <>{children}</>;
}

type SectionEl = ReactElement<{ id: string; title: string; children: ReactNode }>;

interface AppendixProps {
  eyebrow?: string;
  title: string;
  children: ReactNode;
}

export function BookAppendix(props: AppendixProps) {
  const slot = useBookSlot();
  if (!slot) return <BookShell><AppendixInner {...props} /></BookShell>;
  return <AppendixInner {...props} />;
}

function AppendixInner({ eyebrow, title, children }: AppendixProps) {
  const [prefs] = useBookPrefs();
  const slot = useBookSlot()!;
  const sections = Children.toArray(children).filter(
    (c): c is SectionEl => isValidElement(c) && c.type === BookAppendixSection,
  );

  const go = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ block: "start", behavior: "smooth" });
  };

  const sidebar = (
    <div className="book-toc-list">
      {sections.map((s, i) => (
        <BookTocItem key={s.props.id} onClick={() => go(s.props.id)}>
          <span className="book-toc-num">{ROMAN[i] ?? i + 1}</span>
          {s.props.title}
        </BookTocItem>
      ))}
    </div>
  );

  return (
    <>
      {slot.active && slot.el ? createPortal(sidebar, slot.el) : null}
      <div className="book book-appendix" data-theme={prefs.theme}>
        <div className="book-sheet">
          <header className="book-chapter">
            {eyebrow ? <div className="book-eyebrow">{eyebrow}</div> : null}
            <h1 className="book-title">{title}</h1>
            <div className="book-ornament" aria-hidden />
          </header>
          {sections.map((s, i) => (
            <section key={s.props.id} id={s.props.id} className="book-appendix-section" aria-labelledby={`${s.props.id}-h`}>
              <h2 id={`${s.props.id}-h`} className="book-appendix-heading">
                <span className="book-appendix-num">{ROMAN[i] ?? i + 1}</span>
                {s.props.title}
              </h2>
              <div className="book-appendix-body">{s.props.children}</div>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
