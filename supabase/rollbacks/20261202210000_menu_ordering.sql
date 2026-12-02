drop function if exists public.published_ordering_settings(uuid);
drop trigger if exists tr_businesses_ordering_settings on public.businesses;
drop function if exists public.ensure_business_ordering_settings();
drop trigger if exists tr_customer_addresses_one_default on public.customer_addresses;
drop function if exists public.customer_addresses_clear_other_defaults();
drop table if exists public.menu_order_items;
drop table if exists public.menu_orders;
drop table if exists public.customer_addresses;
drop table if exists public.business_ordering_settings;
