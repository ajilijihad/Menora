drop policy if exists business_media_insert on storage.objects;
drop policy if exists business_media_update on storage.objects;

create policy business_media_insert
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'business-media'
    and name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/(logo|cover|poster)-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$'
    and public.has_business_role(
      case
        when (storage.foldername(name))[1] ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
          then ((storage.foldername(name))[1])::uuid
        else null
      end,
      array['owner', 'manager']
    )
  );

create policy business_media_update
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'business-media'
    and public.has_business_role(
      case
        when (storage.foldername(name))[1] ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
          then ((storage.foldername(name))[1])::uuid
        else null
      end,
      array['owner', 'manager']
    )
  )
  with check (
    bucket_id = 'business-media'
    and name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/(logo|cover|poster)-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$'
    and public.has_business_role(
      case
        when (storage.foldername(name))[1] ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
          then ((storage.foldername(name))[1])::uuid
        else null
      end,
      array['owner', 'manager']
    )
  );

drop trigger if exists tr_business_ads_limit on public.business_ads;
drop function if exists public.limit_business_ads();
drop table if exists public.business_ads;
