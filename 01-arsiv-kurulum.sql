-- KapsaRota Arşiv V1. Yalnızca standart, boş çalışma taslakları.
-- Mevcut üyelik/yönetici tablolarını ve Storage politikalarını değiştirmez.
begin;
create or replace function public.kapsarota_archive_verified_v1()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from auth.users u where u.id = auth.uid()
    and u.email_confirmed_at is not null and not coalesce(u.is_anonymous,false));
$$;
revoke all on function public.kapsarota_archive_verified_v1() from public, anon, authenticated;
grant execute on function public.kapsarota_archive_verified_v1() to authenticated;
create table if not exists public.kapsarota_template_archive_v1 (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  school_year integer not null check (school_year between 2020 and 2100),
  category text not null,
  template text not null,
  status text not null check (status in ('Taslak','Planlandı','Tamamlandı')),
  created_at timestamptz not null default now(),
  constraint valid_template check ((category = 'BEP Akademi' AND template IN ('BEP planı', 'Kaba değerlendirme', 'Destek eğitim odası')) OR
    (category = 'Rehberlik' AND template IN ('Sınıf rehberlik etkinliği', 'Veli semineri', 'Faaliyet raporu')) OR
    (category = 'Eğitim koçluğu' AND template IN ('Haftalık çalışma planı', 'Deneme analizi')) OR
    (category = 'Mesleki gelişim' AND template IN ('Seminer hazırlığı', 'Kaynak inceleme planı')))
);
alter table public.kapsarota_template_archive_v1 enable row level security;
revoke all on public.kapsarota_template_archive_v1 from public, anon, authenticated;
grant select, delete on public.kapsarota_template_archive_v1 to authenticated;
grant insert (school_year, category, template, status), update (school_year, category, template, status) on public.kapsarota_template_archive_v1 to authenticated;
create index if not exists kapsarota_archive_owner_year_v1 on public.kapsarota_template_archive_v1(user_id, school_year, created_at desc);
drop policy if exists kr_archive_select_v1 on public.kapsarota_template_archive_v1;
create policy kr_archive_select_v1 on public.kapsarota_template_archive_v1 for select to authenticated using (user_id = (select auth.uid()) AND (select public.kapsarota_archive_verified_v1()));
drop policy if exists kr_archive_insert_v1 on public.kapsarota_template_archive_v1;
create policy kr_archive_insert_v1 on public.kapsarota_template_archive_v1 for insert to authenticated with check (user_id = (select auth.uid()) AND (select public.kapsarota_archive_verified_v1()));
drop policy if exists kr_archive_update_v1 on public.kapsarota_template_archive_v1;
create policy kr_archive_update_v1 on public.kapsarota_template_archive_v1 for update to authenticated using (user_id = (select auth.uid()) AND (select public.kapsarota_archive_verified_v1())) with check (user_id = (select auth.uid()) AND (select public.kapsarota_archive_verified_v1()));
drop policy if exists kr_archive_delete_v1 on public.kapsarota_template_archive_v1;
create policy kr_archive_delete_v1 on public.kapsarota_template_archive_v1 for delete to authenticated using (user_id = (select auth.uid()) AND (select public.kapsarota_archive_verified_v1()));
commit;
