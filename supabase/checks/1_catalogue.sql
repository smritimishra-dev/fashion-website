-- Run after 20261225000100_catalogue.sql. It only reads. Every "ok" must be true.
-- After 20261229000100_discount_sale_delete.sql use check 5 instead.
select what, found, expected, found = expected as ok
from (values
  ('tables with row level security',
    (select count(*)::text from pg_class
      where relnamespace = 'public'::regnamespace and relkind = 'r' and relrowsecurity), '3'),
  ('access rules',
    (select count(*)::text from pg_policies where schemaname = 'public'), '8'),
  ('visitors read products',
    has_table_privilege('anon', 'public.products', 'select')::text, 'true'),
  ('visitors change products',
    has_any_column_privilege('anon', 'public.products', 'insert, update')::text, 'false'),
  ('visitors see or change stock numbers',
    has_any_column_privilege('anon', 'public.stock', 'select, insert, update')::text, 'false'),
  ('visitors ask what is available',
    has_function_privilege('anon', 'public.get_availability()', 'execute')::text, 'true'),
  ('visitors save stock',
    has_function_privilege('anon', 'public.save_stock(text, jsonb)', 'execute')::text, 'false'),
  ('logged-in users add admins',
    has_any_column_privilege('authenticated', 'public.admins', 'insert, update')::text, 'false'),
  ('logged-in users delete products',
    has_table_privilege('authenticated', 'public.products', 'delete')::text, 'false'),
  ('logged-in users change the id of a product',
    has_column_privilege('authenticated', 'public.products', 'id', 'update')::text, 'false')
) as checks (what, found, expected);
