-- Indexes for page-load queries that filter by business_id.
-- Apply after 20270101183000_restore_custom_domain_status.sql.
-- These indexes match the public menu fan-out and dashboard count queries.

create index if not exists product_variants_business_active_idx
  on public.product_variants (business_id, sort_order)
  where is_active;

create index if not exists product_addons_business_active_idx
  on public.product_addons (business_id, sort_order)
  where is_active;

create index if not exists product_images_business_sort_idx
  on public.product_images (business_id, sort_order);

create index if not exists menu_products_business_published_idx
  on public.menu_products (business_id, sort_order)
  where is_active and is_published;

create index if not exists menu_products_business_sort_idx
  on public.menu_products (business_id, sort_order);

create index if not exists analytics_events_business_event_idx
  on public.analytics_events (business_id, event_name);

create index if not exists analytics_events_business_event_occurred_idx
  on public.analytics_events (business_id, event_name, occurred_at);

create index if not exists admin_audit_logs_target_action_created_idx
  on public.admin_audit_logs (target_id, action, created_at desc);

create index if not exists subscriptions_status_idx
  on public.subscriptions (status);

create index if not exists payments_status_idx
  on public.payments (status);

create index if not exists email_logs_status_created_idx
  on public.email_logs (status, created_at desc);

create index if not exists businesses_suspended_at_idx
  on public.businesses (suspended_at)
  where suspended_at is not null;

create index if not exists custom_domains_status_idx
  on public.custom_domains (status);

create index if not exists menu_orders_customer_business_status_idx
  on public.menu_orders (customer_user_id, business_id, status);

create index if not exists menu_order_reviews_customer_idx
  on public.menu_order_reviews (customer_user_id);

create index if not exists menu_reservations_business_status_idx
  on public.menu_reservations (business_id, status);
