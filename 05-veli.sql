-- KapsaRota: encrypted submissions only. No public table or read endpoint.
begin;
create schema if not exists kr_veli_private;
revoke all on schema kr_veli_private from public,anon,authenticated;
create table if not exists kr_veli_private.links (
 teacher uuid not null references auth.users(id) on delete cascade,
 token text not null check(token ~ '^[a-zA-Z0-9_-]{87}$'),
 enabled boolean not null default true,
 primary key(teacher,token)
);
create table if not exists kr_veli_private.entries (
 teacher uuid not null, token text not null, child uuid not null,
 envelope jsonb not null, revision uuid not null default gen_random_uuid(),
 changed timestamptz not null default now(),
 primary key(teacher,token,child),
 foreign key(teacher,token) references kr_veli_private.links on delete cascade
);
alter table kr_veli_private.links enable row level security;
alter table kr_veli_private.entries enable row level security;
revoke all on kr_veli_private.links,kr_veli_private.entries from public,anon,authenticated;

create or replace function public.kr_v8_link(t text,active boolean default null)
returns boolean language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); result boolean;
begin
 if uid is null then raise exception 'login_required'; end if;
 insert into kr_veli_private.links(teacher,token,enabled) values(uid,t,coalesce(active,true))
 on conflict(teacher,token) do nothing;
 if active is not null then update kr_veli_private.links set enabled=active where teacher=uid and token=t; end if;
 select enabled into result from kr_veli_private.links where teacher=uid and token=t;
 return result;
end $$;

create or replace function public.kr_v8_send(target uuid,t text,student uuid,body jsonb,prior uuid default null)
returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid;
begin
 if body is null or jsonb_typeof(body)<>'object' or octet_length(body::text)>180000
 or not(body ?& array['child','iv','box']) or body-array['child','iv','box']::text[] <> '{}'::jsonb
 or coalesce(body->>'child','') !~ '^[A-Za-z0-9_-]{87}$'
 or coalesce(body->>'iv','') !~ '^[A-Za-z0-9_-]{16}$'
 or coalesce(body->>'box','') !~ '^[A-Za-z0-9_-]{30,}$'
 then raise exception 'invalid_form'; end if;
 perform 1 from kr_veli_private.links where teacher=target and token=t and enabled for update;
 if not found then raise exception 'closed_link'; end if;
 if (select count(*) from kr_veli_private.entries where teacher=target and token=t and changed>now()-interval '1 minute')>=60
 then raise exception 'try_later'; end if;
 if prior is null then
  if (select count(*) from kr_veli_private.entries where teacher=target and token=t)>=1500 then raise exception 'full';end if;
  insert into kr_veli_private.entries(teacher,token,child,envelope) values(target,t,student,body)
    on conflict do nothing returning revision into result;
 else
  update kr_veli_private.entries set envelope=body,revision=gen_random_uuid(),changed=now()
   where teacher=target and token=t and child=student and revision=prior
   and envelope->>'child'=body->>'child' returning revision into result;
 end if;
 if result is null then raise exception 'stale_form';end if;
 return result;
end $$;

create or replace function public.kr_v8_list(t text,skip_rows integer default 0)
returns table(student uuid,version uuid,stamp timestamptz,body jsonb)
language sql stable security definer set search_path='' as $$
 select child,revision,changed,envelope from kr_veli_private.entries
 where teacher=auth.uid() and token=t order by child limit 100 offset greatest(skip_rows,0)
$$;
create or replace function public.kr_v8_remove(t text,student uuid)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 delete from kr_veli_private.entries where teacher=auth.uid() and token=t and child=student;
 return found;
end $$;
revoke all on function public.kr_v8_link(text,boolean),public.kr_v8_send(uuid,text,uuid,jsonb,uuid),public.kr_v8_list(text,integer),public.kr_v8_remove(text,uuid) from public,anon,authenticated;
grant execute on function public.kr_v8_link(text,boolean),public.kr_v8_list(text,integer),public.kr_v8_remove(text,uuid) to authenticated;
grant execute on function public.kr_v8_send(uuid,text,uuid,jsonb,uuid) to anon,authenticated;
notify pgrst,'reload schema';
commit;
