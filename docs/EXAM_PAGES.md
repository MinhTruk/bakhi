# Trang làm bài — hợp đồng chung

Mọi tệp làm bài trong `kttx/`, `ktgk1/`, `ktgk2/`, `ktck1/`, `ktck2/` phải có
cùng một bố cục và cùng bốn cơ chế dưới đây. Đây là điều kiện để một trang được
coi là "file làm bài"; trang chỉ đọc lý thuyết, ma trận đề hoặc phiếu học tập
không thuộc nhóm này.

## 1. Bố cục duy nhất

- CSS chung: `assets/bakhi/bk-exam.css` (bề rộng 960px, header dính, thẻ
  surface + viền, nút 40px, ô nhập, chân trang, màu nhấn `--bk-brand`).
- `tools/integrate-pages.js` tự chèn thẻ cho mọi trang trong các thư mục trên,
  trừ `index*.html` và danh sách trang đọc trong `NON_EXAM` của tool. Thêm tệp
  mới không cần sửa HTML thủ công; chỉ chạy lại tool.
- Trang mẫu chuẩn (bố cục từng câu, có chip điều hướng và thanh tiến độ):
  `kttx/ck1/hoa/bai-5-de-1.html`. Trang mới nên bắt đầu từ tệp này.
- Không viết bảng màu riêng. Dùng token `--bk-*`; màu nhấn của đề là
  `var(--bk-brand)`, mực trên nền nhấn là `var(--bk-accent-ink)`.

## 2. Bốn cơ chế bắt buộc

### 2.1. Cơ chế từng câu

- Hiển thị một câu mỗi bước; chuyển câu không làm mất đáp án đã chọn.
- Chỉ chấm khi người học bấm **Kiểm tra đáp án** / **Nộp bài**; không tự chấm
  khi vừa chọn.
- Sau khi kiểm tra, khoá lựa chọn của câu đó và hiện đáp án đúng + lời giải.
- Tự luận hiện **Xem gợi ý trả lời** thay vì chấm điểm tuyệt đối.
- Không có đồng hồ đếm ngược, không giới hạn thời gian, không tự nộp bài
  (AGENTS §1.2).

### 2.5. Cặp nút Câu trước / Câu sau

- Trả lời xong mới hiện cặp nút **Câu trước** / **Câu sau**.
- Cặp nút nằm ngay dưới phần đáp án đúng + giải thích, không nằm ở đáy trang.
- Chưa trả lời: chuyển câu bằng thanh câu hỏi ở trên (tab phần, chip câu, dãy số câu).
- Trang dùng `bk-quiz.js` dựng hàng nút này trong bộ máy chung. Trang dùng bộ máy
  cũ nhận `assets/bakhi/bk-exam-flow.js` + `bk-exam-flow.css` do
  `tools/integrate-pages.js` chèn; mô-đun chỉ **di chuyển** hai nút trang đã dựng,
  không đổi dữ liệu câu hỏi và không đổi trình xử lý sự kiện của trang.
- Không thêm nút điều hướng thứ hai. Trang không có đủ cặp nút thì giữ nguyên.

### 2.2. Xáo trộn

- Xáo trộn được cả thứ tự câu và thứ tự phương án.
- Đáp án đúng phải đi theo phương án sau khi xáo trộn; so sánh với giá trị gốc,
  không so với chỉ số hiển thị.
- Bật/tắt xáo trộn giữ nguyên câu trả lời đã làm. Làm đề mới thì hỏi xác nhận
  trước khi xoá.
- Thứ tự đã xáo trộn phải lưu lại để tải lại trang không nhảy câu.
- Mọi trang đề dùng `bk-quiz.js` có nút **Xáo trộn** ở header (`qz-top`); bấm là
  xáo lại thứ tự câu và phương án, câu trả lời đã làm giữ nguyên (giống nút xáo
  trộn ở header các trang đề cũ).
- Mọi trang làm bài đều đã xáo trộn (bảng ở mục 3) và đều dùng
  `assets/bakhi/bk-shuffle.js` hoặc bộ máy riêng đã có xáo trộn. Không thêm nút
  xáo trộn thứ hai ở thanh trên.

### 2.3. Chấm bài

- Trắc nghiệm: đúng/sai theo đáp án gốc; câu nhiều ý tính theo từng ý.
- Tự luận: so khớp từ khoá/chữ số hoặc hiện hướng dẫn trả lời; không bịa điểm.
- Kết quả hiện số câu đúng, tổng điểm (nếu đề có thang điểm) và danh sách câu
  sai kèm lời giải.
- Câu không đủ dữ kiện để chấm (đáp án lệch, đề sai) phải đánh dấu
  **Cần đối chiếu**, không đoán đáp án.

### 2.4. Trung tâm học tập

- Ghi câu sai vào sổ tay câu sai qua `BKLearning` / `BKLearn`
  (`bakhiLearn.v1` → `review`), không tạo kho dữ liệu thứ hai.
- Ghi tiến độ làm bài để Trung tâm học tập và trang chủ hiển thị; mọi dữ liệu
  người dùng đi qua `BK.store`.
- Không gửi `student_id` từ trình duyệt; dữ liệu máy chủ chỉ qua Edge Function.

## 3. Mô-đun xáo trộn dùng chung

`assets/bakhi/bk-shuffle.js` → `window.BKShuffle`. Mọi trang làm bài mới dùng
tệp này, không viết lại Fisher-Yates trong từng trang.

- `shuffleArray(list)` — trả mảng mới; mảng rỗng/đầu vào sai trả `[]`.
- `shuffleQuestions(list)` — sao chép câu hỏi rồi xáo thứ tự; giữ `id` câu và
  `id` phương án.
- `shuffleOptions(question)` — sao chép câu hỏi, xáo thứ tự phương án. Đáp án
  là **id phương án** nên đi theo phương án. Dữ liệu cũ dùng chỉ số
  (`answer: 2`) được chuyển sang chỉ số mới.
- Không sửa dữ liệu gốc; không dùng `sort(() => Math.random() - 0.5)`.
- Cổng kiểm tra: `node tools/qa/tin11-quiz.js` (tĩnh, không cần jsdom).

### Trạng thái xáo trộn trong repo

| Trang | Câu hỏi | Đáp án | Ghi chú |
|---|---|---|---|
| `kttx/ck1/tin/indextin.html` | Có | Có | Dùng `BKShuffle` (mới) |
| `kttx/ck1/hoa/bai-5-de-1.html` | Có | Có | Dùng `BKShuffle`; ngân hàng nằm trong HTML |
| `ktck1/anh/de-goc.html`, `de-a.html`, `de-b.html` | Có | Có | Dùng `bk-quiz.js` với `data.shuffle`; thứ tự lưu trong `localStorage` để giữ tiến độ |
| `ktck1/sinh/de-a.html`, `de-b.html`, `de-c.html`, `de-d.html` | Có (nút **Xáo trộn**) | Có | Bốn đề Sinh 11 dùng `bk-quiz.js`; dữ liệu ở `de-*-questions.js`. Bấm **Xáo trộn** để xáo lại thứ tự câu và phương án, câu đã làm giữ nguyên |
| `kttx/gk1/ly/lythuyet1-3`, `congthuc1-3`, `bai_thi_1-2` | Có | Có | Hàm `shuffleArray` cục bộ |
| `kttx/gk1/su/su`, `su2-4` | Có | Có | Hàm cục bộ |
| `kttx/gk1/gdqp/qp1-3` | Có | Có | Hàm cục bộ |
| `kttx/gk1/tin/tin.html` | Có | Có | Hàm cục bộ |
| `ktgk1/{su,ly,tin,toan}/*1.html`, `ktgk1/sinh/indexsinh.html`, `ktgk1/gdqp/qp1.html` | Có | Có | Hàm cục bộ |
| `ktck1/**`, `ktck2/**`, `ktgk2/**` | — | — | Không có ngân hàng trắc nghiệm, trừ ba bài `ktck1/anh/de-*.html` |

Hai trang còn thiếu xáo trộn có mã chấm bài nằm trực tiếp trong HTML, nên mọi
thay đổi đều làm đổi hash nội dung giáo dục. Muốn bổ sung phải làm thành một
thay đổi riêng, có `content-integrity-refresh` được duyệt — không sửa lén.

## 4. Trang ma trận & bản đặc tả (KTCK1)

Trang ma trận/đặc tả **không phải** trang làm bài: không có câu hỏi, không
chấm điểm. Ba trang hiện có dùng chung một mô-đun, không copy-paste:

| Trang | Dữ liệu | Trạng thái đề |
|---|---|---|
| `ktck1/hoa/indexhoa.html` | `ktck1/hoa/hoa-spec.js` | `draft` |
| `ktck1/van/indexmatran.html` | `ktck1/van/van-spec.js` | `draft` |
| `ktck1/tin/indextin.html` | `ktck1/tin/tin-spec.js` | `draft` |

- Hiển thị: `assets/bakhi/bk-spec.js` + `bk-spec.css` (`window.BKSpec.mount(key)`).
  Dữ liệu nằm trong `window.BK_SPEC[key]`; nội dung không viết trong HTML.
- Ô số liệu mà tài liệu nguồn không công bố phải để `null` → hiện “—”. Không
  tự chia điểm hay tự đoán số lệnh hỏi.
- **Khóa môn:** `assets/bakhi/bk-subject-lock.js` đọc đúng
  `localStorage.appHighlightsDataMap` (cùng khoá với thẻ môn ở trang chủ) và
  chặn khi key là `false`. Đây là cổng phía trình duyệt, cùng mức với khoá
  hiện có — không phải phân quyền máy chủ.
- **Cổng đề:** mỗi môn có đường dẫn `ktck1/<môn>/de-thi/index.html` dùng
  `assets/bakhi/bk-exam-gate.js` + `window.BK_EXAM_ROUTE`. Chỉ
  `status: 'published'` mới mở nút làm bài; `draft`/`closed` hiện thông báo
  “Hiện chưa có đề kiểm tra được phát hành.” và không có nút bắt đầu.
- Không tạo đề giả để nút hoạt động. Đề mẫu Tin học chỉ mở khi tệp đề mẫu
  thật sự có trong repo.
- Cổng kiểm tra: `NODE_PATH=/tmp/bktest/node_modules node tools/qa/ck1-spec.js`.

## 5. Thêm một đề mới

1. Sao chép `kttx/ck1/hoa/bai-5-de-1.html`, thay `QUESTIONS` và phần đầu trang
   (`lesson-line`, `h1`, `lead`, liên kết quay lại danh sách đề).
2. Không sửa câu hỏi/đáp án/lời giải của đề đã có.
3. Chạy `node tools/integrate-pages.js` để nhận `bk-exam.css` và các lớp chung.
4. Chạy `node tools/build-search-index.js` và
   `node tools/content-integrity.js verify`.
5. Mở trang trong trình duyệt: kiểm tra từng câu, xáo trộn, chấm bài, tải lại
   trang giữa chừng và bề rộng 375px không tràn ngang.
