-- Jalankan di Supabase SQL Editor SETELAH membuat user admin di Authentication.
-- Ganti ADMIN_USER_UUID dengan UUID user admin dari Authentication > Users.
create table if not exists public.videos (
  id uuid primary key,
  title text not null check (char_length(title) between 1 and 100),
  storage_path text not null unique,
  created_at timestamptz not null default now()
);
alter table public.videos enable row level security;

drop policy if exists "Public can view videos" on public.videos;
create policy "Public can view videos" on public.videos
for select using (true);

drop policy if exists "Only owner can add videos" on public.videos;
create policy "Only owner can add videos" on public.videos
for insert to authenticated
with check (auth.uid() = 'ADMIN_USER_UUID');

drop policy if exists "Only owner can delete videos" on public.videos;
create policy "Only owner can delete videos" on public.videos
for delete to authenticated
using (auth.uid() = 'ADMIN_USER_UUID');

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('videos','videos',true,52428800,array['video/mp4','video/webm','video/quicktime','video/x-m4v'])
on conflict (id) do update set public=true, file_size_limit=52428800;

drop policy if exists "Public can watch videos" on storage.objects;
create policy "Public can watch videos" on storage.objects
for select using (bucket_id = 'videos');

drop policy if exists "Only owner can upload videos" on storage.objects;
create policy "Only owner can upload videos" on storage.objects
for insert to authenticated
with check (bucket_id = 'videos' and auth.uid() = 'ADMIN_USER_UUID');

drop policy if exists "Only owner can delete stored videos" on storage.objects;
create policy "Only owner can delete stored videos" on storage.objects
for delete to authenticated
using (bucket_id = 'videos' and auth.uid() = 'ADMIN_USER_UUID');