"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  BirthInput,
  TIME_BRANCHES,
  computeAstrolabe,
  loadCharts,
  deleteChart,
  SavedChart,
} from "@/lib/iztro-service";
import { storyFacts } from "@/lib/story-facts";
import { clearJournal } from "@/lib/local-store";
import { deleteChart as deleteDbChart, hideChart as hideDbChart, type ChartRow } from "@/lib/actions/chart";
import { AppNav } from "./nav/AppNav";
import { BirthForm } from "./landing/BirthForm";
import { chartable, EMPTY_DRAFT, readDraft } from "./landing/birth-draft";
import { LandingIntro } from "./landing/LandingIntro";
import { LandingNav } from "./landing/LandingNav";
import { LandingSections } from "./landing/LandingSections";
import { Volumes } from "./story/Volumes";
import type { FeatureKey } from "./nav/features";
import { ChartGrid, MienLegend, PalaceReading } from "./landing/LiveChart";
import { Skel, SkelRegion } from "./skeleton/Skel";

// Gợi ý theo từng trình duyệt: số lá số lần trước, để skeleton có đúng số hàng (không nhảy layout).
const COUNT_KEY = "tuvi:db-chart-count";
function lastChartCount(): number {
  try {
    const n = Number(localStorage.getItem(COUNT_KEY));
    return Number.isFinite(n) && n > 0 ? Math.min(Math.floor(n), 8) : 1;
  } catch {
    return 1;
  }
}

// Lá số hiện khi khách chưa nhập gì, luôn ghi rõ là ví dụ.
const EXAMPLE: BirthInput = { name: "Ví dụ", gender: "male", calendar: "solar", date: "1995-8-16", timeIndex: 2 };

interface OnboardProps {
  /** Receive validated input. Parent decides where to persist (DB / localStorage) + nav. */
  onSubmit: (input: BirthInput) => void;
  /** Mở một lá số đã lưu trong trình duyệt. */
  onPickLocal: () => void;
  /** Lá số trong tài khoản; null = đang tải. */
  dbCharts?: ChartRow[] | null;
  /** Danh sách trong tài khoản tải không được. */
  listFailed?: boolean;
  onRetryList?: () => void;
  /** Gọi sau khi xoá lá số DB xong (để cha cập nhật danh sách). */
  onDbDeleted?: (id: string) => void;
  signedIn?: boolean;
  /** Trang giới thiệu ở /story. Không có thì là danh sách hồ sơ ở /dashboard. */
  landing?: boolean;
  /** Disable submit while server action runs. */
  submitting?: boolean;
  /** Đổi giá trị để đọc lại lá số trong trình duyệt (sau khi đưa vào tài khoản). */
  localVersion?: number;
}

export function OnboardScreen({ onSubmit, onPickLocal, dbCharts, listFailed, onRetryList, onDbDeleted, signedIn, landing, submitting, localVersion }: OnboardProps) {
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [picked, setPicked] = useState("Mệnh");
  const [savedCharts, setSavedCharts] = useState<SavedChart[]>([]);
  const [showForm, setShowForm] = useState(false);
  const makerRef = useRef<HTMLDivElement>(null);
  const [skelRows] = useState(lastChartCount);

  useEffect(() => { setSavedCharts(loadCharts()); }, [localVersion]);
  useEffect(() => {
    if (!dbCharts) return;
    try { localStorage.setItem(COUNT_KEY, String(dbCharts.length)); } catch { /* bỏ qua */ }
  }, [dbCharts]);

  // Lá số trên trang theo sát form. Đang gõ dở thì giữ lá số hợp lệ gần nhất.
  const { input, errors } = readDraft(draft);
  const typed = chartable(errors) ? JSON.stringify({ ...input, name: "", birthPlace: undefined }) : null;
  const lastTyped = useRef<string | null>(null);
  if (typed) lastTyped.current = typed;
  const chartKey = typed ?? lastTyped.current ?? "example";
  const example = chartKey === "example";
  const birth = useMemo<BirthInput>(() => (example ? EXAMPLE : JSON.parse(chartKey)), [chartKey, example]);
  const astrolabe = useMemo(() => computeAstrolabe(birth), [birth]);
  const facts = useMemo(() => storyFacts(astrolabe, birth), [astrolabe, birth]);
  const [volume, setVolume] = useState<FeatureKey>("tuvi");

  function scrollTo(el: Element | null | undefined) {
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el?.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
  }
  function startForm() {
    scrollTo(makerRef.current?.querySelector("form"));
    makerRef.current?.querySelector<HTMLElement>("input")?.focus({ preventScroll: true });
  }
  useEffect(() => { if (showForm) startForm(); }, [showForm]);

  // Một cửa sổ ba khung: ngày sinh, lá số, lời đọc của cung đang chọn.
  const maker = (
    <div className="home-window" ref={makerRef}>
      <div className="home-window-bar">
        <span className="ph-no-capture">{example ? "Lá số ví dụ: nam, 16/8/1995, giờ Dần" : "Lá số theo ngày giờ bạn nhập"}</span>
        <MienLegend />
      </div>
      <BirthForm draft={draft} onChange={setDraft} onSubmit={onSubmit} signedIn={signedIn} submitting={submitting} />
      <ChartGrid astrolabe={astrolabe} chartKey={chartKey} example={example} picked={picked} onPick={setPicked} />
      <div className="home-reading ph-no-capture" aria-live="polite">
        <PalaceReading key={picked} astrolabe={astrolabe} palaceName={picked} />
      </div>
    </div>
  );

  const localList = savedCharts.length > 0 && (
    <section className="home-list">
      <h2>{signedIn ? "Đang chờ đưa vào tài khoản" : "Đã lưu trong trình duyệt này"}</h2>
      {savedCharts.map((c) => (
        <Row
          key={c.id}
          input={c.input}
          name={c.input.name}
          open={<button type="button" onClick={onPickLocal}>{c.input.name}</button>}
          onRemove={async () => { deleteChart(c.id); return null; }}
          onRemoved={() => setSavedCharts(loadCharts())}
        />
      ))}
    </section>
  );

  if (landing) {
    return (
      <div className="home land">
        <LandingNav onStart={startForm} signedIn={signedIn} />
        <main>
          <LandingIntro>
            <div className="land-stage" ref={makerRef}>
              <BirthForm bar draft={draft} onChange={setDraft} onSubmit={() => scrollTo(document.getElementById("cau-chuyen"))} />
              <p className="land-sample" aria-live="polite">
                <span>{example ? "Đang kể bằng ngày sinh ví dụ: nam, 16/8/1995, giờ Dần" : "Đang kể bằng ngày sinh của bạn"}</span>
                <span>Tính ngay trong trình duyệt, chưa cần tài khoản</span>
              </p>
              <Volumes facts={facts} open={volume} onOpen={setVolume} />
            </div>
          </LandingIntro>
          {localList && <div className="home-section">{localList}</div>}
          <LandingSections
            birth={birth} astrolabe={astrolabe} facts={facts} chartKey={chartKey} example={example} picked={picked} onPick={setPicked} onStart={startForm}
            onVolume={(key) => { setVolume(key); scrollTo(makerRef.current); }}
            name={draft.name} onName={(name) => setDraft({ ...draft, name })} onSave={() => onSubmit(input)} signedIn={signedIn} submitting={submitting}
          />
        </main>
      </div>
    );
  }

  const empty = !listFailed && dbCharts?.length === 0 && savedCharts.length === 0;
  return (
    <div className="home">
      <AppNav />
      <main className="home-account">
        <div className="home-account-head">
          <h1>{empty ? "Hồ sơ đầu tiên của bạn" : "Hồ sơ của bạn"}</h1>
          {!empty && dbCharts && (
            <button type="button" className="home-cta t-press" aria-expanded={showForm} onClick={() => setShowForm(!showForm)}>
              {showForm ? "Đóng" : "Tạo hồ sơ mới"}
            </button>
          )}
        </div>
        {(empty || showForm) && maker}

        {listFailed && (
          <div className="home-failed" role="alert">
            <p>Chưa tải được danh sách hồ sơ. Hồ sơ của bạn vẫn còn trong tài khoản.</p>
            <button type="button" className="home-cta t-press" onClick={onRetryList}>Tải lại danh sách</button>
          </div>
        )}

        {!dbCharts && !listFailed && (
          <SkelRegion label="Đang tải danh sách hồ sơ">
            {Array.from({ length: skelRows }, (_, i) => <div key={i} className="home-row"><Skel w="min(60%, 260px)" h={20} /></div>)}
          </SkelRegion>
        )}

        {dbCharts && dbCharts.length > 0 && (
          <section className="home-list" aria-label="Hồ sơ trong tài khoản">
            {dbCharts.map((c) => {
              const name = c.name || c.input.name;
              return (
                <Row
                  key={c.id}
                  input={c.input}
                  name={name}
                  open={<Link href={`/dashboard/chart/${c.id}/tong-quan`}>{name}</Link>}
                  onHide={async () => { const r = await hideDbChart(c.id); return "error" in r ? r.error : null; }}
                  onRemove={async () => (await deleteDbChart(c.id))?.error ?? null}
                  onRemoved={() => { clearJournal(c.id); onDbDeleted?.(c.id); }}
                />
              );
            })}
          </section>
        )}
        {localList}
      </main>
    </div>
  );
}

/** Một dòng lá số. Ẩn hoặc xoá xong thì dòng mờ đi rồi khép lại (Transitions.dev 48). */
function Row({ input, name, open, onHide, onRemove, onRemoved }: {
  input: BirthInput;
  name: string;
  open: React.ReactNode;
  /** Trả về câu báo lỗi, hoặc null khi xong. */
  onHide?: () => Promise<string | null>;
  onRemove: () => Promise<string | null>;
  onRemoved: () => void;
}) {
  const [closed, setClosed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(question: string, task: () => Promise<string | null>) {
    if (closed || !confirm(question)) return;
    // Khép dòng xong mới gọi máy chủ: trang được dựng lại ngay khi máy chủ trả lời, hiệu ứng sẽ bị cắt ngang.
    setClosed(true);
    await new Promise((r) => setTimeout(r, 400)); // --rows-exit + --rows-collapse, thêm một nhịp
    const failed = await task().catch(() => "Chưa thực hiện được. Bạn có thể thử lại sau ít phút.");
    setError(failed);
    if (failed) setClosed(false);
    else onRemoved();
  }

  const [y, m, d] = input.date.split("-");
  return (
    <div className="t-row" data-state={closed ? "closed" : "open"}>
      <div className="t-row-clip">
        <div className="t-row-inner home-row">
          <div className="home-row-main">
            {open}
            <span>
              {Number(d)}/{Number(m)}/{y} {input.calendar === "solar" ? "dương lịch" : "âm lịch"}, giờ {TIME_BRANCHES[input.timeIndex]?.label}, {input.gender === "male" ? "nam" : "nữ"}
            </span>
            {error && <span className="home-error" role="alert">{error}</span>}
          </div>
          {onHide && (
            <button type="button" className="home-row-act" aria-label={`Ẩn hồ sơ ${name}`} disabled={closed}
              onClick={() => run(`Ẩn hồ sơ "${name}"? Hồ sơ biến mất khỏi danh sách và link chia sẻ, dữ liệu vẫn giữ.`, onHide)}>Ẩn</button>
          )}
          <button type="button" className="home-row-act" aria-label={`Xoá hồ sơ ${name}`} disabled={closed}
            onClick={() => run(`Xoá hồ sơ "${name}"? Không khôi phục được.`, onRemove)}>Xoá</button>
        </div>
      </div>
    </div>
  );
}
