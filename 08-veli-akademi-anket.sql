-- KapsaRota Veli Akademisi İhtiyaç & Zamanlama Anketi (okul bazlı, ad-soyad istenmez)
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

-- Only this school survey; original data is retained.
alter table public.veli_akademi_anket enable row level security;
revoke all privileges on table public.veli_akademi_anket from anon, authenticated;
-- Parents can insert only survey fields, not IDs or timestamps.
grant insert (okul_kodu,sinif,katilim_turu,gun,saat,konular,oneri)
  on public.veli_akademi_anket to anon, authenticated;
grant select on public.veli_akademi_anket to authenticated;

drop policy if exists veli_anket_insert_anon on public.veli_akademi_anket;
create policy veli_anket_insert_anon on public.veli_akademi_anket
  for insert to anon, authenticated
  with check (
    okul_kodu = 'sandikli-cumhuriyet-oo'
    and sinif in ('5. Sınıf','6. Sınıf','7. Sınıf','8. Sınıf')
    and katilim_turu in ('Yüz Yüze (Okulda)','Online (Zoom)','Fark Etmez')
    and gun in ('Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi','Pazar')
    and saat in ('10:00–12:00','13:00–15:00','16:00–18:00','19:30–21:00')
    and cardinality(konular) <= 8
    and konular <@ array['İletişim','Ergenlik','Ders Çalışma','Teknoloji & Ekran','Sınav Kaygısı','Motivasyon','Akran Zorbalığı','Lise & Meslek Seçimi']::text[]
    and char_length(coalesce(oneri,'')) <= 400
  );
drop policy if exists veli_anket_select_anon on public.veli_akademi_anket;
drop policy if exists veli_anket_select_school_admin on public.veli_akademi_anket;
create policy veli_anket_select_school_admin on public.veli_akademi_anket
  for select to authenticated
  using (okul_kodu = 'sandikli-cumhuriyet-oo' and (select public.kapsarota_is_admin_v1()));
notify pgrst, 'reload schema';

create index if not exists idx_veli_akademi_anket_sinif on public.veli_akademi_anket (okul_kodu, sinif, created_at desc);
