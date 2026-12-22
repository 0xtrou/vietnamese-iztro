"use client";

import Link from "next/link";
import { useMemo, useState, type MouseEvent, type ReactNode } from "react";
import { FEATURES as SUBJECTS, type FeatureKey } from "@/components/nav/features";
import { IconChevronDown } from "@/components/nav/icons";
import { LAYER_NAME } from "@/components/nav/lens-labels";
import { Skel } from "@/components/skeleton/Skel";
import { VOLUME_ORDER, VolumeArt } from "@/components/story/Volumes";
import { BRANCHES, STEMS, moonSign, noBreak, sunSign, type StoryFacts } from "@/lib/story-facts";
import { DEFAULT_CHART_OPTIONS, TIME_BRANCHES, resolvePeriod, type Astrolabe, type BirthInput } from "@/lib/iztro-service";
import { useKnowledge } from "@/lib/knowledge-context";
import { OPTION_DEFS } from "@/components/chart-settings/ChartInfoSettings";
import { ChartGrid, MienLegend, PalaceReading } from "./LiveChart";
import { Reveal, SlidingTabs } from "./motion";

interface Props {
  birth: BirthInput;
  astrolabe: Astrolabe;
  facts: StoryFacts;
  chartKey: string;
  example: boolean;
  picked: string;
  onPick: (palace: string) => void;
  onStart: () => void;
  /** Mở một tập trên kệ ở đầu trang. */
  onVolume: (key: FeatureKey) => void;
  name: string;
  onName: (name: string) => void;
  onSave: () => void;
  signedIn?: boolean;
  submitting?: boolean;
}

export function LandingSections(props: Props) {
  return (
    <>
      <Passage {...props} />
      <TuVi {...props} />
      <Decades key={props.chartKey} {...props} />
      <Reader {...props} />
      <Telling />
      <Inside />
      <Schools />
      <YourData />
      <Questions />
      <Closing {...props} />
    </>
  );
}

/** Năm tập nối thành một đoạn kể. Mỗi cụm tô màu là kết quả thật của tập cùng màu, bấm vào thì mở tập ấy. */
function Passage({ birth, facts, astrolabe, example, onVolume, onStart, name, onName, onSave, signedIn, submitting }: Props) {
  const { index } = useKnowledge();
  const [missing, setMissing] = useState(false);
  const stars = astrolabe.palaces.find((p) => p.name === "Mệnh")!.majorStars.map((s) => s.name);
  const about = index && stars.length === 1 ? index.starByName.get(stars[0])?.archetype : undefined;
  const [d, m, y] = facts.solar;
  const from = (key: FeatureKey, text: string) => (
    <a href="#ke-sach" data-vol={key} onClick={(e: MouseEvent) => { e.preventDefault(); onVolume(key); }}>{text}</a>
  );
  return (
    <section id="cau-chuyen" className="home-section land-story ph-no-capture">
      <div className="land-passage">
        <p>
          {example ? `Một người ${facts.gender === "male" ? "nam" : "nữ"} sinh` : "Bạn sinh"} ngày {d} tháng {m} năm {y}, giờ {TIME_BRANCHES[birth.timeIndex].label.split(" ")[0]}.
          {" "}Khi ấy {from("hoangdao", `Mặt Trời ở ${sunSign(facts)}, Mặt Trăng ở ${moonSign(facts)}`)}.
        </p>
        <p>
          Trên lá số Tử Vi, {from("tuvi", stars.length ? `cung Mệnh có ${stars.map(noBreak).join(", ")}` : "cung Mệnh không có chính tinh")}.{about && ` ${about.replace(" — ", ": ")}`}
        </p>
        <p>
          Các chữ số của ngày sinh cộng lại {from("thanso", `còn số ${facts.number}`)}. Đặt lên cân của người xưa, ngày giờ ấy {from("canxuong", `nặng ${facts.weight.total}`)}.
          {" "}Khi ghép tuổi với một người khác, câu chuyện bắt đầu từ {from("caoly", `can ${STEMS[facts.stem]}, chi ${BRANCHES[facts.branch]}`)}.
        </p>
      </div>
      {example ? (
        <div className="land-save">
          <p>Đây là câu chuyện mở đầu của một ngày sinh ví dụ. Nhập ngày sinh của bạn, cả đoạn này sẽ đổi theo.</p>
          <button type="button" className="home-cta t-press" onClick={onStart}>Nhập ngày sinh</button>
        </div>
      ) : (
        <form className="land-save" noValidate onSubmit={(e) => { e.preventDefault(); if (name.trim()) onSave(); else setMissing(true); }}>
          <p>Lưu thành hồ sơ để đọc tiếp từng tập. {!signedIn && " Bước này cần đăng nhập, những gì bạn vừa nhập được giữ sẵn."}</p>
          <div className="home-field">
            <label htmlFor="story-name">Họ và tên</label>
            <input id="story-name" className="input" autoComplete="name" value={name} aria-invalid={missing || undefined} aria-describedby={missing ? "story-name-error" : undefined}
              onChange={(e) => { setMissing(false); onName(e.target.value); }} />
            {missing && <p id="story-name-error" className="home-error" role="alert">Cần nhập họ và tên</p>}
          </div>
          <button type="submit" className="home-cta t-press" disabled={submitting}>{submitting ? "Đang lưu" : "Lưu hồ sơ"}</button>
        </form>
      )}
    </section>
  );
}

function TuVi(props: Props) {
  return (
    <section id="tu-vi" className="home-section land-tuvi">
      <div className="land-lead">
        <h2>Mở tập Tử Vi, chọn một cung để đọc</h2>
        <MienLegend />
      </div>
      <ChartGrid {...props} />
      <div className="home-reading ph-no-capture" aria-live="polite">
        <PalaceReading key={props.picked} astrolabe={props.astrolabe} palaceName={props.picked} />
      </div>
    </section>
  );
}

const LAYERS = { truyenthong: "domain", tamly: "psychological", tamlinh: "spiritual" } as const;
type Layer = keyof typeof LAYERS;
const GROUNDS = [["giay", "Giấy"], ["sepia", "Sepia"], ["toi", "Tối"]] as const;

/** Cả dải nền là trang sách: đổi màu nền, cỡ chữ, cách đọc ngay trên trang. Cung đang đọc là cung vừa chọn ở lá số phía trên. */
function Reader({ picked }: Props) {
  const { index, status } = useKnowledge();
  const [layer, setLayer] = useState<Layer>("tamly");
  const [ground, setGround] = useState<(typeof GROUNDS)[number][0]>("sepia");
  const [size, setSize] = useState(2);
  const text = index?.palaceByName.get(picked)?.[LAYERS[layer]];
  return (
    <section id="cach-doc" className="land-band land-reader" data-ground={ground}>
      <div className="land-in">
        <div className="land-reader-side">
          <h2>Đọc như một cuốn sách</h2>
          <p>Cùng một cung có ba cách đọc. Trong ứng dụng bạn còn lật trang, nghe đọc và mang về bản PDF.</p>
          <div className="land-tools">
            <div role="group" aria-label="Màu nền">
              {GROUNDS.map(([k, label]) => <button key={k} type="button" data-ground={k} aria-pressed={ground === k} onClick={() => setGround(k)}>{label}</button>)}
            </div>
            <div role="group" aria-label="Cỡ chữ">
              <button type="button" aria-label="Chữ nhỏ hơn" disabled={size === 0} onClick={() => setSize(size - 1)}>A−</button>
              <button type="button" aria-label="Chữ lớn hơn" disabled={size === 4} onClick={() => setSize(size + 1)}>A+</button>
            </div>
          </div>
        </div>
        <div className="land-page">
          <SlidingTabs
            id="layer"
            label="Cách đọc"
            items={(Object.keys(LAYERS) as Layer[]).map((l) => ({ value: l, label: LAYER_NAME[l] }))}
            value={layer}
            onChange={setLayer}
          />
          <div id="layer-panel" role="tabpanel" aria-label={LAYER_NAME[layer]} tabIndex={0}>
            <h3>Cung {picked}</h3>
            <Reveal key={`${picked}${layer}`}>
              <p className="t-stagger-line" style={{ fontSize: `${17 + size * 2}px` }}>
                {text ?? (status === "error" ? "Chưa tải được đoạn đọc này. Bạn có thể tải lại trang." : <Skel w="100%" h={120} />)}
              </p>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

const PAIRS = [
  ["Cung này tốt cho sự nghiệp.", "Cung Quan Lộc cho thấy một người làm việc ra sao và đứng vai gì giữa xã hội."],
  ["Sao này gặp Hóa Kỵ là xấu.", "Hóa Kỵ làm chủ đề của sao bị nén lại. Người ta thường bám chặt hoặc sợ mất đúng ở chỗ đó."],
  ["Bạn là người đa cảm.", "Người mang cấu trúc này thường nhạy với cảm xúc của người khác."],
];

function Telling() {
  return (
    <section className="land-band land-telling">
      <div className="land-in">
        <h2>Kể, không phán</h2>
        <ul>{PAIRS.map(([verdict, ours]) => <li key={verdict}><s>{verdict}</s><p>{ours}</p></li>)}</ul>
        <aside>
          <p>“Bạn cần được người khác quý mến, nhưng lại hay tự trách mình.”</p>
          <p>
            Năm 1948, nhà tâm lý Bertram Forer đưa cho cả lớp cùng một bản mô tả gồm những câu như vậy. Sinh viên chấm độ đúng trung bình 4,26 trên 5.
            Khi đọc, chỉ nên giữ lại câu nào bạn tìm được bằng chứng trong đời mình. <Link href="/science">Bốn nguyên tắc đọc tỉnh táo</Link>
          </p>
        </aside>
      </div>
    </section>
  );
}

const INSIDE: Record<FeatureKey, [source: string, items: [string, string][]]> = {
  tuvi: ["Theo Vân Đằng Thái Thứ Lang, Tử Vi Đẩu Số Tân Biên, 1956", [
    ["Sao và độ sáng", "14 chính tinh, phụ tinh, sao lẻ; năm bậc từ Miếu đến Hãm"],
    ["444 cách cục", "Tự nhận ra cách có trong lá số và nói vì sao thành cách"],
    ["Tam phương tứ chính", "Cung đang xem nối với cung đối và hai cung tam hợp"],
    ["Tứ Hóa, phi hóa, tự hóa", "Hóa nào đi từ cung nào, đáp vào đâu"],
    ["Tuần, Triệt, vòng Tràng Sinh", "Kèm các vòng Thái Tuế, Bác Sĩ, Tướng Tinh"],
    ["Cung Thân, Lai Nhân", "Cùng Mệnh chủ, Thân chủ và mệnh cục"],
    ["Bảy bài về cả lá số", "Từ nội tâm, xã hội, sự nghiệp đến trục Mệnh, Tài, Quan"],
    ["Từng cung, từng sao", "Mỗi bài viết cho đúng lá số của bạn"],
    ["Vận hạn", "Đại hạn, Lưu niên, Tiểu hạn và chỗ các lớp vận gặp nhau"],
  ]],
  hoangdao: ["Theo sách của Sepharial, vợ chồng Heindel và Alan Leo, 1899 đến 1920", [
    ["Mặt Trời, Mặt Trăng, cung Mọc", "Ba điểm mở đầu của một bản đồ sao, kèm chủ tinh lá số"],
    ["Mười hành tinh", "Ở cung nào, nhà nào, vượng, suy hay nghịch hành"],
    ["Mặt Trời ghép Mặt Trăng", "Đủ 144 cách ghép, mỗi cách một bài đọc"],
    ["Mười hai nhà", "Mỗi nhà là một lĩnh vực của đời sống, có chủ tinh riêng"],
    ["Góc chiếu và hình ghép", "Hai hành tinh nâng đỡ hay kéo căng nhau, Đại Tam Hợp, Vuông góc chữ T"],
    ["Trong đời sống", "Sự nghiệp, tài chính, tình cảm, gia đình, lúc căng thẳng"],
    ["La Hầu và Kế Đô", "Hướng cần phát triển và vùng an toàn đã quen"],
  ]],
  thanso: ["Phép tính của Hans Decoz, nghĩa số của L. Dow Balliett và Cheiro", [
    ["Đường đời", "Con số chính, cộng từ ngày, tháng, năm dương lịch"],
    ["Năm và tháng cá nhân", "Chín năm và mười hai tháng, bấm vào để đọc"],
    ["Chu kỳ vận số", "Đường lên xuống qua từng năm, chọn năm nào đọc năm ấy"],
    ["Bốn đỉnh cao và ba chu kỳ", "Bốn đỉnh cao, bốn thử thách theo tuổi"],
    ["Sứ mệnh, linh hồn, nhân cách", "Ba con số tính từ họ tên khai sinh"],
    ["Hai con số lớn gặp nhau", "Đường đời và sứ mệnh đọc chung trong một người"],
    ["Chỉ số thiếu, đam mê, nợ nghiệp", "Những bài tập nằm trong cái tên"],
    ["Biểu đồ ngày sinh", "Chín ô, tám trục, thêm phần tên gọi bù vào"],
  ]],
  canxuong: ["Theo phép cân của Viên Thiên Cương, lưu truyền trong dân gian", [
    ["Cân lượng", "Bốn phần năm, tháng, ngày, giờ âm lịch"],
    ["Bài ca", "Đủ bài cho nam và cho nữ"],
    ["Đọc cho hôm nay", "Lời cổ được viết lại bằng tiếng Việt bây giờ"],
  ]],
  caoly: ["Theo lối ghép can và chi của hai năm sinh", [
    ["Ghép tuổi hai người", "Can của người nam, chi của người nữ"],
    ["Lời cổ và cách đọc hôm nay", "Nói về cách hai người ở bên nhau, không xếp hạng"],
    ["Bảng can chi đầy đủ", "10 can, 12 chi, mỗi cặp một bài đọc riêng"],
  ]],
};
const SHARED: [string, string][] = [
  ["Một hồ sơ cho mỗi người", "Dương lịch, âm lịch, tháng nhuận và 13 khung giờ sinh"],
  ["Ba tầng, hai khung", "Truyền thống, Tâm lý, Tâm linh; theo Bản chất hoặc Bài học"],
  ["Đọc như sách", "Lật trang hoặc cuộn, năm cỡ chữ, ba màu nền"],
  ["Nghe đọc", "Dùng giọng tiếng Việt có sẵn trên máy bạn"],
  ["Tệp PDF", "Một trang lá số, hoặc bản luận giải đầy đủ nhiều trang"],
  ["Nhật ký quan sát", "Chỉ nằm trên thiết bị của bạn"],
];

/** Danh mục tính năng theo từng tập. Thêm bớt tính năng thì sửa ở đây. */
function Inside() {
  const row = (key: string, cover: ReactNode, label: string, source: string, items: [string, string][]) => (
    <div key={key} data-vol={key}>
      <header><h3>{label}</h3><p>{source}</p>{cover}</header>
      <dl>{items.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
    </div>
  );
  return (
    <section id="tinh-nang" className="home-section">
      <h2>Trong mỗi tập có gì</h2>
      <div className="land-inside">
        {VOLUME_ORDER.map((key) => {
          const { label } = SUBJECTS.find((x) => x.key === key)!;
          return row(key, <VolumeArt name={key} />, label, ...INSIDE[key]);
        })}
        {row("chung", null, "Dùng chung cho cả năm tập", "Nhập một lần, đọc ở mọi nơi", SHARED)}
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
    <section id="truong-phai" className="home-section land-schools">
      <div>
        <h2>Lá số Tử Vi ở đây theo Nam phái</h2>
        <p>Nền chính là dòng Tử Vi Việt Nam của Vân Đằng Thái Thứ Lang, sách Tử Vi Đẩu Số Tân Biên (Sài Gòn, 1956). Tên sao, độ sáng, cách cục, Tuần Triệt án hai cung kề và năm đổi từ mùng 1 Tết đều theo dòng này.</p>
        <dl className="land-figures">
          <div><dd>117</dd><dt>sao có lời đọc</dt></div>
          <div><dd>443</dd><dt>cách cục theo nguồn trên</dt></div>
          <div><dd>36</dd><dt>lời đọc cung, ba tầng cho 12 cung</dt></div>
        </dl>
        <p className="home-note">Cách cục thứ 444 đến từ một nguồn ẩn danh. Trong ứng dụng, cách này được ghi rõ là Cách đặc biệt.</p>
      </div>
      <div className="land-ledger">
        <h3>Gốc của từng phần</h3>
        <dl>{SOURCES.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
        <h3>Quy ước tính, đổi được ở từng hồ sơ</h3>
        <dl>
          {OPTION_DEFS.map((o) => {
            const preset = o.choices.find((c) => c.value === DEFAULT_CHART_OPTIONS[o.key]);
            return <div key={o.key}><dt>{o.label}</dt><dd><b>{preset?.label}</b>, hoặc {o.choices.filter((c) => c !== preset).map((c) => c.label).join(", ")}</dd></div>;
          })}
        </dl>
        <p>
          Lõi tính là thư viện mở <a href="https://github.com/SylarLong/iztro" target="_blank" rel="noopener noreferrer">iztro</a>.{" "}
          <a href="https://github.com/0xtrou/vietnamese-iztro" target="_blank" rel="noopener noreferrer">Mã nguồn của ứng dụng</a> cũng mở, theo giấy phép MIT.
        </p>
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
    <section id="dai-han" className="land-band land-night theme-dark ph-no-capture">
      <div className="land-in">
        <div className="home-head home-head-split">
          <h2>Mười năm một chương đời</h2>
          <p>Mỗi Đại hạn dài mười năm và đóng ở một cung. Lĩnh vực của cung ấy là chủ đề nổi lên trong chương đó.</p>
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
              {picked === current && (example ? " Lá số ví dụ đang ở chương này." : " Lá số bạn nhập đang ở chương này.")}
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/** Bảng quyền của một hồ sơ: công tắc chạy thật, các dòng khác lấy chữ từ đúng màn hình tương ứng. */
function YourData() {
  const [shared, setShared] = useState<boolean | null>(null);
  return (
    <section id="quyen-rieng-tu" className="home-section land-data">
      <div>
        <h2>Câu chuyện này là của bạn</h2>
        <p>Ai xem được, sửa lại ra sao, công cụ nào được đọc: bạn quyết định ở từng hồ sơ. Gạt thử công tắc để xem điều gì đổi.</p>
      </div>
      <dl>
        <div className="land-share">
          <dt>{shared ? "Công khai" : "Riêng tư"}</dt>
          <dd aria-live="polite">{shared ? "Ai có đường dẫn đều xem được hồ sơ. Bài luận giải vẫn chỉ bạn đọc." : "Hồ sơ mới chỉ mình bạn xem được."}</dd>
          <dd>
            <button
              type="button" role="switch" aria-checked={!!shared} aria-label="Công khai hồ sơ (bản thử)"
              className={`t-toggle${shared === null ? "" : " is-init"}`} data-on={!!shared} onClick={() => setShared(!shared)}
            ><span className="t-toggle-thumb" /></button>
          </dd>
        </div>
        <div><dt>Sửa nhầm</dt><dd>Mỗi lần sửa là một phiên bản. Bạn mở lại được bản cũ.</dd></div>
        <div><dt>Đăng nhập</dt><dd>Passkey, mã 6 số qua email hoặc Google. Không có mật khẩu để quên.</dd></div>
        <div><dt>Claude, ChatGPT</dt><dd>Trợ lý bạn nối vào đọc hồ sơ theo quyền bạn cho. Trợ lý không xoá được hồ sơ và không đọc được nhật ký.</dd></div>
      </dl>
    </section>
  );
}

const QUESTIONS: [string, ReactNode][] = [
  ["Có phải nhập lại cho từng bộ môn không", "Không. Mỗi người một hồ sơ, cả năm bộ môn đọc chung ngày sinh, giờ sinh và giới tính trong hồ sơ ấy."],
  ["Tôi không nhớ rõ giờ sinh", "Lá số Tử Vi và Cân xương cần giờ sinh. Nếu chỉ nhớ khoảng, bạn có thể đổi qua lại hai giờ kề nhau ở đầu trang và xem tập nào thay đổi."],
  ["Tôi chỉ biết ngày âm lịch", "Ô Loại lịch có mục Âm lịch. Người sinh tháng nhuận đánh dấu thêm ở ô hiện ra bên dưới."],
  ["Ngày sinh của tôi đi đâu", <>Mọi thứ ở trang này được tính ngay trong trình duyệt. Thông tin sinh chỉ lên máy chủ khi bạn đăng nhập và lưu. <Link href="/privacy">Chính sách bảo mật</Link></>],
  ["Story có nói trước tương lai không", "Không. Bài đọc nói về khuynh hướng, thói quen và lựa chọn. Ứng dụng không đoán sự kiện, tuổi thọ hay bệnh tật."],
  ["Có mất tiền không", "Hiện ứng dụng chưa có phần thanh toán. Bài luận giải sâu có giới hạn số lần tạo mới theo giờ và theo ngày."],
];

function Questions() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="cau-hoi" className="home-section land-faq">
      <h2>Trước khi nhập ngày sinh</h2>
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

/** Khép lại bằng chính năm tập, lần này xếp kín thành chân trang. */
function Closing({ example, onStart, onVolume }: Props) {
  return (
    <section className="land-closing">
      <h2>{example ? "Đến lượt câu chuyện của bạn" : "Giữ lại câu chuyện vừa mở ra"}</h2>
      <button type="button" className="home-cta t-press" onClick={example ? onStart : () => document.getElementById("story-name")?.focus()}>{example ? "Nhập ngày sinh" : "Lưu hồ sơ"}</button>
      <div className="land-spines">
        {VOLUME_ORDER.map((key) => {
          const { label } = SUBJECTS.find((x) => x.key === key)!;
          return <button key={key} type="button" data-vol={key} aria-label={`Mở tập ${label}`} onClick={() => onVolume(key)}><b>{label}</b><VolumeArt name={key} /></button>;
        })}
      </div>
    </section>
  );
}
