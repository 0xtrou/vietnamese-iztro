"use client";

/**
 * Bố cục trang luận giải dạng sách: sidebar trái CHỈ có chế độ xem (Đọc / Dữ kiện) và MỤC LỤC (bắt buộc),
 * nội dung bên phải. Tuỳ chỉnh đọc (cỡ chữ, nền, kiểu trang, nghe) nằm ở thanh mảnh trên trang sách (BookReader).
 *
 * Mục lục: BookReader / BookAppendix đang hiển thị đưa danh sách mục của nó vào "khe" (slot) qua portal.
 * Trang nhiều chương (Luận giải chung) dùng `toc` để xếp danh sách chương và đặt khe ngay dưới chương đang mở.
 * Điện thoại: sidebar thành hàng chế độ xem + nút "Mục lục" mở / đóng.
 */
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { ReadingTab } from "./ReadingTabs";

interface SlotCtx {
  el: HTMLElement | null;
  /** Nội dung đang hiển thị (chương ẩn thì false: không đưa gì vào mục lục). */
  active: boolean;
}

const BookSlotContext = createContext<SlotCtx | null>(null);

export function useBookSlot(): SlotCtx | null {
  return useContext(BookSlotContext);
}

/** Đánh dấu một nhánh nội dung là đang hiện hay ẩn (các chương của Luận giải chung). */
export function BookSlotActive({ active, children }: { active: boolean; children: ReactNode }) {
  const ctx = useContext(BookSlotContext);
  return <BookSlotContext.Provider value={{ el: ctx?.el ?? null, active: !!ctx?.active && active }}>{children}</BookSlotContext.Provider>;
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
  children,
}: {
  tab?: ReadingTab;
  onTab?: (t: ReadingTab) => void;
  /** Tự xếp mục lục (vd danh sách chương), nhận khe để đặt mục con của nội dung đang mở. */
  toc?: (slot: ReactNode) => ReactNode;
  children: ReactNode;
}) {
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const [tocOpen, setTocOpen] = useState(false);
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

  const slotNode = (
    <>
      <div ref={setSlot} className="book-toc-slot" onClick={() => setTocOpen(false)} />
      {empty && !toc ? <div className="book-toc-empty">Mục lục hiện khi có bài luận.</div> : null}
    </>
  );

  return (
    <div className="book-shell">
      <aside className="book-side" aria-label="Mục lục">
        {tab && onTab ? (
          <div className="book-mode" role="tablist" aria-label="Chế độ xem">
            <button type="button" role="tab" aria-selected={tab === "doc"} data-active={tab === "doc"} onClick={() => onTab("doc")}>
              Đọc
            </button>
            <button type="button" role="tab" aria-selected={tab === "du-kien"} data-active={tab === "du-kien"} onClick={() => onTab("du-kien")}>
              Dữ kiện
            </button>
          </div>
        ) : null}
        <button type="button" className="book-toc-toggle" aria-expanded={tocOpen} onClick={() => setTocOpen((v) => !v)}>
          <span>Mục lục</span>
          <span aria-hidden>{tocOpen ? "▴" : "▾"}</span>
        </button>
        <nav className="book-toc" data-open={tocOpen ? "true" : "false"} aria-label="Mục lục">
          <div className="book-toc-title">Mục lục</div>
          {toc ? toc(slotNode) : slotNode}
        </nav>
      </aside>
      <div className="book-main">
        <BookSlotContext.Provider value={{ el: slot, active: true }}>{children}</BookSlotContext.Provider>
      </div>
    </div>
  );
}
