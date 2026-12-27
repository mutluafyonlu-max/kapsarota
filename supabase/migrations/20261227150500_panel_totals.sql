create table public.kr_panel_daily(day date primary key, visits bigint not null default 0, downloads bigint not null default 0);
alter table public.kr_panel_daily enable row level security;
revoke all on public.kr_panel_daily from public,anon,authenticated;
grant select on public.kr_panel_daily to authenticated;
create policy admin_read on public.kr_panel_daily for select to authenticated using (public.kapsarota_is_admin_v1() and day >= (now() at time zone 'Europe/Istanbul')::date-29);
create function public.kr_panel_tick(is_download boolean) returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or auth.jwt()->>'is_anonymous' is distinct from 'false' or is_download is null then raise exception 'Login required'; end if;
 insert into public.kr_panel_daily as d(day,visits,downloads) values ((now() at time zone 'Europe/Istanbul')::date,(not is_download)::int,is_download::int)
 on conflict(day) do update set visits=d.visits+excluded.visits,downloads=d.downloads+excluded.downloads;
end $$;
revoke execute on function public.kr_panel_tick(boolean) from public,anon;
grant execute on function public.kr_panel_tick(boolean) to authenticated;