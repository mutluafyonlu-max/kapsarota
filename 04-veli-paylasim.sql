-- Supabase SQL Editor: only for installations without the coaching exchange.
-- Never reset an existing installation or weaken its permissions.
begin;
do $$
begin
 if to_regclass('public.kr_coach_exchange_v1') is not null then
   raise notice 'Existing exchange preserved. Check RLS and JSON payload support before use.';
   return;
 end if;
 create table public.kr_coach_exchange_v1(
   id uuid primary key default gen_random_uuid(),
   owner uuid not null references auth.users(id) on delete cascade,
   recipient uuid not null references auth.users(id) on delete cascade,
   role text not null check (role in ('veli','ogrenci')),
   payload jsonb not null check (jsonb_typeof(payload)='object' and octet_length(payload::text)<800000),
   completed jsonb not null default '[]' check(jsonb_typeof(completed)='array' and octet_length(completed::text)<50000),
   created_at timestamptz not null default now(),
   check (owner<>recipient),
   check (payload ? 'type' and payload->>'type' is not null and
    (payload->>'type'='kr-plan-v1' or (role='veli' and payload->>'type' in ('kr-veli-invite-1','kr-veli-result-1'))))
 );
 create index kr_exchange_from on public.kr_coach_exchange_v1(owner,created_at desc);
 create index kr_exchange_to on public.kr_coach_exchange_v1(recipient,created_at desc);
 create unique index kr_exchange_code on public.kr_coach_exchange_v1(owner,(payload->>'code')) where payload->>'type'='kr-veli-invite-1';
 alter table public.kr_coach_exchange_v1 enable row level security;
 revoke all on public.kr_coach_exchange_v1 from public,anon,authenticated;
 grant select, delete, insert(owner,recipient,role,payload),update(completed) on public.kr_coach_exchange_v1 to authenticated;
 create policy participants on public.kr_coach_exchange_v1 for select to authenticated using (auth.uid() in (owner,recipient));
 create policy sender on public.kr_coach_exchange_v1 for insert to authenticated with check (owner=auth.uid());
 create policy revoke_share on public.kr_coach_exchange_v1 for delete to authenticated using (owner=auth.uid());
 create policy student_progress on public.kr_coach_exchange_v1 for update to authenticated using
  (recipient=auth.uid() and role='ogrenci' and payload->>'type'='kr-plan-v1') with check (recipient=auth.uid());
end $$;
commit;
