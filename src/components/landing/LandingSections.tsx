"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { IconChevronDown } from "@/components/nav/icons";
import { LAYER_NAME } from "@/components/nav/lens-labels";
import { Skel } from "@/components/skeleton/Skel";
import { DEFAULT_CHART_OPTIONS, resolvePeriod, type Astrolabe } from "@/lib/iztro-service";
import { useKnowledge } from "@/lib/knowledge-context";
import { OPTION_DEFS } from "@/components/chart-settings/ChartInfoSettings";
import { PalaceReading } from "./LiveChart";
import { Reveal, SlidingTabs } from "./motion";

interface Props {
  astrolabe: Astrolabe;
  chartKey: string;
  example: boolean;
  picked: string;
  onPick: (palace: string) => void;
  onStart: () => void;
}

export function LandingSections(props: Props) {
  return (
    <>
      <TwoWays />
      <BookSample {...props} />
      <Decades key={props.chartKey} {...props} />
      <Conventions />
      <Forer />
      <YourData />
      <Questions onStart={props.onStart} />
    </>
  );
}

const PAIRS = [
  ["Cung này tốt cho sự nghiệp.", "Cung Quan Lộc cho thấy một người làm việc ra sao và đứng vai gì giữa xã hội."],
  ["Sao này gặp Hóa Kỵ là xấu.", "Hóa Kỵ làm chủ đề của sao bị nén lại. Người ta thường bám chặt hoặc sợ mất đúng ở chỗ đó."],
  ["Bạn là người đa cảm.", "Người mang cấu trúc này thường nhạy với cảm xúc của người khác."],
];

function TwoWays() {
  return (
    <section className="home-section home-ways">
      <h2>Cùng một ô trên lá số, hai cách nói</h2>
      <table>
        <thead><tr><th scope="col">Lời phán thường gặp</th><th scope="col">Cách viết ở đây</th></tr></thead>
        <tbody>{PAIRS.map(([verdict, ours]) => <tr key={verdict}><td>{verdict}</td><td>{ours}</td></tr>)}</tbody>
      </table>
    </section>
  );
}

const LAYERS = { truyenthong: "domain", tamly: "psychological", tamlinh: "spiritual" } as const;
type Layer = keyof typeof LAYERS;

function BookSample({ astrolabe, picked, onPick }: Props) {
  const { index, status } = useKnowledge();
  const [layer, setLayer] = useState<Layer>("tamly");
  const text = index?.palaceByName.get(picked)?.[LAYERS[layer]];
  return (
    <section className="home-section">
      <div className="home-head">
        <h2>Một cung, ba cách đọc</h2>
        <p>Đoạn chữ dưới đây có sẵn trong kho tri thức của ứng dụng. Khi đã lưu lá số, bạn có thể mở bài luận giải sâu cho từng cung và đọc như một cuốn sách.</p>
      </div>
      <div className="home-book ph-no-capture">
        <div className="home-page">
          <label className="home-pick">
            <span>Cung đang mở</span>
            <select className="select" value={picked} onChange={(e) => onPick(e.target.value)}>
              {astrolabe.palaces.map((p) => <option key={p.name}>{p.name}</option>)}
            </select>
          </label>
          <PalaceReading key={picked} astrolabe={astrolabe} palaceName={picked} />
        </div>
        <div className="home-page">
          <SlidingTabs
            id="layer"
            label="Cách đọc"
            items={(Object.keys(LAYERS) as Layer[]).map((l) => ({ value: l, label: LAYER_NAME[l] }))}
            value={layer}
            onChange={setLayer}
          />
          <div id="layer-panel" role="tabpanel" aria-label={LAYER_NAME[layer]} tabIndex={0}>
            <Reveal key={`${picked}${layer}`}>
              <p className="t-stagger-line home-passage">
                {text ?? (status === "error" ? "Chưa tải được đoạn đọc này. Bạn có thể tải lại trang." : <Skel w="100%" h={120} />)}
              </p>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Tám Đại hạn đầu của đúng lá số đang hiện ở đầu trang. */
function Decades({ astrolabe, example }: Props) {
  const { index } = useKnowledge();
  const decades = useMemo(
    () => astrolabe.palaces
      .map((p) => ({ name: p.name, range: p.decadal.range as [number, number] }))
      .sort((a, b) => a.range[0] - b.range[0])
      .slice(0, 8),
    [astrolabe],
  );
  const current = useMemo(() => {
    const start = resolvePeriod(astrolabe, "decadal", new Date()).ageRange?.[0];
    return decades.find((d) => d.range[0] === start)?.name;
  }, [astrolabe, decades]);
  const [picked, setPicked] = useState(current ?? decades[0].name);
  const { range } = decades.find((d) => d.name === picked)!;
  return (
    // theme-dark: dải này luôn tối, ở cả hai giao diện.
    <section className="home-band theme-dark ph-no-capture">
      <div className="home-section">
        <div className="home-head">
          <h2>Mười năm một chặng</h2>
          <p>Mỗi Đại hạn dài mười năm và đóng ở một cung. Lĩnh vực của cung ấy là chủ đề nổi lên trong chặng đó.</p>
        </div>
        <div className="home-decades">
          <SlidingTabs
            id="decade"
            label="Các Đại hạn"
            items={decades.map((d) => ({ value: d.name, label: <><b>{d.range[0]} đến {d.range[1]}</b><span>{d.name}</span></> }))}
            value={picked}
            onChange={setPicked}
          />
        </div>
        <div id="decade-panel" role="tabpanel" aria-label={`Đại hạn ${range[0]} đến ${range[1]} tuổi`} tabIndex={0}>
          <Reveal key={picked}>
            <p className="t-stagger-line home-decade-title">
              Từ {range[0]} đến {range[1]} tuổi, Đại hạn đóng ở cung {picked}.
            </p>
            <p className="t-stagger-line t-stagger-line--2">
              {index?.palaceByName.get(picked)?.essence}
              {picked === current && (example ? " Lá số ví dụ đang ở chặng này." : " Lá số bạn nhập đang ở chặng này.")}
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function Conventions() {
  return (
    <section className="home-section home-split">
      <div className="home-head">
        <h2>Bạn chọn được quy ước tính</h2>
        <p>Cách tính lá số có năm chỗ phải chọn quy ước. Ứng dụng đặt sẵn một cách, và bạn đổi được ở từng lá số.</p>
        <p>
          Lõi tính là thư viện mở <a href="https://github.com/SylarLong/iztro" target="_blank" rel="noopener noreferrer">iztro</a>.{" "}
          <a href="https://github.com/0xtrou/vietnamese-iztro" target="_blank" rel="noopener noreferrer">Mã nguồn của ứng dụng</a> cũng mở, theo giấy phép MIT.
        </p>
      </div>
      <dl className="home-rows">
        {OPTION_DEFS.map((o) => {
          const preset = o.choices.find((c) => c.value === DEFAULT_CHART_OPTIONS[o.key]);
          return (
            <div key={o.key}>
              <dt>{o.label}</dt>
              <dd>{preset?.label}<span>Cách khác: {o.choices.filter((c) => c !== preset).map((c) => c.label).join(", ")}</span></dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}

function Forer() {
  return (
    <section className="home-forer">
      <div className="home-section">
        <h2>Một câu gần như ai cũng thấy đúng</h2>
        <blockquote>Bạn cần được người khác quý mến, nhưng lại hay tự trách mình.</blockquote>
        <p>
          Năm 1948, nhà tâm lý Bertram Forer đưa cho cả lớp cùng một bản mô tả gồm những câu như vậy. Sinh viên chấm độ đúng trung bình 4,26 trên 5.
          Khi đọc lá số, chỉ nên giữ lại câu nào bạn tìm được bằng chứng trong đời mình.
        </p>
        <Link href="/science">Bốn nguyên tắc đọc tỉnh táo</Link>
      </div>
    </section>
  );
}

const DATA = [
  ["Riêng tư từ đầu", "Lá số mới chỉ mình bạn xem được. Khi bạn bật Công khai, người có đường dẫn mới mở được."],
  ["Sửa nhầm vẫn lấy lại được", "Mỗi lần sửa lá số là một phiên bản. Bạn có thể khôi phục phiên bản cũ."],
  ["Không có mật khẩu", "Đăng nhập bằng passkey, mã gửi qua email hoặc Google."],
  ["Nối với Claude", "Trợ lý bạn nối vào có thể đọc và sửa lá số, không có quyền xoá. Bạn bật hoặc tắt riêng từng lá số."],
];

function YourData() {
  return (
    <section className="home-section home-data">
      <h2>Lá số là của bạn</h2>
      <dl>{DATA.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
    </section>
  );
}

const QUESTIONS: [string, ReactNode][] = [
  ["Tôi không nhớ rõ giờ sinh", "Ứng dụng cần giờ sinh để an sao. Nếu chỉ nhớ khoảng, bạn có thể đổi qua lại hai giờ kề nhau ở lá số đầu trang và xem cung nào thay đổi."],
  ["Tôi chỉ biết ngày âm lịch", "Ô Loại lịch có mục Âm lịch. Người sinh tháng nhuận đánh dấu thêm ở ô hiện ra bên dưới."],
  ["Ngày sinh của tôi đi đâu", <>Lá số ở trang này được tính ngay trong trình duyệt. Thông tin sinh chỉ lên máy chủ khi bạn đăng nhập và lưu. <Link href="/privacy">Chính sách bảo mật</Link></>],
  ["Lá số có nói trước tương lai không", "Không. Bài đọc nói về khuynh hướng, thói quen và lựa chọn. Ứng dụng không đoán sự kiện, tuổi thọ hay bệnh tật."],
  ["Có mất tiền không", "Hiện ứng dụng chưa có phần thanh toán. Bài luận giải sâu có giới hạn số lần tạo mới theo giờ và theo ngày."],
];

function Questions({ onStart }: { onStart: () => void }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="home-section home-split">
      <div className="home-head">
        <h2>Trước khi nhập ngày sinh</h2>
        <button type="button" className="home-cta t-press" onClick={onStart}>Nhập ngày giờ sinh</button>
      </div>
      <div className="home-questions">
        {QUESTIONS.map(([q, a], i) => (
          <div key={q} className="t-acc" data-open={open === i}>
            <h3>
              <button type="button" className="t-acc-head" aria-expanded={open === i} aria-controls={`q-${i}`} onClick={() => setOpen(open === i ? null : i)}>
                {q}
                <span className="t-acc-chevron"><IconChevronDown size={18} /></span>
              </button>
            </h3>
            <div id={`q-${i}`} className="t-acc-panel">
              <div className="t-acc-panel-inner"><p>{a}</p></div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
