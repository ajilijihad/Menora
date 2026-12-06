-- Customer order ratings/reviews + public display toggle.

alter table public.business_ordering_settings
  add column if not exists show_ratings boolean not null default true;

comment on column public.business_ordering_settings.show_ratings is
  'When true, aggregate rating and public reviews are shown on the menu.';

drop function if exists public.published_ordering_settings(uuid);

create function public.published_ordering_settings(target_business_id uuid)
returns table (
  ordering_enabled boolean,
  delivery_enabled boolean,
  dine_in_enabled boolean,
  reservation_enabled boolean,
  reservation_max_duration_minutes integer,
  delivery_fee_cents integer,
  free_delivery_min_cents integer,
  delivery_eta_minutes integer,
  show_ratings boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    settings.ordering_enabled,
    settings.delivery_enabled,
    settings.dine_in_enabled,
    settings.reservation_enabled,
    settings.reservation_max_duration_minutes,
    settings.delivery_fee_cents,
    settings.free_delivery_min_cents,
    settings.delivery_eta_minutes,
    settings.show_ratings
  from public.business_ordering_settings as settings
  join public.businesses as businesses on businesses.id = settings.business_id
  where settings.business_id = target_business_id
    and businesses.status = 'active'
    and businesses.is_published;
$$;

revoke all on function public.published_ordering_settings(uuid) from public;
grant execute on function public.published_ordering_settings(uuid) to anon, authenticated;

comment on function public.published_ordering_settings(uuid) is
  'Public ordering flags, delivery fees, ETA, and ratings visibility for an active published business.';

create table public.menu_order_reviews (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  order_id uuid not null references public.menu_orders (id) on delete cascade,
  customer_user_id uuid not null references auth.users (id) on delete cascade,
  rating smallint not null,
  body text,
  tags text[] not null default '{}'::text[],
  is_anonymous boolean not null default false,
  is_visible boolean not null default false,
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint menu_order_reviews_order_unique unique (order_id),
  constraint menu_order_reviews_rating_range check (rating >= 1 and rating <= 5),
  constraint menu_order_reviews_body_length check (body is null or char_length(body) <= 2000),
  constraint menu_order_reviews_tags_limit check (cardinality(tags) <= 12),
  constraint menu_order_reviews_display_name_length check (
    display_name is null or char_length(display_name) <= 120
  )
);

create index menu_order_reviews_business_created_idx
  on public.menu_order_reviews (business_id, created_at desc);

create index menu_order_reviews_business_rating_idx
  on public.menu_order_reviews (business_id, rating);

create table public.menu_order_review_items (
  id uuid primary key default gen_random_uuid(),
  review_id uuid not null references public.menu_order_reviews (id) on delete cascade,
  order_item_id uuid references public.menu_order_items (id) on delete set null,
  product_id uuid,
  product_name text not null,
  sentiment text not null,
  constraint menu_order_review_items_sentiment_check check (sentiment in ('like', 'dislike')),
  constraint menu_order_review_items_name_length check (char_length(product_name) <= 200)
);

create index menu_order_review_items_review_idx
  on public.menu_order_review_items (review_id);

create trigger tr_menu_order_reviews_set_updated_at
  before update on public.menu_order_reviews
  for each row execute function public.set_updated_at();

create or replace function public.menu_order_reviews_enforce_insert()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  order_row record;
begin
  if auth.uid() is null or new.customer_user_id <> auth.uid() then
    raise exception 'review auth required';
  end if;

  select
    menu_orders.id,
    menu_orders.business_id,
    menu_orders.customer_user_id,
    menu_orders.status
  into order_row
  from public.menu_orders
  where menu_orders.id = new.order_id;

  if order_row.id is null then
    raise exception 'order not found';
  end if;

  if order_row.customer_user_id <> auth.uid() then
    raise exception 'review forbidden';
  end if;

  if order_row.status <> 'completed' then
    raise exception 'order not completed';
  end if;

  if order_row.business_id <> new.business_id then
    raise exception 'business mismatch';
  end if;

  if new.is_anonymous then
    new.display_name := null;
  end if;

  return new;
end;
$$;

create trigger tr_menu_order_reviews_enforce_insert
  before insert on public.menu_order_reviews
  for each row execute function public.menu_order_reviews_enforce_insert();

alter table public.menu_order_reviews enable row level security;
alter table public.menu_order_reviews force row level security;
alter table public.menu_order_review_items enable row level security;
alter table public.menu_order_review_items force row level security;

create policy menu_order_reviews_select_member
  on public.menu_order_reviews
  for select
  to authenticated
  using (
    customer_user_id = auth.uid()
    or public.is_business_member(business_id)
    or public.is_platform_admin()
  );

create policy menu_order_reviews_insert_customer
  on public.menu_order_reviews
  for insert
  to authenticated
  with check (customer_user_id = auth.uid());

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

create policy menu_order_review_items_select_member
  on public.menu_order_review_items
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.menu_order_reviews as reviews
      where reviews.id = menu_order_review_items.review_id
        and (
          reviews.customer_user_id = auth.uid()
          or public.is_business_member(reviews.business_id)
          or public.is_platform_admin()
        )
    )
  );

create policy menu_order_review_items_insert_customer
  on public.menu_order_review_items
  for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.menu_order_reviews as reviews
      where reviews.id = menu_order_review_items.review_id
        and reviews.customer_user_id = auth.uid()
    )
  );

revoke all on table public.menu_order_reviews from public;
revoke all on table public.menu_order_review_items from public;
grant select, insert, update on table public.menu_order_reviews to authenticated;
grant select, insert on table public.menu_order_review_items to authenticated;
grant all on table public.menu_order_reviews to service_role;
grant all on table public.menu_order_review_items to service_role;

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

revoke all on function public.published_business_rating_summary(uuid) from public;
grant execute on function public.published_business_rating_summary(uuid) to anon, authenticated;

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

revoke all on function public.published_business_reviews(uuid, integer, integer) from public;
grant execute on function public.published_business_reviews(uuid, integer, integer) to anon, authenticated;

comment on table public.menu_order_reviews is
  'Customer ratings for completed menu orders; one review per order.';
comment on table public.menu_order_review_items is
  'Per-item like/dislike sentiments attached to a menu order review.';
comment on function public.published_business_rating_summary(uuid) is
  'Public average rating and count when the business enables show_ratings.';
comment on function public.published_business_reviews(uuid, integer, integer) is
  'Public review feed for a published business with show_ratings enabled.';
