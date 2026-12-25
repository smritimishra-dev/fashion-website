-- Run after 20261225000200_product_photos.sql. It only reads. Every "ok" must be true.
select what, found, expected, found = expected as ok
from (values
  ('photos open by address',
    (select public::text from storage.buckets where id = 'product-photos'), 'true'),
  ('largest photo in bytes',
    (select file_size_limit::text from storage.buckets where id = 'product-photos'), '5242880'),
  ('kinds of photos',
    (select array_to_string(allowed_mime_types, ', ') from storage.buckets where id = 'product-photos'),
    'image/jpeg, image/png, image/webp'),
  ('access rules for photos',
    (select count(*)::text from pg_policies
      where schemaname = 'storage' and tablename = 'objects' and policyname like 'Admins % product photos'), '4')
) as checks (what, found, expected);
