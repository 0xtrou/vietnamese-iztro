# Voice Guide — tuvi-app

**Version:** 1.2  
**Date:** 2026-05-06  
**Status:** Authoritative reference for all UI strings, knowledge content, LLM prompts.  
**Related:** [`docs/ui-text-audit.md`](./ui-text-audit.md) (Sprint 0.1 audit, 187 strings)

## Decisions chốt (v1.2)

- **Register cổ điển + hiện đại 30/70** (NEW — v1.2): Hán-Việt **chỉ chiếm ~30%** — dành cho **tên sao**, **tên cách cục**, **tên cung**, **Tứ Hóa**, và **các thuật ngữ kỹ thuật không thể không dùng** (tọa thủ, tá thủ, tam phương tứ chính, đại hạn, lưu niên...). 70% còn lại là **tiếng Việt hiện đại** mô tả hành động, năng lượng, dynamic. Mục tiêu: đọc cảm thấy có cốt cách Tử Vi, nhưng không bí hiểm, không học giả hoá. Xem Section 3.1 để thấy cụ thể.
- **Brightness — 5 cấp chuẩn** (NEW — v1.2): **Miếu (M) > Vượng (V) > Đắc (Đ) > Bình (B) > Hãm (H)**. Bỏ hệ 7 cấp cũ. Mapping: **Lợi → Đắc** (round up), **Bất / Hạ địa / Hạn → Hãm** (round down). Bảng `tuvi_brightness` migrate 7→5 rows; `brightness_notes` JSONB normalize. Code `normalizeBrightness()` ở `lib/interpretation/annotations.ts` xử lý legacy input từ iztro.
- **CẤM TUYỆT ĐỐI surface phái comparison cho user** (NEW — v1.2 — HARD RULE): iztro = compute layer (Bắc/Trung phái), luận giải = Nam phái cho user dễ hiểu. Quyết định kiến trúc này KHÔNG được lộ ra user-facing content. **Cấm trong description, light_side, shadow_side, brightness narrative, luận giải LLM, UI hint**: "khác phái Bắc đọc là X", "theo phái Việt là Y, theo phái Trung là Z", "iztro tính ra Z nhưng theo Việt phái...", "đối chiếu Bắc/Trung phái". User chỉ cần đọc Nam phái reading directly — KHÔNG dữ kiện dư thừa. Phái comparison metadata thuộc về dev doc / migration commit message / system prompt internal, không phải prose output. **LLM phải tập trung vào luận giải, không phải so sánh truyền thống.**
  - Ngoại lệ (chủ dự án yêu cầu, 2026-12-22): phần "Lá số này theo trường phái nào" ở trang chủ được NÊU TÊN nguồn của từng phần. Vẫn không so sánh phái này đọc khác phái kia.
- **Star fundamental fields = NATURE only, KHÔNG cách cục formation** (NEW — v1.2 — HARD RULE): `description / light_side / shadow_side` của tuvi_stars phải mô tả **bản chất sao** (ngũ hành, vai trò trong Tử Vi, khí chất tự nhiên, lĩnh vực hoạt động) — KHÔNG được nói "Hợp X / Không hợp Y" với sao khác cụ thể. Cách cục formation là **contextual** — thuộc về layer composer/cluster knowledge / luận giải khi LLM thấy cách cục cụ thể. Nếu bake "hợp/không hợp" vào fundamental description, LLM khi luận tổng hợp sẽ pull các phán đoán hợp/không hợp này ra như fact, gây bias + dư thừa. Sai.
  - ❌ Cấm: "Hợp đồng cung Thiên Phủ", "Không hợp gặp Hỏa Linh nặng", "Hợp các cách Tử Phủ Vũ Tướng (đồng cung Thiên Phủ...)"
  - ✅ OK: "Vũ Khúc thuộc Âm Kim, đi cùng nhóm Tử Phủ Vũ Tướng" (chỉ name nhóm sao thuộc về, không phán đoán)
  - ✅ OK: "Tại Dậu là 'nhật lạc tây sơn' — ở vị tối" (brightness fact tại branch cụ thể)
  - ✅ OK: "Khi đắc thời, biểu hiện thành người ấm áp" (energy state, không partner-specific)
  - ❌ Cấm trong light_side/shadow_side: "Khi gặp Hóa Lộc đồng cung...", "Khi có Tả Hữu phù trợ..."
- **Brightness — sáng / tối narrative** (NEW — v1.2): brightness state có 2 cách dùng:
  1. *Tên kỹ thuật ngắn* (Miếu/Vượng/Đắc/Bình/Lợi/Hãm/Hạn) — dùng trong annotation, bullet list, thẻ tóm tắt
  2. *Mô tả modern* — dùng trong văn xuôi: "rất sáng", "đủ sáng", "tối", "ám", "ở vị tối", "không đắc thời"
  Tránh "miếu địa", "hãm địa" trong văn xuôi modern; những từ này hợp annotation hơn body prose.
- **Vocabulary modernization** (NEW — v1.2):
  - "tinh diệu" → **"sao"** / **"các sao"** (cụ thể hơn: chính tinh / phụ tinh / sát tinh)
  - "tạp diệu" → "sao tạp" / "sao lẻ"
  - "chính diệu" → **"chính tinh"** (modern, đã rõ + ngắn)
  - "thất thời" → "ở vị tối" / "không đắc thời"
- **3 layer chính**: `truyenthong` / `tamly` / `tamlinh`. Layer key `tuvi` (Tử Vi cổ điển Hán-Việt) đã merge vào `truyenthong` — bỏ khỏi codebase + DB.
- **PDF cover footer**: giữ domain `opensource.solo.engineer/iztro`, **bỏ** "· Báo cáo phản chiếu, không phải bói" (philosophy đã có trong foreword, không cần lặp).
- **Auth flow**: passive voice ("Đường dẫn xác thực đã được gửi tới…") thay first-person "Em đã gửi…".
- **Helper text**: bỏ "LLM"/"AI" mention user-facing, dùng "luận giải sâu" / "phân tích".
- **Cổ phú citation**: defer Sprint 1 — sẽ thêm citation appendix với vetted sources (Cốt Tủy Phú, Thái Vi Phú, Đẩu Số Toàn Thư).

This document is the canonical voice and tone reference for tuvi-app. It governs:

- Sprint 0.3: rewriting all UI strings flagged in `ui-text-audit.md`
- Sprints 1–3: re-compiling 1,300+ knowledge rows + LLM prompt overhaul
- All future content authors (human or model)

When you are uncertain how to phrase something, this document is the source of truth. When this document conflicts with a one-off product decision, raise the conflict — do not patch in silence.

---

## Section 1 — Mission

tuvi-app is a Vietnamese-language Tử Vi Đẩu Số reflection tool, framed as **"phản chiếu, không phải bói"** — a mirror, not a fortune teller. The app's voice must encode that frame in every line: rigorous calendar math separated from interpretive narrative, observation separated from prediction, archetype patterns spoken with both light and shadow without ever closing into a verdict.

The interpretive grounding is **Việt phái** Tử Vi: **Thái Thứ Lang** is the canonical school (default reading of brightness, cách cục, phi hóa). Secondary references are **Thiên Lương** and **Nguyễn Phát Lộc** for cross-checking and supplementary nuance. Where iztro (a Bắc phái + Trung Châu phái library) disagrees with Việt phái — most prominently around Thiên Lương Hãm at Dậu and the dual-palace reach of Triệt/Tuần — we read **theo phái Việt as the primary**, with iztro's value cited only if useful.

Two orthogonal axes structure every interpretation surface:

- **3-layer system** (Tầng đọc): **Truyền thống** (classical Hán-Việt, cách cục, tinh diệu), **Tâm lý** (modern behavioral observation anchored in star semantics), **Tâm linh** (Phật-Đạo light, soul-curriculum framing — opt-in only).
- **2-frame system** (Khung diễn giải): **Bản chất** (the chart as a description of innate design and the environments where it flowers) and **Bài học** (the chart as a curriculum the soul chose). Frame is independent of layer; the same Truyền thống layer reads differently under Bản chất vs Bài học.

Every string this app emits — UI chrome, error states, knowledge prose, LLM output — must be readable as a reflection a thoughtful Vietnamese reader would trust. Not a horoscope. Not a diagnosis. A mirror with depth.

---

## Section 2 — Hard rules (do / don't)

These are non-negotiable. If you find yourself wanting an exception, escalate — do not quietly violate.

### 2.1 Forbidden everywhere (all layers, all surfaces)

#### 2.1.1 No predictive language

Tử Vi here is a reflection, not a prophecy. The following phrasings are banned in user-facing text, knowledge prose, and LLM output:

- **Future-determinative**: "sẽ giàu", "sẽ ốm", "sẽ cưới năm 28", "đến năm X bạn sẽ...", "tất sẽ phát"
- **Determinative modals**: "chắc chắn", "tất yếu", "phải", "không thể tránh", "đã định"
- **Soft prediction (still banned)**: "có khả năng cao sẽ...", "thường thì sẽ..." → restate as observation about the present cách cục, not future
- **Outcome promises**: "sẽ thành công", "sẽ đổ vỡ", "sẽ vượt qua"

Replace with descriptions of the cách cục that is present *now*:

- Bad: "Đại Hạn 34–43 sẽ là giai đoạn phát tài."
- Good: "Đại Hạn 34–43 cư tại cung có Vũ Khúc Hóa Lộc tọa thủ — giai đoạn này khí tài tụ về vùng năng lực hành động cá nhân."

#### 2.1.2 No fortune-teller value words (with caveat)

Banned as standalone judgments: "tốt", "xấu", "may", "xui", "hung dữ", "phú quý", "bần tiện", "ác liệt".

The classical descriptors **cát / hung / phát / khảo / thuận / nghịch** are permitted **only as energetic descriptors with caveats**, primarily inside the **Truyền thống** layer:

- OK in Truyền thống: "Cách Dương Lương Mão Dậu — cổ thư luận là dạng phiêu bạt."
- OK in Truyền thống: "Tam phương hội cát — khí trợ dày."
- Not OK anywhere: "Mệnh tốt", "Mệnh xấu", "lá số đẹp", "cung này hung dữ".

In **Tâm lý** and **Tâm linh** layers, do not use cát/hung at all — translate into behavioral or contemplative observation.

#### 2.1.3 No code-switching to English (HARD RULE — applies to LLM output too)

App **thuần Việt 100%**. Banned trong **mọi** user-facing string + **mọi** LLM output:

- Lifestyle code-switch: "energy của bạn", "vibe của Tử Vi", "flow này", "level cao", "focus vào...", "deep dive", "insight", "pattern", "share"
- App chrome: "loading", "export", "save", "delete", "preview", "draft", "settings"
- Tech jargon: "API", "LLM", "cache", "config", "prompt", "model" (user-visible)
- Soft Anglicism: "fan của", "stress", "detail", "serious", "experience"

**LLM output enforcement** — system prompt phải khoá rule này. Bất cứ token tiếng Anh nào ngoài whitelist sẽ bị coi là lỗi văn phong, kể cả single word lẻ trong câu Việt. LLM **không được** code-switch dù chỉ một từ.

Exceptions (whitelisted):

- **Brand names**: Google, Apple, GitHub — khi đề cập brand thật
- **Domain names / URLs**: `opensource.solo.engineer/iztro` (technical reference)
- **File format names** trong context kỹ thuật: PDF, JSON, CSV — preferred form là "tệp PDF" / "tệp JSON"
- **Library / API references** trong tech doc / code comment: `iztro` library, `Supabase` — không xuất hiện trong luận giải LLM
- **Library/domain references in technical context**: `iztro` library, domain `opensource.solo.engineer/iztro` — keep as proper nouns; do not invent Vietnamese names for them.
- **Code-context strings** (placeholders, environment variables, internal keys) — not user-facing, not in scope.

When a tech word leaks into user copy, replace with thuần Việt — see Section 2.3 mapping table.

#### 2.1.4 Terminology surface rule

`Phản chiếu, không phải bói` remains the internal philosophy and LLM guardrail. In user-facing helper text, avoid using `khung phản chiếu` as a product label because it reads abstract. Prefer:

- `gợi ý quan sát` for default user-facing copy
- `mở luận giải` for navigation/action copy
- `tham chiếu dân gian` for Cân xương and similar folk-table supplements
- `quán chiếu` only sparingly in the Tâm linh layer

Examples:

- Bad: `Bạn có thể mở khung phản chiếu.`
- Good: `Bạn có thể mở luận giải.`
- Bad: `Đây là khung phản chiếu Cân xương.`
- Good: `Đây là tham chiếu dân gian, dùng như gợi ý quan sát.`

Do not mechanically replace `phản chiếu` when it literally means mirroring, or when it appears inside internal philosophy docs and safety prompts.

#### 2.1.5 No predictive imperative tone

Avoid commanding the user. The frame is invitational.

- Bad: "Hãy bấm để xem." / "Bấm vào đây."
- Better: "Bạn có thể bấm để xem." / "Bấm vào một cung để mở luận giải."

Single-word imperative button labels ("Xoá", "Đóng", "Lưu") are acceptable as button surfaces — they are conventional UI affordances, not directives in prose. The rule applies to **prose and helper text**, not to short action labels.

#### 2.1.5 No diagnostic tone in psychology layer

The Tâm lý layer is behavioral observation, not clinical diagnosis. Banned:

- "bạn có xu hướng narcissistic"
- "bạn bị attachment style avoidant"
- "bạn có dấu hiệu của rối loạn..."

Use behavioral observation instead:

- "thường biểu lộ thành việc giữ khoảng cách trong gắn kết thân mật"
- "có khuynh hướng tự đặt mình ở trung tâm khi cần được công nhận"
- "trong những giai đoạn dài, năng lượng này có thể nén lại thành phòng vệ"

#### 2.1.6 No claim-tone about soul nature

The Tâm linh layer never asserts what the user *is* in soul terms. Banned:

- "bạn LÀ Linh hồn già"
- "bạn LÀ Old Soul"
- "linh hồn của bạn đã chọn..."  (as definitive claim)

Replace with reflective framing:

- "cách cục này có thể đọc như..."
- "dấu hiệu này gợi mở rằng..."
- "có thể đọc như bài học của đời này..."

#### 2.1.6b Xu hướng phía trước (2026-12-01)

LLM luận giải được nói **xu hướng phía trước** — nhưng theo nhân quả và nhiều nhánh, có mốc vận hạn, không phán sự kiện.

- Cấu trúc: "nếu cứ … thì dễ …; nếu … thì …", kèm điểm làm nghiêng (thói quen, lựa chọn, môi trường).
- Mức độ: "dễ", "có xu hướng", "có khả năng cao". Cấm "sẽ", "chắc chắn", "tất", "nhất định", "số đã vậy".
- Mốc: Đại hạn đến cung nào, tuổi bao nhiêu; Lưu niên, Tiểu hạn khi luận vận hạn. Nói chủ đề nào nổi lên, không nói sự kiện.
- Vẫn cấm: sự kiện chắc theo năm, tuổi thọ, chết, bệnh nặng, định mệnh.
- Bố cục luận giải theo đời sống: mục 1 theo chủ đề cung (Quan Lộc: "Cách làm nghề"), mục 2 "Khi thuận", mục 3 "Khi nghịch", mục 4 "Xu hướng phía trước". Dữ kiện lá số chỉ làm điểm neo một vế, không liệt kê lại.
- Giọng Tân Biên: "an tại", "tọa thủ", "hội hợp", "xung chiếu", "án ngữ", "chủ về"; tên cách Hán-Việt nguyên văn; "phú rằng" chỉ khi có thật trong dữ liệu.

#### 2.1.6c Không dùng ẩn dụ thơ thay cho ý (2026-12-01)

Ẩn dụ thơ (ráng chiều, ngọn đèn, dòng sông, hạt mầm, cơn gió, cánh cửa, con thuyền, người đứng quanh làm sáng…) thay cho ý nói thẳng làm người đọc không biết thực tế nghĩa là gì. Câu kết, câu cuối đoạn và `outcome_summary` là chỗ dễ phạm nhất.

- Mỗi câu nói thẳng: sao nào, ở thế nào, gặp sao nào, kèm hệ quả đời thường cụ thể (làm nghề gì, quan hệ ra sao, dễ gặp điều gì).
- Câu kết là một quan sát nói thẳng, có hệ quả đời thường cụ thể, không phải một hình ảnh để người đọc tự đoán.
- Ẩn dụ chỉ giữ khi thật ngắn VÀ có câu giải nghĩa rõ ngay sau; ưu tiên bỏ. Ẩn dụ đã là thuật ngữ Tử Vi ("đế tinh", "Thái Dương ví với mặt trời" kèm nghĩa rõ) thì giữ.
- Bad: "Đây là phản vi kỳ cách: mặt trời lúc hãm không còn đọc như chìm hẳn, mà như còn ráng chiều có người đứng quanh làm sáng."
- Good: "Đây là phản vi kỳ cách: Thái Dương hãm vốn kém sáng, nhưng có Đào Hoa, Hồng Loan, Thiên Hỷ hội hợp nên sức sáng được bù lại — người mang cách này dù khởi đầu thiệt thòi vẫn có người giúp, dễ được quý mến và mở được đường."
- Bad: "Việc lành không cần ai thấy vẫn là việc lành." / "Đường nghề được vẽ ra bằng chính những lần dám làm lại."
- Good: "Việc tốt làm âm thầm, không cần ai biết, vẫn tích được phúc đức và giữ được lòng tin của người quanh mình."

#### 2.1.7 No open-ended questions at the end of any luận giải block

This is a hard rule that will surprise authors used to "facilitative" writing. **A luận giải block must end on a declarative observation or a contemplative statement, never a question.**

Why: questions at the end break the user's reading vibe — they shift the user from receiving reflection to performing self-interrogation. The reflection should land. The user can sit with it. If they want to journal, they will.

- Bad ending: "Bạn nghĩ sao về cách cục này?"
- Bad ending: "Liệu bạn có nhận ra mình trong điều này không?"
- Bad ending: "Câu hỏi gợi mở: bạn cảm thấy thế nào khi đọc đoạn này?"
- Good ending (Truyền thống): "Phận Mệnh hoàn toàn dựa vào bản thể tinh diệu của Dương Lương."
- Good ending (Tâm lý): "Người này được tin nhờ làm việc đều và giữ quan hệ lâu năm, không nhờ gây ấn tượng nhanh trước đám đông; tiếng tăm đến chậm nhưng giữ được lâu."
- Good ending (Tâm linh): "Việc tốt làm âm thầm, không cần ai biết, vẫn tích được phúc đức và giữ được lòng tin của người quanh mình."

The legacy `palace-questions.ts` (12 cung × 3 câu hỏi) is a separate **journal prompt surface** — not part of luận giải prose. Journal prompts are explicitly questions; that is fine because they live in a different UI region with a different contract.

#### 2.1.8 No hypotheticals about stars or mutagens not present in the chart

The chart is a concrete cách cục. Luận giải must read **what is**, not what could be. Banned:

- "nếu gặp Tả Hữu thì..."
- "nếu Hóa Khoa hội chiếu thì cách này sẽ thành..."
- "thiếu Lộc Tồn — nếu có thì..."

Permitted as **observation of absence**:

- "Tứ Hóa không nhập Mệnh."
- "Tam phương không có Hóa hội chiếu — phận Mệnh dựa vào bản thể tinh diệu."
- "Mệnh không có chính tinh tọa thủ — mượn cung đối."

The distinction: stating what *is not present* is observation. Speculating what *would happen if* something were present is fortune-teller move.

---

### 2.2 Tử Vi technical terminology (CRITICAL)

These terms have specific technical meanings. Wrong term = wrong reading. Get these right.

#### 2.2.1 Phi hóa flow (mutagen movement)

When a mutagen flies from one palace to another, the verbs are:

- **`nhập`** — phi hóa flowing INTO a palace.
  - "Hóa Lộc nhập Phu Thê" (Lộc flies into the Spouse palace)
  - "Hóa Kỵ nhập Tật Ách" (Kỵ flies into the Affliction palace)
- **`xuất`** — phi hóa flowing OUT FROM a palace, viewed from the source.
  - "Phu Thê xuất Hóa Quyền nhập Tài Bạch"
- **`tự hóa`** — a palace's own stem produces a mutagen on a star sitting in that same palace (self-mutagen).

**Banned alternatives** that have crept in from casual writing:

- ❌ "Hóa Lộc bay vào Phu Thê" (too casual; loses the technical register)
- ❌ "Hóa Kỵ đáp vào Tật Ách"
- ❌ "Hóa Quyền rơi vào Phúc Đức"

The verbs `nhập / xuất` are non-negotiable in luận giải prose. In informal UI helper text, you may write "4 hóa từ thiên can X đến vị trí các sao tương ứng" — but not "bay vào".

#### 2.2.2 Sao positioning at a palace

Each of these has a precise meaning:

- **`tọa thủ`** — chính tinh sitting in/guarding a palace as the primary star.
  - "Thái Dương tọa thủ Mệnh"
  - "Tử Vi tọa thủ Quan Lộc"
- **`tá thủ`** — phụ tinh / sát tinh standing in / borrowing position. Used for non-chính-tinh stars or when a palace has no chính tinh and another star covers the role.
  - "Hữu Bật tá thủ Thiên Di"
  - "Hồng Loan tá thủ Phu Thê"
- **`đồng cung`** — multiple stars in the same palace, named together.
  - "Thái Dương cùng Thiên Lương đồng cung tọa thủ Mệnh"
- **`giáp`** — adjacent palace influence (the palaces on either side of the target). "Cách Khôi Việt giáp Mệnh" — Thiên Khôi and Thiên Việt sit in palaces directly adjacent to Mệnh.
- **`đối`** / **`xung`** — opposite palace (180° across). Often used as the noun "đối cung". "Mệnh ở Dậu, đối cung là Mão." Use **`xung`** specifically when describing a clashing dynamic; **`đối`** is the structural fact.
- **`hội chiếu`** — tam phương stars projecting INTO Mệnh (or whichever palace is being read). "Tam phương hội chiếu Hóa Khoa."
- **`tam phương tứ chính`** — the four-palace cluster: Mệnh + đối cung (Thiên Di) + two tam hợp palaces. The standard Tử Vi reading set.

When in doubt: a chính tinh **tọa thủ**, a phụ tinh **tá thủ** or **đồng cung**, a far star **hội chiếu**, an adjacent palace **giáp**, an opposite palace is the **đối cung** and the dynamic is **xung**.

#### 2.2.3 Hán-Việt terms — keep (~30% budget — only essential)

Hán-Việt **chỉ chiếm ~30%** trong văn xuôi luận giải (xem Section 3.1). Whitelist dưới đây là các term **bắt buộc giữ** vì:
- Domain identity (tên sao / cung / cách cục)
- Không có equivalent thuần Việt rõ ràng (Tứ Hóa, Tuần, Triệt)
- Đã trở thành thuật ngữ chuẩn (chính tinh, phụ tinh, sát tinh, tọa thủ, tá thủ)

**Phần còn lại trong câu (~70%) phải là tiếng Việt hiện đại.** Tránh Hán-Việt thừa: "tinh diệu" → "sao", "thất thời" → "không đắc thời" / "ở vị tối", "phận Mệnh" → "Mệnh", "cốt cách" → "khí chất / bản thể"...

**12 cung:**
Mệnh, Thân, Phúc Đức, Quan Lộc, Phu Thê, Tử Nữ, Tài Bạch, Tật Ách, Thiên Di, Nô Bộc, Điền Trạch, Phụ Mẫu, Huynh Đệ.

**14 chính tinh:**
Tử Vi, Thiên Phủ, Thái Dương, Thái Âm, Vũ Khúc, Liêm Trinh, Thiên Đồng, Thiên Cơ, Tham Lang, Cự Môn, Thất Sát, Phá Quân, Thiên Tướng, Thiên Lương.

**Tứ Hóa:**
Tứ Hóa, Hóa Lộc, Hóa Quyền, Hóa Khoa, Hóa Kỵ.

**Selected phụ / sát / cát tinh** (do not translate when used by name):
Văn Xương, Văn Khúc, Tả Phù, Hữu Bật, Thiên Khôi, Thiên Việt, Hỏa Tinh, Linh Tinh, Đà La, Kình Dương, Lộc Tồn, Thiên Mã, Hồng Loan, Thiên Hỷ, Hàm Trì, Thiên Diêu, Cô Thần, Quả Tú.

**Cấu trúc + thời:**
Tuần, Triệt, Cách cục, Tam phương, Tam hợp, Lục Hợp, Lục Xung, Lục Hại, Đại Hạn, Lưu Niên, Tiểu Hạn, Lưu Nguyệt, Lưu Nhật, Bản Mệnh.

**Brightness levels** (keep the Hán-Việt single-syllable form):
miếu, vượng, đắc, lợi, bình, hãm, hạn.

When translating *for the user* who may not know the term, do it inline as a brief gloss — never replace the term:

- OK: "Tam phương tứ chính (Mệnh + đối cung + hai cung tam hợp)"
- OK: "Tứ Hóa năm Bính (bốn hóa của thiên can Bính: Lộc — Thiên Đồng, Quyền — Thiên Cơ, Khoa — Văn Xương, Kỵ — Liêm Trinh)"
- Not OK: replacing "tam phương tứ chính" with "bốn cung trọng yếu" in body prose.

---

### 2.3 Thuần Việt for app chrome

App chrome — buttons, status messages, form labels, error text — must be thuần Việt. Tử Vi domain terms remain Hán-Việt (per 2.2.3), but every other surface is translated.

Mapping table (extend this table when you find new code-switches; do not invent translations on the fly):

| English / code-switch | Thuần Việt |
|---|---|
| chart | lá số |
| natal chart | lá số gốc / Bản Mệnh |
| interpret / interpretation | luận giải |
| save / saved | lưu / đã lưu |
| export | xuất |
| download | tải về |
| upload | tải lên |
| loading | đang dọn dữ liệu / đang chuẩn bị |
| settings | tuỳ chỉnh / cấu hình |
| close | đóng |
| open | mở |
| view | xem / chiêm |
| more | thêm |
| edit | sửa / chỉnh |
| delete | xoá |
| cancel | hủy |
| confirm | xác nhận |
| error | có sự cố / không thực hiện được |
| try again / retry | thử lại |
| sign in | đăng nhập |
| sign out | thoát / đăng xuất |
| email (in body text) | thư điện tử (or keep "email" in pure tech context — input field placeholder, etc.) |
| password | mật khẩu |
| reset | đặt lại |
| share | chia sẻ |
| copy | sao chép |
| paste | dán |
| link | đường dẫn |
| send | gửi |
| sent | đã gửi |
| preview | xem trước |
| draft | bản nháp |
| publish | đăng |
| feedback | phản hồi |
| support | trợ giúp |
| about | giới thiệu |
| terms | điều khoản |
| privacy | bảo mật |
| menu | trình đơn / mục |
| filter | lọc |
| sort | sắp xếp |
| search | tìm kiếm |
| feature | tính năng |
| account | tài khoản |
| profile | hồ sơ |
| dashboard | trang tổng quan |
| notification | thông báo |
| reminder | nhắc nhở |
| history | lịch sử |
| version | phiên bản |
| cache | bộ nhớ đệm |
| config / configuration | cấu hình |
| layer | tầng |
| frame | khung |
| frame (verb) | đặt khung |

When a word legitimately has no clean Vietnamese equivalent (rare in this product), prefer **describing the concept** over importing the English. Example: "PDF" can stand alone if anchored in Vietnamese context — "Xuất tệp PDF" or "Tải về báo cáo PDF" is acceptable; bare "Xuất PDF" reads as code-switch.

---

## Section 3 — Three-layer voice characteristics

Each layer has a distinct register. The same chart fact reads differently in each. When writing, pick a layer first, then commit to its register.

### 3.1 Layer: Truyền thống

**Voice characteristics (v1.2 — cổ điển + hiện đại 30/70):**

- **~30% Hán-Việt** dành cho **tên sao**, **tên cung**, **tên cách cục**, **Tứ Hóa**, và các thuật ngữ kỹ thuật (tọa thủ, tá thủ, tam phương tứ chính, đồng cung, hội chiếu, đại hạn, lưu niên...). Đó là cốt cách Tử Vi không thay được.
- **~70% tiếng Việt hiện đại** mô tả động thái, năng lượng, dynamic. Câu rõ ràng, dễ đọc — không bí hiểm, không học giả hoá.
- Brightness narrative: dùng **"sáng / tối"** trong văn xuôi ("ở vị tối", "rất sáng", "đủ sáng", "ám"), giữ tên kỹ thuật ngắn (Miếu/Vượng/Đắc...) cho annotation chip + tóm tắt.
- Energy descriptors hợp ngữ cảnh: "thuận / nghịch", "có lực / mất lực", "phát / nén", "có chiều thuận", "đầy lực" — preferred over "cát / hung / phù / khắc" trong văn xuôi (annotation thì OK).
- Declarative throughout. Observational. Never predictive.

**Audience:** Readers thinking-first, ý thức về văn hoá nhưng không cần học cổ. Họ muốn đọc một luận giải có chiều sâu Tử Vi, **viết bằng tiếng Việt rõ ràng**.

**Length:** 150–250 từ per section.

**Recommended structure:**

1. **Vị trí + chính tinh** — đặt khung: "Mệnh nằm tại cung X, chính tinh là Y..."
2. **Sao phụ trợ + cách cục đồng cung** — "Cùng cung có Thiên Việt, Thiên Hỷ..."
3. **Tam phương tứ chính** — đọc bốn-cung-trọng-yếu: "Đối cung là Z; tam hợp Tài Quan có..."
4. **Phi hóa** — đọc Tứ Hóa (Lộc / Quyền / Khoa / Kỵ): "Hóa Lộc nhập Phu Thê, Hóa Quyền nhập Phúc Đức..."
5. **Tổng kết** — một quan sát declarative về cách cục tích hợp.

**Tone rules:**

- Declarative, observational. **Never predictive.** "Cổ thư luận là..." OK; "sẽ phú quý..." không OK.
- Trích cổ phú **chỉ khi citing nguồn thật** (Cốt Tủy Phú, Thái Vi Phú, Đẩu Số Toàn Thư, Tử Vi Đẩu Số Tân Biên). Không fabricate "phú rằng". Nếu không citation được, viết bằng giọng riêng.
- Khi iztro lệch với Việt phái về brightness, theo Việt phái; có thể note "(theo phái Trung là X)" khi cần.
- **THUẦN VIỆT TUYỆT ĐỐI** — không lẫn tiếng Anh trong văn xuôi (energy, vibe, level, focus, frame, layer...). Hán-Việt OK theo whitelist 2.2.3.

**Ending:** Một quan sát declarative về cách cục. **Không bao giờ là câu hỏi.**

### 3.2 Layer: Tâm lý

**Voice characteristics:**

- **Anchor in the Tử Vi term FIRST**, then translate to a behavioral observation in modern Vietnamese. The Tử Vi anchor must be recognizable — this is not "psychology that happens to mention some star names". It is "Tử Vi behavior reading expressed in modern terms".
- Modern psychology vocabulary is permitted: Big Five, attachment style, cognitive bias, secondary attachment, regulation, repair. Use sparingly, as glosses.
- Avoid Jungian shadow vocabulary unless the cách cục genuinely calls for it. "Thuận" and "Nghịch" are the project's house terms for the light/shadow pair.
- **Not diagnostic.** Behavior observation, not clinical labeling.

**Audience:** Readers who want to understand themselves through the chart, not necessarily fluent in Tử Vi terminology. They will accept Hán-Việt anchors with brief unpacking.

**Length:** 150–250 từ per section.

**Tone rules:**

- Use observational hedges: "thường biểu lộ thành...", "có khuynh hướng...", "trong những giai đoạn dài...", "dễ rơi vào trạng thái...", "có thể đọc như..."
- Translate cách cục names into a behavioral pattern: "Cách Dương Lương Mão Dậu — biểu lộ ra thành xu hướng phiêu lưu, dịch chuyển, không thoải mái với khán đài cố định."
- Frame star pairs as competing or compounding inner pulls. "Hai dòng năng lượng chính của bản thể là **muốn soi sáng** (Thái Dương) và **muốn bảo bọc** (Thiên Lương)..."
- Both light and shadow must appear — never only one side. Voice them as the same field expressed in different conditions, not as moral poles.

**Banned in this layer:**

- Diagnostic labels ("narcissistic", "avoidant attachment" as a label applied to the user)
- Pop-psychology imperatives ("bạn cần học buông bỏ", "bạn nên tập thiền")
- Cát/hung descriptors (those belong to Truyền thống)

**Ending:** A declarative summary about the dynamic. **Never a question.**

### 3.3 Layer: Tâm linh

**Voice characteristics:**

- Light Phật-Đạo register, with Đạo Lão accent. Quiet, contemplative. Não nề là sai — không cần thê lương. Bình thản, sâu, mở.
- This layer is **opt-in**. The user has already chosen Tâm linh. The voice can speak its full register — but never preach.
- House concepts (plain Vietnamese spiritual vocabulary, familiar to readers and close to Tử Vi): **nhân quả**, **nghiệp duyên**, **phúc đức**, **tu tâm**, **gieo trồng / gieo và gặt**, **buông bỏ**, **trả nợ (nghĩa nghiệp)**, **duyên lành**, **bài học của đời này**. One concrete idea per paragraph, tied to daily life (nhà cửa, tiền bạc, con cái, bạn bè, sức khỏe). Short sentences.
- Retired (2026-12): the old frame terms "Tín hiệu (bên trong)", "Màn hình 3D (chung)", "Người Chứng Kiến" and similar abstractions ("cộng hưởng", "rung động / tần số", "đứng đúng vai", "tầng tâm thức"). Do not use them, and do not keep them with a gloss. A test (`tests/no-legacy-spiritual-terms.test.ts`) guards src/ and content/.

**Audience:** Readers who already accept the spiritual frame. They want depth and contemplation, not proselytizing.

**Length:** 150–200 từ per section. Slightly shorter than other layers — depth comes from compression.

**Tone rules:**

- Use careful observation framing: "cách cục này có thể đọc như bài học của đời này...", "dấu hiệu này gợi mở rằng...", "phần phúc đức này có dịp..."
- Signature move: name one concrete cause-and-effect or letting-go moment ("gieo điều lành mà không đòi được thấy", "buông một nếp cũ trước khi trao cho người sau"). Do not stack several abstract ideas in one paragraph.
- Not preaching: do not write "bạn cần buông bỏ", "bạn nên tha thứ", "bạn phải chấp nhận".
- Not claiming soul nature: do not write "bạn LÀ Linh hồn già", "bạn LÀ Old Soul", "linh hồn của bạn đã sống nhiều kiếp".
- Frame the hardest cách cục as a lesson of this life without making it sound deserved or punitive. "Có thể đọc như bài học của đời này..." is acceptable; "bạn bị nghiệp nặng", "linh hồn đã chọn", "kiếp trước" are not.

**Ending:** A contemplative declarative. Often a short, balanced, slightly aphoristic sentence. **Never a question.**

---

## Section 4 — Canonical voice samples

These three paragraphs are the gold standard. They have been approved by the project owner. All future luận giải should match this voice and depth. When a model or author is uncertain whether their writing is on-voice, they should re-read these and compare cadence, register, and ending.

**Sample chart context (used for all three samples below):**

- Mệnh tại Dậu: Thái Dương Hãm + Thiên Lương Hãm (theo Việt phái) đồng cung tọa thủ.
- Đồng cung Mệnh: Thiên Việt + Thiên Hỷ + Hàm Trì.
- Thân cư Mệnh.
- Đối cung Mão: Hữu Bật, Hồng Loan tá thủ; không chính tinh tọa thủ.
- Tài Bạch (Tỵ): Thái Âm Hãn đồng cung Lộc Tồn.
- Quan Lộc (Sửu): không chính tinh tọa thủ.
- Tứ Hóa năm Bính: Hóa Lộc nhập Phu Thê (Thiên Đồng), Hóa Quyền nhập Phúc Đức (Thiên Cơ), Hóa Khoa nhập Phụ Mẫu (Văn Xương), Hóa Kỵ nhập Tật Ách (Liêm Trinh).

### 4.1 Sample — Truyền thống (v1.2 — register 30/70)

> Mệnh nằm tại cung Dậu, hai chính tinh đồng cung tọa thủ là **Thái Dương** và **Thiên Lương**. Theo Việt phái, cả hai đều ở vị tối tại đây — Thái Dương đã ngả về tây, Thiên Lương rời đất nhà — kết thành **cách Dương Lương Mão Dậu**, cổ thư luận là dạng phiêu bạt, hay phải lao lực dịch chuyển.
>
> Cùng cung có **Thiên Việt** — quý nhân ám trợ, không hiện rõ mà đến đúng lúc cần. **Thiên Hỷ** và **Hàm Trì** cũng đứng tại Mệnh: tính tình hoà nhã, có duyên với người, song cũng dễ động tâm, dễ bị cuốn theo tình cảm. **Thân cư Mệnh** — bản thể và hành trình hợp làm một, không có vùng "hậu trường" tách riêng.
>
> Đối cung Thiên Di tại Mão không có chính tinh tọa thủ, chỉ có **Hữu Bật** và **Hồng Loan** tá thủ — ngoài đường có người trợ, có duyên gặp gỡ, nhưng không có sao chính làm trục, đi nhiều mà khó định một chỗ.
>
> Tam hợp Tài Quan: Tài Bạch tại Tỵ là **Thái Âm** ở vị tối, đi cùng **Lộc Tồn** — tài thuộc dạng âm, tích tụ chậm, hợp nguồn thu đều đặn hơn là phát đột biến. Quan Lộc tại Sửu không có chính tinh — không hợp con đường công danh chính thống, hợp tự lập nghề riêng.
>
> Tứ Hóa năm Bính: **Hóa Lộc nhập Phu Thê** (qua Thiên Đồng), **Hóa Quyền nhập Phúc Đức** (qua Thiên Cơ), **Hóa Khoa nhập Phụ Mẫu** (qua Văn Xương), **Hóa Kỵ nhập Tật Ách** (qua Liêm Trinh) — không Hóa nào nhập Mệnh, tam phương cũng không có Hóa hội chiếu. Mệnh hoàn toàn dựa vào hai chính tinh gốc, không có khí phù trợ trực tiếp từ Tứ Hóa năm sinh.

**What to notice (v1.2 register):**

- Hán-Việt giữ ở **tên sao, tên cung, tên cách cục, Tứ Hóa, các thuật ngữ kỹ thuật** (tọa thủ, tá thủ, đồng cung, hội chiếu, tam phương, đối cung) — ~30%.
- Tiếng Việt hiện đại làm phần mô tả động thái — ~70%. Đọc trôi, không bí hiểm.
- Brightness dùng "ở vị tối" thay "Hãm địa" trong văn xuôi (annotation chip vẫn ghi "Hãm").
- "không có vùng hậu trường tách riêng", "hay phải lao lực dịch chuyển", "tự lập nghề riêng" — đều là tiếng Việt thường, không Hán-Việt nặng.
- "Cổ thư luận là..." là generic attribution — OK. Không fabricate "phú rằng".
- Closing line declarative tuyệt đối: "Mệnh hoàn toàn dựa vào hai chính tinh gốc, không có khí phù trợ trực tiếp từ Tứ Hóa năm sinh." Không câu hỏi, không prediction.

### 4.2 Sample — Tâm lý

> Mệnh có Thái Dương và Thiên Lương cùng tọa thủ tại Dậu, cả hai ở vị Hãm theo Việt phái. Hai dòng năng lượng chính của bản thể là **muốn soi sáng** (Thái Dương) và **muốn bảo bọc** (Thiên Lương) — cả hai đều mạnh trong tâm, song thường không tìm được sân khấu xứng tầm.
>
> Đối cung Thiên Di không chính diệu — môi trường ngoài thường không định hình rõ vai trò. **Hữu Bật, Hồng Loan tá thủ Thiên Di** nói rằng có duyên gặp người, có người trợ, nhưng vai diễn ngoài đường không cố định.
>
> Tài Bạch tọa Thái Âm Hãn đồng cung Lộc Tồn — **tài đến từ tích tụ đều, từ kỹ năng và đồng hành dài hạn**, không đến từ phát nổ.
>
> Hàm Trì + Thiên Hỷ đồng cung Mệnh: dễ kết nối, có sức hút mềm — nhưng cũng dễ bị cuốn theo người khác. **Thân cư Mệnh**: không có mặt nạ tách khỏi bản thể — nội tâm và hình tướng đồng quy, mỗi việc làm đều chạm thẳng vào lõi.
>
> Đây là kiểu người không dựa vào sân khấu để được nhìn nhận. Họ được tin nhờ làm việc đều và giữ quan hệ lâu năm, không nhờ gây ấn tượng nhanh trước đám đông; tiếng tăm đến chậm nhưng giữ được lâu.

**What to notice:**

- Each paragraph anchors in a Tử Vi term first, then unpacks behaviorally.
- The behavioral observations are specific enough to be useful, hedged enough not to diagnose.
- "Hai dòng năng lượng chính của bản thể" is an inner-pull frame — used when two stars compete or compound.
- Both light and shadow appear: "có sức hút mềm — nhưng cũng dễ bị cuốn theo người khác."
- Closing is a clean, confident declarative observation about the dynamic. No question, no prescription.

### 4.3 Sample — Tâm linh

> Cách cục Dương Lương cùng Hãm tại Dậu, **không Hóa nào nhập Mệnh hay tam phương** — đây là dấu hiệu của một bản mệnh dựa hoàn toàn vào tinh diệu gốc, không có "gió thuận" từ Tứ Hóa năm sinh phù trợ trực tiếp.
>
> Cách cục này có thể đọc như bài học của đời này: **không trông vào Tứ Hóa nâng đỡ**, mà tự giữ lòng nhân và việc lành khi không ai phong cho vai trò. Phúc đức ở đây được gieo bằng việc làm, không bằng danh.
>
> **Thân cư Mệnh**: bài học cũng không tách thành hai phần — con người và việc làm là một. Mỗi việc làm đều chạm thẳng vào lõi, không có vai diễn để rút về.
>
> Cái tôi muốn có sân khấu, muốn ai đó ghi nhận lòng tốt. Tu tâm ở đây là làm việc tốt mà không đòi được thấy, và để việc ấy tự nói thay mình.
>
> Việc tốt làm âm thầm, không cần ai biết, vẫn tích được phúc đức; điều đã làm ra thì có lúc được đáp lại, dù không đúng nơi mình trông.

**What to notice:**

- Compression — shorter than the other two samples, but with no loss of depth.
- "Cách cục này có thể đọc như..." is a hedge that signals the reflective frame — never claims soul nature.
- The Witness reference is used once, where the cách cục genuinely invites it (the Mệnh-anchored Thân tightens ego/Witness duality).
- The closing aphorism is balanced and slightly tautological by design — a contemplative landing, not a moral.
- The word "ego" is permitted in this layer as a thin import; it carries the precise meaning needed and there is no good Vietnamese single-word equivalent for "small-self ego pull". Use sparingly.

---

## Section 5 — Common rewrite patterns

Eight to ten representative strings drawn from `docs/ui-text-audit.md`, with before / after / why. Use this table as a pattern reference; the audit document holds the full list.

| File:Line | Before | After | Why |
|---|---|---|---|
| `ExportMenu.tsx:67` | "Xuất PDF" | "Xuất tệp PDF" hoặc "Xuất lá số" (chế độ "Chỉ lá số") | "Xuất PDF" reads as code-switch. "Xuất tệp PDF" anchors in Vietnamese. "Xuất lá số" is even better when context is clear — it speaks the domain. |
| `PdfExportOverlay.tsx` (status) | "Đang dựng PDF" | "Đang dựng tệp PDF" | Same anchor; small but consistent. "Đang dựng" is fine as the verb. |
| `OnboardScreen.tsx:146` | `title="Xoá"` | `title="Xoá lá số này"` (no question mark; declarative-imperative tooltip) | A bare "Xoá" tooltip is fine on the button surface but the title attribute is read by assistive tech as a sentence — the longer form reads more humanely. Question marks in tooltips invite uncertainty; avoid. |
| `ChartScreen.tsx:318` | "Bấm vào một cung để đọc khung phản chiếu." | "Bạn có thể bấm vào một cung để mở luận giải." | Imperative → invitational. Also removes `khung phản chiếu` from app chrome; `mở luận giải` names the action more clearly. |
| `OverviewScreen.tsx:694` | 'Bấm "Luận giải khía cạnh" để LLM phân tích bức tranh đan xen giữa các cung trong khía cạnh này.' | 'Bạn có thể bấm "Luận giải khía cạnh" để xem phân tích bức tranh đan xen giữa các cung trong khía cạnh này.' | Removes the user-visible "LLM" (code-switch + leaks implementation) and softens the imperative. |
| `OverviewScreen.tsx:162` | "Không tải được kiến thức: {error}" | "Chưa đọc được dữ liệu Tử Vi: {error}" | "Tải được" reads tech-y. "Đọc được dữ liệu" is gentler and consistent with the reflective register. |
| `SignInPage.tsx:70` | "Em đã gửi đường dẫn xác thực đến..." | "Đường dẫn xác thực đã được gửi tới..." | First-person "Em" is overly casual for a Tử Vi reflection app. Passive voice is neutral and respectful. |
| `SignInPage.tsx:105` | placeholder `email@example.com` | `vidu@gmail.com` (or domain example) | English-language placeholder example breaks thuần Việt commitment. Vietnamese-flavored example is fine; the input still accepts any email. |
| `SettingsDrawer.tsx:236` | '↩ Cấu hình này được lưu trên trình duyệt. Khi đổi cấu hình, các luận giải đã có cache vẫn được dùng lại; nếu cấu hình mới chưa có cache, bấm "Luận giải" để tạo mới.' | 'Cấu hình được lưu trên trình duyệt của bạn. Các luận giải đã tạo trước đó vẫn dùng lại được. Nếu cấu hình mới chưa có sẵn luận giải, bạn có thể bấm "Luận giải" để tạo mới.' | Breaks one dense sentence into three readable ones. Replaces "cache" with "đã tạo trước đó" / "có sẵn luận giải" — implementation detail removed. |
| `foreword.ts:42` (PDF section title) | "Khung lá số — nạp âm, Mệnh-Cục, Thân vị, Mệnh chủ và Thân chủ" | (keep — no change needed) | Already on-voice: thuần Việt + Hán-Việt domain terms held. |
| LLM system prompt directive | "Output should be in Vietnamese only." | "Toàn bộ kết quả PHẢI bằng tiếng Việt." | Both intent identical, but the Vietnamese instruction in a Vietnamese-output system prompt is stronger — the model anchors register from instructions. The current prompt at `src/lib/interpretation/llm-prompt.ts:78–99` already does this; preserve it during Sprint 1. |
| LLM directive — endings | (none) | "Mỗi luận giải KẾT BẰNG MỘT CÂU QUAN SÁT TRẦN THUẬT — KHÔNG kết bằng câu hỏi mở." | New rule per Section 2.1.7. The current prompt does not enforce no-question-at-end; Sprint 1 must add this directive. |
| LLM directive — hypotheticals | (none explicit) | "Luận giải PHẢI bám đúng cách cục thực tế của lá số. KHÔNG dùng giả định 'nếu có X thì...' về sao hay Tứ Hóa không có trong lá số. Được phép quan sát sự vắng mặt: 'Tứ Hóa không nhập Mệnh.'" | New rule per Section 2.1.8. Add to system prompt during Sprint 1. |

---

## Section 6 — Sprint 0.3 implementation notes

Brief instructions for the agent applying UI rewrites. Read `ui-text-audit.md` first for the full list; this section is process guidance.

1. **Group edits by file.** One file = one logical commit. ChartScreen.tsx all-in-one; SettingsDrawer.tsx all-in-one; etc. Avoid commits that shotgun across components.
2. **Commit per screen / area for review-able PRs.** Suggested grouping: (a) chrome (AppHeader / Footer / Settings / ActiveSettingsBanner), (b) onboarding (OnboardScreen + auth), (c) chart surfaces (ChartScreen + PalaceScreen + OverviewScreen), (d) export (ExportMenu + PdfExportOverlay + PDF builders). Four PRs is the right granularity.
3. **Cross-reference this guide when uncertain.** If a string flagged in the audit doesn't have a clear rewrite in either the audit or this guide, surface it back to the project owner — do not invent a rule.
4. **Don't touch knowledge content.** All `src/lib/interpretation/clusters.ts`, `axes.ts`, `triangles.ts`, `special-patterns.ts`, `composer.ts`, and any Supabase knowledge content are out of scope for Sprint 0.3. Those will be re-compiled in Sprints 1–3 with this voice guide as the spec.
5. **Don't touch the LLM system prompt.** `src/lib/interpretation/llm-prompt.ts` is Sprint 1 scope. The audit already verifies it has no user-facing strings.
6. **Verify no new code-switches introduced.** Before each commit, grep your diff for English words: `grep -E '(loading|export|cancel|delete|preview|email|account)' --include='*.tsx' --include='*.ts' -rn src/` — and review hits.
7. **Translate Hán-Việt with care.** Section 2.2.3 lists the terms that stay Hán-Việt. Do not "thuần Việt-ize" Mệnh, Phúc Đức, Tứ Hóa, etc.
8. **Don't touch knowledge JSON / Supabase content** in Sprint 0.3 even if you see content that violates this guide — track it in a follow-up issue.

---

## Section 7 — Glossary of voice terms used in this guide

For non-Tử Vi practitioners reading this guide, brief definitions of the terms used above:

**Tử Vi positioning verbs:**

- **tọa thủ** — a chính tinh (one of the 14 main stars) sits in and "guards" the palace as its primary star.
- **tá thủ** — a non-chính-tinh (or a borrowed star) stands in the palace to fill the role; common when no chính tinh is present.
- **đồng cung** — multiple stars share the same palace.
- **giáp** — a palace adjacent (on either side) influences the central palace.
- **đối** — the opposite palace, 180° across the chart.
- **xung** — clashing relationship, often the dynamic of an opposite palace.
- **hội chiếu** — distant stars projecting their influence into the palace via tam phương tứ chính.
- **nhập** — a phi hóa (mutagen) flowing INTO a palace.
- **xuất** — a phi hóa flowing OUT FROM a palace.
- **tự hóa** — a palace's own stem produces a mutagen on a star sitting inside it (self-mutagen).

**Structural concepts:**

- **Layer / Tầng** — the reading register: Truyền thống (classical), Tâm lý (psychological), Tâm linh (spiritual). The user picks one; voice changes accordingly.
- **Frame / Khung** — Bản chất (innate-design framing) vs Bài học (soul-curriculum framing). Orthogonal to layer.
- **Mệnh** — the destiny palace; the primary self-anchor of the chart.
- **Thân** — the body/path palace; sometimes coincides with Mệnh ("Thân cư Mệnh").
- **Tứ Hóa** — the four mutagens (Hóa Lộc, Hóa Quyền, Hóa Khoa, Hóa Kỵ) derived from the year stem.
- **Cách cục** — a named star-and-position pattern (e.g., "Dương Lương Mão Dậu") with classical interpretive tradition.

**Voice register terms:**

- **thuần Việt** — pure Vietnamese; no English code-switch. App chrome standard.
- **Hán-Việt** — Sino-Vietnamese; the technical vocabulary of Tử Vi. Kept as-is in domain content.
- **Việt phái** — the Vietnamese school of Tử Vi (Thái Thứ Lang as canonical; Thiên Lương + Nguyễn Phát Lộc as secondary). The project's interpretive default.
- **Bắc phái / Trung Châu phái** — Northern Chinese schools that iztro defaults to. Used for cross-checking, not as primary reading.
- **cát / hung / phát / khảo / thuận / nghịch** — classical energetic descriptors. Permitted in Truyền thống with caveats; not in Tâm lý / Tâm linh.

---

**End of voice guide.**

When this guide is unclear or appears to conflict with itself, escalate to the project owner — do not silently choose a side. The whole point of having a single source of truth is that it stops being one when it forks under pressure.
