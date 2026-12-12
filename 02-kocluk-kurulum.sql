-- Apply as project administrator in the existing Supabase project. No anonymous access.
begin;
create table public.kr_coach_exchange_v1 (
 id uuid primary key default gen_random_uuid(),
 owner uuid not null references auth.users(id) on delete cascade,
 recipient uuid not null references auth.users(id) on delete cascade,
 role text not null check(role in ('ogrenci','veli')),
 payload jsonb not null check (jsonb_typeof(payload)='object' and length(payload::text)<=150000 and payload->>'role'=role),
 completed jsonb not null default '[]' check(jsonb_typeof(completed)='array' and length(completed::text)<=10000),
 created_at timestamptz not null default now(), check(owner<>recipient)
);
alter table public.kr_coach_exchange_v1 enable row level security;
revoke all on public.kr_coach_exchange_v1 from anon,public,authenticated;
grant select,delete,insert(owner,recipient,role,payload),update(completed) on public.kr_coach_exchange_v1 to authenticated;
create policy coach_read on public.kr_coach_exchange_v1 for select to authenticated using
 ((select auth.uid()) in (owner,recipient) and not coalesce(((select auth.jwt())->>'is_anonymous')::boolean,false));
create policy coach_create on public.kr_coach_exchange_v1 for insert to authenticated with check
 (owner=(select auth.uid()) and not coalesce(((select auth.jwt())->>'is_anonymous')::boolean,false));
create policy student_progress on public.kr_coach_exchange_v1 for update to authenticated using
 (recipient=(select auth.uid()) and role='ogrenci') with check (recipient=(select auth.uid()) and role='ogrenci');
create policy coach_revoke on public.kr_coach_exchange_v1 for delete to authenticated using(owner=(select auth.uid()));
commit;
