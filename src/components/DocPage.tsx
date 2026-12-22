/** Khung trang tài liệu (/privacy, /terms): mục lục dính bên trái, cột chữ vừa tầm đọc bên phải. */
import { Children, isValidElement, type ReactNode } from "react";
import { AppNav } from "@/components/nav/AppNav";

/** Tiêu đề luôn bắt đầu bằng số mục ("4. Quyền của bạn") nên id là số đó. */
const idOf = (title: string) => `muc-${parseInt(title)}`;

export function DocSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section id={idOf(title)}>
      <h2>{title}</h2>
      {children}
    </section>
  );
}

/** children: các <DocSection>; mục lục lấy từ title của chúng. */
export function DocPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  const titles = Children.toArray(children).flatMap((c) => (isValidElement<{ title: string }>(c) ? [c.props.title] : []));
  return (
    <>
      <AppNav />
      <main className="pg">
        <header className="pg-head">
          <h1>{title}</h1>
          <p className="pg-dim">Cập nhật lần cuối: {updated}</p>
        </header>
        <div className="pg-doc">
          <nav aria-label="Mục lục">
            {titles.map((t) => <a key={t} href={`#${idOf(t)}`}>{t}</a>)}
          </nav>
          <article>{children}</article>
        </div>
      </main>
    </>
  );
}
