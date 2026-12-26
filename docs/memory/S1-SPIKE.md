# S1 — Spike trang đề bằng Leptos (26/12/2026)

Trang spike: `spike/` — bản dựng lại `ktck1/anh/de-a.html` bằng Rust + Leptos (CSR, WASM).
Bản thật vẫn là `ktck1/anh/de-a.html`; spike chỉ để đo, chưa thay gì.

## Cách dựng và xem

```
cd bakhi/spike && trunk build --release   # ra spike/dist/
# từ bakhi/: python3 -m http.server 3000 --bind 0.0.0.0
# mở /spike/dist/
```

Cần: `rustup` + target `wasm32-unknown-unknown` + `trunk` (trunk tự tải `wasm-bindgen` và `wasm-opt`).

## Nguồn nội dung

Spike **không chép** nội dung đề. `index.html` nạp `/ktck1/anh/de-a-questions.js` như trang thật,
rồi Rust đọc `window.BK_EN11_DE_A` bằng `serde-wasm-bindgen`. Sửa tệp dữ liệu là cả hai bản đổi theo.

## Số đo (cùng máy, cùng host preview, Chromium, không phải 4G)

| | Trang thật `de-a.html` | Spike Leptos |
|---|---|---|
| Tệp tự nạp, gzip -9 | **246 KB** (243 KB asset + 2,5 KB HTML) | **100 KB** (wasm 89,6 + js 7,5 + css 2,2 + html 0,9) |
| Nếu tính cả tệp dữ liệu đề dùng chung | +6,7 KB | +6,7 KB |
| Số request | 39 | 4 |
| First Contentful Paint | 980 ms | 660 ms |
| DOMContentLoaded | 1143 ms | 638 ms |
| load | 1652 ms | 638 ms |
| Trong ngân sách 350 KB | có | có (khoảng 1/3 ngân sách) |

WASM trên đường truyền (host nén): 94.334 B. Không có tệp nào quá 100 KB riêng lẻ.

Chưa đo được LCP/INP/CLS thật trên Android tầm trung 4G — máy này không có thiết bị đó.
Số trên chỉ dùng để **so sánh hai bản với nhau**, không phải số tuyệt đối.

## Hành vi đã kiểm trong trình duyệt

- 79 câu, 3 tab Language (44) / Reading (10) / Writing (25), tổng 67 điểm.
- Chọn đáp án: chấm ngay, hiện đáp án đúng và câu mình chọn.
- Câu tự luận: ô nhập giữ tiêu điểm khi gõ, nút "Xem đáp án mẫu" / "Ẩn đáp án mẫu".
- Chip câu, tab phần, Câu trước / Câu sau, phím ← →.
- "Xáo trộn": đổi thứ tự câu và phương án, giữ nguyên đáp án đã chọn, vẫn đứng ở đúng câu.
- Tải lại trang: thứ tự, đáp án và bài tự luận được khôi phục từ `localStorage`.

## Khác biệt có chủ ý

- Khoá lưu riêng `bkQuiz:anh11-de-a:spike1` để **không đụng** tiến trình thật của học sinh.
- Không có shell dùng chung (avatar, thông báo, AI), không gửi sự kiện XP, chỉ giao diện tối.
- Bàn phím, xáo trộn, tự lưu làm lại bằng Rust; thuật toán xáo trộn khác `bk-shuffle.js`
  nên thứ tự giữa hai bản không trùng nhau.

## Kết luận

Spike đạt: nhỏ hơn khoảng 2,4 lần, ít request hơn 10 lần, hiện chữ sớm hơn khoảng 300 ms,
đủ hành vi của trang đề. Được phép sang pha S2 (shell).
