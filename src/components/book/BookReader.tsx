"use client";

/**
 * Khung đọc dạng sách (kiểu Kindle) cho mọi bài luận giải LLM: chữ có chân, nền giấy,
 * lật trang (mặc định) hoặc cuộn dọc, mục lục, cỡ chữ, nền giấy / sepia / tối, và nghe đọc
 * bằng giọng tiếng Việt của trình duyệt (tô sáng đoạn đang đọc, tự sang trang).
 *
 * Lật trang dùng CSS multi-column: khung nhìn rộng W chứa một cột chữ (hẹp) hoặc hai cột (rộng); mỗi lần lật dịch W + GAP.
 * Hiệu ứng bóc giấy từ dưới lên ở curl.ts.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal, flushSync } from "react-dom";
import { Markdown } from "@/components/Markdown";
import { useMedia } from "../map/use-layout-mode";
import { BOOK_NARROW, BookShell, BookTocItem, useBookSlot } from "./BookShell";
import { BOOK_FONT_SIZES, useBookPrefs, type BookTheme } from "./useBookPrefs";
import { useSpeech } from "./useSpeech";
import { peelSheet } from "./curl";
import { useBookFullscreen } from "./useBookFullscreen";

const GAP = 80;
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
  /** Dòng phụ dưới tên chương, vd "Đinh Dậu · Đại hạn 6–15". */
  meta?: string;
  /** Markdown của bài luận (đang stream thì vẫn truyền vào). */
  text: string;
  /** Bài đã viết xong. */
  done: boolean;
  /** Nút / trạng thái thêm ở thanh công cụ (vd "Luận lại"). */
  actions?: ReactNode;
}

export function BookReader(props: BookReaderProps) {
  const slot = useBookSlot();
  const narrow = useMedia(BOOK_NARROW);
  const [open, setOpen] = useState(false);
  const [prefs] = useBookPrefs();
  const inner = <BookReaderInner {...props} />;
  if (slot) return inner;
  // Đứng một mình (không nằm trong BookShell của trang): tự dựng sidebar riêng; màn hẹp là bìa sách, bấm mới mở toàn màn hình.
  if (!narrow) return <BookShell>{inner}</BookShell>;
  if (open) return <BookShell screen={{ heading: props.title ?? "Bài luận", onClose: () => setOpen(false) }}>{inner}</BookShell>;
  return (
    <div className="book" data-theme={prefs.theme}>
      <div className="book-sheet book-opening book-closed">
        <header className="book-chapter">
          {props.eyebrow ? <div className="book-eyebrow">{props.eyebrow}</div> : null}
          <h2 className="book-title">{props.title}</h2>
          <div className="book-ornament" aria-hidden />
        </header>
        <button type="button" className="btn btn-accent book-opening-start" onClick={() => setOpen(true)}>
          {props.done ? "Mở sách" : "Mở sách · đang viết tiếp"}
        </button>
      </div>
    </div>
  );
}

function BookReaderInner({ eyebrow, title, meta, text, done, actions }: BookReaderProps) {
  const [prefs, setPrefs] = useBookPrefs();
  const speech = useSpeech(prefs.voice);
  const paged = prefs.mode === "page";

  const sheetRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [page, setPage] = useState(0);
  const pageRef = useRef(0); // trang đích, đi trước `page` khi đang lật lùi
  const dropTurn = useRef<(() => void) | null>(null); // gỡ ngay hiệu ứng lật đang chạy
  const [cols, setCols] = useState(1);
  const [scrollPct, setScrollPct] = useState(0);
  const [toc, setToc] = useState<{ label: string; index: number }[]>([]);
  const [currentSeg, setCurrentSeg] = useState(0);
  const pickedSeg = useRef(0); // khối vừa chọn ở mục lục / đang đọc thành tiếng: ưu tiên hơn khối đầu trang
  const slot = useBookSlot()!;
  const rootRef = useRef<HTMLDivElement>(null);
  const { full, enter: enterFull, exit: exitFull } = useBookFullscreen(rootRef, slot.active);

  const fontSize = BOOK_FONT_SIZES[prefs.size];
  const perView = paged && width >= fontSize * 40 ? 2 : 1; // đủ chỗ cho hai cột chữ
  const pages = Math.ceil(cols / perView);

  // Đo khung nhìn (bề rộng một lần lật). Chương bị ẩn đo ra 0: giữ số cũ để không mất trang đang đọc.
  useLayoutEffect(() => {
    const vp = viewportRef.current;
    if (!vp) return;
    const measure = () => { if (vp.clientWidth) setWidth(vp.clientWidth); };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(vp);
    return () => ro.disconnect();
  }, []);

  const recount = useCallback(() => {
    const c = contentRef.current;
    if (!c?.clientWidth || !paged || !width) return;
    const n = Math.max(1, Math.round((c.scrollWidth + GAP) / ((width + GAP) / perView)));
    setCols(n);
    pageRef.current = Math.min(pageRef.current, Math.ceil(n / perView) - 1);
    setPage(pageRef.current);
  }, [paged, width, perView]);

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

  /** Trang chứa khối `el` (chế độ lật trang). */
  const pageOf = useCallback(
    (el: Element) => Math.floor((el.getBoundingClientRect().left - contentRef.current!.getBoundingClientRect().left + 4) / (width + GAP)),
    [width],
  );

  // Đổi cỡ chữ, kiểu trang, bề rộng (kể cả toàn màn hình): chia trang lại nhưng vẫn ở đoạn đang đọc.
  useLayoutEffect(() => {
    const el = segments()[currentSeg];
    if (!el || !paged || !width || !contentRef.current?.clientWidth) return;
    dropTurn.current?.();
    pageRef.current = currentSeg ? Math.max(0, pageOf(el)) : 0;
    setPage(pageRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width, perView, prefs.size, prefs.mode]);

  /** Lật tới trang n: trang cũ bóc từ dưới lên; lật lùi thì trang trước phủ xuống lại. */
  const turnTo = (n: number) => {
    dropTurn.current?.(); // bấm liên tiếp: bỏ hiệu ứng đang chạy, lật tiếp ngay
    const from = pageRef.current;
    const to = Math.max(0, Math.min(pages - 1, n));
    if (to === from) return;
    pageRef.current = to;
    const back = to < from;
    const sheet = sheetRef.current;
    if (!sheet?.clientWidth || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setPage(to); return; }
    const remove = peelSheet(
      sheet,
      back,
      (copy) => { copy.querySelector<HTMLElement>(".book-content")!.style.transform = pageShift(back ? to : from); },
      () => { dropTurn.current = null; flushSync(() => setPage(pageRef.current)); },
    );
    dropTurn.current = () => { dropTurn.current = null; remove(); setPage(pageRef.current); };
    if (!back) setPage(to);
  };
  const pageShift = (p: number) => `translateX(-${p * (width + GAP)}px)`;
  const { prev: prevChapter, next: nextChapter } = slot.chapter ?? {};
  const go = (d: number) => {
    const n = pageRef.current + d;
    if (n < 0) prevChapter?.();
    else if (n >= pages) nextChapter?.();
    else turnTo(n);
  };
  useEffect(() => () => dropTurn.current?.(), []);

  /** Đưa khối thứ i vào tầm nhìn: lật tới trang chứa nó, hoặc cuộn tới. */
  const reveal = (i: number) => {
    const el = segments()[i];
    if (!el) return;
    if (paged && width) { pickedSeg.current = i; setCurrentSeg(i); turnTo(pageOf(el)); }
    else el.scrollIntoView({ block: "center", behavior: "smooth" });
  };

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
    let start = 0;
    if (paged && width) {
      const idx = segs.findIndex((el) => pageOf(el) >= page);
      start = idx < 0 ? 0 : idx;
    } else {
      const idx = segs.findIndex((el) => el.getBoundingClientRect().bottom > 80);
      start = idx < 0 ? 0 : idx;
    }
    speech.play(segs.map(speechTextOf), start);
  };

  // Vuốt để lật trang.
  const touch = useRef<{ x: number; y: number } | null>(null);

  // Vuốt ngang trên trackpad: mỗi cú vuốt một trang (React gắn wheel dạng passive nên phải tự gắn để chặn "quay lại" của trình duyệt).
  const goRef = useRef(go);
  goRef.current = go;
  useEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet || !paged) return;
    let sum = 0, last = 0, turned = false;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY) * 1.5) return;
      e.preventDefault();
      if (e.timeStamp - last > 200) { sum = 0; turned = false; }
      last = e.timeStamp;
      sum += e.deltaX;
      if (!turned && Math.abs(sum) > 60) { turned = true; goRef.current(sum > 0 ? 1 : -1); }
    };
    sheet.addEventListener("wheel", onWheel, { passive: false });
    return () => sheet.removeEventListener("wheel", onWheel);
  }, [paged]);

  const firstCol = page * perView + 1;
  const lastCol = Math.min(cols, firstCol + perView - 1);
  const pageLabel = `Trang ${firstCol}${lastCol > firstCol ? `–${lastCol}` : ""} / ${cols}`;
  const pct = paged ? Math.round(((page + 1) / pages) * 100) : scrollPct;

  const voiceNote = useMemo(() => {
    if (!speech.supported) return "Trình duyệt này không hỗ trợ đọc thành tiếng.";
    if (!speech.hasVoice) return "Máy chưa có giọng đọc tiếng Việt. Cài thêm giọng tiếng Việt trong cài đặt hệ điều hành để nghe.";
    if (speech.maleFallback) return "Máy không có giọng nam tiếng Việt, đang dùng giọng nữ hạ trầm.";
    return null;
  }, [speech.supported, speech.hasVoice, speech.maleFallback]);

  // Mục đang đọc (để tô trong mục lục): khối đầu tiên của trang / màn hình hiện tại.
  useEffect(() => {
    const segs = segments();
    if (!segs.length || !contentRef.current?.clientWidth) return;
    if (paged) {
      if (!width) return;
      const picked = segs[pickedSeg.current];
      if (picked && pageOf(picked) === page) { setCurrentSeg(pickedSeg.current); return; }
      const idx = segs.findIndex((el) => pageOf(el) >= page);
      setCurrentSeg(idx < 0 ? segs.length - 1 : idx);
    } else {
      const idx = segs.findIndex((el) => el.getBoundingClientRect().bottom > 120);
      setCurrentSeg(idx < 0 ? segs.length - 1 : idx);
    }
  }, [page, scrollPct, paged, width, perView, prefs.size, segments, pageOf, text]);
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

  const settings = (
    <>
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
    </>
  );
  const listen = (
    <>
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
    </>
  );
  const voicePicker = (
    <div className="book-seg" role="radiogroup" aria-label="Giọng đọc">
      <button type="button" role="radio" aria-checked={prefs.voice === "female"} data-active={prefs.voice === "female"} onClick={() => { speech.stop(); setPrefs({ voice: "female" }); }}>Nữ</button>
      <button type="button" role="radio" aria-checked={prefs.voice === "male"} data-active={prefs.voice === "male"} onClick={() => { speech.stop(); setPrefs({ voice: "male" }); }}>Nam</button>
    </div>
  );
  const voiceHelp = (
    <p className="book-pop-note">
      {voiceNote ?? `Giọng tiếng Việt của máy: ${speech.voiceName ?? "—"}. Đọc chậm, hạ giọng cho trầm.`}
    </p>
  );

  // Màn rộng: thanh mảnh trên trang sách: Aa (cỡ chữ / nền / kiểu trang), Nghe (+ giọng), hành động của bài.
  const topbar = (
    <div className="book-bar">
      <BookPopover label="Aa" ariaLabel="Cỡ chữ, nền, kiểu trang">{settings}</BookPopover>
      <div className="book-listen">
        {listen}
        <BookPopover label={prefs.voice === "male" ? "Giọng nam" : "Giọng nữ"} ariaLabel="Chọn giọng đọc" small>
          {voicePicker}
          {voiceHelp}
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

  // Màn hẹp: cùng các nút đó, nằm trong ngăn trái.
  const tools = (
    <>
      <div className="book-toc-title">Tuỳ chỉnh đọc</div>
      {settings}
      <div className="book-pop-row">
        <span className="book-pop-label">Giọng đọc</span>
        {voicePicker}
      </div>
      {voiceNote ? voiceHelp : null}
      <div className="book-tools-actions" data-close>{listen}{actions}</div>
    </>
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
      onKeyDown={(e) => {
        if (!paged) return;
        if (e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); go(1); }
        if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); go(-1); }
      }}
    >
      {slot.screen ? null : topbar}
      <div className="book-sheet" ref={sheetRef}>
        <div
          ref={viewportRef}
          className={paged ? "book-viewport book-viewport-paged" : "book-viewport"}
          tabIndex={paged ? 0 : -1}
          aria-label={paged ? pageLabel : undefined}
          onClick={(e) => {
            // Màn hẹp: chạm mép trái / phải để lật, trừ khi chạm vào chip căn cứ, link hay đang bôi chữ.
            if (!paged || !slot.screen || (e.target as Element).closest("a, button, [tabindex='0'][role], .ann-chip") || window.getSelection()?.toString()) return;
            const x = e.clientX / window.innerWidth;
            if (x < 0.16) go(-1);
            else if (x > 0.84) go(1);
          }}
          onTouchStart={(e) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
          onTouchEnd={(e) => {
            const t0 = touch.current;
            touch.current = null;
            if (!paged || !t0 || window.getSelection()?.toString()) return; // đang bôi chọn chữ thì không lật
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
                ? { columnCount: perView, columnGap: `${GAP}px`, transform: pageShift(page) }
                : undefined
            }
          >
            {(title || eyebrow) && (
              <header className="book-chapter">
                {eyebrow ? <div className="book-eyebrow">{eyebrow}</div> : null}
                {title ? <h1 className="book-title">{title}</h1> : null}
                {meta ? <div className="book-meta">{meta}</div> : null}
                <div className="book-ornament" aria-hidden />
              </header>
            )}
            <Markdown text={text} />
            {!done && text ? <span className="streaming-cursor" /> : null}
          </div>
        </div>
      </div>

      <div className="book-footer">
        {paged ? (
          <button type="button" className="book-bar-btn book-turn" aria-label={page === 0 && prevChapter ? "Chương trước" : "Trang trước"} disabled={page === 0 && !prevChapter} onClick={() => go(-1)}>‹</button>
        ) : null}
        <div className="book-progress" aria-hidden>
          <span style={{ width: `${pct}%` }} />
        </div>
        <span>
          {paged ? pageLabel : "Đang đọc"} · {pct}%
          {!done ? " · đang viết tiếp…" : ""}
        </span>
        {paged ? (
          <button type="button" className="book-bar-btn book-turn" aria-label={page >= pages - 1 && nextChapter ? "Chương sau" : "Trang sau"} disabled={page >= pages - 1 && !nextChapter} onClick={() => go(1)}>›</button>
        ) : null}
      </div>
    </div>
  );

  return (
    <>
      {slot.active && slot.el ? createPortal(sidebar, slot.el) : null}
      {slot.active && slot.tools ? createPortal(tools, slot.tools) : null}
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
