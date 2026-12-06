-- Reviews stay hidden until the restaurant makes them visible.

alter table public.menu_order_reviews
  add column if not exists is_visible boolean not null default false;

comment on column public.menu_order_reviews.is_visible is
  'When true, the review counts toward the public rating and appears on the menu reviews page.';

create index if not exists menu_order_reviews_business_visible_idx
  on public.menu_order_reviews (business_id, is_visible, created_at desc);

drop policy if exists menu_order_reviews_update_member on public.menu_order_reviews;

create policy menu_order_reviews_update_member
  on public.menu_order_reviews
  for update
  to authenticated
  using (
    public.has_business_role(business_id, array['owner', 'manager']::text[])
    or public.is_platform_admin()
  )
  with check (
    public.has_business_role(business_id, array['owner', 'manager']::text[])
    or public.is_platform_admin()
  );

grant update on table public.menu_order_reviews to authenticated;

create or replace function public.published_business_rating_summary(target_business_id uuid)
returns table (
  show_ratings boolean,
  average_rating numeric,
  review_count bigint
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    coalesce(settings.show_ratings, false) as show_ratings,
    case
      when coalesce(settings.show_ratings, false)
        then round(coalesce(avg(reviews.rating)::numeric, 0), 1)
      else null
    end as average_rating,
    case
      when coalesce(settings.show_ratings, false)
        then count(reviews.id)
      else 0::bigint
    end as review_count
  from public.businesses as businesses
  left join public.business_ordering_settings as settings
    on settings.business_id = businesses.id
  left join public.menu_order_reviews as reviews
    on reviews.business_id = businesses.id
    and reviews.is_visible = true
    and coalesce(settings.show_ratings, false)
  where businesses.id = target_business_id
    and businesses.status = 'active'
    and businesses.is_published
  group by settings.show_ratings;
$$;

create or replace function public.published_business_reviews(
  target_business_id uuid,
  result_limit integer default 40,
  result_offset integer default 0
)
returns table (
  id uuid,
  rating smallint,
  body text,
  tags text[],
  is_anonymous boolean,
  display_name text,
  created_at timestamptz,
  liked_items text[]
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    reviews.id,
    reviews.rating,
    reviews.body,
    reviews.tags,
    reviews.is_anonymous,
    case
      when reviews.is_anonymous then null
      else reviews.display_name
    end as display_name,
    reviews.created_at,
    coalesce(
      (
        select array_agg(items.product_name order by items.product_name)
        from public.menu_order_review_items as items
        where items.review_id = reviews.id
          and items.sentiment = 'like'
      ),
      '{}'::text[]
    ) as liked_items
  from public.menu_order_reviews as reviews
  join public.business_ordering_settings as settings
    on settings.business_id = reviews.business_id
  join public.businesses as businesses
    on businesses.id = reviews.business_id
  where reviews.business_id = target_business_id
    and reviews.is_visible = true
    and settings.show_ratings = true
    and businesses.status = 'active'
    and businesses.is_published
  order by reviews.created_at desc
  limit greatest(1, least(coalesce(result_limit, 40), 100))
  offset greatest(0, coalesce(result_offset, 0));
$$;
