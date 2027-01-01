-- Opt-in backup of the teacher's class key. Never expose Vault directly.
create function public.kr_teacher_recovery_v1(action_name text, backup jsonb default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid();
 claims jsonb:=auth.jwt();
 tag text:='kr-class-v1:'||u::text;
 saved jsonb;
begin
 if u is null or not exists(select 1 from auth.users a where a.id=u and a.email_confirmed_at is not null and a.email=claims->>'email' and not a.is_anonymous and coalesce(a.phone,'')='')
 or not exists(select 1 from jsonb_array_elements(claims->'amr') m where m->>'method' in ('otp','magiclink') and (m->>'timestamp')::bigint between extract(epoch from now())-300 and extract(epoch from now())+5)
 then raise exception 'recent_email_required' using errcode='42501'; end if;
 perform pg_advisory_xact_lock(hashtextextended(tag,0));
 select decrypted_secret::jsonb into saved from vault.decrypted_secrets where name=tag;
 if action_name='save' then
  if backup is null or octet_length(backup::text)>2048 or not coalesce((backup->>'pub') ~ '^[a-zA-Z0-9_-]{87}$' and (backup#>>'{priv,d}') ~ '^[a-zA-Z0-9_-]{43}$' and backup#>>'{priv,crv}'='P-256',false) then raise exception 'invalid_backup';end if;
  if saved is not null and saved<>backup then raise exception 'backup_exists';end if;
  if saved is null then perform vault.create_secret(backup::text,tag);end if;
  select decrypted_secret::jsonb into saved from vault.decrypted_secrets where name=tag;
  if saved is distinct from backup then raise exception 'backup_failed';end if;
  return jsonb_build_object('ok',true);
 elsif action_name='restore' then return jsonb_build_object('pair',saved);
 elsif action_name='remove' then
  delete from vault.secrets where name=tag;
  return jsonb_build_object('ok',true);
 end if;
 raise exception 'invalid_action';
end $$;
revoke all on function public.kr_teacher_recovery_v1(text,jsonb) from public,anon;
grant execute on function public.kr_teacher_recovery_v1(text,jsonb) to authenticated;