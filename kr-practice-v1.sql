create table public.kr_practice_v1(
 plan_id uuid not null references public.kr_coach_exchange_v1(id) on delete cascade,
 day date not null, subject text not null check(length(trim(subject)) between 1 and 60),
 topic text not null check(length(trim(topic)) between 1 and 120),
 correct integer not null check(correct between 0 and 500),
 wrong integer not null check(wrong between 0 and 500),
 skipped integer not null check(skipped between 0 and 500),
 note text not null default '' check(length(note)<=500),
 check(correct+wrong+skipped between 1 and 500),
 primary key(plan_id,day,subject,topic)
);
alter table public.kr_practice_v1 enable row level security;
revoke all on public.kr_practice_v1 from public,anon,authenticated;
grant select,insert,update on public.kr_practice_v1 to authenticated;
create policy practice_read on public.kr_practice_v1 for select to authenticated using
(exists(select 1 from public.kr_coach_exchange_v1 p where p.id=plan_id and (select auth.uid()) in (p.owner,p.recipient)));
create policy practice_write on public.kr_practice_v1 for all to authenticated using
(exists(select 1 from public.kr_coach_exchange_v1 p where p.id=plan_id and p.recipient=(select auth.uid()) and p.payload->>'type'='kr-plan-v1' and day between (p.payload->>'week')::date and (p.payload->>'week')::date+6 and day <= (now() at time zone 'Europe/Istanbul')::date));