# Bá Khí × Supabase — Hướng dẫn cài đặt đầy đủ

Hệ thống Supabase của Bá Khí gồm 4 phần:

| Phần | Tệp / vị trí | Vai trò |
|---|---|---|
| Cấu hình công khai | `assets/bakhi/bk-supabase.config.js` | **Nơi duy nhất** chứa Project URL + Publishable key |
| Lớp client | `assets/bakhi/bk-cloud.js` | Một Supabase client duy nhất: Anonymous Auth, nhận diện học sinh, thông báo, changelog, đồng bộ |
| Administrator Dashboard | `assets/bakhi/bk-devboard.js` + `admin/index.html` | 15 mô-đun Founders/12 Administrator, xác thực mã qua Edge Function |
| Backend | `supabase/migrations/`, `supabase/functions/` | Schema + RLS + 11 Edge Function đã deploy |
| Đồng bộ changelog | `.github/workflows/changelog-sync.yml` + `supabase/functions/changelog-sync` | GitHub Actions xuất bản `CHANGELOG.md` lên Supabase |

> ⚠️ **Không bao giờ** đặt `service_role` key, secret key, database password, Administrator Code
> hay bất kỳ secret xác thực nào vào repository, HTML, JavaScript hoặc chat.
> Tất cả secret nằm trong **Supabase → Edge Functions → Secrets**.

## Founder Dashboard (6.0.1)

1. Chạy lần lượt `supabase/migrations/20261122000000_bakhi_founder_6.sql`,
   `supabase/migrations/20261123000000_bakhi_founder_full_badges.sql` và
   `supabase/migrations/20261124000000_bakhi_chat_soft_delete.sql`.
2. Deploy lại Edge Functions `admin-auth` và `admin-actions` (hoặc toàn bộ 11 hàm).
3. Migration đã seed sẵn một Founder Code (chỉ lưu SHA-256 trong `founder_config`).
   Đổi mã bằng cách cập nhật `code_hash` bằng SHA-256 của mã mới; không ghi mã gốc vào repo.
4. Đăng nhập tại **Cài đặt → Founder**; không cần thêm secret môi trường.
5. Sau khi đăng nhập, bấm **Cấp toàn bộ badge & khung** nếu muốn cấp lại trọn bộ.

## Trạng thái project hiện tại (20/11/2026)

Project `wzvslyabhizsiggurwdq` (region `ap-southeast-1`, `ACTIVE_HEALTHY`). Trạng thái dưới đây
được đối chiếu trực tiếp qua Management API ngày 20/11/2026 — không suy đoán từ mã nguồn.

Cách đọc trạng thái: **Implemented** = có trong source · **Tested** = đã kiểm thử cục bộ ·
**Deployed** = đã triển khai lên project thật · **Verified** = đã gọi thử và thấy đúng hành vi
trên production · **Blocked** = thiếu quyền/điều kiện.

| Hạng mục | Trạng thái |
|---|---|
| Anonymous sign-ins | ✅ đã bật |
| Migration `20261115000000_bakhi_supabase.sql` | ✅ đã chạy — 9 bảng, RLS bật toàn bộ |
| Migration `20261116000000_bakhi_security_hardening.sql` | ✅ đã chạy — thu hồi quyền hàm/bảng |
| Migration `20261117000000_bakhi_changelog_sync.sql` | ✅ đã chạy — cột đồng bộ, RPC publish, `app_settings` |
| Migration `20261117001000_app_settings_realtime.sql` | ✅ đã chạy — `app_settings` vào realtime |
| 11 Edge Function (source = khai báo trong `config.toml`) | ✅ Verified — cả 11 hàm trả lỗi xác thực của chính hàm (không phải 404) khi gọi từ Internet |
| `verify_jwt` trong `config.toml` | ✅ `false` cho cả 11 hàm (8.1.1 bỏ `passkey-api`, thêm `dev-auth`) — ⚠️ `dev-auth` **đang chạy trên project ở chế độ `verify_jwt = true`**; vẫn hoạt động vì trình duyệt luôn gửi JWT phiên, cần deploy lại dev-auth để đồng bộ config |
| Secret `ADMIN_DEV_CODE` | ✅ đã đặt |
| Secret `CHANGELOG_SYNC_TOKEN` | ✅ đã đặt (Edge Function + GitHub Secrets) |
| Roster `students.txt` | ✅ 40 học sinh, 0 hồ sơ trùng tên |
| Thông báo toàn website (3.2.0) | ✅ chuông ở trang chủ, trang bài học và Studio |
| Đồng bộ changelog (3.3.0) | ✅ 14 phiên bản, 8 tạo mới, 1 thông báo cho 3.2.1; chạy lại 0/0 |
| Migration `20261118000000_bakhi_dev_sessions.sql` (3.5.0) | ✅ đã chạy — bảng `dev_sessions` tách khỏi phiên Administrator |
| Migration `20261119000000_bakhi_profile_badges.sql` (3.6.0) | ✅ đã chạy — `student_profiles`, `student_badges`, khung avatar |
| Migration `20261120000000_bakhi_chat.sql` (3.7.0) | ✅ đã chạy — bốn bảng chat, view `chat_profiles`, bucket `chat-images` |
| Migration `20261125000000_bakhi_chat_presence_passkey.sql` (6.2.0) | ✅ đã chạy — `last_seen_at`; bảng passkey đã bị gỡ ở 7.8.0 |
| Migration `20261204000000_bakhi_v780_login_code.sql` (7.8.0) | ✅ đã chạy — `student_login_codes`; xoá `student_passkeys`/`passkey_challenges` |
| Migration `20261126000000_bakhi_platform_7.sql` (7.0.0) | ✅ đã chạy — `chat_conversation_prefs`, `maintenance_history`, `music_tracks`, `student_profiles.prefs`, `public.branding` |
| Edge Functions `dev-auth`, `student-profile`, `chat-api` | ✅ đã deploy |
| Edge Function `passkey-api` + secret `PASSKEY_RP_ID`/`PASSKEY_ORIGIN` (6.2.0) | 🗑️ đã gỡ ở 7.8.0 — thay bằng mật mã đăng nhập (`student-profile`) |
| Edge Functions `admin-actions`, `report-api`, `student-profile`, `chat-api` (8.1.0) | ✅ đã deploy bản 8.1.0 (`admin-actions` v30, `report-api` v2) |
| Migration `20261203000000`, `20261203000001` (7.7.0) | ✅ Applied — đối tượng `bakhi_titles`/`bakhi_title_grants`/`bakhi_titles_active`/`bakhi_grant_badges` có trên DB; ghi nhận history ngày 20/11/2026 |
| Migration `20261204000000_bakhi_v780_login_code.sql` (7.8.0) | ✅ Applied — `student_login_codes` (RLS bật, không policy ⇒ chỉ service_role) |
| Migration `20261205000000_bakhi_v792_maintenance_fields.sql` (7.9.2) | ✅ Applied — `app_settings.value` có đủ `maintenance_*`; `anon` có `SELECT` trên `app_settings` |
| Migration `20261206000000_bakhi_v800_reports.sql` (8.0.0) | ✅ Applied — bốn bảng, 3 policy `SELECT`, bucket private, trigger touch |
| Migration `20261207000000_bakhi_v811_report_privileges.sql` (8.1.1) | ✅ Applied — `anon`/`authenticated` không còn `INSERT/UPDATE/DELETE` trên bảng Report Issue |

> Lịch sử migration: `supabase_migrations.schema_migrations` có đủ 26 version đến
> `20261207000000`. Năm migration 7.7.0–8.0.0 từng được áp dụng ngoài lịch sử; chúng đã được
> kiểm tra từng đối tượng rồi ghi nhận version — **không chạy lại SQL**, không mất dữ liệu.
> Website vẫn
> hoạt động local-first: khi mất mạng hoặc thiếu phiên, đồng bộ hồ sơ/nhạc chỉ hiện trạng
> thái và giữ dữ liệu trên thiết bị.

### Bảng mapping Edge Function (kiểm tra ngày 20/11/2026)

`node tools/qa/supabase-config.js` là nguồn kiểm tra tự động của bảng này: mọi thư mục trong
`supabase/functions/` phải có đúng một khối `[functions.<tên>]` và ngược lại.

| Function | Source | `config.toml` | Production |
|---|---|---|---|
| `admin-actions` | ✅ `admin-actions/index.ts` | ✅ `verify_jwt = false` | ✅ Deployed 9.3.0 — có nhóm action `about.*` (Cosmic Chain), chỉ Founder |
| `admin-auth` | ✅ | ✅ `verify_jwt = false` | ✅ Deployed — `401 BAD_DEV_CODE` khi mã sai |
| `bind-student-session` | ✅ | ✅ `verify_jwt = false` | ✅ Deployed — `401 NO_SESSION` khi thiếu phiên |
| `changelog-sync` | ✅ | ✅ `verify_jwt = false` | ✅ Deployed — `401 BAD_SYNC_TOKEN` khi sai token |
| `chat-api` | ✅ | ✅ `verify_jwt = false` | ✅ Deployed — `401 NO_SESSION` |
| `dev-auth` | ✅ | ✅ `verify_jwt = false` (thêm ở 8.1.1) | ✅ Deployed 8.2.0 — gọi không có header Authorization trả `401 BAD_DEV_CODE` (không còn `UNAUTHORIZED_NO_AUTH_HEADER`) ⇒ `verify_jwt = false` đã có hiệu lực |
| `import-students` | ✅ | ✅ `verify_jwt = false` | ✅ Deployed — `401 NO_DEV_SESSION` |
| `report-api` | ✅ | ✅ `verify_jwt = false` | ✅ Deployed — `409 NOT_BOUND` với phiên ẩn danh thật |
| `search-students` | ✅ | ✅ `verify_jwt = false` | ✅ Deployed — `401 NO_SESSION` |
| `student-profile` | ✅ | ✅ `verify_jwt = false` | ✅ Deployed — `409 NOT_BOUND` với phiên ẩn danh thật |
| `sync-student-progress` | ✅ | ✅ `verify_jwt = false` | ✅ Deployed 8.2.0 — `401 BAD_SESSION` khi thiếu phiên; nhận thêm `plans`, `goals`, `revisionSessions` |
| `passkey-api` | 🗑️ đã gỡ ở 7.8.0 | 🗑️ đã xoá khỏi config ở 8.1.1 | Không còn |

### Khoá dữ liệu học tập trong `student_progress` (8.2.0)

`student_progress` là bảng khoá–giá trị duy nhất cho dữ liệu học tập. Ràng buộc `progress_key`
được mở rộng ở migration `20261208000000` để bao gồm **toàn bộ** khoá frontend thật sự gửi:

| Khoá | Nội dung | Từ phiên bản |
|---|---|---|
| `practice` | Mọi lượt trả lời (nguồn gốc của phân tích) | 8.0.0 |
| `review` | **Sổ tay câu sai** (schema mở rộng tại chỗ) | 8.0.0 → 8.2.0 |
| `notes`, `bookmarks`, `history` | Ghi chú, đánh dấu, nhật ký | 8.0.0 |
| `achievements`, `prefs` | Thành tích, tuỳ chọn | 8.0.0 |
| `signals`, `badges` | Bộ đếm thành tích, trạng thái huy hiệu | 8.1.0 |
| `plans`, `goals`, `revisionSessions` | Kế hoạch, mục tiêu, phiên ôn | 8.2.0 |

Không có bảng mới cho các hệ thống Learning Intelligence. Hai view chỉ đọc
`learning_mistakes_v` và `learning_plans_v` (`security_invoker = true`) suy ra dữ liệu từ JSONB
cho truy vấn SQL, không lưu trùng. Chi tiết: [DATA_MIGRATION_V820.md](DATA_MIGRATION_V820.md).

Kiểm chứng end-to-end đã chạy trực tiếp trên project (không phải mock):

- Tạo phiên Anonymous Auth → 200.
- `search-students` với `nguyen hoang` (không dấu) → 4 kết quả đúng; `khoa anh` (đảo thứ tự) → `Phạm Anh Khoa`.
- Trình duyệt gọi `GET /rest/v1/students` → **403 permission denied** (đúng thiết kế: danh sách không công khai).
- `bind-student-session` → gắn `student_id`, trả `student_code`; gọi lại `{}` → khôi phục phiên không cần nhập tên.
- `sync-student-progress` → ghi 2 khoá; phiên mới gắn cùng tên **khôi phục đúng** practice + prefs; phiên chưa gắn đọc được **0 hàng** (RLS).
- Push thông báo qua `admin-actions` → học sinh đọc được bản published, bản draft trả `[]`.
- Administrator Code sai → `401 BAD_DEV_CODE`.

Dữ liệu test (tiến trình, thiết bị, thông báo, auth user) đã được xoá — project đang ở trạng thái sạch, chỉ còn 40 hồ sơ học sinh.

---

## Trợ lý AI (8.5.0) — function, migration và secrets

| Hạng mục | Giá trị |
|---|---|
| Edge Function | `ai-tutor-api` — khai báo trong `supabase/config.toml` với `verify_jwt = false` |
| Deploy | `supabase functions deploy ai-tutor-api --no-verify-jwt` |
| Migration | `20261218000000_bakhi_v850_ai_tutor.sql` (`supabase db push`) |
| Secrets bắt buộc | `AI_TUTOR_API_KEY` |
| Secrets tuỳ chọn | `AI_TUTOR_FALLBACK_API_KEY`, `AI_TUTOR_PROVIDER`, `AI_TUTOR_MODEL`, `AI_TUTOR_BASE_URL`, `AI_TUTOR_FALLBACK_BASE_URL` |
| Không bao giờ ở production | `AI_TUTOR_MOCK` |
| Bảng | `ai_conversations`, `ai_messages`, `ai_usage_logs`, `ai_settings`, `ai_prompt_versions` |
| Hàm | `bakhi_ai_usage(uuid)`, `bakhi_ai_touch()` (dùng lại `bakhi_rate_limit`) |

Khoá API **không** nằm trong bảng, không nằm trong frontend, không nằm trong
`bk-supabase.config.js` (tệp đó chỉ chứa URL + publishable key). Hướng dẫn từng bước cho
người không lập trình: [AI_TUTOR_API_KEY_SETUP.md](AI_TUTOR_API_KEY_SETUP.md).
Thứ tự triển khai đầy đủ: [DEPLOYMENT_V850.md](DEPLOYMENT_V850.md).

---

## Bước 1. Lấy Project URL

Supabase Dashboard → project của bạn → **Project Settings → Data API** →
`Project URL`, dạng `https://<project-ref>.supabase.co`.

## Bước 2. Lấy Publishable Key

Cùng trang → **API Keys** → sao chép **Publishable key**
(`sb_publishable_...`). Nếu project cũ chỉ có `anon public`, dùng khoá đó — cả hai
đều là khoá công khai và được bảo vệ bằng RLS.

**Không** dùng `service_role` / `secret` key ở bước này.

## Bước 3. Điền vào file cấu hình (KHU VỰC 1 và KHU VỰC 2)

Mở `assets/bakhi/bk-supabase.config.js`:

```js
/* [KHU VỰC 1 – SUPABASE PROJECT URL] */
var SUPABASE_URL = 'https://wzvslyabhizsiggurwdq.supabase.co';

/* [KHU VỰC 2 – SUPABASE PUBLISHABLE KEY] */
var SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_...';
```

Hai khu vực nằm cạnh nhau trong cùng tệp. Không đặt key ở bất kỳ tệp nào khác —
`bk-cloud.js` tạo **một** client duy nhất từ hai giá trị này. Nếu thiếu một trong hai,
website hiển thị cảnh báo “Cấu hình Supabase chưa hoàn tất” và vẫn hoạt động local-first
thay vì bị lỗi trắng.

## Bước 4. Bật Anonymous Auth

Dashboard → **Authentication → Sign In / Providers → Anonymous sign-ins** → bật.

Đây là danh tính phiên nội bộ duy nhất của học sinh. Không có email, mật khẩu hay
Google OAuth. Phiên được lưu bền trong `localStorage` (storage key `bakhi.auth.v1`) nên
học sinh không phải nhập lại tên sau khi tải lại trang hoặc đóng/mở trình duyệt.

Nên đặt **Authentication → Sessions → Time-box** đủ dài (ví dụ 30 ngày trở lên) để
hạn chế việc phải chọn lại tên.

## Bước 5. Chạy SQL migration

Dashboard → **SQL Editor** → dán toàn bộ nội dung
`supabase/migrations/20261115000000_bakhi_supabase.sql` → **Run**.

Tạo các bảng: `students`, `student_devices`, `student_progress`, `announcements`,
`announcement_reads`, `changelog`, `admin_activity_logs`, `admin_sessions`,
`rate_limits`; kèm trigger `updated_at`, index, unique constraint, RLS và realtime.

Sau đó chạy tiếp migration gia cố bảo mật (xem
[Gia cố bảo mật](#gia-cố-bảo-mật-15112026)):

```
supabase/migrations/20261116000000_bakhi_security_hardening.sql
```

Migration 8.0.0 tạo bốn bảng của **Report Issue** (`reports`, `report_messages`,
`report_activity_logs`, `report_notifications`), bật RLS chỉ-đọc-cho-chủ-sở-hữu, thêm
`report_notifications` vào realtime và tạo bucket riêng tư `report-attachments`:

```
supabase/migrations/20261206000000_bakhi_v800_reports.sql
```

Và ba migration cho đồng bộ changelog, cấu hình site và báo cáo quyền (3.3.0):

```
supabase/migrations/20261117000000_bakhi_changelog_sync.sql
supabase/migrations/20261117001000_app_settings_realtime.sql
supabase/migrations/20261117002000_bakhi_permissions_report.sql
```

Và ba migration cho Dev Code, hồ sơ/thành tích, Chat (3.5.0–3.7.0):

```
supabase/migrations/20261118000000_bakhi_dev_sessions.sql
supabase/migrations/20261119000000_bakhi_profile_badges.sql
supabase/migrations/20261120000000_bakhi_chat.sql
```

Migration 7.0 (tuỳ chọn hội thoại, bảo trì, nhạc, thương hiệu):

```
supabase/migrations/20261126000000_bakhi_platform_7.sql
```

Hoặc dùng CLI:

```bash
supabase link --project-ref <project-ref>
supabase db push
```

## Bước 6. Deploy Edge Functions

```bash
supabase functions deploy admin-auth
supabase functions deploy admin-actions
supabase functions deploy import-students
supabase functions deploy search-students
supabase functions deploy bind-student-session
supabase functions deploy sync-student-progress
supabase functions deploy changelog-sync
supabase functions deploy dev-auth
supabase functions deploy student-profile
supabase functions deploy chat-api
supabase functions deploy report-api
```

Bắt buộc dùng `--no-verify-jwt` cho các function tự xác thực phiên riêng:

```bash
supabase functions deploy admin-auth --no-verify-jwt
supabase functions deploy admin-actions --no-verify-jwt
supabase functions deploy import-students --no-verify-jwt
supabase functions deploy search-students --no-verify-jwt
supabase functions deploy bind-student-session --no-verify-jwt
supabase functions deploy sync-student-progress --no-verify-jwt
supabase functions deploy changelog-sync --no-verify-jwt
supabase functions deploy dev-auth --no-verify-jwt
supabase functions deploy student-profile --no-verify-jwt
supabase functions deploy chat-api --no-verify-jwt
supabase functions deploy report-api --no-verify-jwt
```

Lý do: học sinh dùng Anonymous Auth, Administrator Dashboard dùng phiên quản trị riêng, và
workflow dùng `CHANGELOG_SYNC_TOKEN`; cả ba đều tự kiểm tra quyền bên trong function.

> **Deploy `admin-actions` qua Management API:** endpoint `PATCH /v1/projects/{ref}/functions/admin-actions`
> chạy runtime với `--no-remote`, nên gửi thẳng `index.ts` (còn import `https://esm.sh/...`)
> sẽ báo `BOOT_ERROR`. Hãy bundle trước rồi mới gửi `body`:
>
> ```bash
> npm install --no-save @supabase/supabase-js@2.45.4 esbuild@0.25.0
> # thay import esm.sh bằng import '@supabase/supabase-js' trong bản tạm, rồi:
> npx esbuild entry.ts --bundle --format=esm --platform=browser --target=es2022 --outfile=bundle.mjs
> ```
>
> Gửi `bundle.mjs` (không còn import từ xa) qua `body`; kiểm tra function trả `401 NO_DEV_SESSION`
> thay vì `503 BOOT_ERROR`. CLI `supabase functions deploy` tự bundle nên không cần bước này.

### Vai trò & xác thực từng function

| Function | Người gọi | Xác thực | Giới hạn |
|---|---|---|---|
| `search-students` | Học sinh (ẩn danh) | Phiên Supabase | 40 lượt/phút/phiên |
| `bind-student-session` | Học sinh (ẩn danh) | Phiên + họ tên đối chiếu server | 10 lượt/10 phút/thiết bị |
| `sync-student-progress` | Học sinh (ẩn danh) | Phiên + `student_id` do server suy ra | Theo phiên; ≤ 1.5 MB/request, ≤ 1 MB/khoá |
| `admin-auth` | Quản trị viên | `ADMIN_DEV_CODE` so sánh hằng thời gian | 8 lượt/10 phút/IP |
| `admin-actions` | Dashboard | `x-admin-token` (hash trong `admin_sessions`) | Theo phiên quản trị |
| `import-students` | Dashboard / script | `x-admin-token` hoặc `STUDENT_ROSTER_SECRET` | Theo phiên |
| `changelog-sync` | GitHub Actions | `x-changelog-token` so sánh hằng thời gian với `CHANGELOG_SYNC_TOKEN` | Theo lần chạy workflow |
| `dev-auth` | Quản trị viên / Dev | `DEV_PLAYGROUND_CODE` so sánh hằng thời gian | 10 lượt/10 phút/IP |
| `student-profile` | Học sinh (ẩn danh) | Phiên + `student_id` do server suy ra (gồm đặt/đổi/gỡ mật mã) | 90 lượt/giờ/học sinh |
| `chat-api` | Học sinh (ẩn danh) | Phiên + `student_id` do server suy ra | 300 lượt/giờ; 20 tin/phút; 120 cảm xúc/phút |

Riêng `admin-actions` xác thực lại ở **mỗi** thao tác, không tin trạng thái đã đăng nhập ở
client. Token quản trị chỉ nằm trong `sessionStorage`, mất khi đóng tab.

Từ 3.8.0, `admin-actions` phục vụ thêm bốn mô-đun quản trị: `profiles.list`/`profiles.detail`
(đọc hồ sơ và badge), `badges.list`/`badges.grant`/`badges.revoke` (chỉ nhận `admin-chosen`
và `admin-legend`), `chat.rooms`/`chat.messages`/`chat.delete`/`chat.room.delete`/
`chat.member.remove`/`chat.mute` (kiểm duyệt Chat, phòng `global` trả `PROTECTED_ROOM`), và
`settings.get`/`settings.set` cho What's New. `chat-api` kiểm tra `chat_members.muted` trước
khi nhận tin mới và trả `403 MUTED`. Mọi hành động ghi đều vào `admin_activity_logs`.

## Bước 7. Đặt Administrator Code (KHU VỰC 3)

Tự tạo một mã mạnh (tối thiểu 16 ký tự, không dùng lại mật khẩu khác), rồi:

```bash
supabase secrets set ADMIN_DEV_CODE='<mã-của-bạn>'
```

hoặc Dashboard → **Edge Functions → Secrets → Add new secret**.

| Secret | Bắt buộc | Mục đích |
|---|---|---|
| `ADMIN_DEV_CODE` | ✅ | Administrator Code dùng để mở Administrator Dashboard. Không lưu ở client. |
| `ADMIN_SESSION_HOURS` | – | Thời hạn phiên quản trị (mặc định 8, tối đa 24). |
| `DEV_PLAYGROUND_CODE` | – | Dev Code để mở Developer Playground (Cài đặt → Nhà phát triển). Tách hoàn toàn khỏi Administrator Code. |
| `DEV_SESSION_HOURS` | – | Thời hạn phiên Dev (mặc định 4, tối đa 12). |

Dev code được gửi tới `admin-auth`, so sánh theo thời gian hằng, giới hạn 8 lần / 10 phút
mỗi IP. Khi hợp lệ, function sinh token ngẫu nhiên 256-bit, chỉ lưu **hash SHA-256**
trong `admin_sessions`. Dashboard giữ token trong `sessionStorage` (mất khi đóng tab) và
gửi qua header `x-admin-token`; `admin-actions` xác thực lại ở **mỗi** thao tác.

## Bước 8. Các secret còn lại (KHU VỰC 4)

| Secret | Bắt buộc | Mục đích |
|---|---|---|
| `SUPABASE_URL` | ✅ tự có | Supabase tự inject cho Edge Functions. |
| `SUPABASE_SERVICE_ROLE_KEY` | ✅ tự có | Supabase tự inject; **không** đặt vào repository và không gửi về client. |
| `STUDENT_ROSTER_SECRET` | – | Chỉ dùng để đối chiếu khi bạn muốn xác nhận một bản import do chính bạn khởi tạo (ví dụ chạy bằng script/CI). Dashboard hiện xác thực import bằng Dev session nên secret này không bắt buộc. Nếu đặt, dùng một chuỗi ngẫu nhiên ≥ 32 ký tự do bạn tự sinh. |
| `CHANGELOG_SYNC_TOKEN` | ✅ cho đồng bộ | Chuỗi ngẫu nhiên ≥ 32 ký tự, đặt ở **Supabase Secrets** và **GitHub → Settings → Secrets → Actions**. Workflow gửi qua header `x-changelog-token`; function từ chối request thiếu hoặc sai token. |


### Đồng bộ CHANGELOG.md qua GitHub Actions

1. Đặt secret trên Supabase:

   ```bash
   supabase secrets set CHANGELOG_SYNC_TOKEN='<chuỗi-ngẫu-nhiên-≥32-ký-tự>'
   ```

2. Trong GitHub repository → **Settings → Secrets and variables → Actions**, thêm:

   | Secret | Giá trị |
   |---|---|
   | `CHANGELOG_SYNC_URL` | `https://wzvslyabhizsiggurwdq.supabase.co/functions/v1/changelog-sync` |
   | `CHANGELOG_SYNC_TOKEN` | cùng giá trị đã đặt ở Supabase |

3. Workflow `.github/workflows/changelog-sync.yml` chạy khi `CHANGELOG.md` thay đổi trên
   nhánh `main` (hoặc bấm **Run workflow**). Nó tách phiên bản, ngày, nhóm nội dung và
   Markdown, rồi gửi `{entries:[...]}` tới function.

Kết quả mong đợi:

- Phiên bản mới → ghi vào `changelog`, tạo **một** announcement liên kết qua
  `changelog_version`, học sinh nhận realtime.
- Chạy lại cùng nội dung → cập nhật hàng đã có, **không** tạo thêm announcement.
- Sửa nội dung phiên bản đã xuất bản → cập nhật nội dung, không báo lại.
- Lỗi từng phần → HTTP 207; `sync_state = 'failed'` và `sync_error` ghi lý do; dashboard
  mô-đun Giám sát hiển thị các hàng lỗi.

Kiểm tra nhanh trong SQL Editor:

```sql
select version, source, sync_state, synced_at, left(coalesce(sync_error,''), 80) as error
from public.changelog order by published_at desc nulls last limit 15;

select version from public.announcements
where changelog_version is not null order by version desc;
```

Trạng thái các secret được hiển thị trong **Administrator Dashboard → Settings** (chỉ hiện
“đã đặt / thiếu”, không bao giờ hiện giá trị).

## Bước 9. Cấu hình RLS (đã có trong migration)

Migration đã bật RLS cho toàn bộ bảng:

| Bảng | Học sinh (authenticated) | Ghi chú |
|---|---|---|
| `students` | **không có quyền** | Chỉ Edge Function (service_role) đọc — danh sách không công khai |
| `student_devices` | chỉ đọc hàng của `auth.uid()` | Ghi do `bind-student-session` |
| `student_progress` | **chỉ đọc** hàng của `bakhi_current_student_id()` | Ghi duy nhất qua `sync-student-progress` (service_role); trình duyệt không có quyền INSERT/UPDATE |
| `announcements` | chỉ đọc bản `is_published` | Ghi qua `admin-actions` |
| `announcement_reads` | đọc/ghi hàng của chính mình | Trạng thái đã đọc riêng từng học sinh |
| `changelog` | chỉ đọc bản `is_published` | Ghi qua `admin-actions` và `changelog-sync` |
| `app_settings` | chỉ đọc khoá `public.%` | Ghi qua `admin-actions` (service_role); `public.whatsnew`, `public.maintenance`, `public.branding`; realtime |
| `chat_rooms`, `chat_messages`, `chat_members`, `chat_reactions` | chỉ đọc phòng mình tham gia | Ghi qua `chat-api`; realtime |
| `chat_conversation_prefs` | đọc/ghi hàng của chính mình | Ghim/lưu trữ hội thoại; realtime |
| `student_badges` | chỉ đọc hàng của chính mình | Ghi do `student-profile`/`admin-actions` |
| `student_profiles` | chỉ đọc hàng của chính mình | Ghi qua `student-profile`; `prefs` jsonb |
| `music_tracks` | đọc/ghi/xoá hàng của chính mình | RLS `bakhi_current_student_id()`; realtime |
| `maintenance_history` | **không có quyền** | Founder đọc qua `admin-actions` |
| `student_login_codes` | **không có quyền** | Chỉ service_role qua `bind-student-session`/`student-profile`; không lộ bản băm hay salt |
| `admin_activity_logs`, `admin_sessions`, `rate_limits` | **không có quyền** | Chỉ service_role |

Kiểm tra nhanh: mở Console trình duyệt khi đã chọn tên và chạy

```js
// Phải trả về [] hoặc lỗi quyền — không được trả về danh sách học sinh
await supabase.from('students').select('*');
```

## Bước 10. Storage bucket

Hệ thống **không cần** bucket công khai cho danh sách học sinh: nội dung TXT được gửi tới
`import-students` trong body request và chỉ lưu vào bảng `students`. Nhờ vậy danh sách
thật không bao giờ nằm trong repository hay GitHub Pages.

Chat dùng **một** bucket công khai theo URL tên `chat-images`, được migration
`20261120000000_bakhi_chat.sql` tạo sẵn với giới hạn 3 MB và chỉ nhận
`image/png`, `image/jpeg`, `image/webp`, `image/gif`. Policy cho phép mọi người đọc ảnh và
mỗi học sinh chỉ ghi/xoá trong thư mục uuid của chính mình; mọi thao tác ghi tin nhắn vẫn
đi qua `chat-api`.

Report Issue dùng **một** bucket **private** tên `report-attachments`, được migration
`20261206000000_bakhi_v800_reports.sql` tạo sẵn: giới hạn 5 MB, nhận
`image/png`, `image/jpeg`, `image/webp`, `image/gif`, `application/pdf`. Học sinh chỉ
ghi/đọc trong thư mục uuid của mình; Administrator/Founder xem tệp qua signed URL hạn 1 giờ
do Edge Function sinh ra. Không bao giờ để bucket này `public = true`.

Cosmic Chain dùng **một** bucket công khai tên `about-media`, được migration
`20261226000000_bakhi_v860_about_me.sql` tạo sẵn: 15 MB/tệp, nhận PNG, JPG, WebP, GIF, SVG,
MP4, WebM. Không có policy ghi cho `anon`/`authenticated`; Founder tải lên bằng signed upload
URL do `admin-actions → about.media.sign` sinh ra. Bảng `about_entries` chỉ cho đọc bản
`status = 'published'`; mọi thao tác ghi đi qua `admin-actions`.

Nếu bạn muốn lưu bản gốc TXT để đối chiếu, tạo bucket **private** tên `rosters`:

```sql
insert into storage.buckets (id, name, public)
values ('rosters', 'rosters', false)
on conflict (id) do nothing;

create policy "roster admin read only"
on storage.objects for select to authenticated
using (false);  -- chỉ service_role truy cập được
```

## Bước 11. Import students.txt

1. Mở website → menu 3 gạch → **Administrator** → nhập **Administrator Code**.
2. Hoặc mở riêng trang `admin/index.html` — cũng yêu cầu Administrator Code.
3. Tab **Students** → chọn tệp `students.txt` (hoặc dán nội dung).
4. Bấm **Import danh sách**.

Kết quả hiển thị: số thêm mới / cập nhật / không đổi / trùng / bỏ qua.

Quy tắc xử lý: UTF-8, bỏ dòng trống và dòng bắt đầu bằng `#`, gộp khoảng trắng, bỏ dấu
khi so khớp. Hai hồ sơ trùng hoàn toàn họ tên **không** bị gộp: hồ sơ thứ hai phải có
thông tin phân biệt do Admin đặt trong tab Students (ví dụ “10A1”), nếu không sẽ bị đánh
dấu `needs_review` và không thể chọn.

## Bước 12. Kiểm tra hệ thống

| # | Việc cần thử | Kết quả mong đợi |
|---|---|---|
| 1 | Mở trang chủ lần đầu | Màn hình “CHÀO MỪNG BẠN ĐẾN VỚI BÁ KHÍ” + ô nhập tên |
| 2 | Gõ `minh anh` (không dấu) | Gợi ý đúng học sinh có dấu |
| 3 | Gõ `Minh Anh` (đảo thứ tự) | Gợi ý các học sinh chứa cả hai từ |
| 4 | Chọn tên → Xác nhận | Vào website, có tên ở header |
| 5 | F5 / đóng và mở lại trình duyệt | Không hỏi lại tên |
| 6 | Menu → Đổi học sinh | Quay lại màn hình nhập tên |
| 7 | Administrator Dashboard → Push notification | Chuông tăng số ngay, không cần F5 |
| 8 | Push changelog | Khu vực “What’s New” cập nhật ngay |
| 9 | Học 1 câu ở máy A, mở máy B chọn cùng tên | Tiến trình được khôi phục |
| 10 | Ngắt mạng → học tiếp → bật mạng | Tự retry, dữ liệu local không mất |

---

## Bảo mật & giới hạn cần biết

- **Tên học sinh không phải mật khẩu.** Người biết tên có thể chọn tên đó trên một
  trình duyệt mới. Đây là phương thức nhận diện thuận tiện, không phải xác minh danh
  tính bảo mật. Không dùng tên để bảo vệ dữ liệu nhạy cảm.
- Kiến trúc đã tách sẵn chỗ để bổ sung **PIN cá nhân** sau này: thêm cột hash PIN vào
  `students` và kiểm tra trong `bind-student-session`, không phải viết lại hệ thống.
- Giới hạn tốc độ: `search-students` 40 lượt/phút mỗi phiên; `bind-student-session`
  10 lượt/10 phút mỗi thiết bị; `admin-auth` 8 lượt/10 phút mỗi IP.
- `student_id` do máy chủ xác định từ `auth.uid()`; frontend không bao giờ gửi
  `student_id` khi đọc/ghi tiến trình.
- Nội dung thông báo và changelog được render bằng `textContent` (không `innerHTML`)
  nên không thể chèn HTML/script.
- Administrator Code không bao giờ nằm trong bundle; chỉ hash SHA-256 của token phiên
  được lưu trong `admin_sessions`, token thật ở `sessionStorage` của tab quản trị.
- Publishable key là khoá công khai; bảo vệ dữ liệu dựa hoàn toàn vào RLS + Edge Function.

### Gia cố bảo mật (15/11/2026)

Kết quả audit schema + RLS trên DB thật phát hiện một điểm dễ sai: **Supabase đặt default
privileges cho schema `public`**, nên mọi hàm mới tự động có `EXECUTE` cho `anon`,
`authenticated` và `service_role`. Lệnh `revoke ... from public` **không** thu hồi quyền đã
cấp trực tiếp cho hai vai trò kia. Vì vậy migration gốc để lọt hai đường:

| Trước | Sau (migration gia cố) |
|---|---|
| `anon` gọi được `bakhi_rate_limit()` → ai có publishable key cũng thêm được hàng `rate_limits` không giới hạn | Chỉ `service_role` (Edge Function) gọi được |
| `anon` gọi được `bakhi_current_student_id()` | Chỉ `authenticated` + `service_role` |
| `authenticated` INSERT/UPDATE trực tiếp `student_progress` → bỏ qua giới hạn 1,5 MB và quy tắc mốc thời gian | Chỉ `SELECT`; mọi lượt ghi đi qua `sync-student-progress` |
| `bakhi_touch_updated_at` không khoá `search_path` | `search_path = public, pg_temp` |
| Thiếu index cho FK `announcement_reads.announcement_id` | Đã thêm `announcement_reads_announcement_idx` |
| Policy `student_devices` gọi `auth.uid()` mỗi hàng | `(select auth.uid())` — tính một lần mỗi câu lệnh |

Kiểm tra lại quyền (phải ra đúng như bảng trên):

```sql
select p.proname,
       has_function_privilege('anon', p.oid, 'execute')          as anon_exec,
       has_function_privilege('authenticated', p.oid, 'execute') as auth_exec
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public';

select grantee, string_agg(privilege_type, ',' order by privilege_type)
from information_schema.role_table_grants
where table_schema = 'public' and table_name = 'student_progress'
group by grantee;
```

Hai bảng `admin_activity_logs`, `admin_sessions`, `rate_limits` và `students` vẫn hiện cảnh báo
“RLS Enabled No Policy” trên Security Advisor — **đây là chủ ý**: chúng đã bị `revoke` toàn bộ
quyền khỏi `anon`/`authenticated` và chỉ `service_role` dùng, nên không cần policy.

## Thông báo trên toàn website

Từ phiên bản 3.2.0, lớp thông báo chạy ở hai chế độ:

| Trang | Chế độ | Đã đọc lưu ở | Gọi Edge Function |
|---|---|---|---|
| `index.html` | Đầy đủ | `announcement_reads` (Supabase) | `bind-student-session`, `sync-student-progress` |
| Trang môn/bài học, `studio/*` | Chỉ thông báo | `bakhiNotifyReads.v1` (local) | Không |

Hệ quả cần biết khi vận hành:

- Học sinh **không cần chọn tên** để thấy thông báo trên trang bài học. Trang chỉ đọc bảng
  `announcements`/`changelog` bản `is_published` bằng phiên ẩn danh.
- Trạng thái đã đọc trên trang bài học **không** đồng bộ lên Supabase; đây là chủ ý để
  không cần hồ sơ học sinh. Trên trang chủ, trạng thái vẫn đồng bộ theo hồ sơ.
- Realtime dùng kênh `bakhi-public` cho hai bảng `announcements` và `changelog`. Nếu dự án
  tắt realtime, chuông vẫn cập nhật qua poll 60 giây và khi mạng có lại.
- Thông báo mới hiện ngay khi quản trị viên bấm **PUSH NOTIFICATION NOW**; không cần deploy lại
  trang tĩnh.

### Kiểm tra thông báo realtime

1. Mở một trang bài học ở cửa sổ thường, giữ nguyên.
2. Ở cửa sổ ẩn danh, mở Administrator Dashboard → Notifications → tạo và push một thông báo.
3. Trong vài giây, chuông ở cửa sổ thứ nhất tăng badge và hiện mục mới.
4. Bấm chuông → đọc → badge giảm; tải lại trang → trạng thái đã đọc được giữ.
5. Tắt mạng, push thông báo khác, bật mạng lại → trong tối đa 60 giây thông báo xuất hiện.

## Vận hành & bảo trì

### Xoay Administrator Code

```bash
supabase secrets set ADMIN_DEV_CODE='<mã-mới>'
```

Sau khi đổi, các phiên quản trị đang mở vẫn dùng được tới khi hết hạn (`ADMIN_SESSION_HOURS`);
muốn thu hồi ngay, xoá các hàng trong `admin_sessions`:

```sql
delete from public.admin_sessions;
```

### Kiểm tra sức khoẻ định kỳ

| Việc | Cách làm |
|---|---|
| RLS còn bật | `select relname, relrowsecurity from pg_class where relname in ('students','announcements','changelog');` |
| Realtime còn bật | Dashboard → Database → Replication → kiểm tra `announcements`, `changelog` |
| Function còn sống | Dashboard → Edge Functions → trạng thái `ACTIVE` |
| Rate limit | Xem bảng `rate_limits`; dọn định kỳ nếu phình to |
| Quyền hàm | `select proname, has_function_privilege('anon', oid, 'execute') from pg_proc where pronamespace = 'public'::regnamespace;` — `anon` phải là `false` với cả ba hàm |
| Log thao tác | Administrator Dashboard → Activity Logs |
| Phiên cũ | Xoá `admin_sessions` hết hạn, `student_devices` không dùng |

### Chạy lại migration an toàn

Migration dùng `create table if not exists`, `drop policy if exists` và `create or replace
function`, nên chạy lại không làm mất dữ liệu. Tuy vậy vẫn nên sao lưu trước:

```bash
supabase db dump --data-only > backup.sql
```

**Luôn chạy đủ hai tệp theo đúng thứ tự**: `20261115000000_bakhi_supabase.sql` rồi
`20261116000000_bakhi_security_hardening.sql`. Tệp đầu có `grant select, insert, update on
public.student_progress to authenticated`; nếu chạy riêng nó, quyền ghi trực tiếp sẽ mở lại và
phải chạy tệp gia cố để đóng.

### Dọn dữ liệu test

```sql
delete from public.student_progress where student_id in (select id from public.students where student_code like 'TEST%');
delete from public.announcements where title like '[TEST]%';
delete from public.changelog where version like '0.0.%';
```

## Xử lý sự cố

| Hiện tượng | Nguyên nhân thường gặp |
|---|---|
| “Cấu hình Supabase chưa hoàn tất” | Chưa điền KHU VỰC 1/2 |
| “Không tạo được phiên ẩn danh” | Chưa bật Anonymous sign-ins |
| “Không tìm thấy học sinh phù hợp” | Chưa import students.txt, hoặc hồ sơ bị vô hiệu |
| “Hồ sơ đang chờ Admin phân biệt” | Trùng họ tên, cần đặt thông tin phân biệt |
| “Phiên quản trị đã hết hạn” | Quá `ADMIN_SESSION_HOURS`, nhập lại Administrator Code |
| “Chưa cấu hình ADMIN_DEV_CODE” | Thiếu secret ở Bước 7 |
| Thông báo không tự cập nhật | Realtime chưa bật cho bảng; polling 60s vẫn hoạt động |
| Chuông không hiện trên trang bài học | Thiếu thẻ `bk-cloud.js` hoặc sai đường dẫn tương đối |
| Chuông hiện nhưng không có thông báo | Chưa có bản `is_published`, hoặc RLS/publishable key sai |
| Đã đọc trên trang bài học nhưng trang chủ vẫn báo chưa đọc | Hai nguồn trạng thái khác nhau (local vs Supabase) — đúng thiết kế |
| Dashboard báo 401 khi push | Token hết hạn hoặc `admin_sessions` bị xoá |
| Import báo 0 học sinh | Tệp sai UTF-8, hoặc mọi dòng bắt đầu bằng `#` |
| Trang trắng sau khi deploy | Đường dẫn tuyệt đối thay vì tương đối; kiểm tra Console/Network |
| `/chat/` báo “máy chủ Chat chưa được triển khai” | Chưa chạy migration `20261120000000` hoặc chưa deploy `chat-api` |
| Chat báo `IMAGES_DISABLED` | Từ 6.0.0 Chat chỉ gửi văn bản; ảnh cũ vẫn hiển thị nhưng không nhận ảnh mới |
| Đồng bộ hồ sơ không chạy | Chưa deploy `student-profile`; `bk-cloud.js` tự tắt sau lỗi 404 (đúng thiết kế) |
