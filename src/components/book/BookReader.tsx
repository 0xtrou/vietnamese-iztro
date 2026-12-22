"use client";

/**
 * Khung đọc cho mọi bài luận giải và phụ lục dữ kiện: chữ có chân, nền giấy / sepia / tối, cỡ chữ, mục lục, và nghe đọc
 * bằng giọng tiếng Việt của trình duyệt (tô sáng đoạn đang đọc, tự sang trang).
 *
 * Màn rộng: một tờ giấy cuộn dọc, mục đánh số I, II, III. Màn hẹp (`slot.screen`): sách toàn màn hình, lật trang (hoặc cuộn nếu người đọc chọn).
 * Lật trang dùng CSS multi-column: khung nhìn rộng W chứa một cột chữ (điện thoại) hoặc hai cột (máy tính bảng);
 * mỗi lần lật dịch W + GAP. Hiệu ứng bóc giấy từ dưới lên ở curl.ts.
 */
import { Fragment, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal, flushSync } from "react-dom";
import { Markdown } from "@/components/Markdown";
import { useMedia } from "../map/use-layout-mode";
import { BOOK_NARROW, BookShell, BookTocItem, useBookSlot } from "./BookShell";
import { BOOK_FONT_SIZES, useBookPrefs, type BookTheme } from "./useBookPrefs";
import { useSpeech } from "./useSpeech";
import { peelSheet } from "./curl";
import { useBookFullscreen } from "./useBookFullscreen";
import { onHash } from "../detail/anchors";

const GAP = 80;
const SEG_SELECTOR = "h1, h2, h3, h4, p, li, blockquote";
export const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX"];
const roman = (i: number) => ROMAN[i] ?? String(i + 1);

/** Khối dữ kiện không viết bằng thẻ p / li: mỗi đoạn là phần tử ngoài cùng có chữ nằm trực tiếp bên trong. */
function textBlocks(root: Element): Element[] {
  return Array.from(root.children).flatMap((el) => {
    if (el.matches("svg, button, style, details:not([open]), .book-eyebrow")) return [];
    return Array.from(el.childNodes).some((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim()) ? [el] : textBlocks(el);
  });
}

/** Lời đọc của một khối: chip căn cứ đọc theo data-say, bỏ ký hiệu. */
function speechTextOf(el: Element): string {
  if (el.closest("[data-mute]")) return ""; // chương chưa luận: không đọc lời giới thiệu
  const clone = el.cloneNode(true) as Element;
  clone.querySelectorAll("[data-say]").forEach((c) => c.replaceWith(` (${c.getAttribute("data-say") ?? ""}) `));
  clone.querySelectorAll("[role=tooltip], [aria-hidden]").forEach((c) => c.remove());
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
  if (slot?.stacked) return <StackedReading {...props} />;
  return <SingleReading {...props} />;
}

function Prose({ text, done }: Pick<BookReaderProps, "text" | "done">) {
  return (
    <>
      <Markdown text={text} />
      {!done && text ? <span className="streaming-cursor" /> : null}
    </>
  );
}

/** Một chương trong trang nhiều chương xếp nối tiếp: thanh công cụ và tờ giấy là của BookPages bao ngoài. */
function StackedReading({ title, meta, text, done, actions }: BookReaderProps) {
  return (
    <>
      <header className="book-stack-head">
        <h2 className="book-title">{title}</h2>
        {actions}
      </header>
      {meta ? <div className="book-meta">{meta}</div> : null}
      <Prose text={text} done={done} />
    </>
  );
}

function SingleReading({ text, ...props }: BookReaderProps) {
  const slot = useBookSlot();
  const narrow = useMedia(BOOK_NARROW);
  const [open, setOpen] = useState(false);
  const [prefs] = useBookPrefs();
  const inner = <BookPages {...props}><Prose text={text} done={props.done} /></BookPages>;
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

export interface BookOutlineItem {
  id: string;
  title: string;
  /** Mục con trong mục lục (vd từng sao), trỏ tới id phần tử bên trong mục. */
  items?: { id: string; label: string }[];
}

interface TocEntry {
  el: Element;
  label: string;
  num?: string;
  /** Chương chứa mục này (trang nhiều chương). */
  chapter?: string;
  items?: BookOutlineItem["items"];
}

const chapterOf = (el?: Element | null) => el?.closest<HTMLElement>("[data-chapter]")?.dataset.chapter;

/** Khung sách: thanh công cụ + tờ giấy + mục lục. Nội dung là gì cũng được; mục lục lấy từ các tiêu đề, hoặc từ `outline`. */
export function BookPages({
  eyebrow,
  title,
  meta,
  done = true,
  actions,
  outline,
  onChapter,
  children,
}: Omit<BookReaderProps, "text" | "done"> & {
  done?: boolean;
  /** Mục lục cho sẵn (phụ lục): mỗi mục trỏ tới id của một khối trong nội dung. */
  outline?: BookOutlineItem[];
  /** Trang nhiều chương (các khối `data-chapter`): báo chương đang đọc khi cuộn. */
  onChapter?: (key: string) => void;
  children: ReactNode;
}) {
  const [prefs, setPrefs] = useBookPrefs();
  const speech = useSpeech(prefs.voice);
  const slot = useBookSlot()!;
  const paged = slot.screen && prefs.mode === "page";

  const sheetRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [page, setPage] = useState(0);
  const pageRef = useRef(0); // trang đích, đi trước `page` khi đang lật lùi
  const dropTurn = useRef<(() => void) | null>(null); // gỡ ngay hiệu ứng lật đang chạy
  const [cols, setCols] = useState(1);
  const [scrollPct, setScrollPct] = useState(0);
  const [toc, setToc] = useState<TocEntry[]>([]);
  const [current, setCurrent] = useState<{ entry?: Element; chapter?: string }>({});
  const [silent, setSilent] = useState(true); // chưa có chữ nào để đọc thành tiếng
  const segRef = useRef(0); // khối đang đọc
  const pickedRef = useRef<Element | null>(null); // khối vừa chọn ở mục lục / đang đọc thành tiếng: ưu tiên hơn khối đầu trang
  const rootRef = useRef<HTMLDivElement>(null);
  const { full, enter: enterFull, exit: exitFull } = useBookFullscreen(slot.active);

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

  const outlineRef = useRef(outline);
  outlineRef.current = outline;
  const segments = useCallback((): Element[] => {
    const c = contentRef.current;
    if (!c) return [];
    return outlineRef.current ? textBlocks(c) : Array.from(c.querySelectorAll(SEG_SELECTOR));
  }, []);

  const recount = useCallback(() => {
    const c = contentRef.current;
    if (!c?.clientWidth || !paged || !width) return;
    // Tiêu đề, nhãn không đứng trơ cuối cột khi nội dung của nó đã sang cột sau (Safari không hỗ trợ break-after: avoid).
    const segs = segments();
    const isLabel = (el?: Element): el is HTMLElement => !!el && !el.closest("header") && el.matches('h1, h2, h3, h4, .label-eyebrow, [style*="text-transform: uppercase"]');
    const colOf = (el: Element) => Math.floor((el.getBoundingClientRect().left - c.getBoundingClientRect().left + 4) / ((width + GAP) / perView));
    segs.forEach((el) => { if (isLabel(el)) el.style.breakBefore = ""; });
    for (let i = 0; i < segs.length; i++) {
      const label = segs[i];
      if (!isLabel(label)) continue;
      while (isLabel(segs[i + 1])) i++;
      if (segs[i + 1] && colOf(segs[i + 1]) > colOf(label)) label.style.breakBefore = "column";
    }
    const n = Math.max(1, Math.round((c.scrollWidth + GAP) / ((width + GAP) / perView)));
    setCols(n);
    pageRef.current = Math.min(pageRef.current, Math.ceil(n / perView) - 1);
    setPage(pageRef.current);
  }, [paged, width, perView, segments]);

  /** Trang chứa khối `el` (chế độ lật trang). */
  const pageOf = useCallback(
    (el: Element) => Math.floor((el.getBoundingClientRect().left - contentRef.current!.getBoundingClientRect().left + 4) / (width + GAP)),
    [width],
  );

  // Dựng mục lục từ nội dung đang hiện. Tiêu đề cấp cao nhất của mỗi chương được đánh số (data-num, vẽ bằng CSS ở màn rộng).
  const readToc = useCallback((): TocEntry[] => {
    const c = contentRef.current;
    if (!c) return [];
    if (outlineRef.current) {
      return outlineRef.current.flatMap((o, i) => {
        const el = document.getElementById(o.id);
        return el ? [{ el, label: o.title, num: roman(i), items: o.items }] : [];
      });
    }
    const heads = Array.from(c.querySelectorAll("h1, h2, h3, h4")).filter((el) => !el.closest("header"));
    const top = new Map<string | undefined, string>();
    for (const el of heads) {
      const k = chapterOf(el);
      if (!top.has(k) || el.tagName < top.get(k)!) top.set(k, el.tagName);
    }
    const count = new Map<string | undefined, number>();
    return heads.map((el) => {
      const chapter = chapterOf(el);
      const n = count.get(chapter) ?? 0;
      const num = el.tagName === top.get(chapter) ? roman(n) : undefined;
      if (num) { count.set(chapter, n + 1); el.setAttribute("data-num", num); } else el.removeAttribute("data-num");
      return { el, label: el.textContent?.trim() ?? "", num, chapter };
    });
  }, []);

  const onChapterRef = useRef(onChapter);
  onChapterRef.current = onChapter;
  /** Tìm khối đang đọc: khối đầu tiên của trang / màn hình hiện tại, và mục, chương chứa nó. */
  const locate = useCallback((entries: TocEntry[]) => {
    const c = contentRef.current;
    if (!c?.clientWidth || (paged && !width)) return;
    const segs = segments();
    if (!segs.length) return;
    const picked = pickedRef.current;
    let i = -1;
    if (paged && picked?.isConnected && pageOf(picked) === pageRef.current) i = segs.findIndex((s) => s === picked || s.contains(picked) || picked.contains(s));
    if (i < 0) i = segs.findIndex((el) => (paged ? pageOf(el) >= pageRef.current : el.getBoundingClientRect().bottom > 120));
    if (i < 0) i = segs.length - 1;
    segRef.current = i;
    const seg = segs[i];
    const before = entries.filter(({ el }) => el === seg || el.contains(seg) || el.compareDocumentPosition(seg) & Node.DOCUMENT_POSITION_FOLLOWING);
    const chapter = chapterOf(seg);
    const entry = (before.filter((e) => e.chapter === chapter).pop() ?? entries.find((e) => e.chapter === chapter))?.el;
    setCurrent((cur) => (cur.entry === entry && cur.chapter === chapter ? cur : { entry, chapter }));
    if (chapter) onChapterRef.current?.(chapter);
  }, [paged, width, pageOf, segments]);

  // Nội dung đổi (đang viết thêm, dữ kiện vừa tải xong, mở / đóng khối chi tiết): đếm lại trang, dựng lại mục lục.
  const refresh = useCallback(() => {
    recount();
    const entries = readToc();
    setToc(entries);
    setSilent(!segments().some((el) => !el.closest("[data-mute]")));
    locate(entries);
  }, [recount, readToc, segments, locate]);
  useLayoutEffect(() => {
    const c = contentRef.current;
    if (!c) return;
    refresh();
    let alive = true;
    void document.fonts?.ready.then(() => { if (alive) refresh(); });
    const mo = new MutationObserver(refresh);
    mo.observe(c, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["open", "hidden"] });
    const ro = new ResizeObserver(refresh);
    ro.observe(c);
    return () => { alive = false; mo.disconnect(); ro.disconnect(); };
  }, [refresh]);

  // Cuộn: tiến độ và mục đang đọc theo vị trí trên màn hình (nghe ở pha capture để nhận cả cuộn bên trong khung sách).
  useEffect(() => {
    if (paged) return;
    const onScroll = () => {
      const c = contentRef.current;
      if (!c?.clientWidth) return;
      const r = c.getBoundingClientRect();
      const total = r.height - window.innerHeight * 0.6;
      setScrollPct(total <= 0 ? 100 : Math.min(100, Math.max(0, Math.round((-r.top + window.innerHeight * 0.2) / total * 100))));
      locate(toc);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    return () => window.removeEventListener("scroll", onScroll, { capture: true });
  }, [paged, locate, toc]);
  useEffect(() => { if (paged) locate(toc); }, [page, paged, locate, toc]);

  // Đổi cỡ chữ, kiểu trang, bề rộng: chia trang lại nhưng vẫn ở đoạn đang đọc.
  useLayoutEffect(() => {
    const el = segments()[segRef.current];
    if (!el || !paged || !width || !contentRef.current?.clientWidth) return;
    dropTurn.current?.();
    pageRef.current = segRef.current ? Math.max(0, pageOf(el)) : 0;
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

  /** Đưa khối vào tầm nhìn: lật tới trang chứa nó, hoặc cuộn tới. */
  const reveal = (el: Element | null | undefined, block: ScrollLogicalPosition = "start") => {
    if (!el) return;
    if (paged && width) { pickedRef.current = el; turnTo(pageOf(el)); locate(toc); }
    else el.scrollIntoView({ block, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  // Link trong trang trỏ tới một khối (vd chọn sao ở menu) khi đang lật trang: lật tới trang chứa khối đó.
  const revealRef = useRef(reveal);
  revealRef.current = reveal;
  useEffect(() => {
    if (!paged) return;
    return onHash((id) => {
      const el = document.getElementById(id);
      if (el && contentRef.current?.contains(el)) revealRef.current(el);
    });
  }, [paged]);

  // Tô sáng đoạn đang đọc.
  const speechSegs = useRef<Element[]>([]);
  useEffect(() => {
    const el = speechSegs.current[speech.segment];
    if (!el) return;
    el.classList.add("book-reading");
    reveal(el, "center");
    return () => el.classList.remove("book-reading");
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
    speechSegs.current = segs;
    const idx = segs.findIndex((el) => (paged && width ? pageOf(el) >= page : el.getBoundingClientRect().bottom > 80));
    speech.play(segs.map(speechTextOf), Math.max(0, idx));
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

  // Mục lục (sidebar): chỉ các mục của bài (chương đang đọc), tô mục hiện tại. Bài luận trên màn hẹp không đánh số, như trang sách.
  const entries = toc.filter((t) => t.chapter === current.chapter);
  const sidebar = entries.length === 0 ? null : (
    <div className="book-toc-list">
      {entries.map((t, i) => (
        <Fragment key={i}>
          <BookTocItem active={t.el === current.entry} depth={t.num ? 0 : 1} onClick={() => reveal(t.el)}>
            {t.num && (outline || !slot.screen) ? <span className="book-toc-num">{t.num}</span> : null}
            {t.label}
          </BookTocItem>
          {t.items?.length ? (
            <div className="book-toc-nested">
              {t.items.map((it) => (
                <BookTocItem key={it.id} onClick={() => reveal(document.getElementById(it.id))}>{it.label}</BookTocItem>
              ))}
            </div>
          ) : null}
        </Fragment>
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
      {slot.screen ? <div className="book-pop-row">
        <span className="book-pop-label">Kiểu trang</span>
        <div className="book-seg" role="radiogroup" aria-label="Kiểu trang">
          <button type="button" role="radio" aria-checked={paged} data-active={paged} onClick={() => setPrefs({ mode: "page" })}>Lật trang</button>
          <button type="button" role="radio" aria-checked={!paged} data-active={!paged} onClick={() => setPrefs({ mode: "scroll" })}>Cuộn</button>
        </div>
      </div> : null}
    </>
  );
  const listen = (
    <>
      {speech.state === "idle" ? (
        <button type="button" className="book-bar-btn book-bar-play" disabled={!speech.hasVoice || silent} onClick={startListening} title={voiceNote ?? "Nghe từ chỗ đang đọc"}>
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

  // Màn rộng: thanh mảnh trên trang sách, đi theo khi cuộn: Aa (cỡ chữ / nền), Nghe (+ giọng), hành động của bài.
  const topbar = (
    <div className="book-bar">
      <BookPopover label="Aa" ariaLabel="Cỡ chữ, nền">{settings}</BookPopover>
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
      style={{ ["--book-size" as string]: `${fontSize}px`, ["--book-zoom" as string]: fontSize / 16 }}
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
          onScroll={(e) => {
            // Trình duyệt tự cuộn khung lật trang (link tới một khối, phím Tab, tìm trong trang): đổi thành lật tới trang đó.
            const vp = e.currentTarget;
            if (!paged || e.target !== vp || (!vp.scrollLeft && !vp.scrollTop)) return;
            const d = Math.ceil((vp.scrollLeft - 4) / (width + GAP));
            vp.scrollTo(0, 0);
            if (d > 0) turnTo(page + d);
          }}
          onClick={(e) => {
            // Màn hẹp: chạm mép trái / phải để lật, trừ khi chạm vào chip căn cứ, link hay đang bôi chữ.
            if (!paged || (e.target as Element).closest("a, button, summary, [tabindex='0'][role], .ann-chip") || window.getSelection()?.toString()) return;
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
            className={slot.screen ? "book-content" : "book-content book-flow"}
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
            {children}
          </div>
        </div>
      </div>

      {slot.screen ? <div className="book-footer">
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
      </div> : null}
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
