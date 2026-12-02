-- Correct profiles that signed up as customers but were stored as business owners.

update public.profiles as p
set account_kind = 'customer'
from auth.users as u
where p.id = u.id
  and p.account_kind = 'business'
  and lower(coalesce(u.raw_user_meta_data ->> 'account_kind', '')) = 'customer'
  and coalesce(p.is_platform_admin, false) = false
  and not exists (
    select 1
    from public.businesses as b
    where b.owner_id = p.id
  )
  and not exists (
    select 1
    from public.business_members as m
    where m.user_id = p.id
  );
