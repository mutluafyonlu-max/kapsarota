-- KapsaRota Veli Akademisi İhtiyaç & Zamanlama Anketi (KVKK Uyumlu, Anonim)
create table if not exists public.veli_akademi_anket (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  okul_kodu text not null default 'genel',
  sinif text not null,
  katilim_turu text not null,
  gun text not null,
  saat text not null,
  konular text[] not null default '{}',
  oneri text default ''
);

alter table public.veli_akademi_anket enable row level security;

drop policy if exists "veli_anket_insert_anon" on public.veli_akademi_anket;
create policy "veli_anket_insert_anon"
  on public.veli_akademi_anket
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "veli_anket_select_anon" on public.veli_akademi_anket;
create policy "veli_anket_select_anon"
  on public.veli_akademi_anket
  for select
  to anon, authenticated
  using (true);

create index if not exists idx_veli_akademi_anket_sinif on public.veli_akademi_anket (okul_kodu, sinif, created_at desc);
