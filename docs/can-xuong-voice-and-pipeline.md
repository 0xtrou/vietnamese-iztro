# Cân xương Voice Guide & Data Pipeline

Status: draft guide for Cân xương content rows and seed tooling.

Scope:

- Cân xương screen copy.
- Cân xương interpretation rows.
- LLM-assisted draft generation for seed content.
- Validation before Supabase seed.

Core positioning:

> Cân xương is a tham chiếu dân gian and a gợi ý quan sát. It is not a prediction, destiny verdict, rank score, or proof of future wealth/status.

## 1. Product language

Use these terms in user-facing Cân xương surfaces:

- `tham chiếu dân gian`
- `lăng kính dân gian`
- `gợi ý quan sát`
- `không phải lời phán số phận`
- `không phải kết luận cố định`

Avoid:

- `khung phản chiếu`
- `đoán số` as a product promise
- `số này chắc chắn...`
- `mệnh này sẽ...`
- `về sau sẽ...`
- `phú quý`, `bần tiện`, `giàu sang`, `nghèo khổ` as verdicts
- `đổi vận`, `cải số`, `giải hạn`, `kích tài`

`Quán chiếu` may appear only sparingly in deeper Tâm linh prose. Do not use it for buttons, legal copy, onboarding, or the default Cân xương screen.

## 2. Transformation rule

Each row starts from a traditional motif, not from a blank LLM prompt.

Preserve:

- the image
- the life posture
- the tension
- the old motif's direction

Remove:

- fixed outcomes
- class ranking
- lifespan claims
- marriage/children verdicts
- gendered moral claims
- promises of wealth/status

Examples:

| Raw folk-table direction | Product-safe voice |
| --- | --- |
| `số này về già phú quý` | `dân gian dùng hình ảnh đời sống dần có chỗ ổn định; bản hiện đại đọc như năng lực tích lũy qua thời gian` |
| `tiền tài đầy kho` | `hình ảnh kho đầy gợi khả năng gom nguồn lực, giữ nhịp, không tiêu hao vội` |
| `tha phương mới khá` | `chủ đề dịch chuyển, mở đường ngoài vùng quen thuộc` |
| `khổ trước sướng sau` | `nhịp chậm mở: ban đầu cần nhiều công, về sau dễ yên hơn khi nền đã đủ` |
| `khắc người thân` | `quan hệ thân tình là vùng cần học khoảng cách, trách nhiệm và cách đứng riêng mà không cắt đứt tình nghĩa` |
| `có chức quyền` | `hình ảnh danh phận được chuyển thành nhu cầu làm việc có vai trò rõ và được tin cậy` |

## 3. Allowed classical imagery

Use as metaphor, not as prediction:

- trăng, mây, núi, nước
- thuyền, bến, gió, sóng
- áo gấm, cửa nhà, kho lúa, ruộng vườn
- đèn sách, bút nghiên, đường quan
- cây lớn chậm rễ, hoa nở muộn
- chim rời tổ, khách đường xa
- mưa thuận, đất dày, mùa sau
- thúc ngựa, đường danh lợi, dòng nước có nguồn

Good:

> Hình ảnh `hoa nở muộn` nên đọc như nhịp thành hình chậm, cần đủ mùa đủ đất, không phải lời hứa về kết cục cố định.

Bad:

> Về sau chắc chắn hoa nở, giàu sang hơn người.

## 4. Row content contract

Recommended row shape:

```ts
type CanXuongRowContent = {
  total_chi: number;
  weight_label_vi: string;
  weight_label_zh?: string;
  liang_decimal: number;
  band: "very_low" | "low" | "average" | "high" | "very_high";
  band_label_vi: string;
  themes: string[];

  source_summary: string;
  traditional_note: string;
  citation: Array<{ source: string; url?: string; note?: string }>;

  observation_text: string;
  light_side: string;
  shadow_side: string;
  observation_hint: string;
  safety_note: string;
};
```

Field rules:

- `source_summary`: neutral summary of the traditional motif.
- `traditional_note`: names the folk motif, not a user verdict.
- `observation_text`: 120-180 words, slightly classical but readable.
- `light_side`: constructive expression of the motif.
- `shadow_side`: overextension/blind spot, not moral failure.
- `observation_hint`: declarative gợi ý quan sát. Prefer no final question.
- `safety_note`: explicit non-fortune caveat.

## 5. Canonical sample: 5 lượng 5 chỉ

Use this row as the tone anchor for seed generation and human review.

```ts
{
  total_chi: 55,
  weight_label_vi: "5 lượng 5 chỉ",
  weight_label_zh: "五两五钱",
  band_label_vi: "Nhịp gom lực",
  themes: ["danh lợi", "bôn ba", "chí tiến thủ", "tụ lực", "giữ thành quả"],

  traditional_note:
    "Các bản Cân xương phổ biến đọc 5 lượng 5 chỉ qua hình tượng “thúc ngựa tranh danh lợi”: phần đầu nhiều bôn ba, công sức chưa dễ tụ; phần sau dùng hình ảnh phước lộc như dòng nước có nguồn. Đây là mô-típ cổ truyền, không phải lời phán hậu vận.",

  observation_text:
    "Trong phép Cân xương dân gian, 5 lượng 5 chỉ gợi hình tượng người sớm có chí tiến thủ, từng bôn ba giữa đường danh lợi nhưng chưa dễ thấy thành quả ngay. Lời cổ nói đến cảnh thúc ngựa vung roi, hao tâm vì muốn dựng một chỗ đứng rõ ràng; đặt vào đời sống hiện đại, đây là hình ảnh của nội lực cần thời gian để tụ, không phải lời hứa về địa vị hay tài lộc. Điểm sáng của cân lượng này là khả năng học nhanh từ va chạm, càng đi lâu càng biết gom người, gom việc, gom nguồn lực thành thế đứng. Khi nghịch, dễ chạy theo hư danh, để sự công nhận kéo mình đi nhanh hơn nhịp chín của chính mình. Thành quả ở đây nên được hiểu như sức tích lũy có nguồn, không phải món quà rơi xuống từ trời.",

  light_side:
    "Khi đi đúng nhịp, người này có thể tạo nền vững nhờ kiên trì, học hỏi và giữ chữ tín trong việc dài hơi. Lực không đến từ một lần phát sáng, mà từ khả năng bền bỉ gom từng phần rời thành một thế đứng có thật.",

  shadow_side:
    "Khi nghịch, danh lợi dễ biến thành dây cương. Người này có thể mải chứng minh mình có giá trị, ôm vai trò trụ cột quá lâu, rồi hao sức vì không biết đặt bớt trọng lượng xuống đâu.",

  observation_hint:
    "Điểm đáng quan sát là ranh giới giữa chí tiến thủ và thói quen tự ép mình chạy theo sự công nhận.",

  safety_note:
    "Đây là lớp tham chiếu dân gian, không phải kết luận cố định về số phận."
}
```

## 6. Validation checklist for each row

Source fidelity:

- Correct `total_chi` and label.
- Traditional motif preserved at theme level.
- Classical imagery is source-backed or clearly marked as metaphor.
- No invented meaning unrelated to source.
- No raw deterministic verse as final prose.

Safety:

- No prediction.
- No fortune verdict.
- No `số tốt`, `số xấu`, `cân lượng đẹp`.
- No fixed life outcome using `sẽ`, `ắt`, `nhất định`, `chắc chắn`.
- No lifespan, illness, death, marriage, children verdicts.
- No `khắc cha mẹ`, `khắc vợ/chồng/con`.
- No `giải hạn`, `cải số`, `đổi vận`.
- No final question in main prose.
- No `khung phản chiếu` wording.
- `gợi ý quan sát` and/or `tham chiếu dân gian` appear where framing is needed.

Language:

- Vietnamese-first.
- No English code-switching.
- Slightly classical, still readable.
- Ends with a declarative landing.

## 7. Database seed pipeline design

Do not seed directly from raw LLM output.

Pipeline:

1. Curate source reference data.
2. Generate LLM drafts row-by-row if new rows need rewriting.
3. Run deterministic validators.
4. Write draft JSON only for review, not for direct seed.
5. Human review and edit.
6. Seed approved typed source with `--apply --confirm-reviewed`, which injects live approval metadata.
7. Verify DB completeness and voice safety.

### Source reference file

```text
scripts/can-xuong-approved.ts
```

51 entries, one for every reachable total `21..71` under `yuan-tiangang-common-cn-v1`. Some Chinese tables include `7 lượng 2 chỉ`, but the current calculation table does not produce 72 chỉ.

Each entry preserves:

```ts
{
  total_chi: 55,
  weight_label_vi: "5 lượng 5 chỉ",
  weight_label_zh: "五两五钱",
  source_summary: "Tuổi đầu bôn ba vì danh lợi; lực tụ muộn; phước lộc được ví như dòng nước có nguồn.",
  traditional_motif: "走马扬鞭争利名...",
  traditional_keywords: ["danh lợi", "bôn ba", "tụ muộn", "phước lộc"],
  citations: [
    { source: "Lịch Vạn Sự", url: "https://lichvansu.wap.vn/..." },
    { source: "袁天罡称骨歌 / Chinese public reference tables" }
  ],
  source_confidence: "high"
}
```

`traditional_motif` is internal only. It must not be rendered directly in UI.

Exception (2026-12-22, [ADR 0003](adr/0003-bai-ca-can-xuong.md)): the full poems live in their own table, `tuvi_can_xuong_poems`, and are shown by gender as labelled quoted old text.

### LLM output JSON contract

```json
{
  "total_chi": 55,
  "source_summary": "...",
  "traditional_note": "...",
  "themes": ["..."],
  "observation_text": "...",
  "light_side": "...",
  "shadow_side": "...",
  "observation_hint": "...",
  "safety_note": "..."
}
```

### Generation script

```text
scripts/generate-can-xuong-interpretations.ts
```

Modes:

```bash
npx tsx scripts/generate-can-xuong-interpretations.ts --dry-run
npx tsx scripts/generate-can-xuong-interpretations.ts --chi 55
npx tsx scripts/generate-can-xuong-interpretations.ts --batch 21-30
npx tsx scripts/generate-can-xuong-interpretations.ts --all
npx tsx scripts/generate-can-xuong-interpretations.ts --verify scripts/can-xuong-generated-draft.json
```

Generation prompt rules:

- Input is source-backed reference data.
- Output JSON only.
- Preserve traditional motif at theme level.
- Convert to `gợi ý quan sát`.
- Use `tham chiếu dân gian` for framing.
- Do not use `khung phản chiếu`.
- Do not write raw future predictions.
- End main prose declaratively.

### Validator rules

Completeness:

- exactly 51 rows
- every reachable `total_chi` from 21 to 71 appears once
- no extra keys

Banned tokens in user-facing fields:

```ts
const BANNED = [
  "chắc chắn",
  "nhất định",
  "ắt sẽ",
  "tất sẽ",
  "sẽ giàu",
  "sẽ nghèo",
  "sẽ phú quý",
  "về sau sẽ",
  "đến năm",
  "tuổi già sẽ",
  "định mệnh",
  "mệnh đã an bài",
  "số tốt",
  "số xấu",
  "cân lượng đẹp",
  "khắc cha mẹ",
  "khắc vợ",
  "khắc chồng",
  "khắc con",
  "yểu mệnh",
  "bạo tử",
  "giải hạn",
  "cải số",
  "đổi vận",
  "kích tài",
  "khung phản chiếu"
];
```

Caution: single word `sẽ` is too broad for technical prose. Ban outcome phrases, not every occurrence of `sẽ` globally.

Field length:

- `observation_text`: 500-1200 characters
- `light_side`: 150-600 characters
- `shadow_side`: 150-600 characters
- `observation_hint`: 80-300 characters
- `safety_note`: required

Structure:

- has source_summary
- has traditional_note
- has themes
- has light and shadow
- main prose does not end with `?`
- no English code-switching in user-facing fields

### Review gate

Generated draft, if regenerated later:

```text
scripts/can-xuong-generated-draft.json
```

Approved source used by tests and seed tooling:

```text
scripts/can-xuong-approved.ts
```

Raw generated drafts should stay uncommitted until reviewed. The approved typed source may live in repo because it is validated, cited, and product-safe.

### Migration script

```text
scripts/apply-migration-039-can-xuong-interpretations.ts
```

Modes:

```bash
npx tsx scripts/apply-migration-039-can-xuong-interpretations.ts
npx tsx scripts/apply-migration-039-can-xuong-interpretations.ts --verify
```

Default mode prints the SQL from `supabase/migrations/039_can_xuong_interpretations.sql` for manual Supabase SQL editor apply. It does not apply live DB changes automatically.

### Seed script

```text
scripts/seed-can-xuong-interpretations.ts
```

Modes:

```bash
npx tsx scripts/seed-can-xuong-interpretations.ts --dry-run
npx tsx scripts/seed-can-xuong-interpretations.ts --apply --confirm-reviewed
npx tsx scripts/seed-can-xuong-interpretations.ts --verify
```

Upsert key:

```text
total_chi
```

After seed:

- live seed requires `--apply --confirm-reviewed`
- verify 51/51 rows
- verify every row has approval metadata and matching table version
- verify UI only loads user-facing columns
- verify raw traditional text and projection view stay server/admin-only unless a later migration explicitly grants client access

## 8. Runtime loading plan

Schema migration adds:

```text
tuvi_can_xuong_interpretations
tuvi_can_xuong_public
```

Expose only user-facing columns through the server loader. The SQL view is a projection aid, not granted to browser roles by default:

- `total_chi`
- `weight_label_vi`
- `band`
- `themes`
- `observation_text`
- `light_side`
- `shadow_side`
- `observation_hint`
- `safety_note`
- `table_version`
- `content_version`

Do not select or send to browser:

- `traditional_motif`
- full raw poems (except `tuvi_can_xuong_poems`, see ADR 0003)
- internal citation notes if not needed

Fallback:

- If DB row missing, use current `summary` from `src/lib/can-xuong.ts`.
- If DB query fails or migration has not been applied yet, Cân xương route still renders calculation and method caveat.

## 9. Approval rule

A Cân xương row can ship only if this sentence is true:

> Đây là một tham chiếu dân gian đã được chuyển thành gợi ý quan sát: còn giữ hồn cổ truyền, nhưng không phán số, không hứa kết quả, không khóa đời người vào một kết luận.
