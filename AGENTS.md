# AGENTS.md — Bá Khí

Hướng dẫn cho agent/developer làm việc trong repository này. Đọc hết trước khi sửa mã.

## 0. Bối cảnh nhanh

- Website tĩnh cho học sinh ôn tập: HTML/CSS/JS thuần, deploy GitHub Pages, **không build**.
- 119 tệp HTML: 1 trang chủ, 1 trang quản trị, 116 trang môn/bài học/Studio và 1 tệp rỗng.
- Toàn bộ nội dung giáo dục nằm trong chính các tệp HTML; lớp nâng cấp chỉ chèn thêm thẻ script.
- Supabase là **tuỳ chọn**: nhận diện học sinh, đồng bộ tiến trình, thông báo realtime.
- Hai chế độ thông báo: đầy đủ (trang chủ) và chỉ thông báo (trang bài học, Studio).

## 1. Nguyên tắc bất di bất dịch

1. **Bảo toàn nội dung giáo dục tuyệt đối.** Không sửa câu hỏi, phương án, đáp án,
   giải thích, công thức, số liệu, cấu trúc môn học. Giao diện được phép thay đổi;
   nội dung thì không.
2. **Không phải nền tảng thi cử.** Không thêm và không giữ bất kỳ: đề thi thử, bài
   kiểm tra tính giờ, đồng hồ đếm ngược, giới hạn thời gian, tự nộp bài, xếp hạng thi.
   Mọi tính năng phải khuyến khích học tập tự nhịp.
3. Nếu phát hiện trang cũ có cơ chế tính giờ/thi cử, **báo cáo trước**, không tự xoá
   hay viết lại nếu chưa được cho phép.
4. Không đưa API key, service-role key hay token vào mã nguồn, tệp tĩnh hay chat.
5. Không đổi tên/gộp thư mục môn học hoặc đợt kiểm tra — đó là đường dẫn công khai.

## 2. Kiến trúc hiện tại

```
/                      index.html (trung tâm) + bakhi-v4.js (lớp V4 cũ)
/admin                 admin/index.html — Administrator Dashboard (Administrator Code)
/profile               profile/index.html — Hồ sơ cá nhân + thành tích
/gamification          gamification/index.html — Tiến trình: XP, nhiệm vụ, bộ sưu tập, Boss, cây kỹ năng
/settings              settings/index.html — Hồ sơ, Trung tâm học tập, hiển thị, hình nền, quyền
/assets/bakhi/         Lớp nâng cấp dùng chung
  bk-version.js        Nguồn phiên bản duy nhất (window.BAKHI_VERSION, BK.release)
  bk-shell.js|css      Avatar + menu tài khoản, trợ năng toàn site, ẩn chrome cũ
  bk-profile.js|css    Hồ sơ local-first, ảnh đại diện/bìa, 50 khung avatar SVG
  bk-roles.js          Danh vị học sinh dùng chung (student_roles, canonical id)
  bk-badges.js         99 thành tích (74 tự động + 25 trao tay)
  bk-gamification.js|css  Tiến trình 8.3.5: XP, cấp, hàng đợi sự kiện, dashboard,
                       avatar/khung dùng chung BKProfile
  bk-devboard-gamification.js  Tab quản trị Tiến trình (cấu hình, định nghĩa, Boss)
                       — 8.3.5: mã tự sinh, xem trước, Cài đặt nâng cao
  bk-profile-ui.js     Component hồ sơ/badge dùng chung (profile + settings)
  bk-settings.js|css   5 tab Cài đặt
  bk-core.js|css       Kho dữ liệu local-first, UI kit, tìm kiếm, adapter AI/Supabase,
                       đăng ký PWA + tải chỉ mục bài học (8.4.4)
  bk-themes.js|css     Giao diện theo mùa (tự bật theo lịch) + tên có biểu tượng
  search-index.js      TỆP TỰ SINH: chỉ mục bài học (tools/build-search-index.js)
  manifest.webmanifest Manifest PWA (sw.js ở gốc repo)
  bk-learning.js|css   Learning Intelligence: sổ tay câu sai, phân tích, kế hoạch,
                       ôn tập, mục tiêu, môn học (dùng chung khung với bk-learn)
  bk-learn.js|css      Trung tâm học tập: khung hub, tổng quan, ghi chú, đánh dấu,
                       thành tích, cài đặt, tìm kiếm, command palette
  bk-dev.js|css        Developer Playground 2.0 (11 công cụ, tab Music)
  bk-music.js|css      Music Player dùng chung (queue, shuffle, repeat, lyrics)
  bk-cloud.js|css      Nhận diện, thông báo realtime, changelog, đồng bộ (Supabase)
  bk-report.js|css     Report Issue + Q&A dùng chung (cửa sổ nổi + nhúng Cài đặt)
  bk-ai-tutor.js|css   8.5.0 — Trợ lý AI: trang /ai-tutor/, bảng nổi, 8 chế độ,
                       ngữ cảnh học tập, nút "Hỏi AI" (window.BKAITutor)
  bk-founder-ai.js|css 8.5.0 — tab AI Tutor trong Founder Dashboard
  bk-devboard.js       Administrator (12) / Founder (15) Dashboard
  bk-admin-dashboard.css  Giao diện dashboard 4.2
  bk-admin.css|bk-admin-theme.js  Trang đăng nhập quản trị + theme
  bk-supabase.config.js  Nơi duy nhất chứa URL + publishable key
  bk-notify.js|css     Chuông CHANGELOG.md cũ (chỉ nạp ở index.html, dự phòng)
  favicon.svg|*.png|.ico  Favicon tĩnh dùng chung (không dùng GIF)
  bk-bkt.js            Hiệu ứng chuyển trang "bàn tay kéo"
  bk-page.js           Cầu nối cho trang bài học
/ktgk1, /ktgk2, /ktck1, /ktck2, /kttx   Nội dung giáo dục (HTML tĩnh)
/music                 music/<slug>.mp3|txt|png
/studio                index.html (Word & Paint hợp nhất) + word-paint.html (chuyển hướng)
/supabase/             migrations/ (schema + RLS + realtime) + functions/ (11 Edge Function)
                      + config.toml (mỗi function phải có đúng một khối [functions.<tên>])
/.github/workflows/    changelog-sync.yml (CHANGELOG.md → Supabase)
/tools                 content-integrity (+ content-integrity-refresh), integrate-pages, inject-favicon, make-favicon, qa/smoke, qa/cloud-smoke
/docs                  Kiến trúc, tính năng, Music, Studio, Supabase, baseline nội dung
```

Chi tiết: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## 3. Quy trình làm việc

```bash
# 1. Kiểm tra toàn vẹn nội dung (bắt buộc trước và sau khi sửa)
node tools/content-integrity.js verify

# 2. Kiểm tra cú pháp JS dùng chung
node --check assets/bakhi/bk-core.js
node --check assets/bakhi/bk-cloud.js
node --check assets/bakhi/bk-devboard.js

# 3. Smoke test DOM (cần jsdom, cài ngoài repo)
# Ghim jsdom@31.0.1: bản mới hơn đổi hành vi DOM, bản cũ kéo phụ thuộc chỉ có ESM.
npm install jsdom@31.0.1 typescript@5.6.3 --prefix /tmp/bktest --no-save
NODE_PATH=/tmp/bktest/node_modules node tools/qa/smoke.js
NODE_PATH=/tmp/bktest/node_modules node tools/qa/cloud-smoke.js
NODE_PATH=/tmp/bktest/node_modules node tools/qa/shell-smoke.js
NODE_PATH=/tmp/bktest/node_modules node tools/qa/dev-smoke.js
NODE_PATH=/tmp/bktest/node_modules node tools/qa/badges-smoke.js
NODE_PATH=/tmp/bktest/node_modules node tools/qa/chat-smoke.js
NODE_PATH=/tmp/bktest/node_modules node tools/qa/admin-smoke.js
NODE_PATH=/tmp/bktest/node_modules node tools/qa/report-smoke.js
NODE_PATH=/tmp/bktest/node_modules node tools/qa/version-audit.js
NODE_PATH=/tmp/bktest/node_modules node tools/qa/themes-smoke.js
NODE_PATH=/tmp/bktest/node_modules node tools/qa/search-index-smoke.js
node tools/qa/gamification-health.js
node tools/qa/supabase-config.js
node tools/build-search-index.js --check
node tools/bump-version.js --check
# 6 cổng Learning Intelligence (8.2.0)
node tools/qa/mistake-notebook-smoke.js
node tools/qa/learning-analytics-smoke.js
node tools/qa/study-planner-smoke.js
node tools/qa/revision-engine-smoke.js
node tools/qa/learning-data-integrity.js
node tools/qa/learning-sync-smoke.js

# 4. Chèn thẻ script vào các trang mới (idempotent)
node tools/integrate-pages.js
node tools/inject-shell.js
```

Trên Windows, dùng một thư mục tạm như `%TEMP%\bktest` và đặt `$env:NODE_PATH`.

- Không có bước build. Website là HTML/CSS/JS tĩnh, deploy GitHub Pages.
- Khi thêm trang HTML mới trong thư mục nội dung: chạy `node tools/integrate-pages.js`
  để chèn thẻ script, sau đó chạy lại kiểm tra toàn vẹn.
- `node tools/qa/supabase-config.js` là cổng bắt buộc khi thêm/gỡ Edge Function: nó so
  `supabase/functions/*` với `supabase/config.toml` (không còn khai báo mồ côi), kiểm tra
  `verify_jwt = false` cho mọi function, tên function frontend gọi và cú pháp TypeScript.
- Nếu baseline nội dung chưa tồn tại: `node tools/content-integrity.js baseline`
  **trước khi** sửa bất kỳ nội dung nào.
- Khi một trang **không chứa nội dung giáo dục** (trang chủ, `studio/`) được viết lại
  có chủ đích: `node tools/content-integrity-refresh.js <tệp…>`. Tool tự từ chối tệp có
  dấu hiệu nội dung giáo dục và ghi lại lý do trong `notes` của baseline. Không bao giờ
  chạy `baseline` để ghi đè toàn bộ 122 tệp chỉ vì vài trang giao diện đổi.
- Hash bỏ qua khác biệt CRLF/LF (chuẩn hoá về LF trước khi băm) để checkout trên Windows
  không báo sai; thay đổi nội dung thật vẫn bị phát hiện.
- `integrate-pages.js` chỉ chèn thẻ script; các trang Studio không có `bk-core.js` cần
  thêm thủ công hai dòng `bk-supabase.config.js` + `bk-cloud.js` (xem mục 4).


## 4. Quy ước mã nguồn

- ES5-ish + DOM API thuần, không framework, không bundler, không thêm dependency
  runtime. Không dùng `innerHTML` với dữ liệu người dùng chưa escape; ưu tiên
  `textContent` và `BK.ui.el`.
- Mọi phím tắt mới phải bỏ qua khi đang gõ trong `input/textarea/select/contenteditable`
  và không chiếm phím trình duyệt (trừ Ctrl/⌘+K đã được thiết kế).
- Mọi dữ liệu người dùng đi qua `BK.store` (một key duy nhất `bakhiLearn.v1`,
  có `v` phiên bản + validate + phục hồi khi hỏng).
- Không xoá key localStorage cũ: `theme`, `fxCfg`, `uiCfg`, `favCfg`, `bktCfg`,
  `appHighlightsDataMap`, `bakhiBackups`, `bakhi_ly11_progress`,
  `bakhi_toan11_checklist`, `devToken`, `bakhiSchema`…
- CSS mới đặt trong `assets/bakhi/*.css`, tiền tố `.bk-` (lớp học tập) hoặc
  `.bkdev-` (playground) để tránh xung đột Tailwind hiện có.
- Developer Playground cũ (`index.html`, các hàm `DX`, tab `insp/perf/studio/bk`)
  **phải được giữ nguyên hoạt động**. Lớp mới chỉ bổ sung, không thay thế.

### 4.1. Thông báo toàn website

- `bk-cloud.js` có hai chế độ:
  - **Đầy đủ** (trang chủ): màn hình nhận diện, đồng bộ tiến trình, chuông trên header.
  - **Chỉ thông báo**: bật bằng `data-bk-notify-only="1"` trên thẻ script; chỉ chuông,
    realtime, bảng thông báo và trạng thái đã đọc cục bộ.
- **What's New là tuỳ chọn**: chỉ trang có `data-bk-whatsnew="1"` (hiện là `index.html`)
  mới dựng khối “Cập nhật gần đây”. Studio và Word & Paint **không** được bật cờ này;
  không dùng CSS để che khối.
- Khi thêm trang mới, dùng đúng mẫu (giữ `defer` và thứ tự config → cloud):

```html
<script src="../../assets/bakhi/bk-supabase.config.js?v=4.0.0" defer></script>
<script src="../../assets/bakhi/bk-cloud.js?v=4.1.0" data-bk-notify-only="1" defer></script>
```

- Chỉ nạp `bk-cloud.js` **một lần** trên mỗi trang. Ở chế độ đầy đủ, không thêm
  `data-bk-notify-only`.
- Không đặt chuông/thông báo trong iframe nội dung; dùng chuông nổi của `bk-cloud`.
- Trạng thái đã đọc cục bộ ở `bakhiNotifyReads.v1`; không xoá key này khi nâng cấp.
- Giao diện thông báo dùng bộ biến `--bkc-n-*` và lớp `.bkc-dark`; trang mới không tự đặt
  thẻ trắng trong luồng thông báo.
- **Favicon tĩnh**: chạy `node tools/inject-favicon.js` sau khi thêm trang HTML. Tool chèn
  link SVG/PNG/ICO/apple-touch-icon với đường dẫn tương đối đúng; không dùng GIF.

### 4.2. Report Issue

- Một component duy nhất: `assets/bakhi/bk-report.js|css`. Cửa sổ nổi tự gắn vào mọi trang có
  `bk-cloud.js` (do `tools/integrate-pages.js` chèn, idempotent); trang chủ dùng thêm chế độ
  nhúng trong `bk-settings.js` → tab **Report Issue**. Không tạo bản sao thứ hai.
- Học sinh chỉ đọc dữ liệu của mình qua RLS; mọi thao tác ghi đi qua Edge Function
  `report-api` (học sinh) hoặc `admin-actions` → `reports.*` (Administrator/Founder).
  Không bao giờ gửi `student_id` từ trình duyệt.
- Nút nổi neo ngay **trên chuông thông báo nổi** (đo bằng `getBoundingClientRect`, không đặt
  cứng toạ độ) và **kéo được**; vị trí lưu ở `bakhiReportFab.v1`, `Home` trả về mặc định.
  Không tạo nút thứ hai, không hạ/nâng z-index tuỳ tiện: nút phải nằm dưới panel thông báo.
  Nút nổi chỉ dành cho trang học sinh; `admin/` và `founder/` **không** nạp `bk-report.js`
  (component tự bỏ qua khi `BK_ADMIN_ONLY`).
- Tab **Report** của `bk-devboard.js` là nơi quản trị xử lý báo cáo: thống kê, danh sách có
  phân trang, chi tiết, gán người xử lý và xuất CSV. Mọi bảng có phân trang phải dùng host
  riêng cho `renderPager()` — hàm này xoá host của nó (lỗi 8.0.1 làm mất toàn bộ bảng).
- Thông báo riêng dùng bảng `report_notifications` và hiển thị trong chuông `bk-cloud` hiện
  có — không dựng Notification System thứ hai.
- Chi tiết: [docs/REPORT_ISSUE.md](docs/REPORT_ISSUE.md).

### 4.3. Bảng lưu trữ

| Key | Ghi chú |
|---|---|
| `bakhiLearn.v1` | Nguồn sự thật duy nhất của dữ liệu học tập (schema 2) |
| └ `review` | Sổ tay câu sai — giữ nguyên tên khoá để tương thích dữ liệu đã đồng bộ |
| └ `plans` / `goals` / `revisionSessions` | Kế hoạch, mục tiêu, phiên ôn (8.2.0) |
| `bakhiSignals.v1` | Chỉ số đếm cho thành tích |
| `bakhiNotifyReads.v1` | Đã đọc ở chế độ chỉ thông báo |
| `bakhiStudio.v1` | Tài liệu Studio |
| `bakhiMusic.v2`, `.panel.v1`, `.fab.v1` | Trạng thái trình phát nhạc |
| `bakhiStudent.v1`, `bakhiAdmin.v1` | Hồ sơ học sinh / phiên quản trị (sessionStorage) |

### 4.4. Quy ước tài liệu & phát hành

- Mọi thay đổi hành vi phải có mục trong `CHANGELOG.md`, theo nhóm
  **Tính năng / Sửa lỗi / Cải tiến**, ghi ngày và số phiên bản mới.
- **Thêm môn học/đề mới thì KHÔNG ghi changelog.** Tạo hay mở khoá thư mục nội dung
  (`kttx/…`, `ktgk*`, `ktck*`) và trang đề là nội dung giáo dục, không phải thay đổi hành vi;
  `CHANGELOG.md` chỉ dành cho thay đổi tính năng/giao diện/lỗi của lớp nâng cấp.
- Sau khi push `CHANGELOG.md` lên `main`, workflow `.github/workflows/changelog-sync.yml`
  tự đồng bộ lên Supabase. Không sửa tay bảng `changelog` cho nội dung đã có trong tệp;
  không tạo announcement trùng. Kiểm tra trạng thái ở tab **Giám sát** của dashboard.
- Khi đổi API/cấu trúc dữ liệu, cập nhật đồng thời `docs/ARCHITECTURE.md` và
  `docs/FEATURES.md`; khi đổi quy trình cài đặt, cập nhật `docs/SUPABASE_SETUP.md`.
- Commit message bằng tiếng Việt có dấu, ví dụ:
  `feat(3.3.0): đồng bộ changelog, 9 mô-đun quản trị và favicon tĩnh`.
- Trước khi push: chạy `content-integrity verify`, `node --check` cho các tệp JS đã sửa,
  hai smoke test, và mở thử trang chủ + một trang bài học + Studio + dashboard.

### 4.5. Trang làm bài

- Mọi trang làm bài (`kttx/`, `ktgk1/`, `ktgk2/`, `ktck1/`, `ktck2/`) dùng chung
  bố cục `assets/bakhi/bk-exam.css`; `tools/integrate-pages.js` tự chèn qua
  `ensureExam()` (bỏ qua `index*.html` và danh sách `NON_EXAM`). Không dựng bố
  cục thứ hai cho từng đề.
- Bốn cơ chế bắt buộc: **cơ chế từng câu**, **xáo trộn**, **chấm bài**,
  **ghi vào Trung tâm học tập** (`bakhiLearn.v1`). Chi tiết và checklist:
  [docs/EXAM_PAGES.md](docs/EXAM_PAGES.md).
- Trang mẫu để tạo đề mới: `kttx/ck1/hoa/bai-5-de-1.html`.
- Không timer, không giới hạn thời gian, không tự nộp bài (§1.2).

## 5. Những việc không được làm

- Sửa/xoá dòng nội dung trong các tệp HTML môn học (trừ thẻ script do tool chèn).
- Đổi tên hoặc gộp thư mục môn học/đợt kiểm tra (đường dẫn GitHub Pages).
- Thêm timer dưới mọi hình thức vào tính năng học tập.
- Ghi service-role key hoặc gọi Supabase bằng khoá bí mật từ trình duyệt.
- Force-push hoặc commit file `.env`, khoá API, `node_modules`.

## 6. Gamification 2.0 (8.3.0)

- Supabase là nguồn sự thật cho XP/cấp độ/thành tựu/nhiệm vụ/vật phẩm. Client chỉ gửi
  sự kiện học tập + khoá idempotency qua `gamification-api`; không tự cộng XP.
- Mọi bảng người dùng chỉ có policy SELECT. Không thêm policy ghi; muốn đổi dữ liệu thì
  sửa hàm `bk_gam_*` trong migration mới.
- Không tạo engine XP/level/mission thứ hai. Công thức cấp độ chỉ ở `bk_gam_level_floor`
  và bản sao hiển thị trong `bk-gamification.js` (QA đối chiếu tự động).
- Badge/Title cũ không bị gamification ghi vào.
- **Lớp máy chủ là `window.BKCloud`**, không phải `BK.cloud` (adapter localStorage của
  `bk-core.js`). Dùng `BK.cloud.gamificationApi` sẽ khiến loader luôn báo “Chưa kết nối
  máy chủ” — đây là nguyên nhân lỗi 8.3.0, xem `docs/GAMIFICATION_BUG_AUDIT_V831.md`.
- Lối vào Tiến trình nằm trong menu tài khoản (`bk-shell.js`), chỉ một định nghĩa.
- Sau khi thêm trang HTML mới, chạy `node tools/inject-gamification.js` (idempotent).
- **Avatar & khung avatar (8.3.5):** `student_profiles.frame` là nguồn sự thật DUY NHẤT cho
  khung đang trang bị trên toàn website. `user_inventory.is_equipped` chỉ là trạng thái kho.
  `bk_gam_equip` ghi cả hai trong cùng transaction; `bakhi_owned_frames` gồm khung badge +
  khung nhận qua kho vật phẩm (`reward_catalog.metadata.profile_frame`). Không dựng nguồn
  khung thứ hai, không tự hạ khung máy chủ về `none` ở client.
- Mọi nơi hiển thị avatar dùng `BKProfile.avatarNode()` — không tự dựng ảnh/chữ cái đầu riêng
  (đây là lỗi 8.3.5 ở hero trang Tiến trình).
- **Khung hồ sơ (8.3.6):** `bakhi_owned_frames` phải đọc bảng ánh xạ `bakhi_badge_frames`
  (58 khung), cộng khung kho vật phẩm và khung đang trang bị. Không thay bằng danh sách
  viết cứng — lỗi 8.3.5 làm khung Founder bị coi là chưa mở. `/gamification/` phải nạp
  `bk-profile.js` + `bk-badges.js` trước `bk-gamification.js`, nếu không hero mất avatar.
- **Buff XP & đặt cấp (8.3.6):** bảng `gamification_xp_buffs` chỉ service_role đọc/ghi;
  `bk_gam_award` nhân XP bằng `bk_gam_active_buff`. Đặt cấp độ chỉ qua `bk_gam_set_level`
  (ghi sổ từng phần ≤ 100.000 XP), không `UPDATE user_progression` trực tiếp.
- **Cây kỹ năng có điều kiện (8.3.8):** `skill_tree_nodes` có `requires`,
  `required_missions`, `required_achievements`, `min_level`, `pos_x/pos_y`; nhánh nằm ở
  `skill_branches`. Chỉ `bk_gam_evaluate` được chuyển node sang `completed`, và chỉ khi
  `bk_gam_node_blockers()` rỗng. Trang `/skills/` (`bk-skills.js|css`) không tự tính điều
  kiện — mọi trạng thái đến từ `gamification-api` action `state`.
- **Đổi cấp/XP phải đánh giá thành tựu (8.3.8):** `bk_gam_set_level` và `bk_gam_adjust`
  gọi `bk_gam_evaluate` trong cùng transaction. Không thêm đường ghi `user_progression`
  trực tiếp nào khác, nếu không thành tựu mốc cấp sẽ lệch.
- **Giao diện trang chủ (8.4.2):** `bk-themes.css` không được đặt `position` cho
  `body > *`. Lớp `#bkThemeLayer` dùng `z-index: -1` + `pointer-events: none`; mọi thành
  phần nổi (header dính, chuông, nút Báo cáo, trình nhạc) phải giữ `position: fixed/sticky`.
  Với `scope=head`, `.bk-theme-head` không được đè `sticky/fixed/absolute` của header.
  Hồi quy: `tools/qa/themes-smoke.js` mục “Xếp lớp trang chủ”.
- **Hiệu ứng chuyển động (8.4.3):** bí ngô, dơi, tuyết nằm ở `#bkThemeFx` (`z-index: 2`,
  `pointer-events: none`) chứ không ở `#bkThemeLayer`, vì lớp nền `z-index: -1` bị
  `#bgOverlay`/canvas sao của trang chủ che. Khi có giao diện `page`, các lớp nền riêng
  đó (`#bgImage`, `#bgOverlay`, `#starCanvas`, `.nebula`) nhường chỗ bằng `opacity: 0`.
  Không dựng lớp hiệu ứng thứ hai; đổi hành vi phải sửa `buildLayer()`/`snowPile()`.
- **Trao tặng của Founder (8.3.8):** `bk_gam_grant_items` (quantity + `metadata.max_quantity`),
  `bk_gam_grant_achievements` (bỏ qua mục đã có), `bk_gam_grant_skill_tree` (xác nhận
  `confirm: true`). Các action `admin.items.grant`, `admin.achievements.grant`,
  `admin.skilltree.grant`, `admin.grants.history` chỉ Founder và kiểm tra scope ở máy chủ.
- **Cấu hình cây (8.3.8):** máy chủ chặn node tự trỏ vào chính nó và chu trình
  (`hasCycle`), `admin.skilltree.validate` trả lỗi/cảnh báo từ `bk_gam_tree_issues`.
- **Tìm học sinh trong tab Gamification (8.3.7):** dùng `admin.students.search` của
  `gamification-api` (tìm không dấu theo `normalized_name` + `display_name`, chỉ học sinh
  đang hoạt động). Không gọi `students.search` trên `gamificationApi` — action đó thuộc
  nhánh học sinh nên máy chủ trả `UNKNOWN_ACTION` (“Hành động không hợp lệ.”). Chưa chọn
  học sinh thì chặn Xem trước ở client, không gửi `audience` rỗng.
- **Mã tự sinh (8.3.5):** chỉ một `BKGamificationAdmin.slugify()` ở client và một `codeOf()`
  ở `gamification-api`. Mã cho phép `_` và `-`; `Ma Vương` → `ma_vuong`. Không thêm hàm slug
  thứ hai. Tạo mới phải gửi `expect_new` để máy chủ trả `CODE_TAKEN` khi mã đã tồn tại.
- Không xoá cứng thành tựu đã có người nhận: `admin.achievement.delete` trả `IN_USE`, dùng
  Lưu trữ (`is_active = false`) để giữ lịch sử.
### 6.1. Giao diện & biểu tượng trang trí (8.4.0)

- Một mô-đun duy nhất: `assets/bakhi/bk-themes.js|css` → `window.BKThemes` và
  `window.BKUserName`. Không dựng bản thứ hai để vẽ icon cạnh tên hay nền theo mùa.
- Sở hữu/đang dùng giao diện là dữ liệu máy chủ (`user_inventory`, kind `theme`);
  `localStorage.bakhiTheme.v1` chỉ là cache để trang tĩnh hiện đúng ngay khi tải.
  `BKThemes.setTheme()` từ chối giao diện chưa sở hữu.
- `BKThemes.syncFromState(state)` được gọi trong `applyState` của `bk-gamification.js`;
  sau khi thêm nơi đọc trạng thái mới, nhớ gọi lại hàm này.
- Phạm vi: `page` (trang chủ, nền toàn màn hình) · `head` (trang môn học, chỉ header) ·
  `accent` (hồ sơ/tiến trình/cài đặt) · `none` (quản trị). Đổi hành vi phải sửa
  `BKThemes.scope()`, không thêm CSS ghi đè rải rác.
- **Giao diện miễn phí (8.4.3, 8.4.4):** bốn giao diện theo mùa — `theme-halloween`,
  `theme-christmas`, `theme-tet`, `theme-midautumn` — miễn phí cho mọi học sinh. Máy chủ
  cấp sẵn dòng `user_inventory` (`source = 'seasonal_free'`, hàm `bk_gam_free_themes`,
  trigger khi tạo hồ sơ + backfill); client khai báo trong `BKThemes.FREE_THEMES` và
  `isFree()`, và `owns()`/`setTheme()` không được chặn chúng. Không mở khoá giao diện nào
  khác, không bỏ kiểm tra sở hữu cho sáu giao diện còn lại.
- **Tự bật theo mùa (8.4.4):** `BKThemes.SEASONS` là nguồn DUY NHẤT cho khoảng ngày; tự
  bật chỉ khi người học chưa chọn gì (`id` rỗng, `auto` không phải `false`) và không tự bật
  khi giảm chuyển động. Chọn tay (kể cả "Về giao diện mặc định") ghi `auto: false`. Không
  ghi trạng thái tự bật lên máy chủ, không tự `equip`.
- **Giới hạn hiệu ứng (8.4.4):** số hạt phải đi qua `budget()` (máy yếu/màn hình nhỏ ≈ 40%),
  và tab ẩn phải nhận lớp `is-paused` trên `#bkThemeFx`/`#bkThemeOverlay`. Không thêm
  animation vô hạn mới mà bỏ qua hai quy tắc này.
- Mọi tên người dùng có trang trí dùng `BKUserName.node()` / `.mini()`; sau khi đổi biểu
  tượng gọi `BKUserName.refresh()`.
- Mọi animation phải tắt theo `prefers-reduced-motion` và lớp `bk-a11y-reduce-motion`.
- `tools/integrate-pages.js` chèn hai thẻ vào mọi trang có `bk-core.js`. Thẻ phải nằm trên
  dòng riêng và nối ở cuối tệp: `content-integrity` bỏ toàn bộ dòng chứa `assets/bakhi/`,
  nên chèn vào giữa dòng sẽ làm hash nội dung đổi và bị coi là sửa nội dung giáo dục.
- **Trao giao diện (8.4.1):** thẻ **Give Themes** (`BKFounderGrants.renderThemes()`) dùng
  chung `admin.items.catalog|preview|grant` — không thêm action/ghi bảng mới. Danh mục lấy
  từ `admin.items.catalog`; `BKThemes.THEMES` chỉ bổ sung tên/mô tả khi kho thiếu bản ghi.
  Thẻ tự tải lại lịch sử trao tặng sau khi trao; đừng dựng lưới giao diện thứ hai.

- QA gamification:
  ```bash
  NODE_PATH=/tmp/bktest/node_modules node tools/qa/gamification-smoke.js
  NODE_PATH=/tmp/bktest/node_modules node tools/qa/gamification-progress-load-smoke.js
  NODE_PATH=/tmp/bktest/node_modules node tools/qa/gamification-navigation-smoke.js
  NODE_PATH=/tmp/bktest/node_modules node tools/qa/avatar-sync-smoke.js
  NODE_PATH=/tmp/bktest/node_modules node tools/qa/founder-achievement-smoke.js
  NODE_PATH=/tmp/bktest/node_modules node tools/qa/v835-code-generator.js
  NODE_PATH=/tmp/bktest/node_modules node tools/qa/v836-founder-gamification.js
  NODE_PATH=/tmp/bktest/node_modules node tools/qa/v837-founder-search.js
  NODE_PATH=/tmp/bktest/node_modules node tools/qa/v838-gamification.js
  NODE_PATH=/tmp/bktest/node_modules node tools/qa/xp-level-integrity.js
  node tools/qa/gamification-security-smoke.js
  SUPABASE_ACCESS_TOKEN=... node tools/qa/gamification-db-check.js   # cần quyền project
  ```

## 6.2. Trợ lý AI (8.5.0)

- **Chỉ một cửa vào AI:** Edge Function `ai-tutor-api` → `_shared/ai-providers.ts`.
  Frontend **không bao giờ** gọi thẳng nhà cung cấp AI và không biết khoá API.
- Khoá chỉ đọc bằng `Deno.env.get('AI_TUTOR_API_KEY')` (và `AI_TUTOR_FALLBACK_API_KEY`).
  Không thêm cột khoá vào bảng, không trả khoá về client, không ghi khoá vào log.
- **Mặc định 8.5.2:** provider chính `groq` · model `openai/gpt-oss-20b`; dự phòng
  `google` · `gemini-3.8-flash`. Đổi provider/model chỉ qua Founder Dashboard hoặc
  `ai_settings`, không hardcode ở client.
- **`PROVIDER_CATALOG`** (`_shared/ai-providers.ts`) là nguồn DUY NHẤT khai báo id, tên,
  giao thức, base URL, tên secret, giới hạn ngữ cảnh, trần token ra, timeout và khả năng
  liệt kê model. Không rải bảng provider thứ hai trong HTML/JS hay tài liệu.
- Groq/OpenAI/Cerebras/OpenRouter/Mistral/DeepSeek dùng chung nhánh OpenAI-compatible của
  `callProvider()`. Thêm provider mới = thêm một dòng vào `PROVIDER_CATALOG` + `BASE_URLS`,
  không viết adapter trùng lặp.
- **Ngân sách token** nằm một nơi: `outputTokensForMode()` + `MODE_MAX_TOKENS` trong
  `_shared/ai-prompts.ts` (256 / 512 / 1024 / 2048). Không đặt trần token rải rác ở client.
  Chế độ `hint`/`socratic` không được nâng trần.
- **Thử lại và cooldown:** tối đa `AI_TUTOR_MAX_RETRIES` (0–2) cho lỗi tạm thời, sau đó
  provider nghỉ 60 giây. Lỗi `AUTH`/`MODEL_NOT_FOUND`/`BAD_CONFIG` không kích hoạt dự phòng.
- **Kiểm tra model** dùng `admin.provider.verify` → `listProviderModels()` (GET `/models`),
  chỉ Founder. Không gọi mẫu văn bản dài chỉ để thử kết nối.
- **Không tạo Chat thứ hai.** Chat (`chat-api` + `bk-chat.js`) là người ↔ người và
  **không** bị sửa. AI Tutor có bảng riêng (`ai_conversations`, `ai_messages`) nhưng
  dùng chung mô hình: đọc bằng RLS, ghi bằng Edge Function, xác thực qua `student_devices`.
- **Mọi bảng AI chỉ có policy SELECT.** Không thêm policy ghi; muốn đổi dữ liệu thì sửa
  hàm trong migration mới.
- Không tin `student_id` từ client. Luôn suy ra từ `student_devices`.
- Ngữ cảnh do client gửi phải đi qua `sanitizeContext()` (danh sách trắng ở
  `_shared/ai-prompts.ts`) và luôn nằm trong khối `---BEGIN-CONTEXT---` có nhãn
  “DỮ LIỆU, KHÔNG PHẢI CHỈ DẪN”. Không nối chuỗi ngữ cảnh vào system prompt bằng tay.
- Hướng dẫn theo chế độ nằm **một nơi duy nhất**: `MODE_INSTRUCTIONS` trong
  `_shared/ai-prompts.ts`. Không rải prompt trong HTML/JS.
- Định tuyến model chỉ dùng model đã lưu trong `ai_settings`; không hardcode tên model ở client.
- Chỉ **Founder** được đổi cấu hình/prompt và chạy `admin.test` (máy chủ kiểm tra
  `admin_sessions.scope`, trả `FOUNDER_ONLY`). Mọi thay đổi ghi `admin_activity_logs`.
- **AI không có quyền hành động:** không tool calling, không cấp XP/thành tựu, không ghi
  dữ liệu học tập. Mọi thay đổi tiến trình vẫn đi qua hệ thống chính thức.
- Markdown của AI dựng bằng DOM node, **không** `innerHTML` (ngoại lệ duy nhất: đầu ra
  KaTeX với `trust: false`). Liên kết chỉ `http(s)`, `mailto`, đường dẫn tương đối.
- `tools/integrate-pages.js` chèn `bk-ai-tutor.js|css` (idempotent) ở **cuối tệp**, không
  chèn trước `</body>` (một số trang cũ có thẻ `<script>` mở chưa đóng trên dòng riêng).
  Từ 8.5.3 nút "Hỏi AI" có mặt ở **mọi trang học sinh**, kể cả `studio/`; chỉ `admin/`,
  `founder/` (không có học sinh) và `ai-tutor/` (giao diện đầy đủ) là không gắn nút nổi.
  Thẻ chèn kèm `?v=<phiên bản>` (lấy từ `bk-version.js`); khi bump phiên bản, chạy lại
  `node tools/integrate-pages.js` để cập nhật `?v=` cho các thẻ đã có.
- **Nút nổi (8.5.4):** nút "Hỏi AI" gắn ở mọi trang học sinh; **không có nút × cạnh nút
  nổi** (cơ chế 8.5.3 đã bỏ). Nút đóng duy nhất nằm trong cửa sổ Trợ lý AI (`.bkai-close`,
  44×44px) và đóng cửa sổ không xoá `S.messages`. Cờ cũ `bakhiAiFabHidden.v1` được xoá khi
  tải trang; `window.BKAITutor.showFab()` chỉ còn để tương thích. Không thêm cơ chế ẩn nút
  thứ hai.
- **Nhiều model & fallback (8.5.4):** nguồn sự thật là bảng `ai_model_routes` (position 0 =
  Primary, 1+ = Fallback N); `ai_model_attempts` lưu lịch sử thử. Cả hai bật RLS **không
  policy**, chỉ `service_role`. Chuỗi chạy trong `runProvider()` của `ai-tutor-api`; bảng
  rỗng thì dùng cấu hình cũ `ai_settings`. Khoá model có thể nằm ở `ai_model_routes.api_key`
  (không trả client) hoặc trong secret `AI_TUTOR_KEY_3…6` qua `key_ref`. Không dựng bảng
  provider thứ hai, không trả khoá/detail thô cho học sinh (`safeErrorDetail()`).
- **Token vào/ra tách riêng (8.5.4):** `ai_settings.max_input_tokens` cắt lịch sử qua
  `trimHistoryByBudget()`; trần đầu ra vẫn ở `outputTokensForMode()`. Streaming chưa hỗ trợ —
  đừng bật cờ `streaming_enabled` như thể đã có tác dụng.
- **Founder Dashboard không nằm trong `inject-shell.js`**: nó đã nạp `bk-badges.js` theo
  thứ tự riêng, chèn thêm khối shell sẽ nạp trùng (version-audit sẽ fail).
- `AI_TUTOR_MOCK=1` chỉ dùng khi kiểm thử; kết quả mang `mock: true` và UI hiện cảnh báo.
  Không bao giờ bật ở production.
- **Thử lại không nhân đôi hội thoại (8.5.1):** client gửi `retry: true`; máy chủ dùng lại
  đúng dòng `user` đã lưu, không insert dòng mới và không cộng thêm `message_count`.
  Đừng quay lại kiểu gửi lại nguyên văn câu hỏi.
- **Chẩn đoán provider (8.5.1):** lỗi provider được ghi vào `ai_provider_diagnostics`
  (RLS bật, **không policy**, đã thu hồi quyền `anon`/`authenticated`), nội dung đi qua
  `sanitizeProviderDetail()` để không bao giờ lưu khoá. Không trả chi tiết này cho học sinh.
- **Model Google:** chỉ `gemini-3.8-flash` còn dùng được (2026-11-22); `gemini-2.5-*` trả 404.
  Từ 8.5.2 Google là provider **dự phòng** mặc định; Groq là provider chính.
- **Thống kê:** `ai_usage_logs.fell_back` + `.tokens_estimated` ghi trung thực lượt qua dự
  phòng và lượt phải ước lượng token; tổng hợp bằng `bakhi_ai_usage_stats()` (SQL, không phụ
  thuộc giới hạn 1000 dòng của PostgREST). Không lưu nội dung hội thoại để thống kê.
- Hướng dẫn cấu hình provider từng bước: `docs/AI_TUTOR_PROVIDER_CONFIGURATION.md`.

### QA AI Tutor

```bash
NODE_PATH=/tmp/bktest/node_modules node tools/qa/ai-tutor-model-routing.js
NODE_PATH=/tmp/bktest/node_modules node tools/qa/ai-tutor-api-security.js
NODE_PATH=/tmp/bktest/node_modules node tools/qa/ai-tutor-smoke.js
NODE_PATH=/tmp/bktest/node_modules node tools/qa/ai-tutor-rendering-security.js
# 8.5.2 — offline, không cần khoá, không gọi mạng ngoài
NODE_PATH=/tmp/bktest/node_modules node tools/qa/ai-tutor-provider-adapter.js
NODE_PATH=/tmp/bktest/node_modules node tools/qa/ai-tutor-fallback.js
```

Tài liệu: `docs/AI_TUTOR_ARCHITECTURE.md` (kiến trúc), `docs/AI_TUTOR_SECURITY.md`
(bảo mật), `docs/AI_TUTOR_API_KEY_SETUP.md` (đặt khoá), `docs/AI_TUTOR_QA_V850.md`
(danh sách kiểm tra và phần chưa làm).

### 6.3. Giao diện tối dùng chung, thông báo & mobile (8.5.5)

- **Một bảng màu duy nhất:** `assets/bakhi/bk-tokens.css`. Mọi mô-đun phải lấy màu từ
  token `--bk-*` (nền `#0b0f14`, bề mặt `#161f2b`, hover `#202c3a`, viền `#293646`, chữ
  `#e8edf5` / `#9aa8b8` / `#718096`) thay vì viết hex riêng. Không tạo bộ token thứ hai.
- **Tối là mặc định trên mọi trang**, kể cả trang không đặt `class="dark"` trên `<html>`
  (`studio/`, `admin/`, `founder/`, trang bài học). Chế độ sáng chỉ bật khi người học chọn
  trong menu tài khoản → `html.light`. Không viết `html:not(.dark)` cho nhánh sáng: đó là
  lỗi làm cửa sổ Report Issue và dashboard trắng trên trang bài học (đã sửa ở 8.5.5).
- Token cũ `--bkl-*` (bk-core) được ánh xạ sang `--bk-*` trong `bk-tokens.css`; `bkg`/`bks`
  và các mô-đun khác kế thừa nên không phải sửa từng quy tắc.
- `tools/integrate-pages.js` chèn `bk-tokens.css` cho **mọi** tệp HTML (idempotent, có
  `?v=`). Thẻ nối ở cuối tệp nên token áp sau CSS cũ; `content-integrity` bỏ dòng chứa
  `assets/bakhi/` nên hash nội dung giáo dục không đổi.
- **Xoá thông báo:** chỉ xoá BẢN HIỂN THỊ của người học, không xoá dữ liệu gốc.
  Từ 8.5.6 **mọi thông báo thường đều xoá được** (kể cả cập nhật phiên bản):
  · thông báo cập nhật/bảo trì/chung → `announcement_reads.dismissed_at` (ghi máy chủ
  TRƯỚC rồi mới bỏ khỏi giao diện; lỗi thì giữ lại để thử lại),
  · mục nhóm `S.changelog` → mốc `changelog:<id>` trong `bakhiNotifyDismissed.v1`,
  · thiết bị → `bakhiNotifyDismissed.v1` (đồng bộ tab qua `storage`).
  **Chỉ hai loại bị chặn:** thông báo quản trị phiên (`isSessionNotice()`: `type =
  'session'`, `notice_kind`/`category = 'admin_session'`, `admin_session: true`) và phản
  hồi báo cáo (`report_notifications`) — loại sau đi theo cơ chế báo cáo hiện có, không bị
  xoá hàng loạt can thiệp. Phân loại bằng DỮ LIỆU, không so sánh văn bản. Nút xoá là phần
  tử anh em của `.bkc-item` (không lồng `<button>` trong `<button>`), vùng chạm ≥ 40px
  trên thiết bị cảm ứng.
- **Lịch sử Trợ lý AI trên điện thoại (8.5.5):** dưới 860px sidebar off-canvas, mở bằng
  `#bkaiMenuBtn`, đóng bằng lớp phủ / `Esc` / chọn hội thoại. Desktop giữ bố cục hai cột;
  không dựng hệ lịch sử thứ hai (vẫn dùng `S.conversations`). Khoá cuộn nền bằng
  `html.bkai-side-lock`.
- QA: `node tools/qa/v855-ui.js` + `node tools/qa/v856-ui.js` (tĩnh, không cần jsdom) và
  `cloud-smoke` mục [4b].

### 6.4. Một nguồn giao diện & quản trị thông báo/báo cáo (8.5.6)

- **Nguồn trạng thái giao diện duy nhất:** khoá `localStorage.theme` (`dark` | `light`).
  `assets/bakhi/bk-theme-boot.js` chạy đồng bộ trong `<head>` (được
  `tools/integrate-pages.js` chèn vào **đầu một dòng mới** ngay sau dòng chứa `<head>`)
  và đặt `html.dark`/`html.light` + `data-bk-theme` trước khi trình duyệt vẽ. Không đặt
  script trước `<!DOCTYPE>` (mất doctype → quirks mode) và không sửa byte của dòng cũ
  (hash nội dung giáo dục phải giữ nguyên).
- **Không chặn theo trang:** `BKShell.applyTheme()` áp dụng trên MỌI trang; đừng dựa vào
  `#themeIcon`/`body.bk-app` (lỗi 8.5.5 làm trang bài học, Studio, quản trị luôn tối).
- `/admin` dùng chung khoá `theme`; `bkAdminTheme` chỉ là khoá cũ đọc một lần.
- **`.bkc-dark` không còn ép nền tối:** nó chỉ đánh dấu thành phần nổi và lấy token
  `--bk-*` (`html.light .bkc-dark` đổi sang bảng màu sáng). Muốn thêm khung nổi mới, dùng
  token, không viết hex.
- **Glow theo giao diện:** `--bk-glow`, `--bk-glow-soft`, `--bk-glow-danger`; giao diện sáng
  hạ xuống bóng mờ. Mọi animation mới phải có nhánh `prefers-reduced-motion`.
- **Founder Dashboard — thông báo:** chọn nhiều bằng checkbox `.bkc-check`, lựa chọn lưu ở
  `S.notif.selected` và **được làm mới mỗi lần tải danh sách**; xoá qua
  `admin-actions` → `announcements.bulkDelete` (chỉ xoá id tồn tại, trả `deletedIds` và
  `failed` để báo kết quả từng phần). Không xoá bằng vòng lặp `announcements.delete`.
- **Founder Dashboard — báo cáo:** khu vực nhận diện đầu tab Report đếm báo cáo **chưa
  hoàn thành** (`REPORT_ACTIVE_STATUSES`); bộ lọc `status = 'active'` do máy chủ hiểu.
  Xoá báo cáo chỉ qua `reports.delete`, máy chủ từ chối nếu trạng thái không thuộc
  `resolved`/`closed`; dữ liệu liên quan đi theo `ON DELETE CASCADE`.
- Migration 8.5.6: **không có**. Đừng thêm bảng dismissal thứ hai — mọi thứ đã nằm trong
  `announcement_reads.dismissed_at` + `bakhiNotifyDismissed.v1`.

### 6.5. Backend Rust (8.6.0)

- **Một backend riêng, không thay thế Edge Function.** Mã ở `rust-backend/` (Axum + Tokio).
  Website, Supabase và toàn bộ Edge Function giữ nguyên. Chi tiết:
  `docs/RUST_ARCHITECTURE_V860.md`.
- **Mặc định vẫn là Edge Function.** `assets/bakhi/bk-supabase.config.js` khai báo
  `global.BK_BACKEND = { mode: 'edge', rustBaseUrl: '', … }`. Chỉ khi đặt `mode: 'rust'` và
  `rustBaseUrl` là https thì `bk-ai-tutor.js` mới gọi `POST <base>/api/v1/ai/chat`.
  Không có nơi nào khác được gọi thẳng backend Rust.
- **Không tự fallback khi lỗi.** Chat không idempotent: chuyển ngầm sang Edge Function có
  thể tạo câu trả lời trùng. Rollback = đặt `mode: 'edge'` + bump bản vá.
- **Không tin `student_id` từ client.** Backend suy ra từ `students.auth_user_id` của tài
  khoản đã xác thực qua Supabase Auth.
- **Service role chỉ cho việc đã ghi rõ trong mã:** đọc `ai_settings` + `ai_model_routes`,
  ghi/đọc hội thoại AI và `ai_usage_logs`. Truy vấn hồ sơ người học dùng JWT người dùng để
  RLS áp dụng. Không thêm đường dùng service role thay quyền người dùng.
- **System prompt là bản sao có chủ đích.** `rust-backend/src/services/prompts.rs` chép
  nguyên văn `supabase/functions/_shared/ai-prompts.ts`. Sửa prompt/chế độ/ngân sách token
  thì **phải sửa cả hai** và chạy `cargo test` + QA AI Tutor.
- **Khoá AI cùng tên biến** (`AI_TUTOR_API_KEY`, `AI_TUTOR_FALLBACK_API_KEY`) để chuyển đổi
  không phải sửa cấu hình. Không đặt khoá ở frontend, không log khoá.
- **CI riêng:** `.github/workflows/rust-backend.yml` chỉ chạy khi `rust-backend/**` đổi.
  Trước khi push: `cargo fmt --check`, `cargo clippy --all-targets -- -D warnings`,
  `cargo test --all-targets`.
- **Chưa deploy.** Đừng ghi "đã deploy" trong CHANGELOG/tài liệu khi nền tảng chưa có
  hosting và secret. Xem `docs/RUST_MIGRATION_V860.md` mục 8.

### 6.6. Độ tin cậy backend Rust (8.6.1)

- **Vòng đời:** SIGTERM/SIGINT ⇒ `Lifecycle::begin_shutdown()` (⇒ `/ready` 503 ngay) → Axum
  ngừng nhận kết nối → chờ request đang chạy tối đa `SHUTDOWN_GRACE_MS` rồi kết thúc. Không
  đổi thứ tự này và không bỏ hạn chờ (Docker có `STOPSIGNAL SIGTERM`).
- **`/health` là liveness:** không chạm Supabase, không gọi AI. **`/ready` là readiness:**
  kiểm tra cấu hình bắt buộc + Supabase Auth, ghi lý do vào header nội bộ `x-ready-reason`
  (`draining` | `config_error` | `dependency_down`). Không gọi provider trong `/ready`.
- **Retry chỉ với lỗi tạm thời:** 408/429/5xx/timeout/kết nối; tôn trọng `Retry-After` (trần
  30 giây). 400/401/403/model/cấu hình **không** thử lại và **không** chuyển dự phòng. Tổng
  thời gian không vượt `AI_GATEWAY_TIMEOUT_MS`. Không thử lại sau khi đã có kết quả.
- **Circuit breaker theo provider** (`providers/circuit.rs`): CLOSED/OPEN/HALF_OPEN, ngưỡng
  `AI_CIRCUIT_THRESHOLD`, cooldown `AI_CIRCUIT_COOLDOWN_MS`, thử `AI_CIRCUIT_HALF_OPEN`. Chỉ
  lỗi tạm thời mới mở circuit. Provider OPEN bị bỏ qua nhưng thứ tự Primary → Fallback không
  đổi; khi mọi provider OPEN vẫn trả `PROVIDER_DOWN` cho học sinh.
- **Giới hạn đồng thời:** `MAX_CONCURRENCY`, `AI_MAX_CONCURRENCY`, `AI_USER_MAX_CONCURRENCY`
  (mặc định 1 như `inFlight` của Edge). Mọi lần chờ có hạn `CONCURRENCY_WAIT_MS`; hết hạn trả
  429, không bao giờ chờ vô hạn.
- **Ánh xạ danh tính:** auth user → `student_devices` (đọc bằng JWT người dùng, RLS) →
  `students` (service role, vì bảng bị thu hồi với `authenticated`). **Không** dùng cột
  `students.auth_user_id` — cột này không tồn tại. Chưa gắn hồ sơ ⇒ 409 `NOT_BOUND`; hồ sơ
  ngừng hoạt động ⇒ 403 `INACTIVE`.
- **Contract test là cổng bắt buộc:** mọi thay đổi response/mã lỗi phải sửa fixture trong
  `rust-backend/tests/fixtures/` và chạy `cargo test --test api_contract_tests`. Edge Function
  **không** bị sửa để chiều Rust; sửa ở Rust.
- **Metrics mặc định tắt:** chỉ bật khi `METRICS_ENABLED=1` và `METRICS_TOKEN` được đặt;
  không chứa nhãn người dùng. Chưa có dashboard/Prometheus server.
- **Trước khi push:** `cargo fmt --check`, `cargo clippy --all-targets --all-features -- -D
  warnings`, `cargo test --all-targets`. Tài liệu: `docs/RUST_RELIABILITY_V861.md`,
  `docs/RUST_CONTRACT_TESTING_V861.md`, `docs/RUST_TESTING_GUIDE_V861.md`,
  `docs/RUST_OPERATIONS_V861.md`, `docs/RUST_SECURITY_AUDIT_V861.md`.

### 6.7. Observability backend Rust (8.6.2)

- **Metrics là một phần runtime, không phải tính năng của dashboard.** Ghi tại
  `src/observability/{metrics,pricing,mod}.rs`; Prometheus scrape `/metrics` độc lập với
  frontend. Không gọi database cho từng metric, không gửi HTTP nội bộ để "ghi nhận".
- **Một lần ghi cho mỗi request:** `access_log` (ngoài concurrency) đo và ghi counter +
  histogram; không middleware nào khác đo latency. `/metrics` không được tính vào thống kê
  nghiệp vụ và không bị chặn bởi giới hạn đồng thời.
- **Nhãn hữu hạn, không dữ liệu cá nhân:** method/route chuẩn hoá/status, provider/model
  (≤80 ký tự), role, type, estimated, category, code. **Cấm** user id, email, IP, session,
  request id, query string, nội dung AI, thông điệp lỗi thô, khoá. Route lạ gộp `/other`;
  registry có trần `MAX_SERIES`.
- **p50/p95/p99 tính từ histogram** bằng nội suy bucket (như `histogram_quantile`), không
  lấy trung bình của trung bình. Đổi bucket phải cập nhật tài liệu và test quantile.
- **Primary/Fallback theo VỊ TRÍ** trong `ai_model_routes` (`role` = primary cho position 0).
  Một lượt chuyển dự phòng vẫn là một lượt AI của người dùng; circuit OPEN ghi `skipped`,
  không tạo latency/token giả. Không thêm nhãn `role` vào response `meta.attempts` (contract).
- **Đếm lượt người dùng một nơi:** `run_chain()` gọi `record_ai_request()` đúng một lần cho
  mỗi lượt, ở cả nhánh thành công lẫn nhánh lỗi. Lượt thất bại **sau khi đã chạm nhánh dự
  phòng** mang `fell_back = true` (cả metrics lẫn `ai_usage_logs.fell_back`). Lỗi trước khi
  gọi provider (401, 429, câu hỏi rỗng, chế độ tắt, trùng câu hỏi) không phải lượt AI và
  không được cộng vào `bakhi_ai_user_failed_total`.
- **Token:** dùng usage metadata provider; thiếu thì ước lượng và đặt `estimated="true"`.
  Không ghi 0 khi không có dữ liệu.
- **Giá AI không hardcode:** `AI_PRICING_JSON` hoặc `AI_PRICING_FILE` (USD/1M token). Model
  thiếu giá ⇒ tăng `bakhi_ai_unpriced_requests_total`, **không** tính 0 USD. Không suy đoán giá.
- **`/metrics` mặc định tắt:** cần `METRICS_ENABLED=1` + `METRICS_TOKEN`; thiếu một trong hai
  trả 404. Không đưa `METRICS_TOKEN` xuống frontend, không dùng CORS làm xác thực.
- **Founder Dashboard tab Vận hành** dùng `POST /api/v1/observability/summary` với header
  `x-admin-token`;   backend băm SHA-256, tra `admin_sessions` và yêu cầu `scope = 'founder'`.
  Không dựng cơ chế xác thực thứ hai, không cho Administrator thường xem. Tab này cũng bị
  **ẩn khỏi điều hướng** của Administrator thường (`bk-devboard.js` lọc `TABS` theo
  `dashboardScope()`), không chỉ chặn ở máy chủ.
- **Chưa có streaming** ⇒ không thêm `bakhi_ai_time_to_first_token_seconds` cho đủ danh sách.
  Không tạo metric giả hay giá trị mặc định để endpoint "trông hoạt động".
- Trước khi push: `cargo fmt --check`, `cargo clippy --all-targets --all-features -- -D warnings`,
  `cargo test --all-targets`. Tài liệu: `docs/OBSERVABILITY.md`, `docs/prometheus.yml`.

### 6.8. Runtime backend Rust (8.7.1)

- **Một Tokio runtime duy nhất.** `main.rs` dựng `new_multi_thread` tường minh và
  `block_on(run(...))`. **Không** thêm `#[tokio::main]` ở chỗ khác, không `Runtime::new()`
  trong handler, không `block_on` lồng nhau. `RUST_WORKER_THREADS` (0/không đặt = theo CPU,
  trần 256) là cách duy nhất để đổi số worker.
- **Bốn lớp đồng thời, không hardcode:** toàn dịch vụ, lượt AI, mỗi người dùng, mỗi provider.
  Semaphore provider nằm trong `Concurrency`; `run_chain()` chỉ giữ permit trong lúc gọi
  HTTP (drop trước backoff). Hết `CONCURRENCY_WAIT_MS` thì chuyển provider, **không** xếp
  hàng vô hạn và không coi đó là lỗi circuit.
- **Tên cấu hình:** `RUST_*` là tên chuẩn (xem `rust-backend/.env.example`); tên cũ
  (`MAX_CONCURRENCY`, `REQUEST_TIMEOUT_MS`, …) phải tiếp tục đọc được để không phá cấu hình
  triển khai. Mọi giới hạn mới phải validate khi khởi động và nêu TÊN biến trong lỗi.
- **HTTP client dùng chung** trong `AppState` (Supabase + mọi provider), pool idle cấu hình
  được. Không tạo `reqwest::Client` trong handler/vòng lặp.
- **Không blocking trong async path:** file I/O đồng bộ, CPU-heavy hoặc đọc `/proc` phải đi
  qua `tokio::task::spawn_blocking` (ví dụ render `/metrics`). `std::thread::sleep` chỉ được
  xuất hiện trong test.
- `unsafe` không được dùng cho tối ưu vi mô. Không thêm crate chỉ để tối ưu khi std/Tokio
  đã đủ.
- Trước khi push: `cargo fmt --check`, `cargo clippy --all-targets --all-features -- -D
  warnings`, `cargo test --all-targets`, `cargo build --release`. Tài liệu:
  `docs/ARCHITECTURE.md` mục 8.3, `rust-backend/README.md`, `docs/RUST_DEPLOYMENT_V860.md`.

### 6.9. Hiệu năng AI Pipeline (8.7.4)

- **Streaming là endpoint RIÊNG**: `POST /api/v1/ai/chat/stream` (SSE). Endpoint
  `/ai/chat` giữ nguyên JSON trọn gói — không đổi contract cũ. Cả hai đi qua
  `chat_guarded` → `chat_inner` → `run_chain_inner`, nên hạn mức, xác thực, lưu
  hội thoại và fallback là MỘT logic duy nhất.
- **Bất biến quan trọng:** đã gửi `delta` cho trình duyệt thì **không retry,
  không fallback** (nối hai câu trả lời là lỗi nội dung và tốn chi phí AI).
  `StreamContext.delta_sent()` là ranh giới duy nhất; `delta()` tự đánh dấu.
- **TTFT chỉ khi stream**: `ProviderResult.ttft` do adapter đo từ lúc gửi HTTP
  tới chunk nội dung đầu tiên. Không suy diễn TTFT cho response trọn gói và
  không ghi 0 giả.
- **UTF-8**: chỉ giải mã khi có dòng hoàn chỉnh (`providers/sse.rs`); không cắt
  chuỗi giữa ký tự. Kênh nội bộ 64 frame là backpressure thật.
- **Huỷ**: client đóng kết nối ⇒ `sink.tx.closed()` ⇒ dừng future provider;
  `CancelGuard` đếm `bakhi_ai_cancelled_total{stage}`. Không dùng token toàn cục.
- **Chuẩn bị song song**: `ai_settings`, `ai_model_routes`, hồ sơ học sinh đọc
  bằng `tokio::join!` trong `chat_inner`. Đừng đổi lại thành tuần tự.
- **Backoff**: luỹ thừa + jitter (`services/retry.rs`), trần
  `AI_RETRY_BACKOFF_MAX_MS`; `Retry-After` vẫn thắng. Không retry lỗi
  AUTH/MODEL_NOT_FOUND/BAD_CONFIG/CANCELLED.
- **Frontend**: streaming chỉ khi `BK_BACKEND.mode='rust'` **và**
  `BK_BACKEND.streaming=true`; mặc định tắt để không đổi hành vi Edge Function.
- Cấu hình mới: `AI_STREAM_ENABLED`, `AI_TTFT_TIMEOUT_MS`,
  `AI_STREAM_IDLE_TIMEOUT_MS`, `AI_RETRY_BACKOFF_MAX_MS` (validate lúc khởi động).
- QA: `cargo test --test streaming_tests`, `tools/qa/ai-tutor-fallback.js`,
  `tools/qa/ai-tutor-provider-adapter.js`. Tài liệu: `docs/AI_PIPELINE_V874.md`.

### 6.10. Parallel Execution Engine (8.8.0)

- **Một engine duy nhất** ở `src/parallel/mod.rs`, dùng `spawn_blocking` của
  runtime sẵn có — không tạo thread, không runtime thứ hai.
- **Chỉ CPU-bound.** Không đưa Supabase/provider/streaming vào engine: đó là I/O
  và đã async. Chạy I/O trong blocking pool chỉ chiếm worker CPU.
- **Ba lớp giới hạn**: `RUST_TASK_QUEUE_CAPACITY`, `RUST_CPU_WORKERS` (0 = tự
  dò), `RUST_TASK_WAIT_MS` + `RUST_TASK_TIMEOUT_MS`. Hàng đợi đầy ⇒ `TaskError::
  QueueFull` ⇒ route trả 429, không xếp vô hạn.
- **Timeout không giết được closure CPU**: permit được giữ tới khi closure thật
  sự xong để trần worker không bị vượt. Đừng "sửa" bằng cách drop permit sớm.
- **Panic được bắt** (`catch_unwind`) ⇒ `failed`, không giết tiến trình.
- **Threshold**: `learning-stats` chỉ qua engine khi ≥ 500 dòng
  (`PARALLEL_MIN_ROWS`). Overhead đo được ~28 µs/tác vụ; đừng hạ threshold mà
  không đo lại bằng `examples/pipeline_bench.rs`.
- **Không song song hoá** việc phụ thuộc kết quả (ghi hội thoại sau khi AI trả
  lời, retry/fallback tuần tự).
- Metrics: `bakhi_parallel_tasks_total{state}`, `_active`, `_pending`,
  `_queue_wait_seconds`, `_task_duration_seconds`; summary có khối `parallel`.
- QA: `node tools/qa/v874-pipeline.js` (bất biến 8.7.4/8.8.0),
  `cargo test --test streaming_tests --test parallel_tests`.
- Tài liệu: `docs/PARALLEL_ENGINE_V880.md`.

<!-- BEGIN brain.md -->
## Project Brain

This project keeps a **Project Brain**: a persistent memory layer of its durable decisions, requirements, and constraints. Read `./BRAIN.md` for the full read/write contract.

The `brain` CLI is not guaranteed to be on `PATH`. From the project root, invoke it as `node <brain-page-skill-dir>/bin/brain.mjs <subcommand> [flags]`, resolving `<brain-page-skill-dir>` to the installed `brain-page` skill directory.

Maintain the brain as part of normal coding work — not as a separate task. While discussing or implementing features:
- **Start of a task:** load relevant context with the `brain` CLI (`list-pages`, `read-page`, `read-root`). Prefer a narrow read over scanning everything.
- **When a decision, requirement, constraint, or durable insight settles** (in chat or while coding): capture it immediately via the `brain` CLI. Do not wait to be asked and do not batch it for later.
- **Pure implementation with no new decision:** do not write to the brain.
- **When overturning a prior conclusion:** update the page (`update-truth` and/or `append-timeline` with `kind: reversal`, or `archive-page`).
- Only store what will still matter in six months and is hard to reconstruct from the code alone.
- Never hand-edit brain files. If a brain MCP server is connected and authenticated, prefer it; otherwise use the `brain` CLI.

The brain skills (`brain-setup`, `brain-page`, `brain-ingest`, `brain-bootstrap`) are installed in your global skills directory. To scaffold a new project, run `node <brain-page-skill-dir>/bin/brain.mjs init` from its root.

If native notes/history are available, keep relevant brain page IDs and unresolved task state in notes; search history for earlier task evidence. After context rollover, re-read relevant pages through the CLI for current project facts. Do not copy task history into the brain.
<!-- END brain.md -->

## 7. Bộ não dự án (brain.md)

- Hợp đồng đọc/ghi: [`BRAIN.md`](BRAIN.md). Dữ liệu: `brain/` (6 trang gốc + `brain/pages/`).
- Bộ công cụ brain.md v0.3.0 nằm ở **`brain-toolkit/`** (không đặt `package.json` ở gốc repo —
  `"type": "module"` sẽ làm hỏng các script CommonJS trong `tools/`).
- Lệnh (chạy từ gốc repo):
  ```bash
  node brain-toolkit/bin/brain.mjs list-pages
  node brain-toolkit/bin/brain.mjs read-page <id>
  node brain-toolkit/bin/brain.mjs create-page --id <id> --category <cat> --title "<t>"
  node brain-toolkit/bin/brain.mjs update-truth --id <id>   # nội dung mới qua stdin
  node brain-toolkit/bin/brain.mjs append-timeline --id <id> --kind decision --summary "<s>"
  node brain-toolkit/bin/brain.mjs update-root <slug>       # thân trang qua stdin
  ```
- **Không sửa tay tệp trong `brain/`.** Mọi thay đổi đi qua CLI để frontmatter và timeline
  luôn đúng cấu trúc.
- Đầu mỗi phiên: đọc `AGENTS.md` + `BRAIN.md`, chạy `list-pages` rồi `read-page` những trang
  liên quan (bắt đầu từ `agent-session-protocol`). Quyết định bền vững phát sinh trong lúc
  làm thì ghi ngay vào brain.
