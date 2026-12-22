"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { setBirthMoment } from "@/lib/actions/chart";
import { PROVINCES, parseBirthMoment, type BirthMoment } from "@/lib/birth-moment";
import { TIME_BRANCHES, type BirthInput } from "@/lib/iztro-service";
import { birthTimeIndex } from "@/lib/birth-validate";
import { SpinBtn } from "@/components/agent/agent-ui";

/** 7 → "GMT+7", 7,1083 → "GMT+7:06". */
export function gmt(offset: number): string {
  const minutes = Math.floor(Math.abs(offset) * 60);
  return `GMT${offset < 0 ? "-" : "+"}${Math.floor(minutes / 60)}${minutes % 60 ? `:${String(minutes % 60).padStart(2, "0")}` : ""}`;
}

const OTHER = "khac";
const num = (s: string) => (s.trim() ? Number(s.replace(",", ".")) : NaN);

/** Giờ đồng hồ và nơi sinh. Chỉ Hoàng Đạo dùng; lá số Tử Vi và luận giải đã lưu giữ nguyên. */
export function MomentForm({ chartId, input, offset }: { chartId: string; input: BirthInput; offset: number }) {
  const saved = input.moment;
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [clock, setClock] = useState(saved?.clock ?? "");
  const [province, setProvince] = useState(() => {
    if (saved) return saved.offset === undefined && PROVINCES.some(([n]) => n === saved.place) ? saved.place : OTHER;
    return PROVINCES.find(([n]) => input.birthPlace?.includes(n))?.[0] ?? "";
  });
  const abroad = saved?.offset !== undefined ? saved : undefined;
  const [far, setFar] = useState({ place: abroad?.place ?? "", lat: String(abroad?.lat ?? ""), lon: String(abroad?.lon ?? ""), offset: String(abroad?.offset ?? "") });
  const index = birthTimeIndex(clock);
  const another = index >= 0 && index !== input.timeIndex;

  function save(next: BirthMoment | null) {
    setError(null);
    start(async () => {
      try {
        const res = await setBirthMoment(chartId, next);
        if ("error" in res) setError(res.error);
        else router.refresh();
      } catch { setError("Chưa lưu được giờ sinh. Bạn có thể thử lại sau ít phút."); }
    });
  }
  function submit(e: React.FormEvent) {
    e.preventDefault();
    const home = PROVINCES.find(([n]) => n === province);
    if (!province) return setError("Cần chọn nơi sinh");
    if (!home && Number.isNaN(num(far.offset))) return setError("Cần nhập múi giờ lúc sinh, ví dụ 9 với Tokyo");
    const next = parseBirthMoment(home
      ? { clock, place: home[0], lat: home[1], lon: home[2] }
      : { clock, place: far.place, lat: num(far.lat), lon: num(far.lon), offset: num(far.offset) });
    if (typeof next === "string") setError(next);
    else save(next);
  }
  const field = (key: keyof typeof far, label: string, hint: string) => (
    <label><span>{label}</span><input className="input" value={far[key]} placeholder={hint} inputMode={key === "place" ? undefined : "text"} onChange={(e) => setFar({ ...far, [key]: e.target.value })} /></label>
  );

  return (
    <section id="gio-sinh" className="cx-section">
      <div className="cx-read">
        <div>
          <h2>Giờ và nơi sinh</h2>
          <p className="cx-dim">Cung Mọc và mười hai nhà cần giờ trên đồng hồ và nơi sinh. Lá số Tử Vi vẫn theo khung giờ trong hồ sơ, luận giải đã lưu giữ nguyên.</p>
        </div>
        <form className="bm-form" onSubmit={submit}>
          <label><span>Giờ sinh</span><input className="input" type="time" required value={clock} onChange={(e) => setClock(e.target.value)} /></label>
          <label>
            <span>Nơi sinh</span>
            <select className="select" required value={province} onChange={(e) => setProvince(e.target.value)}>
              <option value="" disabled>Chọn tỉnh thành</option>
              {PROVINCES.map(([n]) => <option key={n} value={n}>{n}</option>)}
              <option value={OTHER}>Nơi khác</option>
            </select>
          </label>
          {province === OTHER && <>
            {field("place", "Tên nơi sinh", "Tokyo")}
            {field("offset", "Múi giờ lúc sinh, so với GMT", "9")}
            {field("lat", "Vĩ độ, phía nam là số âm", "35.68")}
            {field("lon", "Kinh độ, phía tây là số âm", "139.69")}
          </>}
          {another && (
            <p className="cx-dim">
              Hồ sơ đang ghi giờ {TIME_BRANCHES[input.timeIndex].label}, còn {clock} thuộc giờ {TIME_BRANCHES[index].label}. Nếu khung giờ trong hồ sơ chưa đúng, sửa ở trang <Link href={`/dashboard/chart/${chartId}/thong-tin`}>Thông tin hồ sơ</Link>.
            </p>
          )}
          <div>
            <SpinBtn type="submit" className="btn btn-accent" loading={pending}>{pending ? "Đang lưu…" : "Lưu và tính lại"}</SpinBtn>
            {saved && <button type="button" className="btn btn-ghost" disabled={pending} onClick={() => save(null)}>Bỏ giờ này</button>}
          </div>
          <p role="status" className={error ? "bm-err" : "cx-dim"}>{error ?? (saved ? `Đang dùng ${saved.clock} ở ${saved.place}, đồng hồ lúc ấy theo ${gmt(offset)}.` : "")}</p>
        </form>
      </div>
    </section>
  );
}
