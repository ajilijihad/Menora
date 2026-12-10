drop policy if exists invoice_media_delete on storage.objects;
drop policy if exists invoice_media_update on storage.objects;
drop policy if exists invoice_media_insert on storage.objects;
drop policy if exists invoice_media_select on storage.objects;
delete from storage.objects where bucket_id = 'invoice-media';
delete from storage.buckets where id = 'invoice-media';

drop table if exists public.business_invoices;
drop table if exists public.business_fixed_expenses;
