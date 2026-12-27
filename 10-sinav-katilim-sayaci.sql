-- KapsaRota Anonim Sınav Katılım Sayacı (BİLSEM & Bursluluk)
create table if not exists public.sinav_katilim (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  sinav_turu text not null check (sinav_turu in ('bilsem','bursluluk')),
  sinif text default '',
  il text default '',
  zorluk text default ''
);

alter table public.sinav_katilim enable row level security;

drop policy if exists "sinav_katilim_insert" on public.sinav_katilim;
create policy "sinav_katilim_insert" on public.sinav_katilim
  for insert to anon, authenticated
  with check (sinav_turu in ('bilsem','bursluluk'));

drop policy if exists "sinav_katilim_select_admin" on public.sinav_katilim;
create policy "sinav_katilim_select_admin" on public.sinav_katilim
  for select to authenticated
  using ((select public.kapsarota_is_admin_v1()));

grant insert (sinav_turu, sinif, il, zorluk) on public.sinav_katilim to anon, authenticated;
grant select on public.sinav_katilim to authenticated;

create index if not exists idx_sinav_katilim_turu on public.sinav_katilim (sinav_turu, created_at desc);
notify pgrst, 'reload schema';
