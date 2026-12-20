alter table public.kapsarota_contents_v1 add column school_code text check (school_code is null or school_code ~ '^[0-9]{6,10}$' and target_audience <> 'Herkese Açık');
create table public.kr_cms_assignments (
 account uuid primary key references auth.users(id) on delete cascade,
 school_code text not null check(school_code ~ '^[0-9]{6,10}$'),
 audience text not null check(audience in ('Okul Psikolojik Danışmanları (PDR)','Özel Eğitim Öğretmenleri','Sınıf / Branş Öğretmenleri','Veliler')),
 changed_at timestamptz not null default now()
);
alter table public.kr_cms_assignments enable row level security;
revoke all on public.kr_cms_assignments from public, anon, authenticated;
grant select on public.kr_cms_assignments to authenticated;
create policy own_assignment on public.kr_cms_assignments for select to authenticated using(account=(select auth.uid()));
create function public.kr_cms_access(p_email text,p_action text,p_school text default null,p_role text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare who uuid; result jsonb;
begin
 if auth.uid() is null or public.kapsarota_is_admin_v1() is not true then raise exception 'Denied' using errcode='42501'; end if;
 select id into strict who from auth.users where lower(email)=lower(trim(p_email)) and deleted_at is null and (p_action<>'set' or email_confirmed_at is not null);
 if p_action='set' then
 insert into public.kr_cms_assignments(account,school_code,audience) values(who,p_school,p_role)
 on conflict(account) do update set school_code=excluded.school_code,audience=excluded.audience,changed_at=now();
 elsif p_action='remove' then delete from public.kr_cms_assignments where account=who;
 elsif p_action is distinct from 'read' then raise exception 'Unknown action'; end if;
 select jsonb_build_object('school',school_code,'role',audience) into result from public.kr_cms_assignments where account=who;
 return coalesce(result,'{}'::jsonb);
end $$;
revoke all on function public.kr_cms_access(text,text,text,text) from public, anon;
grant execute on function public.kr_cms_access(text,text,text,text) to authenticated;
alter policy kr_contents_public_read on public.kapsarota_contents_v1 using (school_code is null and status='yayinda' and target_audience='Herkese Açık' and publish_date <= (now() at time zone 'Europe/Istanbul')::date);
alter policy kr_contents_member_read on public.kapsarota_contents_v1 using (
 (select public.kapsarota_is_admin_v1()) or (status='yayinda' and publish_date <= (now() at time zone 'Europe/Istanbul')::date and
 ((school_code is null and target_audience='Herkese Açık') or
 ((select auth.uid()) is not null and (select auth.jwt()->>'is_anonymous')='false' and
 ((school_code is null and target_audience='Üyelere Özel') or exists (
 select 1 from public.kr_cms_assignments a where a.account=(select auth.uid())
 and (kapsarota_contents_v1.school_code is null or a.school_code=kapsarota_contents_v1.school_code)
 and (target_audience='Üyelere Özel' or a.audience=target_audience)))))));
