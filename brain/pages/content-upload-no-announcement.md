---
id: content-upload-no-announcement
title: "Up môn/đề mới lên là không cần thông báo"
category: decision
status: active
tags: [content, changelog, release, notification]
created: "2026-12-26T15:20:32"
updated: "2026-12-26T15:20:59"
---

<!-- compiled_truth -->
# Up môn/đề mới: không thông báo

Thêm hoặc cập nhật nội dung giáo dục là việc thường ngày. Việc này **không** tạo thông báo cho người học.

## Việc up nội dung gồm những gì

- Thêm trang bài, trang đề, tệp dữ liệu câu hỏi trong `kttx/`, `ktgk1/`, `ktgk2/`, `ktck1/`, `ktck2/`.
- Đổi tên, chuyển thư mục, thay câu hỏi hay đáp án trong các thư mục đó.
- Mở thẻ môn ở trang chủ (`defaultHighlights` trong `index.html`).

## Không làm khi up nội dung

- Không thêm mục `CHANGELOG.md`.
- Không bump phiên bản trong `assets/bakhi/bk-version.js`.
- Không tạo announcement, không đẩy gì vào chuông thông báo.
- Không hỏi lại chủ dự án xem có cần thông báo hay không.

## Vẫn làm

- Chạy `node tools/build-search-index.js` để chỉ mục tìm kiếm có trang mới.
- Chạy `node tools/content-integrity.js verify`; trang mới không nằm trong baseline thì chỉ là cảnh báo.
- Chạy `node tools/integrate-pages.js` nếu thêm tệp HTML mới.
- Commit và push như bình thường.

## Chỉ thông báo khi đổi lớp nâng cấp

Changelog, bump phiên bản và announcement chỉ dành cho thay đổi tính năng, giao diện hay lỗi của lớp nâng cấp dùng chung — không dành cho nội dung môn học. Xem [[no-exam-timers]] và [[content-integrity-invariant]] cho các ràng buộc nội dung.


## Timeline

- time: 2026-12-26T15:20:32
  kind: decision
  summary: "Created this page: Up môn/đề mới lên là không cần thông báo"
  source: "Yêu cầu chủ dự án, 2026-12-26"
  affects: [content-upload-no-announcement]

- time: 2026-12-26T15:20:32
  kind: decision
  summary: "Chốt quy tắc: thêm nội dung môn/đề không sinh changelog hay thông báo"
  source: "Yêu cầu chủ dự án, 2026-12-26"
  affects: [content-upload-no-announcement]

- time: 2026-12-26T15:20:59
  kind: decision
  summary: "Sửa tên thư mục ktgk1"
  source: "rá soát lại trang brain"
  affects: [content-upload-no-announcement]
