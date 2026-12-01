"use client";

/**
 * Tab "Dữ kiện" trình bày như phần Phụ lục của cuốn sách: cùng khổ giấy, nền, kiểu chữ với khung đọc,
 * mỗi khối dữ kiện là một mục đánh số (I, II, III…). Mục lục phụ lục và chọn nền nằm ở sidebar.
 * Nội dung khối giữ nguyên component cũ.
 */
import { Children, isValidElement, useEffect, useState, type ReactElement, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useBookPrefs } from "./useBookPrefs";
import { BookShell, BookTocItem, useBookSlot } from "./BookShell";

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX"];

interface SectionProps {
  id: string;
  title: string;
  /** Mục con trong mục lục (vd từng sao), trỏ tới id phần tử bên trong mục. */
  items?: { id: string; label: string }[];
  children: ReactNode;
}

export function BookAppendixSection({ children }: SectionProps) {
  return <>{children}</>;
}

type SectionEl = ReactElement<SectionProps>;

interface AppendixProps {
  eyebrow?: string;
  title: string;
  /** Đoạn mở đầu dưới tiêu đề (vd tóm lược cung). */
  intro?: ReactNode;
  children: ReactNode;
}

export function BookAppendix(props: AppendixProps) {
  const slot = useBookSlot();
  if (!slot) return <BookShell><AppendixInner {...props} /></BookShell>;
  return <AppendixInner {...props} />;
}

function AppendixInner({ eyebrow, title, intro, children }: AppendixProps) {
  const [prefs] = useBookPrefs();
  const slot = useBookSlot()!;
  const sections = Children.toArray(children).filter(
    (c): c is SectionEl => isValidElement(c) && c.type === BookAppendixSection,
  );

  const go = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ block: "start", behavior: "smooth" });
  };

  // Tô mục đang đọc: mục cuối cùng có đầu mục đã cuộn qua mép trên (120px).
  const ids = sections.map((x) => x.props.id).join("|");
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    const list = ids.split("|").filter(Boolean);
    const onScroll = () => {
      let cur = list[0] ?? null;
      for (const id of list) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < 140) cur = id;
      }
      setActive(cur);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [ids]);

  const sidebar = (
    <div className="book-toc-list">
      {sections.map((s, i) => (
        <div key={s.props.id}>
          <BookTocItem active={active === s.props.id} onClick={() => go(s.props.id)}>
            <span className="book-toc-num">{ROMAN[i] ?? i + 1}</span>
            {s.props.title}
          </BookTocItem>
          {s.props.items?.length ? (
            <div className="book-toc-nested">
              {s.props.items.map((it) => (
                <BookTocItem key={it.id} onClick={() => go(it.id)}>
                  {it.label}
                </BookTocItem>
              ))}
            </div>
          ) : null}
        </div>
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
          {intro ? <div className="book-appendix-intro">{intro}</div> : null}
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
