-- KapsaRota — Gerçek Supabase RLS Veritabanı Tabloları (Çapraz Cihaz Bulut Senkronizasyonu + Ortak BEP Masası)
-- Bu SQL dosyasını Supabase Dashboard -> SQL Editor bölümünde tek seferde çalıştırın.

-- 1) Kişisel Çapraz Cihaz Bulut Senkronizasyonu (user_metadata 4 KB sınırını kaldırır)
create table if not exists public.kapsarota_user_sync_v1 (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  module text not null check (module in ('bep', 'pdr360', 'kocluk')),
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  unique (user_id, module)
);

alter table public.kapsarota_user_sync_v1 enable row level security;

drop policy if exists "kapsarota_sync_select_own" on public.kapsarota_user_sync_v1;
create policy "kapsarota_sync_select_own"
  on public.kapsarota_user_sync_v1 for select
  using (auth.uid() = user_id);

drop policy if exists "kapsarota_sync_insert_own" on public.kapsarota_user_sync_v1;
create policy "kapsarota_sync_insert_own"
  on public.kapsarota_user_sync_v1 for insert
  with check (auth.uid() = user_id);

drop policy if exists "kapsarota_sync_update_own" on public.kapsarota_user_sync_v1;
create policy "kapsarota_sync_update_own"
  on public.kapsarota_user_sync_v1 for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "kapsarota_sync_delete_own" on public.kapsarota_user_sync_v1;
create policy "kapsarota_sync_delete_own"
  on public.kapsarota_user_sync_v1 for delete
  using (auth.uid() = user_id);

-- 2) Ortak BEP Masası (Tek Link Ekip İş Birliği — PDR + Branş Öğretmenleri)
create table if not exists public.kapsarota_ortak_bep_v1 (
  room_code text primary key,
  owner_id uuid references auth.users(id) on delete set null,
  student_code text not null,
  grade text not null default '8. Sınıf',
  diag text not null default 'Özel Öğrenme Güçlüğü',
  lessons jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.kapsarota_ortak_bep_v1 enable row level security;

-- Oda kodunu bilen ekip üyeleri okuyabilir ve ders ekleyebilir (gerçek ad/TC girilmemelidir)
drop policy if exists "kapsarota_ortak_bep_select" on public.kapsarota_ortak_bep_v1;
create policy "kapsarota_ortak_bep_select"
  on public.kapsarota_ortak_bep_v1 for select
  using (true);

drop policy if exists "kapsarota_ortak_bep_insert" on public.kapsarota_ortak_bep_v1;
create policy "kapsarota_ortak_bep_insert"
  on public.kapsarota_ortak_bep_v1 for insert
  with check (char_length(room_code) >= 8 and char_length(student_code) >= 2);

drop policy if exists "kapsarota_ortak_bep_update" on public.kapsarota_ortak_bep_v1;
create policy "kapsarota_ortak_bep_update"
  on public.kapsarota_ortak_bep_v1 for update
  using (true)
  with check (char_length(room_code) >= 8);

-- Yetki tanımları (PostgREST erişimi için zorunlu)
grant select, insert, update, delete on public.kapsarota_user_sync_v1 to authenticated;
grant select, insert, update on public.kapsarota_ortak_bep_v1 to anon, authenticated;

