-- Photos of products. The bucket is public: everyone who knows the address of a photo
-- can open it, also for a hidden product. The file names are random, and only admins
-- can list, add, replace or remove photos.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-photos', 'product-photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']);

create policy "Admins list product photos" on storage.objects
  for select to authenticated
  using (bucket_id = 'product-photos' and (select private.is_admin()));

create policy "Admins add product photos" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'product-photos' and (select private.is_admin()));

create policy "Admins replace product photos" on storage.objects
  for update to authenticated
  using (bucket_id = 'product-photos' and (select private.is_admin()))
  with check (bucket_id = 'product-photos' and (select private.is_admin()));

create policy "Admins remove product photos" on storage.objects
  for delete to authenticated
  using (bucket_id = 'product-photos' and (select private.is_admin()));
