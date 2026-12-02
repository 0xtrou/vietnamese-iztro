"use client";

/**
 * Khung đọc dạng sách (kiểu Kindle) cho mọi bài luận giải LLM: một cột chữ có chân, nền giấy,
 * lật trang (mặc định) hoặc cuộn dọc, mục lục, cỡ chữ, nền giấy / sepia / tối, và nghe đọc
 * bằng giọng tiếng Việt của trình duyệt (tô sáng đoạn đang đọc, tự sang trang).
 *
 * Lật trang dùng CSS multi-column: khung nhìn rộng W, nội dung chia cột rộng W, dịch ngang theo trang.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Markdown } from "@/components/Markdown";
import { BookShell, BookTocItem, useBookSlot } from "./BookShell";
import { BOOK_FONT_SIZES, useBookPrefs, type BookTheme } from "./useBookPrefs";
import { useSpeech } from "./useSpeech";

const GAP = 56;
const SEG_SELECTOR = "h1, h2, h3, h4, p, li, blockquote";

/** Lời đọc của một khối: chip căn cứ đọc theo data-say, bỏ ký hiệu. */
function speechTextOf(el: Element): string {
  const clone = el.cloneNode(true) as Element;
  clone.querySelectorAll("[data-say]").forEach((c) => c.replaceWith(` (${c.getAttribute("data-say") ?? ""}) `));
  clone.querySelectorAll("[role=tooltip]").forEach((c) => c.remove());
  return (clone.textContent ?? "").replace(/[→⟵↔×]/g, " ").replace(/\(\s*\)/g, "").replace(/\s+/g, " ").trim();
}

const THEMES: { key: BookTheme; label: string }[] = [
  { key: "paper", label: "Giấy" },
  { key: "sepia", label: "Sepia" },
  { key: "dark", label: "Tối" },
];

export interface BookReaderProps {
  /** Dòng nhỏ trên tiêu đề chương, vd "Luận giải cung · Bản chất · Truyền thống". */
  eyebrow?: string;
  /** Tên chương, vd "Cung Quan Lộc". */
  title?: string;
  /** Markdown của bài luận (đang stream thì vẫn truyền vào). */
  text: string;
  /** Bài đã viết xong. */
  done: boolean;
  /** Nút / trạng thái thêm ở thanh công cụ (vd "Luận lại"). */
  actions?: ReactNode;
}

export function BookReader(props: BookReaderProps) {
  const slot = useBookSlot();
  // Đứng một mình (không nằm trong BookShell của trang): tự dựng sidebar riêng.
  if (!slot) return <BookShell><BookReaderInner {...props} /></BookShell>;
  return <BookReaderInner {...props} />;
}

function BookReaderInner({ eyebrow, title, text, done, actions }: BookReaderProps) {
  const [prefs, setPrefs] = useBookPrefs();
  const speech = useSpeech(prefs.voice);
  const paged = prefs.mode === "page";

  const viewportRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [page, setPage] = useState(0);
  const [pages, setPages] = useState(1);
  const [scrollPct, setScrollPct] = useState(0);
  const [toc, setToc] = useState<{ label: string; index: number }[]>([]);
  const [currentSeg, setCurrentSeg] = useState(0);
  const slot = useBookSlot()!;
  const rootRef = useRef<HTMLDivElement>(null);
  const [full, setFull] = useState(false);

  // Toàn màn hình: phủ kín màn hình bằng CSS (chạy cả iPhone, nơi Safari không cho Fullscreen API với phần tử thường),
  // kèm Fullscreen API khi trình duyệt hỗ trợ (Android, máy tính) để ẩn cả thanh địa chỉ. Khoá cuộn trang phía sau.
  const enterFull = () => {
    setFull(true);
    const el = rootRef.current as (HTMLElement & { webkitRequestFullscreen?: () => void }) | null;
    try {
      if (el?.requestFullscreen) void el.requestFullscreen().catch(() => {});
      else el?.webkitRequestFullscreen?.();
    } catch {
      /* không hỗ trợ: giữ chế độ phủ bằng CSS */
    }
  };
  const exitFull = useCallback(() => {
    setFull(false);
    if (typeof document !== "undefined" && document.fullscreenElement) void document.exitFullscreen().catch(() => {});
  }, []);
  useEffect(() => {
    if (!full) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") exitFull(); };
    // Thoát Fullscreen API bằng nút back / Esc của trình duyệt → thoát luôn chế độ phủ.
    let wasNative = !!document.fullscreenElement;
    const onFs = () => {
      if (document.fullscreenElement) wasNative = true;
      else if (wasNative) setFull(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("fullscreenchange", onFs);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("fullscreenchange", onFs);
    };
  }, [full, exitFull]);
  // Đổi bài / chương bị ẩn thì thoát toàn màn hình.
  useEffect(() => {
    if (!slot.active && full) exitFull();
  }, [slot.active, full, exitFull]);

  // Đo khung nhìn (bề rộng một trang).
  useLayoutEffect(() => {
    const vp = viewportRef.current;
    if (!vp) return;
    const measure = () => setWidth(vp.clientWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(vp);
    return () => ro.disconnect();
  }, []);

  const recount = useCallback(() => {
    const c = contentRef.current;
    if (!c || !paged || !width) { setPages(1); return; }
    const n = Math.max(1, Math.ceil((c.scrollWidth + GAP - 2) / (width + GAP)));
    setPages(n);
    setPage((p) => Math.min(p, n - 1));
  }, [paged, width]);

  // Đếm trang + dựng mục lục mỗi khi nội dung / cỡ chữ / kiểu trang đổi.
  useLayoutEffect(() => {
    recount();
    const c = contentRef.current;
    if (!c) return;
    const segs = Array.from(c.querySelectorAll(SEG_SELECTOR));
    setToc(
      segs
        .map((el, index) => ({ el, index }))
        .filter(({ el }) => /^H[1-4]$/.test(el.tagName) && !el.closest(".book-chapter"))
        .map(({ el, index }) => ({ label: el.textContent?.trim() ?? "", index })),
    );
  }, [text, prefs.size, prefs.mode, width, recount]);

  useEffect(() => {
    const c = contentRef.current;
    if (!c) return;
    const ro = new ResizeObserver(() => recount());
    ro.observe(c);
    return () => ro.disconnect();
  }, [recount]);

  // Cuộn dọc: tiến độ đọc theo vị trí bài trên màn hình.
  useEffect(() => {
    if (paged) return;
    const onScroll = () => {
      const c = contentRef.current;
      if (!c) return;
      const r = c.getBoundingClientRect();
      const total = r.height - window.innerHeight * 0.6;
      setScrollPct(total <= 0 ? 100 : Math.min(100, Math.max(0, Math.round((-r.top + window.innerHeight * 0.2) / total * 100))));
    };
    onScroll();
    const vp = viewportRef.current;
    window.addEventListener("scroll", onScroll, { passive: true });
    vp?.addEventListener("scroll", onScroll, { passive: true }); // toàn màn hình: cuộn trong khung sách
    return () => {
      window.removeEventListener("scroll", onScroll);
      vp?.removeEventListener("scroll", onScroll);
    };
  }, [paged, text]);

  const segments = useCallback(() => Array.from(contentRef.current?.querySelectorAll(SEG_SELECTOR) ?? []), []);

  /** Đưa khối thứ i vào tầm nhìn: lật tới trang chứa nó, hoặc cuộn tới. */
  const reveal = useCallback(
    (i: number) => {
      const el = segments()[i];
      const c = contentRef.current;
      if (!el || !c) return;
      if (paged && width) {
        const off = el.getBoundingClientRect().left - c.getBoundingClientRect().left;
        setPage(Math.max(0, Math.min(pages - 1, Math.floor((off + 4) / (width + GAP)))));
      } else {
        el.scrollIntoView({ block: "center", behavior: "smooth" });
      }
    },
    [segments, paged, width, pages],
  );

  // Tô sáng đoạn đang đọc.
  useEffect(() => {
    const segs = segments();
    segs.forEach((el, i) => el.classList.toggle("book-reading", i === speech.segment));
    if (speech.segment >= 0) reveal(speech.segment);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [speech.segment]);

  // Đổi bài, hoặc chương này bị ẩn (đổi chương), thì dừng đọc.
  useEffect(() => () => speech.stop(), [title]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!slot.active) speech.stop();
  }, [slot.active]); // eslint-disable-line react-hooks/exhaustive-deps

  /** Bắt đầu đọc từ khối đầu tiên đang nằm trên trang / màn hình hiện tại. */
  const startListening = () => {
    const segs = segments();
    const c = contentRef.current;
    let start = 0;
    if (c && paged && width) {
      const base = c.getBoundingClientRect().left;
      const idx = segs.findIndex((el) => Math.floor((el.getBoundingClientRect().left - base + 4) / (width + GAP)) >= page);
      start = idx < 0 ? 0 : idx;
    } else {
      const idx = segs.findIndex((el) => el.getBoundingClientRect().bottom > 80);
      start = idx < 0 ? 0 : idx;
    }
    speech.play(segs.map(speechTextOf), start);
  };

  const go = (d: number) => setPage((p) => Math.max(0, Math.min(pages - 1, p + d)));

  // Vuốt để lật trang.
  const touch = useRef<{ x: number; y: number } | null>(null);

  const pct = paged ? Math.round(((page + 1) / pages) * 100) : scrollPct;
  const fontSize = BOOK_FONT_SIZES[prefs.size];

  const voiceNote = useMemo(() => {
    if (!speech.supported) return "Trình duyệt này không hỗ trợ đọc thành tiếng.";
    if (!speech.hasVoice) return "Máy chưa có giọng đọc tiếng Việt. Cài thêm giọng tiếng Việt trong cài đặt hệ điều hành để nghe.";
    if (speech.maleFallback) return "Máy không có giọng nam tiếng Việt, đang dùng giọng nữ hạ trầm.";
    return null;
  }, [speech.supported, speech.hasVoice, speech.maleFallback]);

  // Mục đang đọc (để tô trong mục lục): khối đầu tiên của trang / màn hình hiện tại.
  useEffect(() => {
    const segs = segments();
    const c = contentRef.current;
    if (!c || !segs.length) return;
    if (paged && width) {
      const base = c.getBoundingClientRect().left;
      const idx = segs.findIndex((el) => Math.floor((el.getBoundingClientRect().left - base + 4) / (width + GAP)) >= page);
      setCurrentSeg(idx < 0 ? segs.length - 1 : idx);
    } else {
      const idx = segs.findIndex((el) => el.getBoundingClientRect().bottom > 120);
      setCurrentSeg(idx < 0 ? segs.length - 1 : idx);
    }
  }, [page, scrollPct, paged, width, segments, text]);
  const currentHeading = useMemo(() => {
    let h = toc[0]?.index ?? -1;
    for (const t of toc) if (t.index <= currentSeg) h = t.index;
    return h;
  }, [toc, currentSeg]);

  // Mục lục (sidebar): chỉ các mục của bài, tô mục đang đọc.
  const sidebar = (
    <div className="book-toc-list">
      {toc.map((t) => (
        <BookTocItem key={t.index} active={t.index === currentHeading} onClick={() => reveal(t.index)}>
          {t.label}
        </BookTocItem>
      ))}
    </div>
  );

  // Thanh mảnh trên trang sách: Aa (cỡ chữ / nền / kiểu trang), Nghe (+ giọng), hành động của bài.
  const topbar = (
    <div className="book-bar">
      <BookPopover label="Aa" ariaLabel="Cỡ chữ, nền, kiểu trang">
        <div className="book-pop-row">
          <span className="book-pop-label">Cỡ chữ</span>
          <div className="book-seg">
            <button type="button" aria-label="Chữ nhỏ hơn" disabled={prefs.size === 0} onClick={() => setPrefs({ size: prefs.size - 1 })}>A−</button>
            <span className="book-seg-value">{fontSize}</span>
            <button type="button" aria-label="Chữ lớn hơn" disabled={prefs.size === BOOK_FONT_SIZES.length - 1} onClick={() => setPrefs({ size: prefs.size + 1 })}>A+</button>
          </div>
        </div>
        <div className="book-pop-row">
          <span className="book-pop-label">Nền</span>
          <div className="book-swatches" role="radiogroup" aria-label="Nền">
            {THEMES.map((t) => (
              <button key={t.key} type="button" role="radio" aria-checked={prefs.theme === t.key} className="book-swatch" data-swatch={t.key} data-active={prefs.theme === t.key} onClick={() => setPrefs({ theme: t.key })}>
                {t.label}
              </button>
            ))}
          </div>
        </div>
        <div className="book-pop-row">
          <span className="book-pop-label">Kiểu trang</span>
          <div className="book-seg" role="radiogroup" aria-label="Kiểu trang">
            <button type="button" role="radio" aria-checked={paged} data-active={paged} onClick={() => setPrefs({ mode: "page" })}>Lật trang</button>
            <button type="button" role="radio" aria-checked={!paged} data-active={!paged} onClick={() => setPrefs({ mode: "scroll" })}>Cuộn</button>
          </div>
        </div>
      </BookPopover>

      <div className="book-listen">
        {speech.state === "idle" ? (
          <button type="button" className="book-bar-btn book-bar-play" disabled={!speech.hasVoice || !text} onClick={startListening} title={voiceNote ?? "Nghe từ trang này"}>
            ▶ Nghe
          </button>
        ) : (
          <>
            {speech.state === "playing" ? (
              <button type="button" className="book-bar-btn book-bar-play" onClick={speech.pause}>❚❚ Tạm dừng</button>
            ) : (
              <button type="button" className="book-bar-btn book-bar-play" onClick={speech.resume}>▶ Đọc tiếp</button>
            )}
            <button type="button" className="book-bar-btn" onClick={speech.stop} aria-label="Dừng đọc">■</button>
          </>
        )}
        <BookPopover label={prefs.voice === "male" ? "Giọng nam" : "Giọng nữ"} ariaLabel="Chọn giọng đọc" small>
          <div className="book-seg" role="radiogroup" aria-label="Giọng đọc">
            <button type="button" role="radio" aria-checked={prefs.voice === "female"} data-active={prefs.voice === "female"} onClick={() => { speech.stop(); setPrefs({ voice: "female" }); }}>Nữ</button>
            <button type="button" role="radio" aria-checked={prefs.voice === "male"} data-active={prefs.voice === "male"} onClick={() => { speech.stop(); setPrefs({ voice: "male" }); }}>Nam</button>
          </div>
          <p className="book-pop-note">
            {voiceNote ?? `Giọng tiếng Việt của máy: ${speech.voiceName ?? "—"}. Đọc chậm, hạ giọng cho trầm.`}
          </p>
        </BookPopover>
      </div>

      <div className="book-bar-actions">
        {full ? null : actions}
        <button type="button" className="book-bar-btn" onClick={full ? exitFull : enterFull} aria-pressed={full}>
          {full ? "Thoát" : "Toàn màn hình"}
        </button>
      </div>
    </div>
  );

  const reader = (
    <div
      ref={rootRef}
      className={full ? "book book-full" : "book"}
      data-theme={prefs.theme}
      style={{ ["--book-size" as string]: `${fontSize}px` }}
      role={full ? "dialog" : undefined}
      aria-modal={full ? true : undefined}
      aria-label={full ? `Đọc toàn màn hình: ${title ?? "bài luận"}` : undefined}
    >
      {topbar}
      <div className="book-sheet">
        <div
          ref={viewportRef}
          className={paged ? "book-viewport book-viewport-paged" : "book-viewport"}
          tabIndex={paged ? 0 : -1}
          aria-label={paged ? `Trang ${page + 1} trên ${pages}` : undefined}
          onKeyDown={(e) => {
            if (!paged) return;
            if (e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); go(1); }
            if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); go(-1); }
          }}
          onTouchStart={(e) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
          onTouchEnd={(e) => {
            const t0 = touch.current;
            touch.current = null;
            if (!paged || !t0) return;
            const dx = e.changedTouches[0].clientX - t0.x;
            const dy = e.changedTouches[0].clientY - t0.y;
            if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1);
          }}
        >
          <div
            ref={contentRef}
            className="book-content"
            style={
              paged && width
                ? { columnWidth: `${width}px`, columnGap: `${GAP}px`, transform: `translateX(-${page * (width + GAP)}px)` }
                : undefined
            }
          >
            {(title || eyebrow) && (
              <header className="book-chapter">
                {eyebrow ? <div className="book-eyebrow">{eyebrow}</div> : null}
                {title ? <h1 className="book-title">{title}</h1> : null}
                <div className="book-ornament" aria-hidden />
              </header>
            )}
            <Markdown text={text} />
            {!done && text ? <span className="streaming-cursor" /> : null}
          </div>
        </div>

        {paged && (
          <>
            <button type="button" className="book-turn book-turn-prev" aria-label="Trang trước" disabled={page === 0} onClick={() => go(-1)}>
              ‹
            </button>
            <button type="button" className="book-turn book-turn-next" aria-label="Trang sau" disabled={page >= pages - 1} onClick={() => go(1)}>
              ›
            </button>
          </>
        )}
      </div>

      <div className="book-footer">
        <div className="book-progress" aria-hidden>
          <span style={{ width: `${pct}%` }} />
        </div>
        <span>
          {paged ? `Trang ${page + 1} / ${pages}` : "Đang đọc"} · {pct}%
          {!done ? " · đang viết tiếp…" : ""}
        </span>
      </div>
    </div>
  );

  return (
    <>
      {slot.active && slot.el ? createPortal(sidebar, slot.el) : null}
      {reader}
    </>
  );
}

/** Nút mở bảng nhỏ (popover) — đóng khi bấm ra ngoài hoặc Esc. */
function BookPopover({ label, ariaLabel, small, children }: { label: string; ariaLabel: string; small?: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDoc); document.removeEventListener("keydown", onKey); };
  }, [open]);
  return (
    <div className="book-pop-wrap" ref={ref}>
      <button type="button" className={small ? "book-bar-btn book-bar-sub" : "book-bar-btn book-bar-aa"} aria-label={ariaLabel} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        {label}{small ? " ▾" : ""}
      </button>
      {open ? <div className="book-pop" role="dialog" aria-label={ariaLabel}>{children}</div> : null}
    </div>
  );
}
