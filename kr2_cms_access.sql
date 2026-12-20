-- Only change an unused CMS. Existing teaching tools use a separate bucket.
do $$ begin
 if exists(select 1 from public.kapsarota_contents_v1) or exists(select 1 from storage.objects where bucket_id='kapsarota-icerikler') then raise exception 'CMS no longer empty'; end if;
 update storage.buckets set public=false where id='kapsarota-icerikler' and public;
 if not found then raise exception 'Unexpected bucket state'; end if;
end $$;
alter policy kr_contents_public_read on public.kapsarota_contents_v1 using (
 status='yayinda' and target_audience='Herkese Açık' and publish_date <= (now() at time zone 'Europe/Istanbul')::date
);
alter policy kr_contents_member_read on public.kapsarota_contents_v1 using (
 public.kapsarota_is_admin_v1() or
 (status='yayinda' and publish_date <= (now() at time zone 'Europe/Istanbul')::date and
 (target_audience='Herkese Açık' or (target_audience='Üyelere Özel' and auth.uid() is not null and (auth.jwt()->>'is_anonymous')='false')))
);
-- RLS on contents filters the matching file for the requesting user.
alter policy kr_storage_public_read on storage.objects to anon, authenticated using (
 bucket_id='kapsarota-icerikler' and exists(select 1 from public.kapsarota_contents_v1 c where c.file_path=storage.objects.name)
);
create policy kr_cms_admin_files on storage.objects for select to authenticated using (
 bucket_id='kapsarota-icerikler' and public.kapsarota_is_admin_v1()
);