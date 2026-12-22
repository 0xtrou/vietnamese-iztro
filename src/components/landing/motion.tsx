"use client";

import { useEffect, useLayoutEffect, useRef, type HTMLAttributes, type KeyboardEvent, type ReactNode } from "react";

/** Transitions.dev 18 (texts reveal). Đổi `key` để chạy lại: phần tử mới bắt đầu từ trạng thái ẩn. */
export function Reveal({ className = "", ...rest }: HTMLAttributes<HTMLDivElement>) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current!;
    void el.offsetHeight;
    el.classList.add("is-shown");
  }, []);
  return <div ref={ref} className={`t-stagger ${className}`} {...rest} />;
}

/** Transitions.dev 16 (tabs sliding), thêm phím mũi tên cho đúng mẫu tablist. */
export function SlidingTabs<T extends string>({ id, label, items, value, onChange, className = "" }: {
  id: string;
  label: string;
  items: { value: T; label: ReactNode }[];
  value: T;
  onChange: (v: T) => void;
  className?: string;
}) {
  const bar = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLSpanElement>(null);
  const placed = useRef(false);

  useEffect(() => {
    const move = (animate: boolean) => {
      const tab = bar.current?.querySelector<HTMLElement>('[aria-selected="true"]');
      const p = pill.current;
      if (!tab || !p) return;
      if (!animate) p.style.transition = "none";
      p.style.transform = `translateX(${tab.offsetLeft}px)`;
      p.style.width = `${tab.offsetWidth}px`;
      if (!animate) { void p.offsetWidth; p.style.transition = ""; }
    };
    move(placed.current);
    placed.current = true;
    // Font tải xong hoặc đổi cỡ màn hình: đặt lại vị trí, không chạy hiệu ứng.
    const ro = new ResizeObserver(() => move(false));
    ro.observe(bar.current!);
    return () => ro.disconnect();
  }, [value, items.length]);

  function onKeyDown(e: KeyboardEvent) {
    const i = items.findIndex((t) => t.value === value);
    const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: items.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const to = (next + items.length) % items.length;
    onChange(items[to].value);
    bar.current?.querySelectorAll<HTMLElement>('[role="tab"]')[to].focus();
  }

  return (
    <div ref={bar} className={`t-tabs ${className}`} role="tablist" aria-label={label} onKeyDown={onKeyDown}>
      <span ref={pill} className="t-tabs-pill" aria-hidden="true" />
      {items.map((t) => (
        <button
          key={t.value}
          type="button"
          className="t-tab"
          role="tab"
          aria-selected={t.value === value}
          aria-controls={`${id}-panel`}
          tabIndex={t.value === value ? 0 : -1}
          onClick={() => onChange(t.value)}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
