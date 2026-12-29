-- 11-pro-studyo-uyelik.sql
-- KapsaRota Pro Stüdyo (4'lü Sistem) Yönetici Onaylı Üyelik Tablosu & RLS

create table if not exists public.pro_studyo_erisim (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  email text not null,
  ad_soyad text not null,
  telefon text,
  paket text not null default '3 Sistem + 4. Sistem (BİLSEM) Hediye',
  durum text not null default 'beklemede' check (durum in ('beklemede', 'onayli', 'reddedildi')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.pro_studyo_erisim enable row level security;

drop policy if exists "pro_studyo_own_select" on public.pro_studyo_erisim;
create policy "pro_studyo_own_select" on public.pro_studyo_erisim
  for select using (auth.uid() = user_id or public.kapsarota_is_admin_v1());

drop policy if exists "pro_studyo_own_insert" on public.pro_studyo_erisim;
create policy "pro_studyo_own_insert" on public.pro_studyo_erisim
  for insert with check (auth.uid() = user_id and durum = 'beklemede');

drop policy if exists "pro_studyo_admin_update" on public.pro_studyo_erisim;
create policy "pro_studyo_admin_update" on public.pro_studyo_erisim
  for update using (public.kapsarota_is_admin_v1());

drop policy if exists "pro_studyo_admin_delete" on public.pro_studyo_erisim;
create policy "pro_studyo_admin_delete" on public.pro_studyo_erisim
  for delete using (public.kapsarota_is_admin_v1());
