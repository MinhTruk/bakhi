# MEMORY — Bá Khí

Cập nhật: 26/12/2026 (v9.7.8). Tệp này là bộ nhớ làm việc: đọc trước khi bắt đầu, sửa sau khi xong.
Chi tiết dài nằm ở `INVENTORY.md`, `PLAN.md`, `PROJECT_RULES.md`.

## 1. Mục tiêu

Trang ôn tập cho học sinh Việt Nam. Nội dung giáo dục là tệp HTML tĩnh; lớp nâng cấp
(JS/CSS dùng chung) thêm hồ sơ, tiến trình, trợ lý AI, chat, thông báo, nhạc, Studio.
Backend: Supabase (Postgres + RLS + Edge Function), cộng một backend Rust riêng cho AI.

Mục tiêu của nhánh `redesign/bakhi-complete-rebirth`: **dựng lại toàn bộ frontend thành một
sản phẩm nhất quán, một shell dùng chung**, bằng Rust + Leptos (WASM), giữ nguyên Supabase và
dữ liệu. Toàn bộ chữ hiển thị vẫn là tiếng Việt.

## 2. Luật cứng

1. Thứ tự ưu tiên: **data safety > performance > feature parity > simplicity > visual polish**.
2. Bảo toàn nội dung giáo dục tuyệt đối: câu hỏi, phương án, đáp án, lời giải, công thức, số
   liệu, cấu trúc môn. Cổng: `node tools/content-integrity.js verify`.
3. Không đổi tên/gộp thư mục môn và đợt kiểm tra — đó là đường dẫn công khai.
4. Không timer, không giới hạn thời gian, không tự nộp bài. Đây là trang học, không phải thi.
5. Không có service-role key hay khoá AI trong mã client. Gọi AI qua Edge Function
   `ai-tutor-api` hoặc backend Rust.
6. Mọi bảng của người dùng chỉ có policy SELECT; mọi thay đổi đi qua Edge Function.
7. Chỉ preview. Không deploy production, không migration phá dữ liệu khi chưa duyệt.
8. Không báo "đã xong" cho phần chưa đo hay chưa xem.

## 3. Quyết định kiến trúc (kèm lý do)

| Quyết định | Lý do |
|---|---|
| Nội dung giáo dục ở lại HTML tĩnh, không nhập vào WASM | 125 tệp, ~4 MB chữ; nạp theo route, không phá hash nội dung, không cần build lại khi thêm đề |
| Frontend mới: Leptos CSR (WASM), một SPA, chia mã theo route | Một shell và một bộ component; ngân sách 350 KB nén chỉ giữ được nếu không nạp cả site một lần |
| Supabase giữ nguyên (Postgres, auth, RLS, Storage) | Không đụng dữ liệu người học; RLS đã đúng |
| Ghi dữ liệu chỉ qua Edge Function (`gamification-api`, `ai-tutor-api`, `report-api`, `chat-api`, `admin-actions`…) | Client không tự cộng XP, không tự ghi bảng |
| Khoá đáp án gắn với ID câu ổn định, không theo vị trí | Xáo trộn và tìm kiếm nhảy tới câu hỏi phải đúng sau khi đảo thứ tự |
| Một khoá `localStorage.theme` cho cả site | Trước đây nhiều khoá gây lệch giao diện giữa các trang |
| `bk-quiz.js` là bộ máy đề duy nhất (đã có) | Sáu trang đề dùng chung; nút xáo trộn ở header đặt một lần |
| Backend Rust chỉ cho AI, không thay Edge Function | Mặc định `BK_BACKEND.mode = 'edge'`; đổi cờ khi đã kiểm thử |

## 4. Trạng thái tính năng (theo mã đang có)

| Khu vực | Trạng thái | Ghi chú |
|---|---|---|
| Trang chủ, 125 trang bài học/đề | Đang chạy, tĩnh | Có nội dung + shell + tiện ích chèn bằng `tools/integrate-pages.js` |
| Làm bài (6 trang bộ máy chung + 3 trang riêng) | Đang chạy | Chấm bài, tự lưu, xáo trộn ở header |
| Trung tâm học tập / ghi chú / ôn tập | Đang chạy (`bk-learn.js`, `bk-learning.js`) | Dữ liệu trong `bakhiLearn.v1` + đồng bộ Supabase |
| Hồ sơ, khung avatar | Đang chạy (`bk-profile.js`) | `student_profiles.frame` là nguồn sự thật |
| Tiến trình: XP, nhiệm vụ, Boss, cây kỹ năng, thành tựu | Đang chạy (`bk-gamification.js`, `bk-skills.js`) | Máy chủ tính, client chỉ gửi sự kiện |
| Trợ lý AI | Đang chạy qua `ai-tutor-api` | Chưa streaming; `ai-tutor-api` là đường duy nhất |
| Chat | Đang chạy (`bk-chat.js`) | Chưa kiểm thử hai tài khoản trong môi trường này |
| Thông báo + báo cáo | Đang chạy (`bk-cloud.js`, `bk-report.js`) | Xoá được mọi thông báo thường |
| Nhạc | Mô-đun có (`bk-music.js`), **không trang nào nạp** | Prompt mới yêu cầu một trình phát cố định trong shell |
| Tìm kiếm site | Chỉ mục 27 KB (`search-index.js`), UI trong `bk-learn.js` | Chưa có nhảy tới câu hỏi, chưa có thanh ↑/↓ |
| About me | Trang tĩnh 8 KB | Prompt mới yêu cầu hiện dần theo cuộn, nội dung vẫn đọc được khi tắt hiệu ứng |
| Studio (Word & Paint), Founder/Admin | Đang chạy | Chrome riêng, chưa nằm trong shell |
| Backend Rust (`rust-backend/`) | Có mã + test, **chưa deploy** | Axum; cổng `cargo test` |

## 4b. Một bố cục cho mọi trang (v9.7.8 — xong)

- Toàn bộ 144 tệp HTML hợp lệ: không còn thẻ nào sau `</html>`;
  `tools/normalize-html.js` + `inject-rebirth.js` idempotent.
- Founder/Admin nhận thanh trên cùng, skip link, typography của shell (không
  rail/tab bar/footer). Studio chỉ token + typography. `aboutme/` đứng ngoài.
- Chi tiết: `docs/memory/S2-LAYOUT.md`.

## 5. Lỗi đã biết, chưa sửa

- `tools/qa/exam-pages.js` luôn báo 3 FAIL có sẵn: "header dính", "thẻ + nút + ô nhập dùng
  chung", "index và trang chỉ đọc không nạp" ở `kttx/ck1/tin/indextin.html`.
- `content-integrity` cảnh báo 9 tệp HTML đề mới chưa có trong baseline
  (`ktck1/{anh,hoa,tin,van}/…`). Đây là cảnh báo, không phải sai hash.
- Trang `index.html` nạp `bk-devboard.js` 274 KB và `bakhi-v4.js` 166 KB: nặng nhất site.
- Chỉ mới có số đo của trang spike Leptos (xem `S1-SPIKE.md`): 100 KB nén, 4 request,
  FCP 660 ms. Các trang còn lại chưa có số đo runtime; mọi tuyên bố hiệu năng phải chờ đo.
- `ktgk1/anh/anh1.html`, `indexanh.html`: thẻ nền trắng trong shell tối, tiêu đề hồng
  nhạt khó đọc — lỗi màu của CSS riêng hai trang, chưa sửa.
- Chưa kiểm thử được: chat thật, streaming AI, dashboard Founder/Admin sau đăng nhập, Studio
  trên thiết bị thật.
- `shell-smoke`, `themes-smoke`, `exam-pages` và các smoke cần Playwright/puppeteer chưa chạy
  được trong môi trường này (thiếu gói).

## 6. Bước kế tiếp

1. ~~Duyệt `PLAN.md`~~ — đã duyệt.
2. ~~Pha S1: spike trang đề~~ — xong, đạt ngân sách (`S1-SPIKE.md`, `spike/`).
3. ~~Pha S2 (một bố cục cho mọi trang)~~ — xong ở bản 9.7.8: HTML hợp lệ toàn site,
   Founder/Admin dùng chung thanh trên cùng (`S2-LAYOUT.md`).
4. Sửa màu hai trang `ktgk1/anh/anh1.html` và `indexanh.html` cho hợp giao diện tối.
5. Shell Leptos (S2 trong `PLAN.md`) vẫn chưa bắt đầu: mới có spike S1.
