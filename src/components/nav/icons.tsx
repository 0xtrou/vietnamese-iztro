import type { CSSProperties } from "react";
import { withBase } from "@/lib/base-path";

interface P { size?: number; style?: CSSProperties }
const base = (size: number) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  style: { flexShrink: 0 } as CSSProperties,
});

export const IconChevronDown = ({ size = 14 }: P) => <svg {...base(size)}><path d="M6 9l6 6 6-6" /></svg>;
export const IconClose = ({ size = 16 }: P) => <svg {...base(size)}><path d="M6 6l12 12M18 6L6 18" /></svg>;
export const IconPlus = ({ size = 16 }: P) => <svg {...base(size)}><path d="M12 5v14M5 12h14" /></svg>;
export const IconLens = ({ size = 16 }: P) => <svg {...base(size)}><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="4" /></svg>;
export const IconSliders = ({ size = 18 }: P) => (
  <svg {...base(size)}><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0" /><circle cx="16" cy="6" r="2" /><circle cx="10" cy="12" r="2" /><circle cx="18" cy="18" r="2" /></svg>
);
export const IconSun = ({ size = 18 }: P) => (
  <svg {...base(size)}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5" /></svg>
);
export const IconMoon = ({ size = 18 }: P) => <svg {...base(size)}><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z" /></svg>;
export const IconAuto = ({ size = 18 }: P) => (
  <svg {...base(size)}><circle cx="12" cy="12" r="9" /><path d="M12 3v18" /><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" stroke="none" /></svg>
);
export const IconMap = ({ size = 22 }: P) => <svg {...base(size)}><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" /><path d="M9 4v14M15 6v14" /></svg>;
export const IconList = ({ size = 22 }: P) => <svg {...base(size)}><path d="M4 5h16M4 10h16M4 15h10M4 20h7" /></svg>;
export const IconScale = ({ size = 22 }: P) => <svg {...base(size)}><path d="M12 3v18M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z" /></svg>;
export const IconLock = ({ size = 16 }: P) => <svg {...base(size)}><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>;
export const IconPlug = ({ size = 22 }: P) => <svg {...base(size)}><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" /><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" /></svg>;
export const IconInfo = ({ size = 22 }: P) => <svg {...base(size)}><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7.5h.01" /></svg>;
export const IconUser = ({ size = 18 }: P) => <svg {...base(size)}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>;
// Bộ môn
export const IconHome = ({ size = 18 }: P) => <svg {...base(size)}><path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z" /></svg>;
export const IconShare = ({ size = 18 }: P) => <svg {...base(size)}><path d="M12 15V4M8 7.5L12 4l4 3.5M5 12v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7" /></svg>;
export const IconTuVi = ({ size = 18 }: P) => <svg {...base(size)}><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M8 3v18M16 3v18M3 8h18M3 16h18M12 3v5M12 16v5M3 12h5M16 12h5" /></svg>;
export const IconCouple = ({ size = 18 }: P) => <svg {...base(size)}><circle cx="8" cy="8" r="3.5" /><circle cx="16.5" cy="9" r="3" /><path d="M2 20a6 6 0 0 1 12 0M15.5 15.2A5.2 5.2 0 0 1 22 20" /></svg>;
export const IconZodiac = ({ size = 18 }: P) => <svg {...base(size)}><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="4.5" /><path d="M12 3v4.5M12 16.5V21M3 12h4.5M16.5 12H21" /></svg>;
export const IconNumber = ({ size = 18 }: P) => <svg {...base(size)}><path d="M9 4L7 20M17 4l-2 16M4 9h16M3.5 15h16" /></svg>;
// Mục trong menu con
export const IconBook = ({ size = 18 }: P) => <svg {...base(size)}><path d="M12 6c-2-1.5-5-2-9-2v14c4 0 7 .5 9 2 2-1.5 5-2 9-2V4c-4 0-7 .5-9 2zM12 6v14" /></svg>;
export const IconFrame = ({ size = 18 }: P) => <svg {...base(size)}><rect x="4" y="4" width="16" height="16" rx="2" /><rect x="9" y="9" width="6" height="6" /></svg>;
export const IconStar = ({ size = 18 }: P) => <svg {...base(size)}><path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z" /></svg>;
export const IconClock = ({ size = 18 }: P) => <svg {...base(size)}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" /></svg>;
export const IconPen = ({ size = 18 }: P) => <svg {...base(size)}><path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19zM14 7l3 3" /></svg>;
export const IconBack = ({ size = 18 }: P) => <svg {...base(size)}><path d="M15 6l-6 6 6 6" /></svg>;
/** Logo chính thức của app (public/logo.svg — cùng bộ với favicon, icon PWA). */
export const IconLogo = ({ size = 32 }: P) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={withBase("/logo.svg")} width={size} height={size} alt="" aria-hidden="true" style={{ flexShrink: 0, borderRadius: Math.round(size * 0.22), display: "block" }} />
);
