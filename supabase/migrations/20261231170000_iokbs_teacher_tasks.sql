create table public.kr_iokbs_tasks (
 token uuid primary key default gen_random_uuid(),
 owner uuid not null default auth.uid() references auth.users on delete cascade,
 student text not null check(length(student) between 1 and 100),
 grade int not null check(grade between 4 and 11),
 form text not null check(form in ('A','B','C')),
 created_at timestamptz not null default now(),
 submitted timestamptz, correct int, wrong int,
 check(correct>=0 and wrong>=0 and correct+wrong<=20)
);
alter table public.kr_iokbs_tasks enable row level security;
revoke all on public.kr_iokbs_tasks from public,anon,authenticated;
grant select,delete,insert(student,grade,form) on public.kr_iokbs_tasks to authenticated;
create policy own_tasks on public.kr_iokbs_tasks for all to authenticated using(owner=(select auth.uid())) with check(owner=(select auth.uid()));
create index kr_iokbs_owner on public.kr_iokbs_tasks(owner,student,created_at);
create function public.kr_iokbs_send(t uuid,g int,f text,c int,w int) returns boolean
language plpgsql security definer set search_path='' as $$
begin
 if c is null or w is null or c not between 0 and 20 or w not between 0 and 20 or c+w not between 1 and 20 then return false; end if;
 update public.kr_iokbs_tasks set submitted=now(),correct=c,wrong=w
 where token=t and submitted is null and grade=g and form=f and created_at>now()-interval '7 days';
 return found;
end $$;
revoke all on function public.kr_iokbs_send(uuid,int,text,int,int) from public;
grant execute on function public.kr_iokbs_send(uuid,int,text,int,int) to anon,authenticated;