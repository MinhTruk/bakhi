---
id: exam-shuffle-header-button
title: "Xáo trộn ở header mọi trang đề chung"
category: decision
status: active
tags: [exam, shuffle, header, bk-quiz]
created: "2026-12-26T15:43:51"
updated: "2026-12-26T15:44:13"
---

<!-- compiled_truth -->
# Xáo trộn ở header mọi trang đề chung

Mọi trang đề dùng `assets/bakhi/bk-quiz.js` có nút **Xáo trộn** ở header `qz-top`.
Nút này làm việc như nút xáo trộn ở header các trang đề `kttx/gk1` và `ktgk1` cũ:
bấm là đổi thứ tự câu hỏi và thứ tự phương án.

## Cơ chế

- `reshuffle()` trong `bk-quiz.js` xáo lại `byPart` — thứ tự câu trong từng phần — bằng `BKShuffle.shuffleArray`.
- Với mỗi câu có phương án: lấy hoán vị ngẫu nhiên `roll`, đổi `q.options`, rồi tính lại `q.answer` và `state.pick[i]` theo `roll`. Đáp án đúng đi theo phương án, không theo chỉ số hiển thị.
- Hoán vị mới ghép với hoán vị cũ trong `state.opts`, nên tải lại trang vẫn ra đúng thứ tự đang thấy.
- `state.order` và `state.opts` lưu trong `localStorage` qua `save()`.
- Câu đang xem được giữ nguyên: sau khi xáo, trang tìm lại vị trí của câu đó trong `byPart`.

## Không làm

- Không xoá câu trả lời đã làm khi bấm xáo trộn. Làm đề mới là việc riêng.
- Không viết lại Fisher-Yates trong từng trang; luôn dùng `bk-shuffle.js`.
- Không bỏ nút này khi sửa giao diện đề: nó là một phần của hợp đồng trang làm bài trong `docs/EXAM_PAGES.md` mục 2.2.

## Trang đang dùng

`ktck1/anh/de-goc.html`, `de-a.html`, `de-b.html`, `ktck1/hoa/de-mau/de-1.html`,
`de-2.html`, `ktck1/tin/de-mau/de-mau.html`. Trang nào mới dùng `BKQuiz.mount` thì
tự có nút, không phải sửa HTML.


## Timeline

- time: 2026-12-26T15:43:51
  kind: decision
  summary: "Created this page: Xáo trộn ở header mọi trang đề chung"
  source: "Yêu cầu chủ dự án, 2026-12-26"
  affects: [exam-shuffle-header-button]

- time: 2026-12-26T15:44:13
  kind: decision
  summary: "Ghi lại cơ chế nút Xáo trộn ở header trang đề dùng bk-quiz.js"
  source: "Yêu cầu chủ dự án, 2026-12-26"
  affects: [exam-shuffle-header-button]
