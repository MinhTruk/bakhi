# S2 — Một bố cục cho mọi trang (26/12/2026)

Bản phát hành **9.7.8**. Không đổi API, schema hay dữ liệu học sinh.

## 1. Việc đã làm

**a. HTML hợp lệ trên toàn site.** 135/144 tệp có `<link>`/`<script>` nằm sau
`</html>` (do `tools/integrate-pages.js` nối vào cuối tệp). Nay mọi thẻ nằm trong
`<head>` (CSS) hoặc trước `</body>` (JS).

- Công cụ mới `tools/normalize-html.js` (`--check`, idempotent, bỏ qua tệp có nội
  dung lạ sau `</html>`): chỉ di chuyển dòng thẻ, không đổi một dòng nội dung.
- `tools/inject-rebirth.js`: chèn CSS cuối `<head>`, JS cuối `<body>`; gỡ thẻ cũ
  kèm cả ký tự xuống dòng nên chạy lại cho 0 tệp cần cập nhật.
- `tools/integrate-pages.js`: `ensureThemes`, `ensureAiTutor`, `ensureTokens`,
  `ensureExam` dùng `insertTag()` — CSS vào `</head>`, JS vào `</body>`, và luôn
  đứng trước khối `bk-rebirth` để lớp Quiet Graphite áp sau cùng.

**b. Một bố cục cho mọi trang.** Trước đây `bk-rebirth.js` dừng hẳn ở `/founder/`
và `/admin/` nên hai dashboard không có thanh trên cùng, skip link hay typography
dùng chung. Nay hai trang này nhận thanh trên cùng (đường dẫn, chuông, tài khoản),
skip link, typography — **không** rail/tab bar/footer, vì đây là console toàn màn
hình. CSS nhánh `body.bk-rebirth[data-bk-page="founder"|"admin"]` đã có sẵn và
được sửa: thanh là `position: fixed`, nội dung bắt đầu dưới thanh, thẻ đăng nhập
giữ bề rộng 448 px và canh giữa.

## 2. Ngoại lệ có chủ đích

| Trang | Nhận gì | Vì sao |
|---|---|---|
| `/studio/` | token + typography, không rail/topbar/footer | workspace có chrome riêng (appbar, ribbon, bảng tài liệu) |
| `/aboutme/` | không nhận (không nạp `bk-rebirth.css/js`) | cảnh WebGL toàn màn hình; shell sẽ che canvas |

## 3. Cổng toàn vẹn nội dung sau khi đổi

`tools/content-integrity.js` cũ bỏ **nguyên dòng** chứa `assets/bakhi/`, nên khi
thẻ được chuyển vào trong tài liệu (cùng dòng với thẻ khác, hoặc trên dòng
minified như `</style></head><body>`) thì hash lệch. Nay hàm `stripInjected`:

1. bỏ bình luận đánh dấu của công cụ chèn,
2. bỏ thẻ `<link>`/`<script>` có `assets/bakhi/` ở **bất kỳ vị trí** trong tệp,
3. bỏ khoảng trắng cuối dòng và dòng trống trước khi băm.

Nhờ vậy di chuyển hay chèn thẻ không làm lệch hash, còn mọi thay đổi về chữ, câu
hỏi, đáp án hay cấu trúc thì vẫn bị bắt. Baseline làm lại từ cây tệp gốc của
`main` (142 tệp), sau đó kiểm tra cây đang làm: **OK — không có nội dung giáo dục
nào bị thay đổi.**

## 4. Đã kiểm

| Kiểm tra | Kết quả |
|---|---|
| `node tools/content-integrity.js verify` | OK, 142 tệp |
| `node tools/normalize-html.js --check` | 0 tệp cần sửa |
| `node tools/inject-rebirth.js --check` | 0 tệp cần cập nhật |
| 0 tệp có nội dung sau `</html>` | đúng |
| `node tools/qa/v855-ui.js`, `v856-ui.js` | ALL CHECKS PASSED |
| `node tools/qa/version-audit.js` | ALL CHECKS PASSED (144 trang, 76 tệp JS) |
| `node tools/qa/supabase-config.js` | ALL CHECKS PASSED |
| `node tools/qa/{v862-observability,v871-runtime,v873-cache,v874-pipeline,exam-pages}.js` | ALL CHECKS PASSED |
| `node tools/qa/exam-pages.js` (trước đây 3 FAIL có sẵn) | ALL CHECKS PASSED — selector `body > header:not(.bk-chrome)` đã cập nhật trong test, bỏ `bk-exam.css` khỏi `kttx/ck1/tin/indextin.html` |
| `node tools/qa/v873-cache.js` (trước đây 1 FAIL có sẵn) | OK — ba trang `ktck1/{hoa,tin,van}/index*.html` nay nạp `bk-cache.js` trước `bk-cloud.js` |
| `node tools/build-search-index.js --check`, `tools/bump-version.js --check` | khớp |
| Trình duyệt 1280×800 (`/`, `/settings/`, `/profile/`, `/gamification/`, `/skills/`, `/ai-tutor/`, `/chat/`, `/legal/`, `/404.html`, một trang bài học, `/studio/`) | rail + thanh trên + tab bar + footer, không tràn ngang |
| Trình duyệt 1280/768/375 (`/founder/`) | thanh trên 56–60 px ở đỉnh, thẻ đăng nhập 448 px canh giữa, 375 px thì đầy bề rộng, không tràn ngang |

**Chưa kiểm:** dashboard Founder/Admin sau khi đăng nhập (cần Founder Code);
`shell-smoke`, `themes-smoke`, `exam-pages` và các smoke cần Playwright/puppeteer
(máy này không có gói); Lighthouse/Web Vitals.

## 5. Lỗi còn thấy, chưa sửa

- `/ktgk1/anh/anh1.html` (và `indexanh.html`): trang tự đặt thẻ nền trắng trong
  khi shell là giao diện tối, nên tiêu đề màu hồng nhạt trên nền trắng khó đọc.
  Đây là lỗi màu của riêng hai trang đó (CSS của trang, không phải shell); sửa
  cần đổi CSS của trang, chưa làm trong pha này.
