-- KapsaRota: Turkiye Geneli Online BILSEM Denemesi (KVKK uyumlu, anonim rumuz + il + sinif)
begin;

create schema if not exists kr_bilsem_private;
revoke all on schema kr_bilsem_private from public, anon, authenticated;

create table if not exists kr_bilsem_private.tg_results (
  id uuid primary key default gen_random_uuid(),
  exam_code text not null default '2026-12-20',
  grade smallint not null check (grade in (1, 2, 3)),
  nickname text not null check (char_length(nickname) between 2 and 24),
  city text not null check (char_length(city) between 2 and 32),
  correct smallint not null check (correct between 0 and 40),
  total smallint not null check (total between 10 and 40),
  score numeric(5,2) not null check (score between 0 and 100),
  duration_sec integer not null check (duration_sec between 15 and 3600),
  created_at timestamptz not null default now()
);

create index if not exists idx_tg_results_rank
  on kr_bilsem_private.tg_results (exam_code, grade, score desc, duration_sec asc, created_at asc);

alter table kr_bilsem_private.tg_results enable row level security;
revoke all on kr_bilsem_private.tg_results from public, anon, authenticated;

create or replace function public.kr_bilsem_tg_submit(
  p_exam_code text,
  p_grade smallint,
  p_nickname text,
  p_city text,
  p_correct smallint,
  p_total smallint,
  p_duration_sec integer
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_nick text := btrim(regexp_replace(coalesce(p_nickname, ''), '[<>"''\x00-\x1f]', '', 'g'));
  v_city text := btrim(regexp_replace(coalesce(p_city, ''), '[<>"''\x00-\x1f]', '', 'g'));
  v_code text := btrim(coalesce(p_exam_code, '2026-12-20'));
  v_score numeric(5,2);
  v_tr_rank integer;
  v_tr_total integer;
  v_city_rank integer;
  v_city_total integer;
begin
  if p_grade not in (1, 2, 3) then raise exception 'invalid_grade'; end if;
  if char_length(v_nick) < 2 or char_length(v_nick) > 24 then raise exception 'invalid_nickname'; end if;
  if char_length(v_city) < 2 or char_length(v_city) > 32 then raise exception 'invalid_city'; end if;
  if p_total < 10 or p_total > 40 or p_correct < 0 or p_correct > p_total then raise exception 'invalid_score'; end if;
  if p_duration_sec < 15 or p_duration_sec > 3600 then raise exception 'invalid_duration'; end if;

  if (select count(*) from kr_bilsem_private.tg_results where created_at > now() - interval '1 minute') >= 120 then
    raise exception 'rate_limited';
  end if;

  v_score := round((p_correct::numeric / p_total::numeric) * 100.0, 2);

  insert into kr_bilsem_private.tg_results (exam_code, grade, nickname, city, correct, total, score, duration_sec)
  values (v_code, p_grade, v_nick, v_city, p_correct, p_total, v_score, p_duration_sec)
  returning id into v_id;

  select count(*) into v_tr_total
    from kr_bilsem_private.tg_results
   where exam_code = v_code and grade = p_grade;

  select count(*) + 1 into v_tr_rank
    from kr_bilsem_private.tg_results
   where exam_code = v_code and grade = p_grade
     and (score > v_score or (score = v_score and duration_sec < p_duration_sec));

  select count(*) into v_city_total
    from kr_bilsem_private.tg_results
   where exam_code = v_code and grade = p_grade and city = v_city;

  select count(*) + 1 into v_city_rank
    from kr_bilsem_private.tg_results
   where exam_code = v_code and grade = p_grade and city = v_city
     and (score > v_score or (score = v_score and duration_sec < p_duration_sec));

  return jsonb_build_object(
    'id', v_id,
    'score', v_score,
    'tr_rank', v_tr_rank,
    'tr_total', v_tr_total,
    'city_rank', v_city_rank,
    'city_total', v_city_total,
    'percentile', round((v_tr_rank::numeric / greatest(v_tr_total, 1)::numeric) * 100.0, 1)
  );
end $$;

create or replace function public.kr_bilsem_tg_board(
  p_exam_code text default '2026-12-20',
  p_grade smallint default 1
)
returns table (
  rank_no bigint,
  nickname text,
  city text,
  correct smallint,
  total smallint,
  score numeric,
  duration_sec integer
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    row_number() over (order by score desc, duration_sec asc, created_at asc) as rank_no,
    nickname,
    city,
    correct,
    total,
    score,
    duration_sec
  from kr_bilsem_private.tg_results
  where exam_code = coalesce(p_exam_code, '2026-12-20')
    and grade = coalesce(p_grade, 1)
  order by score desc, duration_sec asc, created_at asc
  limit 20;
$$;

revoke all on function public.kr_bilsem_tg_submit(text, smallint, text, text, smallint, smallint, integer) from public, anon, authenticated;
revoke all on function public.kr_bilsem_tg_board(text, smallint) from public, anon, authenticated;
grant execute on function public.kr_bilsem_tg_submit(text, smallint, text, text, smallint, smallint, integer) to anon, authenticated;
grant execute on function public.kr_bilsem_tg_board(text, smallint) to anon, authenticated;

notify pgrst, 'reload schema';
commit;
