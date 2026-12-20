-- KapsaRota: 81 Il Onayli Egitim Koclari Rehberi & Yonetici Onay Sistemi
begin;

create schema if not exists kr_koc_private;
revoke all on schema kr_koc_private from public, anon, authenticated;

create table if not exists kr_koc_private.coaches (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 3 and 80),
  title text not null check (char_length(title) between 2 and 80),
  city text not null check (char_length(city) between 2 and 32),
  district text not null default '' check (char_length(district) <= 40),
  specialty text not null check (char_length(specialty) between 2 and 80),
  mode text not null default 'Online & Yüz Yüze' check (char_length(mode) <= 32),
  bio text not null check (char_length(bio) between 10 and 400),
  contact text not null check (char_length(contact) between 5 and 120),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

create index if not exists idx_coaches_status_city
  on kr_koc_private.coaches (status, city, created_at desc);

alter table kr_koc_private.coaches enable row level security;
revoke all on kr_koc_private.coaches from public, anon, authenticated;

-- 1. Herkes basvurabilir (onay bekliyor olarak kaydedilir)
create or replace function public.kr_koc_apply(
  p_full_name text,
  p_title text,
  p_city text,
  p_district text,
  p_specialty text,
  p_mode text,
  p_bio text,
  p_contact text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  clean_name text := btrim(regexp_replace(coalesce(p_full_name, ''), '[<>"\x00-\x1f]', '', 'g'));
  clean_title text := btrim(regexp_replace(coalesce(p_title, ''), '[<>"\x00-\x1f]', '', 'g'));
  clean_city text := btrim(regexp_replace(coalesce(p_city, ''), '[<>"\x00-\x1f]', '', 'g'));
  clean_dist text := btrim(regexp_replace(coalesce(p_district, ''), '[<>"\x00-\x1f]', '', 'g'));
  clean_spec text := btrim(regexp_replace(coalesce(p_specialty, ''), '[<>"\x00-\x1f]', '', 'g'));
  clean_mode text := btrim(regexp_replace(coalesce(p_mode, 'Online & Yüz Yüze'), '[<>"\x00-\x1f]', '', 'g'));
  clean_bio text := btrim(regexp_replace(coalesce(p_bio, ''), '[<>"\x00-\x1f]', '', 'g'));
  clean_contact text := btrim(regexp_replace(coalesce(p_contact, ''), '[<>"\x00-\x1f]', '', 'g'));
begin
  if char_length(clean_name) < 3 or char_length(clean_title) < 2 or char_length(clean_city) < 2
     or char_length(clean_bio) < 10 or char_length(clean_contact) < 5 then
    raise exception 'invalid_application';
  end if;

  if (select count(*) from kr_koc_private.coaches where created_at > now() - interval '10 minutes') >= 30 then
    raise exception 'rate_limited';
  end if;

  insert into kr_koc_private.coaches (full_name, title, city, district, specialty, mode, bio, contact, status)
  values (clean_name, clean_title, clean_city, clean_dist, clean_spec, clean_mode, clean_bio, clean_contact, 'pending')
  returning id into v_id;

  return v_id;
end $$;

-- 2. Herkes yalnizca ONAYLI koclari il/uzmanlik filtresiyle gorebilir
create or replace function public.kr_koc_list(
  p_city text default null,
  p_specialty text default null
)
returns table (
  id uuid,
  full_name text,
  title text,
  city text,
  district text,
  specialty text,
  mode text,
  bio text,
  contact text
)
language sql
stable
security definer
set search_path = ''
as $$
  select id, full_name, title, city, district, specialty, mode, bio, contact
  from kr_koc_private.coaches
  where status = 'approved'
    and (p_city is null or p_city = '' or city = p_city)
    and (p_specialty is null or p_specialty = '' or specialty ilike '%' || p_specialty || '%')
  order by city asc, full_name asc
  limit 200;
$$;

-- 3. Yonetici onay paneli (yalnizca site yoneticisi UID'si erisebilir)
create or replace function public.kr_koc_admin_list()
returns table (
  id uuid,
  full_name text,
  title text,
  city text,
  district text,
  specialty text,
  mode text,
  bio text,
  contact text,
  status text,
  created_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if auth.uid() is distinct from '5b4899d3-9134-4a44-973a-23bbc7a27669'::uuid then
    raise exception 'forbidden';
  end if;
  return query
    select c.id, c.full_name, c.title, c.city, c.district, c.specialty, c.mode, c.bio, c.contact, c.status, c.created_at
    from kr_koc_private.coaches c
    order by case c.status when 'pending' then 0 when 'approved' then 1 else 2 end, c.created_at desc
    limit 200;
end $$;

create or replace function public.kr_koc_admin_set_status(
  p_id uuid,
  p_status text
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is distinct from '5b4899d3-9134-4a44-973a-23bbc7a27669'::uuid then
    raise exception 'forbidden';
  end if;
  if p_status not in ('approved', 'rejected', 'pending') then
    raise exception 'invalid_status';
  end if;
  update kr_koc_private.coaches set status = p_status where id = p_id;
  return found;
end $$;

revoke all on function public.kr_koc_apply(text,text,text,text,text,text,text,text) from public, anon, authenticated;
revoke all on function public.kr_koc_list(text,text) from public, anon, authenticated;
revoke all on function public.kr_koc_admin_list() from public, anon, authenticated;
revoke all on function public.kr_koc_admin_set_status(uuid,text) from public, anon, authenticated;

grant execute on function public.kr_koc_apply(text,text,text,text,text,text,text,text) to anon, authenticated;
grant execute on function public.kr_koc_list(text,text) to anon, authenticated;
grant execute on function public.kr_koc_admin_list() to authenticated;
grant execute on function public.kr_koc_admin_set_status(uuid,text) to authenticated;

notify pgrst, 'reload schema';
commit;
