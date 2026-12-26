# INVENTORY — Bá Khí (checklist tương đương)

Đếm trực tiếp trên working tree ngày 26/12/2026. Đây là danh sách để đối chiếu: mọi mục ở đây
phải chạy được ở sản phẩm mới, hoặc bị bỏ với lý do được duyệt.

## 1. Số liệu

| Hạng mục | Số |
|---|---:|
| Tệp HTML | 143 |
| Trang nội dung giáo dục | 125 (`kttx` 66, `ktgk1` 19, `ktgk2` 10, `ktck1` 20, `ktck2` 10) |
| Trang ứng dụng/khác | 18 |
| Mô-đun JS dùng chung | 49 tệp, 2.9 MB (`assets/bakhi/`) |
| Migration Supabase | 44 |
| Bảng | 59 |
| Edge Function | 13 + `_shared` |
| Backend Rust | `rust-backend/` (Axum), chưa deploy |

## 2. Route

| Đường dẫn | Loại | Nội dung |
|---|---|---|
| `/` | App | Trang chủ: cây tài liệu các đợt/môn, changelog, thẻ mở khoá đợt |
| `/kttx/…`, `/ktgk1/…`, `/ktgk2/…`, `/ktck1/…`, `/ktck2/…` | Nội dung | 5 đợt × 10 môn (toán, lí, hoá, sinh, sử, địa, GDKT&PL, tin, văn, anh) → trang chỉ mục môn + bài/đề |
| `/ai-tutor/` | App | Trợ lý AI đầy đủ: 8 chế độ, lịch sử hội thoại, ngữ cảnh học tập |
| `/chat/` | App | Chat người ↔ người: phòng, thành viên, reaction, đã đọc |
| `/profile/` | App | Hồ sơ: định danh, ảnh, khung avatar, thành tích |
| `/settings/` | App | 5 tab: hồ sơ, trung tâm học tập, hiển thị, hình nền, quyền |
| `/gamification/` | App | XP, cấp, nhiệm vụ, bộ sưu tập, Boss, cây kỹ năng |
| `/skills/` | App | Cây kỹ năng theo nhánh, điều kiện mở |
| `/studio/` | App | Word & Paint (`word-paint.html` chuyển hướng) |
| `/founder/` | Quản trị | Founder Dashboard: học sinh, thành tựu, quà tặng, giao diện, AI, báo cáo, vận hành |
| `/admin/` | Quản trị | Administrator Dashboard (mã quản trị) |
| `/legal/` | Tĩnh | `index.html`, `terms.html`, `privacy.html` |
| `/aboutme/` | Tĩnh | Giới thiệu |
| `/404.html` | Tĩnh | Trang lỗi |
| `/images/anh/1.html` | Nội dung | Trang xem ảnh |
| `/docs/redesign/gallery.html` | Dev | Chỉ dùng khi phát triển |

## 3. Tính năng phải giữ

- **Làm bài:** chấm bài, tự lưu câu trả lời và vị trí, làm lại, xáo trộn câu hỏi, xem lời giải.
  Không timer. Sáu trang dùng `bk-quiz.js`; ba trang dùng bộ máy riêng.
- **Ma trận đề:** 12 trang có ma trận/nút "Làm bài".
- **Trung tâm học tập:** hub, tổng quan, ghi chú, đánh dấu, tìm kiếm, bảng lệnh.
- **Learning Intelligence:** sổ tay câu sai, phân tích, kế hoạch ôn, mục tiêu, phiên ôn.
- **Gamification:** XP, cấp, nhiệm vụ, Boss, thành tựu (99), danh hiệu, kho vật phẩm, khung avatar,
  cây kỹ năng, xếp hạng nội bộ.
- **Hồ sơ:** ảnh đại diện/bìa, 50+ khung SVG, đồng bộ máy chủ.
- **Trợ lý AI:** 8 chế độ, ngữ cảnh học tập, thử lại, lỗi rõ ràng.
- **Chat:** phòng, tin nhắn realtime, reaction, đã đọc.
- **Thông báo:** chuông, chưa đọc, đánh dấu đã đọc, xoá từng thông báo, thông báo phiên.
- **Báo cáo sự cố:** nút nổi kéo được + tab trong Cài đặt + xử lý trong dashboard.
- **Nhạc:** mô-đun có sẵn, hiện không trang nào nạp.
- **Tìm kiếm site:** chỉ mục bài học tự sinh, tìm không dấu.
- **Giao diện:** tối là mặc định, sáng theo lựa chọn, giao diện theo mùa (Halloween, Giáng sinh,
  Tết, Trung thu) miễn phí, tự bật theo lịch.
- **PWA:** manifest + `sw.js`, cài được trên điện thoại.
- **Trợ năng:** skip link, phím tắt bỏ qua khi đang gõ, tôn trọng giảm chuyển động.

## 4. API và ghi dữ liệu

| Edge Function | Dùng cho |
|---|---|
| `ai-tutor-api` | Mọi lượt hỏi AI: provider, fallback, hạn mức, log dùng |
| `gamification-api` | Sự kiện XP, nhiệm vụ, Boss, cây kỹ năng, trạng thái, action quản trị |
| `chat-api` | Phòng, tin nhắn, reaction, đã đọc |
| `report-api` | Tạo và theo dõi báo cáo sự cố |
| `admin-actions` | Thao tác quản trị: thông báo, báo cáo, trao tặng |
| `admin-auth`, `dev-auth`, `bind-student-session` | Phiên quản trị, thiết bị học sinh |
| `student-profile`, `sync-student-progress` | Hồ sơ, đồng bộ tiến trình |
| `search-students`, `import-students` | Founder tìm/nhập học sinh |
| `changelog-sync` | `CHANGELOG.md` → bảng `changelog` |

Chỉ một RPC client được gọi trực tiếp: `bk_gam_evaluate` (đánh giá lại thành tựu sau khi đổi cấp).

## 5. Bảng (59)

Học sinh và tiến trình: `students`, `student_profiles`, `student_devices`, `student_progress`,
`student_roles`, `student_titles`, `student_badges`, `student_login_codes`, `student_passkeys`,
`passkey_challenges`.

Học tập: `announcements`, `announcement_reads`, `changelog`, `music_tracks`, `about_entries`.

Gamification: `user_progression`, `xp_transactions`, `user_achievements`, `achievement_defs`,
`user_missions`, `mission_defs`, `boss_challenges`, `boss_questions`, `boss_attempts`,
`user_skill_progress`, `skill_tree_nodes`, `skill_branches`, `user_inventory`, `reward_catalog`,
`gamification_config`, `gamification_xp_buffs`, `gamification_activity_logs`, `bakhi_titles`,
`bakhi_title_grants`, `bakhi_badge_frames`.

AI: `ai_conversations`, `ai_messages`, `ai_settings`, `ai_model_routes`, `ai_model_attempts`,
`ai_usage_logs`, `ai_provider_diagnostics`, `ai_prompt_versions`.

Chat: `chat_rooms`, `chat_members`, `chat_messages`, `chat_reactions`, `chat_conversation_prefs`.

Báo cáo và quản trị: `reports`, `report_messages`, `report_notifications`, `report_activity_logs`,
`admin_sessions`, `admin_activity_logs`, `admin_grant_batches`, `admin_grant_history`,
`founder_config`, `founder_skill_grants`, `dev_sessions`, `app_settings`, `maintenance_history`,
`rate_limits`.

## 6. Khoá lưu trữ cục bộ (không đổi tên)

`theme` · `bakhiLearn.v1` (gồm `review`, `plans`, `goals`, `revisionSessions`) · `bakhiSignals.v1` ·
`bakhiNotifyReads.v1` · `bakhiNotifyDismissed.v1` · `bakhiStudio.v1` · `bakhiMusic.v2` ·
`bakhiMusic.panel.v1` · `bakhiMusic.fab.v1` · `bakhiStudent.v1` · `bakhiAdmin.v1` ·
`bakhiTheme.v1` · `bakhiReportFab.v1`.

## 7. Cổng kiểm tra hiện có

`content-integrity.js verify` · `build-search-index.js --check` · `bump-version.js --check` ·
`qa/version-audit.js` · `qa/exam-pages.js` · `qa/v855-ui.js` · `qa/v856-ui.js` ·
`qa/themes-smoke.js` · `qa/supabase-config.js` · các smoke test gamification/AI/chat/report
(tổng ~40 tệp trong `tools/qa/`) · `rust-backend`: `cargo test --all-targets`.
