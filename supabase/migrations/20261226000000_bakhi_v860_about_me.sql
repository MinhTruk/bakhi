-- =========================================================================
-- Bá Khí 9.3.0 — ALL ABOUT ME: Cosmic Chain
--
-- Nội dung trang /aboutme/ do Founder quản lý trong Founder Dashboard.
--   · about_entries : một dòng = một ngôi sao (tiêu đề, mô tả, thân bài, media)
--   · about-media   : bucket công khai chứa ảnh/GIF/video của các ngôi sao
--
-- Quyền:
--   · Công khai CHỈ đọc được dòng status = 'published'.
--   · Không có policy ghi nào: mọi thay đổi đi qua Edge Function admin-actions
--     (service role) sau khi máy chủ kiểm tra phiên Founder. Client không thể
--     tự thêm/sửa/xoá, kể cả khi sửa JavaScript.
--
-- Dữ liệu học tập không bị chạm tới. Migration chỉ thêm bảng + bucket.
-- =========================================================================

create table if not exists public.about_entries (
    id          uuid primary key default gen_random_uuid(),
    title       text not null check (char_length(title) between 1 and 120),
    category    text not null default 'Giới thiệu'
                check (char_length(category) between 0 and 60),
    subtitle    text not null default '' check (char_length(subtitle) <= 160),
    summary     text not null default '' check (char_length(summary) <= 400),
    body        text not null default '' check (char_length(body) <= 20000),
    tags        text[] not null default '{}',
    status      text not null default 'draft'
                check (status in ('draft', 'published')),
    sort_order  integer not null default 0,
    star_size   numeric(3,2) not null default 1.00
                check (star_size between 0.50 and 2.00),
    glow        numeric(3,2) not null default 1.00
                check (glow between 0.00 and 2.00),
    accent      text not null default ''
                check (accent = '' or accent ~ '^#[0-9a-fA-F]{6}$'),
    media       jsonb not null default '[]'::jsonb
                check (jsonb_typeof(media) = 'array' and jsonb_array_length(media) <= 12),
    created_at  timestamptz not null default now(),
    updated_at  timestamptz not null default now()
);

comment on table public.about_entries is
    'Nội dung trang giới thiệu người sáng lập (/aboutme/). Một dòng = một ngôi sao trong Cosmic Chain (9.3.0).';
comment on column public.about_entries.media is
    'Mảng đối tượng {kind,path,url,alt,caption,width,height}. Tệp nằm trong bucket about-media.';
comment on column public.about_entries.status is
    'draft = chỉ Founder thấy trong dashboard; published = hiện trên /aboutme/.';

create index if not exists about_entries_public_idx
    on public.about_entries (status, sort_order, created_at);

drop trigger if exists about_entries_touch_updated_at on public.about_entries;
create trigger about_entries_touch_updated_at
    before update on public.about_entries
    for each row execute function public.bakhi_touch_updated_at();

alter table public.about_entries enable row level security;

drop policy if exists about_entries_public_read on public.about_entries;
create policy about_entries_public_read on public.about_entries
    for select to anon, authenticated
    using (status = 'published');

-- Không tạo policy insert/update/delete: chỉ service role (Edge Function) ghi.
revoke all on public.about_entries from anon, authenticated;
grant select on public.about_entries to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Storage: media công khai (đọc tự do), ghi chỉ qua signed upload URL do
-- admin-actions sinh ra bằng service role.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('about-media', 'about-media', true, 15728640,
        array['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/svg+xml',
              'video/mp4', 'video/webm'])
on conflict (id) do update
    set public = true,
        file_size_limit = 15728640,
        allowed_mime_types = array['image/png', 'image/jpeg', 'image/webp', 'image/gif',
                                   'image/svg+xml', 'video/mp4', 'video/webm'];

drop policy if exists about_media_public_read on storage.objects;
create policy about_media_public_read on storage.objects
    for select using (bucket_id = 'about-media');

-- Không có policy insert/update/delete cho anon/authenticated: tệp chỉ vào
-- bucket qua signed upload URL của service role.
