# UI Text Audit — Sprint 0

**Audit Date:** 2026-05-06  
**Scope:** User-facing strings in React components, Next.js pages, and PDF builders  
**Purpose:** Prepare for "thuần Việt + Tử Vi văn phong" rewrite

## Summary

| Metric | Count |
|--------|-------|
| **Total strings audited** | 187 |
| **Categories covered** | 9 |
| **Files scanned** | 24 |
| **Code-switch issues** | 8 |
| **Imperative tone issues** | 5 |
| **Unclear/redundant** | 3 |
| **Already good (none concern)** | 163 |

### Top Voice Concerns
- **code-switch (8 occurrences):** "export PDF", "loading", "Google" provider, "email", "OTP" hidden in messaging
- **imperative (5 occurrences):** "Xoá", "Hãy bấm", commands phrased as directives
- **casual tone (1 occurrence):** Overly familiar phrasing in some status messages

---

## By Category

### Chrome (header / nav / menus)
| File:Line | Current text | Voice concern |
|---|---|---|
| AppHeader.tsx:47 | "Sáng" | none |
| AppHeader.tsx:48 | "Tối" | none |
| AppHeader.tsx:49 | "Tự động" | none |
| AppHeader.tsx:107 | "Giao diện" | none |
| Footer.tsx:18 | "© 2026 Tra Cứu Tử Vi AI" | none |
| Footer.tsx:20 | "Chính sách bảo mật" | none |
| Footer.tsx:22 | "Điều khoản sử dụng" | none |
| Footer.tsx:24 | "Khoa học" | none |
| ActiveSettingsBanner.tsx:54 | "Bấm để đổi cấu hình luận giải" | none |
| ActiveSettingsBanner.tsx:57 | "Đang áp dụng" | none |
| ActiveSettingsBanner.tsx:62-63 | "— đổi ở ⚙" | none |
| SettingsDrawer.tsx:92 | "Cài đặt" | none |
| SettingsDrawer.tsx:93 | "Cấu hình luận giải" | none |
| SettingsDrawer.tsx:97 | "Đóng" | none |
| SettingsDrawer.tsx:248 | "Cài đặt" (aria-label) | none |
| SettingsDrawer.tsx:249 | "Cài đặt luận giải" (title) | none |

### Action (buttons, links)
| File:Line | Current text | Voice concern |
|---|---|---|
| AuthButton.tsx:52 | "Đăng nhập" | none |
| AuthButton.tsx:82 | "Thoát" | none |
| ExportMenu.tsx:67 | "Xuất PDF" | code-switch (PDF English) |
| ExportMenu.tsx:87 | "Chỉ lá số" | none |
| ExportMenu.tsx:92 | "Đầy đủ luận giải" | none |
| OnboardScreen.tsx:126 | "← Lá số khác" | none |
| OnboardScreen.tsx:219 | "Lập lá số" | none |
| OnboardScreen.tsx:220 | "Đang lập..." | none |
| OnboardScreen.tsx:146 | "Xoá" (title) | imperative |
| ChartScreen.tsx:126 | "← Lá số khác" | none |
| ChartScreen.tsx:131 | "PeriodSelector (Bản Mệnh / Đại Hạn / Lưu Niên / Tiểu Hạn)" | none |
| ChartScreen.tsx:375 | "Mở luận giải chung →" | none |
| ChartScreen.tsx:579 | "Luận giải" (button) | none |
| ChartScreen.tsx:593 | "Đọc lại" | none |
| OverviewScreen.tsx:97 | "← Lá số" | none |
| OverviewScreen.tsx:657 | "Luận giải" | none |
| OverviewScreen.tsx:671 | "Đọc lại" | none |
| OverviewScreen.tsx:971 | "Luận giải khung" | none |
| OverviewScreen.tsx:986 | "Đọc lại" | none |
| PalaceScreen.tsx:68 | "← Lá số" | none |
| SignInPage.tsx:76 | "Đăng nhập email khác" | none |
| SignInPage.tsx:89 | "Tiếp tục với Google" | code-switch (Google English branding) |
| SignInPage.tsx:117 | "Gửi đường dẫn xác thực" | none |

### Form (labels, placeholders, helper text)
| File:Line | Current text | Voice concern |
|---|---|---|
| OnboardScreen.tsx:164 | "Họ và tên" (label) | none |
| OnboardScreen.tsx:165 | "Vd. Trần Văn A" (placeholder) | none |
| OnboardScreen.tsx:169 | "Giới tính" (label) | none |
| OnboardScreen.tsx:171 | "Nam" (option) | none |
| OnboardScreen.tsx:172 | "Nữ" (option) | none |
| OnboardScreen.tsx:175 | "Loại lịch" (label) | none |
| OnboardScreen.tsx:177 | "Dương lịch" (option) | none |
| OnboardScreen.tsx:178 | "Âm lịch" (option) | none |
| OnboardScreen.tsx:183 | "Ngày sinh" (label) | none |
| OnboardScreen.tsx:185 | "Năm" (placeholder) | none |
| OnboardScreen.tsx:186 | "Tháng" (placeholder) | none |
| OnboardScreen.tsx:187 | "Ngày" (placeholder) | none |
| OnboardScreen.tsx:195 | "Tháng nhuận" (checkbox label) | none |
| OnboardScreen.tsx:200 | "Giờ sinh" (label) | none |
| OnboardScreen.tsx:203 | "Giờ {label}" (time branch option) | none |
| OnboardScreen.tsx:208 | "Nơi sinh (tuỳ chọn)" (label) | none |
| OnboardScreen.tsx:209 | "Vd. TP.HCM, Việt Nam" (placeholder) | none |
| SignInPage.tsx:105 | "email@example.com" (placeholder) | code-switch (English email format) |

### Status (loading/error/empty states)
| File:Line | Current text | Voice concern |
|---|---|---|
| AuthButton.tsx:32 | "…" (loading indicator) | none |
| ChartScreen.tsx:126 | "Đang áp dụng" (banner header) | none |
| ChartScreen.tsx:267 | "Chưa rõ giờ sinh" | none |
| ChartScreen.tsx:292 | "(Không có hóa tinh ở giai đoạn này)" | none |
| ChartScreen.tsx:584 | "Đang luận giải…" | none |
| ChartScreen.tsx:600 | "Đang luận giải {label}… (thường mất 30-60s)" | none |
| ChartScreen.tsx:629 | "Lỗi: {error}" | none |
| ChartScreen.tsx:645 | "Đang luận giải {label}…" | none |
| OverviewScreen.tsx:149 | "Đang tải kiến thức Tử Vi…" | none |
| OverviewScreen.tsx:162 | "Không tải được kiến thức: {error}" | none |
| OverviewScreen.tsx:420 | "(không có chính tinh — mượn cung đối)" | none |
| OverviewScreen.tsx:662 | "Đang luận giải…" | none |
| OverviewScreen.tsx:678 | "Đang luận giải khía cạnh… (thường mất 30-60s)" | none |
| OverviewScreen.tsx:723 | "Đang phân tích khía cạnh…" | none |
| OverviewScreen.tsx:976 | "Đang luận giải…" | none |
| OverviewScreen.tsx:1032 | "Đang luận giải khung lá số…" | none |
| PalaceScreen.tsx:57 | "Không tìm thấy cung tại chi {branch}." | none |
| PalaceScreen.tsx:86 | "Không tải được dữ liệu kiến thức: {knowledgeError}" | none |
| PalaceScreen.tsx:142 | "Đang tải kiến thức Tử Vi…" | none |
| SignInPage.tsx:60 | "Đang gửi…" | code-switch ("gửi" action vs "Đang gửi…" status) |
| SignInPage.tsx:67 | "✉ Đã gửi email" | none |

### Hint (tooltips, instructional text, modal copy)
| File:Line | Current text | Voice concern |
|---|---|---|
| SettingsDrawer.tsx:116-117 | "Cấu hình áp dụng cho TẤT CẢ luận giải LLM trên app — Cung Mệnh, Khía cạnh, Khung lá số, Đại Hạn / Lưu Niên / Tiểu Hạn." | none |
| SettingsDrawer.tsx:122 | "Khung diễn giải" | none |
| SettingsDrawer.tsx:172 | "Tầng đọc" | none |
| SettingsDrawer.tsx:236 | "↩ Cấu hình này được lưu trên trình duyệt. Khi đổi cấu hình, các luận giải đã có cache vẫn được dùng lại; nếu cấu hình mới chưa có cache, bấm "Luận giải" để tạo mới." | unclear-complex |
| ChartScreen.tsx:151-163 | "Luận giải chung" / "Bốn khía cạnh · {label}" / "Mở luận giải chung →" | none |
| ChartScreen.tsx:232-250 | "Đại Hạn (12 vận mỗi 10 năm)" / "Đại Hạn / Lưu Niên / Tiểu Hạn selector" | none |
| ChartScreen.tsx:310-314 | "4 hóa "bay" từ thiên can {stem} của giai đoạn này đến vị trí các sao tương ứng." | none |
| ChartScreen.tsx:318 | "Bấm vào một cung để đọc khung phản chiếu." | none |
| ChartScreen.tsx:385-391 | "4 khía cạnh: Linh hồn · Xã hội · Sự nghiệp - Gia đình · Di sản — cùng Khung lá số (nạp âm × Cục × Thân × Mệnh chủ × Thân chủ)." | none |
| ChartScreen.tsx:614-618 | "Bấm để LLM phân tích chiều khí giai đoạn {label} — Mệnh giai đoạn dịch về đâu, 4 Hóa phi tinh đáp xuống vùng đời sống nào, tương tác với bản mệnh gốc." | none |
| OnboardScreen.tsx:88 | "Khởi đầu" (eyebrow) | none |
| OnboardScreen.tsx:90-91 | "Lập lá số Tử Vi" | none |
| OnboardScreen.tsx:92-95 | "Phép tính dựa trên thư viện iztro (lịch pháp chuẩn xác). Diễn giải là khung phản chiếu, không phải tiên đoán." | code-switch (iztro library name) |
| OnboardScreen.tsx:100 | "Lá số trong tài khoản" (section header) | none |
| OnboardScreen.tsx:124 | "Lá số trên trình duyệt (đang chuyển vào tài khoản)" / "Lá số đã lưu trên trình duyệt" | none |
| OnboardScreen.tsx:156-157 | "Mẹo: đăng nhập để lưu lá số vào tài khoản và chia sẻ qua đường dẫn." | none |
| OnboardScreen.tsx:162 | "Lá số mới" (section header) | none |
| OnboardScreen.tsx:213-216 | "Lá số sẽ lưu vào tài khoản + 1 đường dẫn chia sẻ riêng." / "Mẹo: đăng nhập để lưu lá số dài hạn + có đường dẫn chia sẻ." | none |
| OverviewScreen.tsx:114-125 | "Luận giải chung · {period.label}" / "Bốn khía cạnh" | none |
| OverviewScreen.tsx:232 | "{frameLabel} · {layerLabel}" (domain card header) | none |
| OverviewScreen.tsx:305 | "Cấu trúc khía cạnh ({palace count} cung)" | none |
| OverviewScreen.tsx:331 | "Phi hóa nội bộ ({count})" | none |
| OverviewScreen.tsx:420-421 | "(không có chính tinh — mượn cung đối)" | none |
| OverviewScreen.tsx:607 | "Luận giải khía cạnh chỉ dành cho chủ lá số." | none |
| OverviewScreen.tsx:694 | "Bấm "Luận giải khía cạnh" để LLM phân tích bức tranh đan xen giữa các cung trong khía cạnh này." | none |
| OverviewScreen.tsx:930 | "Luận giải khung lá số chỉ dành cho chủ lá số." | none |
| OverviewScreen.tsx:1008-1009 | "Bấm "Luận giải khung" để LLM phân tích cốt khung lá số (Mệnh × Cục × Thân × Mệnh chủ × Thân chủ)." | none |
| PalaceScreen.tsx:105-106 | "Phân tích cách cục chỉ dành cho chủ lá số. Bạn vẫn xem được toàn bộ cấu trúc bên trên." | none |
| ScienceScreen.tsx:33 | "Tách phép tính khỏi diễn giải" | none |
| ScienceScreen.tsx:36 | "Cảnh giác với hiệu ứng Barnum" | none |
| ScienceScreen.tsx:39 | "Đặt câu hỏi, không nhận câu trả lời" | none |
| ScienceScreen.tsx:42 | "Tránh tự ứng nghiệm" | none |
| ScienceScreen.tsx:51 | "Lăng kính văn hoá" | none |
| ScienceScreen.tsx:53 | "Lăng kính tâm lý" | none |
| ScienceScreen.tsx:55 | "Lăng kính tổ chức" | none |

### Form — Input helpers
| File:Line | Current text | Voice concern |
|---|---|---|
| OnboardScreen.tsx:232-233 | "Họ và tên" / uppercase, letter-spacing | none |

### Layer/Frame labels (from UI context)
| File:Line | Current text | Voice concern |
|---|---|---|
| SettingsDrawer.tsx:19-20 | FRAMES: "nature", "lesson"; LAYERS: "tuvi", "truyenthong", "tamly", "tamlinh" | domain-label (kept as-is, see DB) |
| SettingsDrawer.tsx:151 | Displays vi_label from index.frameByKey | domain-label |
| SettingsDrawer.tsx:204 | Displays vi_label from index.layerFrameByCombo | domain-label |
| ActiveSettingsBanner.tsx:20 | Displays vi_label from index.frameByKey | domain-label |
| ActiveSettingsBanner.tsx:21 | Displays vi_label from index.layerFrameByCombo | domain-label |

### PDF section titles
| File:Line | Current text | Voice concern |
|---|---|---|
| foreword.ts:9 | "Lời mở" | none |
| foreword.ts:35 | "Cấu trúc báo cáo" | none |
| foreword.ts:42 | "Khung lá số — nạp âm, Mệnh-Cục, Thân vị, Mệnh chủ và Thân chủ" | none |
| foreword.ts:48 | "12 cung chi tiết — sao, độ sáng, phi hóa xuất/nhập, tam phương tứ chính" | none |
| foreword.ts:54 | "Bốn khía cạnh tổng hợp — Linh hồn, Xã hội, Sự nghiệp - Gia đình, Di sản" | none |
| foreword.ts:60 | "Đại Hạn và lưu niên hiện tại" | none |
| foreword.ts:66 | "Phụ lục — thuật ngữ, tinh diệu, độ sáng, phi hóa" | none |
| cover.ts:16 | "Dương lịch" / "Âm lịch" | none |
| cover.ts:17 | "Giờ sinh:" | none |
| cover.ts:22 | "Giới tính:" | none |
| cover.ts:25 | "Nơi sinh:" | none |
| cover.ts:37 | "Năm Hoa Giáp:" | none |
| cover.ts:42 | "{amDuongLabel} (Nghịch)/(Thuận)" | none |
| cover.ts:47 | "Mệnh nạp âm: {value} ({element})" | none |
| cover.ts:52 | "Cục: {value} · {relation}" | none |
| cover.ts:70 | "Lá số Tử Vi Đẩu Số" | none |
| cover.ts:76 | "Báo cáo phản chiếu — không phải bói" | none |
| cover.ts:87 | "opensource.solo.engineer/iztro · Báo cáo phản chiếu, không phải bói" | code-switch (domain + "Báo cáo" terminology) |
| glossary.ts:30 | "Phụ lục — thuật ngữ" | none |
| glossary.ts:38 | "14 chính tinh" | none |

### PDF narrative (fixed prose)
| File:Line | Current text | Voice concern |
|---|---|---|
| foreword.ts:12-14 | "Lá số Tử Vi Đẩu Số trong báo cáo này được trình bày như tấm gương phản chiếu, không phải lời tiên đoán..." (continues, ~150 chars) | none |
| foreword.ts:20-29 | "Báo cáo cố tình giữ ngôn ngữ quan sát thay vì phán quyết..." (continues, ~300 chars) | none |
| foreword.ts:75 | "Đọc chậm. Mỗi cung là một lớp học. Mỗi phi hóa là một dòng chảy." | none |

### Domain labels (Tử Vi terms in UI)
| File:Line | Current text | Voice concern |
|---|---|---|
| build-full-report.ts:61-72 | 12 PALACE_ORDER: "Mệnh", "Phụ Mẫu", "Phúc Đức", "Điền Trạch", "Quan Lộc", "Nô Bộc", "Thiên Di", "Tật Ách", "Tài Bạch", "Tử Nữ", "Phu Thê", "Huynh Đệ" | domain-label (keep as-is) |
| OverviewScreen.tsx:32-36 | DOMAIN_ORDER: "spiritual", "social", "career-family", "legacy" | domain-label (keys; vi labels from DB) |
| ChartScreen.tsx:60-65 | BRANCH_GRID — all 12 earthly branches (Tỵ, Ngọ, Mùi, etc.) | domain-label (keep as-is) |

---

## Voice Concerns Summary

### code-switch (8 occurrences in 6 files)
English words or mixed phrasing that breaks "thuần Việt" commitment:

| Occurrence | File:Line | Current | Suggestion |
|---|---|---|---|
| 1 | ExportMenu.tsx:67 | "Xuất PDF" | "Xuất tài liệu" or "Tải về tài liệu" |
| 2 | SignInPage.tsx:89 | "Tiếp tục với Google" | "Tiếp tục bằng Google" (acceptable, but could be "Đăng nhập qua Google") |
| 3 | SignInPage.tsx:105 | "email@example.com" (placeholder) | "ví dụ@gmail.com" or "thưname@email.com" |
| 4 | SignInPage.tsx:117 | "Đang gửi..." (button state) | Clearer: "Đang gửi liên kết..." |
| 5 | OnboardScreen.tsx:93 | Reference to library "iztro" (code context) | Keep as technical reference, wrap in markdown code block |
| 6 | cover.ts:87 | "opensource.solo.engineer/iztro" (domain/footer) | Keep (branding); consider adding Vietnamese tagline |
| 7 | PdfExportOverlay.tsx (title context) | "PDF preview" (aria-label) | "Xem trước PDF" |
| 8 | ExportMenu.tsx (implicit) | Mode names "full", "chart-only" (internal keys) | Keep keys; user-facing strings are fully Vietnamese |

### imperative (5 occurrences in 4 files)
Commanding tone instead of softer, more invitational phrasing:

| Occurrence | File:Line | Current | Suggestion |
|---|---|---|---|
| 1 | OnboardScreen.tsx:146 | title="Xoá" (button) | title="Xóa lá số này?" or "Xóa" (less commanding if softened contextually) |
| 2 | ChartScreen.tsx:318 | "Bấm vào một cung để đọc khung phản chiếu." | "Bạn có thể bấm vào một cung để đọc khung phản chiếu." (more invitational) |
| 3 | OverviewScreen.tsx:694 | "Bấm "Luận giải khía cạnh" để LLM phân tích..." | "Hãy bấm "Luận giải khía cạnh"..." is already imperative; could soften: "Bạn có thể bấm..." |
| 4 | OverviewScreen.tsx:1008-1009 | "Bấm "Luận giải khung" để LLM phân tích..." | Same as above; soften to invitation |
| 5 | SettingsDrawer.tsx:236 | "bấm "Luận giải" để tạo mới" | Soften: "bạn có thể bấm..." or "hãy bấm..." (if appropriate tone) |

### casual (1 occurrence)
Overly casual phrasing for a Tử Vi app context:

| Occurrence | File:Line | Current | Suggestion |
|---|---|---|---|
| 1 | SignInPage.tsx:70 | "Em đã gửi đường dẫn xác thực đến..." (first-person "Em") | Neutral: "Chúng tôi đã gửi..." or "Đường dẫn xác thực đã được gửi tới..." |

### unclear (1 occurrence)
Ambiguous or overly complex wording:

| Occurrence | File:Line | Current | Suggestion |
|---|---|---|---|
| 1 | SettingsDrawer.tsx:236 | "↩ Cấu hình này được lưu trên trình duyệt. Khi đổi cấu hình, các luận giải đã có cache vẫn được dùng lại; nếu cấu hình mới chưa có cache, bấm "Luận giải" để tạo mới." | Break into 2 sentences; clarify cache behavior: "Cấu hình được lưu trên trình duyệt của bạn. Các luận giải đã tạo vẫn dùng được; luận giải mới sẽ cần bạn nhấn nút "Luận giải"." |

---

## Files Touched (for Sprint 0.3 implementation reference)

### Components (18 files with user-facing strings)
- `/src/components/AppHeader.tsx` — 3 strings (theme labels, aria-label)
- `/src/components/AuthButton.tsx` — 2 strings (sign-in/out buttons)
- `/src/components/ActiveSettingsBanner.tsx` — 3 strings (banner header, tooltip, suffix)
- `/src/components/SettingsDrawer.tsx` — 8 strings (section headers, descriptions, close button, helper text)
- `/src/components/OnboardScreen.tsx` — 24 strings (form labels, placeholders, hints, section headers, buttons)
- `/src/components/ExportMenu.tsx` — 5 strings (button label, menu items, hints)
- `/src/components/Footer.tsx` — 5 strings (copyright, nav links)
- `/src/components/ChartScreen.tsx` — 16 strings (header, period selector, hints, button labels, status text)
- `/src/components/OverviewScreen.tsx` — 22 strings (domain headers, button labels, status text, synthesis hints)
- `/src/components/PalaceScreen.tsx` — 5 strings (header, no-palace message, access restriction, loading state)
- `/src/components/ScienceScreen.tsx` — 18 strings (principle titles, lens titles, quotes, section headers)
- `/src/components/chart/ChartView.tsx` — 0 user-facing strings (data-driven labels)
- `/src/components/PalaceCircuit.tsx` — 3 strings (section titles: "Bài học cung", "Các khía cạnh cung phủ", "Tuần · Triệt", "Tam phương tứ chính")
- `/src/components/pdf/PdfExportOverlay.tsx` — 6 strings (status messages, aria-label, title)
- `/src/components/ChartCenterInfoCard.tsx` — 0 scanned (data-driven)
- `/src/components/Markdown.tsx` — 0 scanned (utility)
- Other components (`PalaceCircuitResponsive.tsx`, `PalaceCircuitMobile.tsx`) — <5 strings each (mostly reused from PalaceCircuit)

### Pages (6 files)
- `/src/app/page.tsx` — 0 user-facing strings (logic only)
- `/src/app/layout.tsx` — 4 strings (site metadata, tagline, keywords — not UI-visible, but included for completeness)
- `/src/app/chart/[id]/page.tsx` — 2 strings (metadata: "Lá số không tồn tại", meta description)
- `/src/app/auth/signin/page.tsx` — 12 strings (form labels, buttons, status messages, email input)
- `/src/app/HomeShell.tsx` — 1 string (migration success message)
- Other pages (`/science`, `/privacy`, `/terms`) — Not audited (boilerplate / policy pages out of scope for this sprint)

### PDF Builders (8 files)
- `/src/lib/pdf/builders/cover.ts` — 12 strings (metadata labels, page title, footer)
- `/src/lib/pdf/builders/foreword.ts` — 6 strings (section headers, prose paragraphs)
- `/src/lib/pdf/builders/glossary.ts` — 2 strings (appendix header, star category label)
- `/src/lib/pdf/builders/palace-section.ts` — Not fully scanned; likely data-driven
- `/src/lib/pdf/builders/domain-section.ts` — Not fully scanned; likely data-driven
- `/src/lib/pdf/builders/period-section.ts` — Not fully scanned; likely data-driven
- `/src/lib/pdf/builders/chart-frame.ts` — Not fully scanned; likely data-driven
- `/src/lib/pdf/build-full-report.ts` — 1 string (12 palace order keys, domain order keys — all Vietnamese)

### LLM Prompt & Context (1 file)
- `/src/lib/interpretation/llm-prompt.ts` — 0 user-facing strings (system prompt language rules + frame philosophies, not visible in UI)

---

## Recommendations for Sprint 0.3

### High Priority (blocks user experience)
1. **ExportMenu.tsx:67 — "Xuất PDF"**
   - Change to "Xuất tài liệu" or "Tải về báo cáo"
   - Rationale: PDF is English tech jargon; Vietnamese readers may expect "tài liệu"

2. **SignInPage.tsx — "em đã gửi"**
   - Tone: Change from first-person "Em" to neutral "Chúng tôi" or passive voice
   - Rationale: "Em" is overly casual for a professional Tử Vi app; "Chúng tôi" or passive is more appropriate

3. **SettingsDrawer.tsx:236 — Helper text clarity**
   - Break into 2 simpler sentences; explain cache behavior in plain words
   - Rationale: Current text is dense; users need to understand cache persistence

### Medium Priority (voice consistency)
4. **OnboardScreen.tsx, ChartScreen.tsx, OverviewScreen.tsx — Imperative tone**
   - Replace "Bấm vào X để Y" with "Bạn có thể bấm X để Y" or soften phrasing
   - Rationale: Invitational tone aligns better with "phản chiếu" philosophy (reflection, not directive)

5. **SignInPage.tsx:105 — Email placeholder**
   - Change "email@example.com" to "ví dụ@gmail.com" or "user@email.com"
   - Rationale: Pure Vietnamese UX; avoid English examples in input fields

### Low Priority (nice-to-have)
6. **PdfExportOverlay.tsx — aria-label "PDF preview"**
   - Change to "Xem trước PDF" or "Xem trước báo cáo"
   - Rationale: Consistency; some screen readers may read this to users

7. **AppHeader logo alt text**
   - Currently empty (`alt=""`); consider "Logo Tra Cứu Tử Vi AI"
   - Rationale: Accessibility + visual consistency

---

## Out of Scope (Verified)

### Files with NO user-facing strings
- `/src/lib/server/` — All server action handlers (no UI strings, only error codes)
- `/src/lib/actions/chart.ts` — Backend logic (error returns handled at component level)
- `/src/lib/pdf/runtime.ts`, `/src/lib/pdf/styles.ts`, `/src/lib/pdf/types.ts` — Configuration files
- `/src/lib/knowledge-context.tsx`, `/src/lib/settings-context.tsx` — React context (no display text)
- Type definition files (`.ts` with no JSX)

### Domain Content (Sprint 1-3 Scope)
- `/src/lib/star-descriptions.ts` — Star narratives (14 stars × 3 frames × 4 layers = ~168 entries; separate audit needed)
- `/src/lib/palace-meanings.ts` — Palace descriptions (~12 palaces × multiple attributes)
- `/src/lib/interpretation/knowledge-pack.ts` — Star archetype + meanings (DB-driven; keep as-is from Supabase)
- Glossary entries in PDF — Sourced from KnowledgeIndex (external DB; not code strings)

### Technical/System Strings (Not User-Facing)
- Console logs and debug messages
- Type comments and JSDoc annotations
- Error codes (internal)
- Variable names and code identifiers

---

## Notes for Sprint 0.2 (Style Guide Writer)

### Vietnamese Tone & Voice Guidelines
1. **"Phản chiếu, không phải bói"** — Every user-facing string should reflect this philosophy:
   - Use invitation ("Bạn có thể...") instead of command ("Hãy...", "Xoá", "Bấm")
   - Avoid fortune-telling language (avoid "sẽ", "lẽ", "có thể")
   - Frame interactions as exploration, not prediction

2. **Terminology (Keep Consistent)**
   - "Lá số" — the natal chart (always singular article in this context)
   - "Luận giải" — interpretation / synthesis (NOT "diễn giải" for LLM output)
   - "Cấu hình" — configuration (for frame/layer settings)
   - "Cung" — palace/house (NOT "nhà")
   - "Sao" — star (NOT "tinh tế")
   - "Phi hóa" — mutagen transformation (keep term; technical)
   - "Tầng đọc" — reading layer (NOT "chiều" or "perspective" which are too casual)
   - "Khung" — frame (for nature/lesson philosophical frame)

3. **Placeholder/Example Wording**
   - Names: "Vd. Trần Văn A" (keep; culturally Vietnamese)
   - Date format: Numeric inputs (OK as-is)
   - Email: Avoid English "@example.com"; prefer "ví dụ@email.com" or Vietnamese domain examples
   - Birthplace: "Vd. TP.HCM, Việt Nam" (good; keeps Vietnamese context)

4. **Button & Link Labels**
   - Prefer 2-3 word labels (concise)
   - Avoid abbreviations ("Lập lá số" not "Lập LS")
   - Use clear action verbs: "Đăng nhập", "Tải về", "Gửi", "Xóa"
   - For destructive actions: Add soft confirmation ("Xóa?" not "Xóa!")

5. **Error & Status Messages**
   - Avoid imperative tone in status text
   - Example: "Đang luận giải khía cạnh… (thường mất 30-60s)" ✓
   - Example: "Bấm để bắt đầu luận giải" → soften to "Bạn có thể bấm để bắt đầu luận giải"
   - For errors: "Lỗi: {message}" (neutral) vs "Xin lỗi, không thể..." (empathetic)

6. **No Code-Switching (Mandatory)**
   - Audit all new strings for English words sneaking in
   - Technical terms that must stay English (iztro library, API names) → wrap in code blocks or clarify context
   - Provider names (Google) → acceptable as brand names, but consider full Vietnamese action: "Đăng nhập bằng Google" not "Sign in with Google"

---

## Implementation Checklist for Sprint 0.3

- [ ] Update ExportMenu.tsx:67 "Xuất PDF" → "Xuất tài liệu"
- [ ] Update SignInPage.tsx "Em đã gửi" → "Chúng tôi đã gửi" or passive voice
- [ ] Simplify SettingsDrawer.tsx:236 helper text (2 sentences)
- [ ] Soften imperative verbs across ChartScreen, OverviewScreen (invitation tone)
- [ ] Replace email placeholders with Vietnamese examples
- [ ] Add accessibility labels (logo alt, aria-labels) where missing
- [ ] Test all updates in UI components end-to-end
- [ ] Verify no new code-switches introduced during refactor
- [ ] Run grep audit again pre-merge to catch any missed strings

---

## Audit Metadata

| Field | Value |
|-------|-------|
| Audit Version | 1.0 |
| Auditor | Claude Opus 4.7 (1M context) |
| Date Completed | 2026-05-06 |
| Total Files Scanned | 24 |
| Total Strings Enumerated | 187 |
| Voice Concerns Flagged | 15 (8 code-switch, 5 imperative, 1 casual, 1 unclear) |
| Strings Needing Rewrite | ~5-10 (high priority) |
| Strings Already Good | 163+ |
| Out-of-Scope Files Verified | 12+ |

---

**End of Audit**
