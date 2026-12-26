# PLAN — dựng lại frontend Bá Khí bằng Leptos

Nhánh: `redesign/bakhi-complete-rebirth`. Chỉ preview, không deploy production.
Trạng thái: **chờ duyệt**. Chưa viết mã nào cho frontend mới.

## 1. Nguyên tắc

- Giữ Supabase (Postgres, auth, RLS, Storage). Không đổi schema, không đổi dữ liệu người học.
- Giữ 125 tệp nội dung giáo dục làm nguồn chữ duy nhất; frontend mới nạp chúng, không chép lại.
- Đo trước, tuyên bố sau. Mỗi pha có số đo hoặc không được coi là xong.
- Mỗi pha kết thúc bằng preview chạy được; pha nào làm chậm hơn bản hiện tại thì dừng.

## 2. Các pha

| Pha | Việc | Xong khi | Dừng nếu |
|---|---|---|---|
| **S0** | Bộ nhớ dự án: `AGENTS.md`, `CLAUDE.md`, `docs/memory/{MEMORY,INVENTORY,PLAN}.md`; nhánh mới | Tệp có, agent khác đọc là hiểu luật | – |
| **S0.5** | Đo baseline thật: LCP/CLS/INP + tổng byte nén của trang đề, trang chủ, chat, AI trên preview | Có bảng số cho 4 trang | Không đo được thì ghi rõ "chưa đo" |
| **S1** | **Spike trang đề** bằng Leptos: một đề, chấm bài, tự lưu, xáo trộn | Bundle nén ≤ 350 KB, LCP ≤ 2.5 s và **không tệ hơn** bản hiện tại | Chậm/nặng hơn bản hiện tại ⇒ **dừng toàn bộ dự án**, báo số |
| **S2** | Shell: sidebar (≥768px), thanh dưới (điện thoại), header dùng chung (tiêu đề, xáo trộn, thông báo, giao diện), skip link | Điều hướng đủ 6 mục + "Thêm", chạy ở 360/768/1440, cả hai giao diện | – |
| **S3** | Trang chủ + Trung tâm học tập (môn → bài → đề, tiến trình đã lưu) | Mở đúng 125 trang, giữ vị trí đã làm | – |
| **S4** | Trang đề đầy đủ: ma trận → "Làm bài" cùng trang (không đổi route), nút xáo trộn header xoá tiến trình **đề hiện tại**, toast "Đã xáo trộn" | Checklist mục 9 của prompt | – |
| **S5** | Trợ lý AI (chỉ đen/trắng/xám), Chat, Thông báo | Gửi, nhận, lịch sử, dừng, thử lại, lỗi rõ ràng | – |
| **S6** | Hồ sơ (kèm tìm kiếm site + thanh ↑/↓), Cài đặt, Nhạc cố định trong shell | Nhạc chạy liên tục khi đổi trang; tìm "de thi" ra "đề thi" | – |
| **S7** | Gamification, Kỹ năng, About me, Legal, 404, Studio | Mọi mục `INVENTORY.md` chạy hoặc bỏ có duyệt | – |
| **S8** | Founder/Admin trong cùng shell | Đăng nhập được, không lộ khoá, không lộ đáp án | – |
| **S9** | Đo lại, kiểm tra 360/768/1440 × tối/sáng, báo cáo thật | Bảng số + danh sách phần chưa kiểm | – |

Ước lượng thô: S1 một buổi; S2–S4 vài buổi; S5–S9 phần lớn nhất. Đây là dựng lại cả sản phẩm,
không phải một lần sửa.

## 3. Quyết định cần chốt trước khi viết mã

1. **Nội dung bài học:** giữ HTML tĩnh và nạp bằng `fetch` + render (khuyến nghị) hay chuyển sang
   dữ liệu có cấu trúc? Giữ HTML rẻ hơn và không phá hash nội dung.
2. **Phạm vi S1:** trang đề nào làm spike — `ktck1/anh/de-a.html` (bộ máy chung) hay
   `kttx/ck1/tin/indextin.html` (bộ máy riêng)?
3. **Toolchain:** cần cài `rustup` + target `wasm32-unknown-unknown` + `trunk`. Máy này chưa có
   Rust. Cài được thì làm; không thì phải có môi trường khác.
4. **Ảnh hưởng:** trong thời gian dựng lại, site cũ vẫn là bản chạy thật. Frontend mới sống ở
   đường dẫn riêng (ví dụ `/app/`) cho tới khi đạt checklist.

## 4. Việc không làm

- Không sửa câu hỏi/đáp án/lời giải, không đổi đường dẫn môn.
- Không thêm timer, không đổi schema Supabase, không deploy production.
- Không xoá bản frontend cũ khi bản mới chưa đạt checklist.

## 5. Cách kiểm

```bash
node tools/content-integrity.js verify       # nội dung giáo dục không đổi
cd web && cargo fmt --check && cargo clippy --all-targets -- -D warnings
cd web && trunk build --release              # đo kích thước .wasm + .js nén
```

Preview: máy chủ tĩnh cục bộ + `cloud_show_dev_server`; đo bằng Lighthouse trên bản build release.
