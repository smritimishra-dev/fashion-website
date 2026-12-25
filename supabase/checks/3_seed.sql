-- Run after seed.sql, before anything is changed in the admin. It only reads. Every "ok" must be true.
select what, found, expected, found = expected as ok
from (values
  ('products', (select count(*)::text from public.products), '24'),
  ('products in Couture', (select count(*)::text from public.products where department = 'couture'), '24'),
  ('products without a type', (select count(*)::text from public.products where type is null), '3'),
  ('stock numbers', (select count(*)::text from public.stock), '120'),
  ('stock numbers marked as sample', (select count(*)::text from public.stock where is_sample), '120'),
  -- Nothing is counted yet, so the shop must not learn anything from the samples.
  ('sizes that visitors get an answer for', (select count(*)::text from public.get_availability()), '0')
) as checks (what, found, expected);
