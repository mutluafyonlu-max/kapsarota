-- KapsaRota Akademi Erişim Başvuru ve Yönetici Onay Sistemi
create table if not exists public.akademi_basvurular (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_email text not null,
  ad_soyad text not null,
  telefon text default '',
  course_id text not null,
  course_title text not null,
  durum text not null default 'bekliyor' check (durum in ('bekliyor','onaylandi','reddedildi'))
);

alter table public.akademi_basvurular enable row level security;

drop policy if exists "akademi_basvuru_insert" on public.akademi_basvurular;
create policy "akademi_basvuru_insert" on public.akademi_basvurular
  for insert to authenticated, anon
  with check (durum = 'bekliyor');

drop policy if exists "akademi_basvuru_select_own_or_admin" on public.akademi_basvurular;
create policy "akademi_basvuru_select_own_or_admin" on public.akademi_basvurular
  for select to authenticated
  using (
    lower(user_email) = lower(auth.jwt() ->> 'email')
    or (select public.kapsarota_is_admin_v1())
  );

drop policy if exists "akademi_basvuru_update_admin" on public.akademi_basvurular;
create policy "akademi_basvuru_update_admin" on public.akademi_basvurular
  for update to authenticated
  using ((select public.kapsarota_is_admin_v1()))
  with check ((select public.kapsarota_is_admin_v1()));

grant insert (user_email, ad_soyad, telefon, course_id, course_title, durum) on public.akademi_basvurular to anon, authenticated;
grant select, update on public.akademi_basvurular to authenticated;

create index if not exists idx_akademi_basvuru_email on public.akademi_basvurular (lower(user_email), course_id);
notify pgrst, 'reload schema';
