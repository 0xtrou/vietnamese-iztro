"use client";

/**
 * Bố cục trang luận giải dạng sách: sidebar trái CHỈ có chế độ xem (Đọc / Dữ kiện) và MỤC LỤC (bắt buộc),
 * nội dung bên phải. Tuỳ chỉnh đọc (cỡ chữ, nền, nghe) nằm ở thanh mảnh trên trang sách (BookReader).
 *
 * Mục lục: BookReader / BookAppendix đang hiển thị đưa danh sách mục của nó vào "khe" (slot) qua portal.
 * Trang nhiều chương (Luận giải chung) dùng `toc` để xếp danh sách chương và đặt khe ngay dưới chương đang mở.
 * Màn hẹp (BOOK_NARROW, truyền `screen`): đọc toàn màn hình kiểu Barefoot — thanh trên có nút ☰, sidebar thành ngăn trái
 * chứa mọi thứ: mục lục, tuỳ chỉnh đọc (BookReader đưa vào khe `tools`), menu của web (`screen.nav`).
 */
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { IconClose } from "../nav/icons";
import { useBookPrefs } from "./useBookPrefs";
import type { ReadingTab } from "./ReadingTabs";

interface SlotCtx {
  el: HTMLElement | null;
  /** Nội dung đang hiển thị (chương ẩn thì false: không đưa gì vào mục lục). */
  active: boolean;
  /** Đang đọc toàn màn hình trên màn hẹp. */
  screen: boolean;
  /** Khe đặt tuỳ chỉnh đọc trong ngăn trái (chỉ có khi `screen`). */
  tools: HTMLElement | null;
  chapter?: BookChapterNav;
  /** Đang nằm trong BookStack: chỉ vẽ nội dung chương, thanh công cụ và tờ giấy là của khung ngoài. */
  stacked?: boolean;
}

/** Sang chương trước / sau khi lật quá trang đầu / cuối (trang nhiều chương). */
export interface BookChapterNav {
  prev?: () => void;
  next?: () => void;
}

export interface BookScreen {
  /** Tên trên thanh trên cùng, vd "Cung Mệnh". */
  heading: string;
  /** Menu của web, đặt cuối ngăn trái. */
  nav?: ReactNode;
  /** Có thì hiện nút đóng (bài mở ra từ trong một trang khác). */
  onClose?: () => void;
}

export const BOOK_NARROW = "(max-width: 900px)";

const BookSlotContext = createContext<SlotCtx | null>(null);

export function useBookSlot(): SlotCtx | null {
  return useContext(BookSlotContext);
}

/** Đánh dấu một nhánh nội dung là đang hiện hay ẩn (các chương của Luận giải chung). */
export function BookSlotActive({ active, children }: { active: boolean; children: ReactNode }) {
  const ctx = useContext(BookSlotContext)!;
  return <BookSlotContext.Provider value={{ ...ctx, active: ctx.active && active }}>{children}</BookSlotContext.Provider>;
}

/** Các chương bên trong xếp nối tiếp trên cùng một tờ giấy (trang nhiều chương, màn rộng). */
export function BookStack({ children }: { children: ReactNode }) {
  const ctx = useContext(BookSlotContext)!;
  return <BookSlotContext.Provider value={{ ...ctx, stacked: true }}>{children}</BookSlotContext.Provider>;
}

export function BookTocItem({
  active,
  depth = 0,
  disabled,
  onClick,
  children,
}: {
  active?: boolean;
  depth?: 0 | 1;
  disabled?: boolean;
  onClick?: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      className="book-toc-item"
      data-depth={depth}
      data-active={active ? "true" : undefined}
      aria-current={active ? "true" : undefined}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

export function BookShell({
  tab,
  onTab,
  toc,
  chapter,
  screen,
  children,
}: {
  tab?: ReadingTab;
  onTab?: (t: ReadingTab) => void;
  /** Tự xếp mục lục (vd danh sách chương), nhận khe để đặt mục con của nội dung đang mở. */
  toc?: (slot: ReactNode) => ReactNode;
  chapter?: BookChapterNav;
  /** Đọc toàn màn hình (màn hẹp). */
  screen?: BookScreen;
  children: ReactNode;
}) {
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const [tools, setTools] = useState<HTMLElement | null>(null);
  const [open, setOpen] = useState(false); // ngăn trái
  const [prefs] = useBookPrefs();
  const menuRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const sideRef = useRef<HTMLElement>(null);
  const [empty, setEmpty] = useState(true);

  // Khe còn trống (chưa có bài luận) thì hiện dòng nhắc thay cho mục lục.
  useEffect(() => {
    if (!slot) return;
    const check = () => setEmpty(slot.childElementCount === 0);
    check();
    const mo = new MutationObserver(check);
    mo.observe(slot, { childList: true });
    return () => mo.disconnect();
  }, [slot]);

  useEffect(() => {
    if (!open) return;
    const menu = menuRef.current;
    const side = sideRef.current!;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    // Chọn một mục, một thao tác đọc, hay link trong cùng trang thì đóng ngăn; link sang trang khác thì giữ để thấy đang tải.
    // Nghe bằng DOM: mục lục và tuỳ chỉnh đọc vào đây qua portal, sự kiện React của chúng không đi qua ngăn này.
    const onClick = (e: MouseEvent) => {
      const hit = (e.target as Element).closest<HTMLElement>(".book-toc-item, [data-close], a");
      if (hit && (!(hit instanceof HTMLAnchorElement) || hit.pathname === location.pathname)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    side.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      side.removeEventListener("click", onClick);
      menu?.focus();
    };
  }, [open]);

  const slotNode = (
    <>
      <div ref={setSlot} className="book-toc-slot" />
      {empty && !toc ? <div className="book-toc-empty">Mục lục hiện khi có bài luận.</div> : null}
    </>
  );
  const body = toc ? toc(slotNode) : slotNode;

  // Có hai chế độ (Đọc / Dữ kiện) thì mục lục chia hai phần như sách: phần đang mở hiện các mục con,
  // bấm tên phần kia để chuyển. Không có thì mục lục chỉ là danh sách mục.
  const parts: { key: ReadingTab; label: string }[] = [
    { key: "doc", label: "Luận giải" },
    { key: "du-kien", label: "Phụ lục dữ kiện" },
  ];

  return (
    <div className="book-shell" data-screen={screen ? "" : undefined} data-theme={screen ? prefs.theme : undefined}>
      {screen ? (
        <>
          <div className="book-top">
            <button ref={menuRef} type="button" className="book-top-btn" aria-label="Mở menu" aria-expanded={open} onClick={() => setOpen(true)}>☰</button>
            <span className="book-top-title">{screen.heading}</span>
            {screen.onClose ? (
              <button type="button" className="book-top-btn" aria-label="Đóng sách" onClick={screen.onClose}><IconClose /></button>
            ) : <span className="book-top-btn" aria-hidden />}
          </div>
          <div className="book-scrim" data-open={open} onClick={() => setOpen(false)} aria-hidden />
        </>
      ) : null}
      <aside ref={sideRef} className="book-side" data-open={open} aria-label={screen ? "Menu" : "Mục lục"}>
        {screen ? (
          <div className="book-side-head">
            <span className="book-top-title">{screen.heading}</span>
            <button ref={closeRef} type="button" className="book-top-btn" aria-label="Đóng menu" onClick={() => setOpen(false)}><IconClose /></button>
          </div>
        ) : null}
        <nav className="book-toc" aria-label="Mục lục">
          <div className="book-toc-title">Mục lục</div>
          {tab && onTab ? (
            parts.map((p, i) => (
              <div key={p.key} className="book-part" data-active={tab === p.key ? "true" : undefined}>
                <button
                  type="button"
                  className="book-part-head"
                  aria-expanded={tab === p.key}
                  aria-current={tab === p.key ? "true" : undefined}
                  onClick={() => {
                    if (tab !== p.key) {
                      onTab(p.key);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }
                  }}
                >
                  <span className="book-part-num">Phần {i === 0 ? "I" : "II"}</span>
                  <span className="book-part-label">{p.label}</span>
                  <span className="book-part-caret" aria-hidden>{tab === p.key ? "▾" : "▸"}</span>
                </button>
                {tab === p.key ? <div className="book-part-body">{body}</div> : null}
              </div>
            ))
          ) : (
            body
          )}
        </nav>
        {screen ? <div ref={setTools} className="book-tools" /> : null}
        {screen?.nav ? <div className="book-side-nav">{screen.nav}</div> : null}
      </aside>
      <div className="book-main">
        <BookSlotContext.Provider value={{ el: slot, active: true, screen: !!screen, tools, chapter }}>{children}</BookSlotContext.Provider>
      </div>
    </div>
  );
}
