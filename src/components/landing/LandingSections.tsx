"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { IconChevronDown, IconLock, IconUser } from "@/components/nav/icons";
import { LAYER_NAME } from "@/components/nav/lens-labels";
import { Skel } from "@/components/skeleton/Skel";
import { DEFAULT_CHART_OPTIONS, resolvePeriod, type Astrolabe } from "@/lib/iztro-service";
import { useKnowledge } from "@/lib/knowledge-context";
import { OPTION_DEFS } from "@/components/chart-settings/ChartInfoSettings";
import { ChartGrid } from "./LiveChart";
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
      <Facts />
      <BookSample {...props} />
      <Decades key={props.chartKey} {...props} />
      <Features />
      <Schools />
      <Conventions />
      <TwoWays />
      <Forer />
      <YourData />
      <Questions />
      <Closing {...props} />
    </>
  );
}

const FACTS = [
  ["Tính trong trình duyệt", "Ngày sinh chỉ lên máy chủ khi bạn lưu"],
  ["Lịch âm Việt Nam", "Theo múi giờ GMT+7"],
  ["Mã nguồn mở", "Giấy phép MIT, ai cũng đọc được cách tính"],
  ["Chưa thu phí", "Bài luận giải sâu có giới hạn số lần"],
];

function Facts() {
  return (
    <dl className="home-section home-facts">{FACTS.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
  );
}

const FEATURES: [string, [string, string][]][] = [
  ["Lập lá số", [
    ["Dương lịch và âm lịch", "Có tháng nhuận, tính theo múi giờ Việt Nam"],
    ["13 khung giờ sinh", "Tách riêng Tý sớm và Tý muộn"],
    ["Nhiều lá số", "Lưu chung một tài khoản, ẩn bớt khi cần gọn"],
  ]],
  ["Trên lá số", [
    ["Sao và độ sáng", "14 chính tinh, phụ tinh, sao lẻ; năm bậc từ Miếu đến Hãm"],
    ["444 cách cục", "Tự nhận ra cách có trong lá số và nói vì sao thành cách"],
    ["Tam phương tứ chính", "Cung đang xem nối với cung đối và hai cung tam hợp"],
    ["Tứ Hóa, phi hóa, tự hóa", "Hóa nào đi từ cung nào, đáp vào đâu"],
    ["Tuần, Triệt và vòng Tràng Sinh", "Kèm các vòng Thái Tuế, Bác Sĩ, Tướng Tinh"],
    ["Cung Thân, Lai Nhân", "Cùng Mệnh chủ, Thân chủ và mệnh cục"],
  ]],
  ["Luận giải", [
    ["Bảy bài về cả lá số", "Từ nội tâm, xã hội, sự nghiệp đến trục Mệnh, Tài, Quan"],
    ["Từng cung, từng sao", "Mỗi bài viết cho đúng lá số của bạn"],
    ["Vận hạn", "Đại hạn, Lưu niên, Tiểu hạn; chỉ ra chỗ các lớp vận gặp nhau và chín sao lưu của năm"],
    ["Ba tầng, hai khung", "Truyền thống, Tâm lý, Tâm linh; đọc theo Bản chất hoặc Bài học"],
    ["Cân xương", "Cân lượng và lời ca theo ngày sinh âm lịch"],
  ]],
  ["Đọc và mang theo", [
    ["Đọc như sách", "Lật trang hoặc cuộn, năm cỡ chữ, ba màu nền"],
    ["Nghe đọc", "Dùng giọng tiếng Việt có sẵn trên máy bạn"],
    ["Tệp PDF", "Một trang lá số, hoặc bản luận giải đầy đủ nhiều trang"],
    ["Nhật ký quan sát", "Ghi theo từng cung hoặc từng vận, chỉ nằm trên thiết bị của bạn"],
    ["Nối với Claude, ChatGPT", "Trợ lý đọc lá số trong phạm vi bạn cho phép"],
  ]],
];

/** Danh mục tính năng. Mỗi dòng ứng với một màn hình có thật; thêm bớt tính năng thì sửa ở đây. */
function Features() {
  return (
    <section id="tinh-nang" className="home-section">
      <div className="home-head"><h2>Trong ứng dụng có gì</h2></div>
      <div className="home-features">
        {FEATURES.map(([group, items]) => (
          <div key={group}>
            <h3>{group}</h3>
            <dl>{items.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
          </div>
        ))}
      </div>
    </section>
  );
}

// Chỉ nêu phần nào dựa vào nguồn nào, không so sánh các phái (docs/voice-guide.md).
const SOURCES = [
  ["Cách an sao thông hành", "Vị trí các sao do thư viện mở iztro tính, sau đó được chỉnh theo Tân Biên."],
  ["Bắc phái, dòng Phi tinh", "Phi hóa giữa 12 cung và tự hóa: cung nào phát Lộc, Quyền, Khoa, Kỵ, và rơi vào đâu."],
  ["Trung Châu phái", "Cách chọn lọc sao lẻ theo tinh thần Vương Đình Chi, để ô cung chỉ giữ những sao có sức nặng."],
  ["Thiên Lương, Nguyễn Phát Lộc", "Hai tác giả Việt Nam dùng để đối chiếu khi viết lời đọc."],
  ["Cân xương Viên Thiên Cương", "Lăng kính dân gian, có trang riêng, tách khỏi lời đọc 12 cung."],
];

function Schools() {
  return (
    <section id="truong-phai" className="home-section">
      <div className="home-head">
        <h2>Lá số này theo trường phái nào</h2>
        <p>Mỗi phần của lá số đều có gốc. Đây là gốc của từng phần.</p>
      </div>
      <div className="home-schools">
        <div className="home-school-main">
          <p>Nền chính</p>
          <h3>Nam phái, <span>Tử Vi Việt Nam</span></h3>
          <p>Theo Vân Đằng Thái Thứ Lang, sách Tử Vi Đẩu Số Tân Biên (Sài Gòn, 1956). Tên sao, độ sáng, cách cục, Tuần Triệt án hai cung kề và năm đổi từ mùng 1 Tết đều theo dòng này.</p>
          <dl>
            <div><dd>117</dd><dt>sao có lời đọc</dt></div>
            <div><dd>443</dd><dt>cách cục</dt></div>
            <div><dd>12</dd><dt>cung, mỗi cung ba tầng</dt></div>
          </dl>
        </div>
        <dl className="home-rows">
          {SOURCES.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}
        </dl>
      </div>
      <p className="home-schools-note">Cách cục thứ 444 đến từ một nguồn ẩn danh. Trong ứng dụng, cách này được ghi rõ là Cách đặc biệt.</p>
    </section>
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
      <div className="home-head"><h2>Cùng một ô trên lá số, hai cách nói</h2></div>
      <table>
        <thead><tr><th scope="col">Lời phán thường gặp</th><th scope="col">Cách viết ở đây</th></tr></thead>
        <tbody>{PAIRS.map(([verdict, ours]) => <tr key={verdict}><td>{verdict}</td><td>{ours}</td></tr>)}</tbody>
      </table>
    </section>
  );
}

const LAYERS = { truyenthong: "domain", tamly: "psychological", tamlinh: "spiritual" } as const;
type Layer = keyof typeof LAYERS;

function BookSample(props: Props) {
  const { picked } = props;
  const { index, status } = useKnowledge();
  const [layer, setLayer] = useState<Layer>("tamly");
  const text = index?.palaceByName.get(picked)?.[LAYERS[layer]];
  return (
    <section id="luan-giai" className="home-section">
      <div className="home-head">
        <h2>Một cung, ba cách đọc</h2>
        <p>Đoạn chữ dưới đây có sẵn trong kho tri thức của ứng dụng. Khi đã lưu lá số, bạn có thể mở bài luận giải sâu cho từng cung và đọc như một cuốn sách.</p>
      </div>
      <div className="home-book ph-no-capture">
        <div className="home-page">
          <ChartGrid {...props} mini />
          <p className="home-page-hint">Chọn một cung để lật sang phần của cung ấy.</p>
        </div>
        <div className="home-page">
          <h3>Cung {picked}</h3>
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
    <section id="dai-han" className="home-section">
      <div className="home-panel home-band theme-dark ph-no-capture">
        <div className="home-head home-head-split">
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
          <Reveal key={picked} className="home-head-split">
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
    <section id="quy-uoc" className="home-section home-split">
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
    <section className="home-section">
      <div className="home-panel home-forer">
        <div>
          <h2>Một câu gần như ai cũng thấy đúng</h2>
          <blockquote>Bạn cần được người khác quý mến, nhưng lại hay tự trách mình.</blockquote>
        </div>
        <div>
        <p>
          Năm 1948, nhà tâm lý Bertram Forer đưa cho cả lớp cùng một bản mô tả gồm những câu như vậy. Sinh viên chấm độ đúng trung bình 4,26 trên 5.
          Khi đọc lá số, chỉ nên giữ lại câu nào bạn tìm được bằng chứng trong đời mình.
        </p>
        <Link href="/science">Bốn nguyên tắc đọc tỉnh táo</Link>
        </div>
      </div>
    </section>
  );
}

/** Bốn mẩu giao diện thật của ứng dụng, chữ lấy từ đúng màn hình tương ứng. */
function YourData() {
  const [shared, setShared] = useState<boolean | null>(null);
  return (
    <section id="quyen-rieng-tu" className="home-section">
      <div className="home-head">
        <h2>Lá số là của bạn</h2>
        <p>Ai xem được, sửa lại ra sao, công cụ nào được đọc: bạn quyết định ở từng lá số.</p>
      </div>
      <div className="home-bento">
        <article>
          <h3>Riêng tư từ đầu</h3>
          <p>Lá số mới chỉ mình bạn xem được. Gạt thử công tắc để xem điều gì đổi.</p>
          <div className="home-demo home-share">
            <span aria-live="polite">
              <b>{shared ? "Công khai" : "Riêng tư"}</b>
              {shared ? "Ai có đường dẫn đều xem được lá số. Bài luận giải vẫn chỉ bạn đọc." : "Chỉ bạn xem được lá số."}
            </span>
            <button
              type="button" role="switch" aria-checked={!!shared} aria-label="Công khai lá số (bản thử)"
              className={`t-toggle${shared === null ? "" : " is-init"}`} data-on={!!shared} onClick={() => setShared(!shared)}
            ><span className="t-toggle-thumb" /></button>
          </div>
        </article>
        <article>
          <h3>Sửa nhầm vẫn lấy lại được</h3>
          <p>Mỗi lần sửa là một phiên bản trong lịch sử.</p>
          <ol className="home-demo" aria-label="Ví dụ lịch sử phiên bản">
            <li><b>Sửa thông tin</b><span>Giờ sinh: Dần thành Mão</span><em>Hiện tại</em></li>
            <li><b>Bật công khai</b><span>Bạn trên web</span></li>
            <li><b>Tạo lá số</b><span>Bạn trên web</span></li>
          </ol>
        </article>
        <article>
          <h3>Không có mật khẩu</h3>
          <p>Đăng nhập bằng thứ bạn đang có sẵn.</p>
          <ul className="home-demo" aria-label="Các cách đăng nhập">
            <li><IconLock size={18} /><b>Passkey</b></li>
            <li><IconUser size={18} /><b>Mã 6 số qua email, hoặc Google</b></li>
          </ul>
        </article>
        <article>
          <h3>Nối với Claude</h3>
          <p>Trợ lý bạn nối vào đọc được lá số theo đúng quyền bạn cho, bật hoặc tắt riêng từng lá số.</p>
          <ul className="home-demo home-perms" aria-label="Quyền của trợ lý">
            <li><b>Xem lá số trong tài khoản</b><span>Có</span></li>
            <li><b>Tạo lá số mới và sửa thông tin sinh</b><span>Tuỳ bạn</span></li>
            <li><b>Xoá lá số, đọc nhật ký</b><span>Không bao giờ</span></li>
          </ul>
        </article>
      </div>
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

function Questions() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="cau-hoi" className="home-section home-faq">
      <div className="home-head"><h2>Trước khi nhập ngày sinh</h2></div>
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

/** Mang lá số và cung đang chọn xuống cuối trang, cạnh bước tiếp theo. */
function Closing({ onStart, onPick, ...chart }: Props) {
  void onPick;
  return (
    <section className="home-section">
      <div className="home-panel home-closing">
        <div className="home-head">
          <h2>{chart.example ? "Còn lá số của bạn thì sao" : "Giữ lại lá số vừa hiện ra"}</h2>
          <p>{chart.example ? "Cần ngày, giờ sinh và giới tính. Xem xong mới phải quyết định có lưu hay không." : "Lưu vào tài khoản để đọc bài luận giải sâu của từng cung."}</p>
          <button type="button" className="home-cta t-press" onClick={onStart}>{chart.example ? "Nhập ngày giờ sinh" : "Lưu lá số"}</button>
        </div>
        <ChartGrid {...chart} mini />
      </div>
    </section>
  );
}
