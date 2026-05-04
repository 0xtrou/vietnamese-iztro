# HANDOFF.md

Code-level notes cho việc implement các features tiếp theo. Đọc song song với `CLAUDE.md` và `INTERPRETATION.md`.

---

## v1.5 Status (đã ship — interpretation engine + LLM)

**Mới:**
- Star elements: 5 ngũ hành CSS vars + `lib/star-elements.ts` mapping ~60 sao
- Palace cell rendering: mỗi sao 1 dòng, brightness label cho major + minor, element color
- Interpretation engine 3 tầng (truyền thống / tâm lý / tâm linh)
- ~20 cụm sao + 6 trục đối + 4 tam hợp + ~7 special patterns
- API route `/api/interpret` — stream LLM (OpenAI-compatible) qua SSE
- PalaceScreen rewrite: 3-layer toggle + cluster cards + LLM drawer

**Đã verify (v1):**
- iztro mutagen rules đúng cho can Bính/Giáp/Canh
- Palace alignment giữa `scope.palaceNames[]` và `astrolabe.palaces[]` (cùng index, không cần counterclockwise rotation)
- localStorage persistence cho charts + journal + prefs

**Đã verify (v1.5):**
- LLM endpoint `https://llm.solo.engineer/v1` với model `mastermind` works (OpenAI streaming format)
- API route stream SSE đúng format (`data: {"delta": "..."}\n\n` + `data: [DONE]`)
- TypeScript clean
- Static narrative composer chạy ngay khi mount, không cần LLM

**Sample test chart** (dùng để verify khi modify):
```ts
astro.bySolar("1995-8-16", 2, "male", true, "vi-VN")
// Expected:
//   Mệnh tại Ngọ, Mệnh cục "Mộc Tam Cục"
//   Natal Lộc Thiên Cơ @ Mùi (Phụ Mẫu)
//   Natal Khoa Tử Vi @ Thân (Phúc Đức)
//   Natal Kỵ Thái Âm @ Dậu (Điền Trạch)
//   Natal Quyền Thiên Lương @ Sửu (Tật Ách)
```

---

## Feature: Tự Hóa (Self-Mutagen) — ưu tiên #1

### Khái niệm
Khi thiên can của một cung gây ra hóa cho sao đang nằm ở chính cung đó. Ví dụ: cung có thiên can Giáp và sao Liêm Trinh trong cung đó → "tự hóa Lộc" tại chính cung này.

### Files cần sửa

**`src/lib/iztro-service.ts`**

Thêm interface mới:
```ts
export interface SelfMutagenInfo {
  branch: string;
  palaceName: string;
  starName: string;
  key: MutagenKey;
}
```

Thêm function:
```ts
export function resolveSelfMutagens(astrolabe: Astrolabe): SelfMutagenInfo[] {
  const result: SelfMutagenInfo[] = [];
  astrolabe.palaces.forEach((p) => {
    // iztro's selfMutaged() returns array of self-mutagen info
    const selfMuts = p.selfMutaged?.() ?? [];
    selfMuts.forEach((sm: { star: string; mutagen: string }) => {
      const key = mutagenToKey(sm.mutagen);
      if (!key) return;
      result.push({
        branch: p.earthlyBranch,
        palaceName: p.name,
        starName: sm.star,
        key,
      });
    });
  });
  return result;
}
```

⚠️ **Verify trước**: chạy `node -e "const {astro} = require('iztro'); const a = astro.bySolar('1995-8-16', 2, 'male', true, 'vi-VN'); a.palaces.forEach(p => console.log(p.name, p.selfMutaged?.()))"` để xem signature thực tế của `selfMutaged()`. Có thể là property thay vì method, hoặc tên khác.

**`src/components/ChartScreen.tsx`**

Thêm visual indicator ở góc trên-phải mỗi palace cell. Ví dụ: dot màu MUTAGEN_COLORS với star name initial.

```tsx
{selfMutagensByBranch[branch]?.map((sm, i) => (
  <span
    key={i}
    style={{
      position: "absolute",
      top: 6,
      right: 6,
      width: 16, height: 16,
      borderRadius: "50%",
      background: MUTAGEN_COLORS[sm.key],
      color: "white",
      fontSize: 9,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    }}
    title={`Tự hóa ${MUTAGEN_LABELS[sm.key]} ${sm.starName}`}
  >{MUTAGEN_LABELS[sm.key][0]}</span>
))}
```

**`src/components/PalaceScreen.tsx`**

Add new section sau "Khuôn mẫu hành vi quan sát được":
```tsx
{selfMutagens.length > 0 && (
  <section>
    <div className="label-eyebrow">Tự hóa tại cung này</div>
    {/* List with explanation per mutagen type */}
  </section>
)}
```

### Test sau khi implement
Với chart sample 1995-8-16, kiểm tra mỗi palace có thiên can mà có sao gây hóa. Sample expected: Mệnh Ngọ có can `Nhâm` → kiểm tra xem có sao Thiên Lương / Tử Vi / Tả Phụ / Vũ Khúc nào trong cung không.

---

## Feature: Natal-vs-Period Interaction — ưu tiên #2

### Goal
Highlight khi hóa giai đoạn (đại hạn/lưu niên) **trùng với** cung quan trọng natal. Ví dụ: Lưu Niên Kỵ rơi vào natal Mệnh → đáng chú ý.

### Implementation

**`src/lib/iztro-service.ts`** — thêm function:

```ts
export interface PeriodInteraction {
  type: "hits-natal-soul" | "hits-natal-body" | "double-mutagen";
  description: string;
  branch: string;
  mutagenKey: MutagenKey;
}

export function resolvePeriodInteractions(
  astrolabe: Astrolabe,
  period: PeriodInfo,
  phiHoa: PhiHoaLanding[]
): PeriodInteraction[] {
  const interactions: PeriodInteraction[] = [];
  const natalSoul = astrolabe.earthlyBranchOfSoulPalace;
  const natalBody = astrolabe.earthlyBranchOfBodyPalace;

  phiHoa.forEach((ph) => {
    if (ph.branch === natalSoul) {
      interactions.push({
        type: "hits-natal-soul",
        description: `${MUTAGEN_LABELS[ph.key]} ${ph.starName} chiếu vào cung Mệnh natal`,
        branch: ph.branch,
        mutagenKey: ph.key,
      });
    }
    if (ph.branch === natalBody) {
      interactions.push({
        type: "hits-natal-body",
        description: `${MUTAGEN_LABELS[ph.key]} ${ph.starName} chiếu vào cung Thân natal`,
        branch: ph.branch,
        mutagenKey: ph.key,
      });
    }
  });

  // Double mutagen: same palace receives 2+ mutagens in this period
  const branchCounts: Record<string, PhiHoaLanding[]> = {};
  phiHoa.forEach((ph) => {
    if (!ph.branch) return;
    branchCounts[ph.branch] = branchCounts[ph.branch] || [];
    branchCounts[ph.branch].push(ph);
  });
  Object.entries(branchCounts).forEach(([branch, phs]) => {
    if (phs.length >= 2) {
      interactions.push({
        type: "double-mutagen",
        description: `Cung ${phs[0].palaceName} nhận ${phs.length} hóa cùng lúc`,
        branch,
        mutagenKey: phs[0].key,
      });
    }
  });

  return interactions;
}
```

**`src/components/ChartScreen.tsx`** — hiện ở center card khi period !== "natal":

```tsx
{interactions.length > 0 && (
  <>
    <div className="divider" />
    <div>
      <div className="label-eyebrow">Tương tác đáng chú ý</div>
      {interactions.map((it, i) => (
        <div key={i} style={{ fontSize: 12, marginTop: 4 }}>
          • {it.description}
        </div>
      ))}
    </div>
  </>
)}
```

⚠️ **Tone**: dùng "đáng chú ý" / "đáng quan sát", KHÔNG dùng "tốt" / "xấu" / "may" / "rủi". Đó là frame predictive mà chúng ta cố tình tránh.

---

## Feature: Compare 2 Charts — ưu tiên #3

### UX
Trên `OnboardScreen`, thêm checkbox "So sánh 2 lá số". Khi tick, cho phép chọn 2 saved charts. Submit → màn hình mới `CompareScreen`.

### New file: `src/components/CompareScreen.tsx`

Layout: 2 cột song song, mỗi cột là một lá số mini (compact 4×4 grid). Highlight các cung "tương đồng" — VD cùng có Tử Vi, cùng có Lộc tại cùng vị trí relative.

### State machine update — `src/app/page.tsx`

Thêm screen kind:
```ts
| { kind: "compare"; chartA: SavedChart; chartB: SavedChart; astroA: Astrolabe; astroB: Astrolabe }
```

### Useful helpers cần viết

```ts
// Tìm sao chung giữa 2 charts
function commonStarsAtSamePalace(a: Astrolabe, b: Astrolabe, palaceName: string): string[]

// Score "tương hợp" dựa trên star alignment — KHÔNG dùng từ "duyên số", chỉ "alignment patterns"
function alignmentScore(a: Astrolabe, b: Astrolabe): { score: number; details: string[] }
```

⚠️ Lại nhắc: khi compare 2 charts, frame là "observable patterns of compatibility" không phải "destined to be together". Cẩn thận với cảm xúc người dùng — đây là khu vực nhạy cảm.

---

## Feature: PDF Export — ưu tiên #4

### Lib options
- `jspdf` + `html2canvas` — đơn giản, render ChartScreen DOM → PDF
- `react-pdf/renderer` — đẹp hơn nhưng phải viết riêng layout

Em recommend `html2canvas` cho v1: zero refactor.

### Implementation

**`src/lib/pdf-export.ts`** (file mới):
```ts
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

export async function exportChartToPDF(elementId: string, fileName: string) {
  const el = document.getElementById(elementId);
  if (!el) return;

  // Force light theme during capture
  const html = document.documentElement;
  const originalTheme = html.className;
  html.className = "theme-light";

  const canvas = await html2canvas(el, { scale: 2, backgroundColor: "#F5EFE0" });

  html.className = originalTheme;

  const imgData = canvas.toDataURL("image/png");
  const pdf = new jsPDF("portrait", "pt", "a4");
  const pageWidth = pdf.internal.pageSize.getWidth();
  const imgHeight = (canvas.height * pageWidth) / canvas.width;
  pdf.addImage(imgData, "PNG", 0, 0, pageWidth, imgHeight);
  pdf.save(`${fileName}.pdf`);
}
```

**`src/components/ChartScreen.tsx`** — thêm nút "Tải PDF":
- Wrap main chart trong `<div id="chart-export-root">`
- Header có button gọi `exportChartToPDF("chart-export-root", input.name)`

⚠️ Test với cả light + dark theme. Anh muốn user xem dark trên screen nhưng PDF luôn export light (giấy in cần màu sáng).

---

## Code style notes

### Inline styles vs Tailwind
Project dùng inline styles với CSS variables. **Không refactor sang Tailwind** trừ khi user explicitly request. CSS vars handle theme switching mượt hơn class swap.

### Component structure
- One component per file
- Named exports (không default export trừ Next.js page.tsx)
- Subcomponents trong cùng file nếu chỉ dùng trong file đó (xem `PeriodSelector`, `DecadalTimeline`, `CenterCard` trong ChartScreen.tsx)

### Type safety
- Không dùng `any` trừ khi tương tác với `astrolabe.horoscope()` scope (vì iztro types không expose đầy đủ — có comment `// eslint-disable-next-line @typescript-eslint/no-explicit-any` ở chỗ đó)
- Dùng `as` cast cho `decadal.range as [number, number]` vì iztro type là `number[]`

### Naming
- iztro-service exports đặt theo concept: `resolvePeriod` / `resolvePhiHoa` (không phải `getPeriod`)
- Booleans: `isMing`, `isNatalMing` (không phải `ming`, `natalMing`)

---

## Khi anh kế thừa session này

1. `cd tuvi-app && npm install` (chưa chạy bao giờ trên máy mới)
2. Tạo `.env.local` từ `.env.example` — điền `LLM_API_KEY` thật
3. Đọc `CLAUDE.md`, `HANDOFF.md`, `INTERPRETATION.md` cho Claude Code biết context
4. `npm run dev` → kiểm tra app chạy được trước
5. Tạo nhánh mới cho feature: `git init && git checkout -b feat/...` (chưa có repo)
6. Reference `HANDOFF.md` section tương ứng cho code-level guidance

Khi có thay đổi lớn về architecture hoặc decisions, update **cả `CLAUDE.md`, `HANDOFF.md` và `INTERPRETATION.md`** để session sau giữ context.

## Mở rộng knowledge base (interpretation/)

Khi muốn thêm cụm sao mới vào `clusters.ts`:
1. Định nghĩa `ClusterDef` với `id`, `name`, `stars[]`, `match` ("all" / "any-2-of-3" / "any-3-of-4")
2. Viết 3 narrative blocks (truyenthong / tamly / tamlinh) — mỗi block ≤ 60 từ
3. Viết 1-2 question (ưu tiên câu mở, không yes/no, không nói thay user)
4. Test: load chart sample 1995-8-16, navigate đến cung có cụm sao đó, kiểm tra block xuất hiện

Tương tự cho `axes.ts`, `triangles.ts`, `special-patterns.ts`.

LLM tự động pick up cụm mới qua `detectedPatterns` trong payload — không cần update prompt.

---

## Liên hệ với Six Elements Model (anh có riêng framework này)

Nếu cần map về philosophy của anh:
- **States** = palaces × periods (immutable structural facts)
- **Transitions** = period switching + journal entries
- **Observers** = user reading own patterns
- **Capabilities** = iztro calculation primitives
- **Executors** = period resolver functions
- **Notifiers** = auto-save toast + framing banners

Useful khi explain architecture cho người ngoài team.
