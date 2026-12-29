-- Run after 20261229000100_discount_sale_delete.sql, before anything is changed in the admin.
-- Run it before 20261230000100_appointments.sql, which adds a table and more access rules.
-- It only reads. Every "ok" must be true.
select what, found, expected, found = expected as ok
from (values
  ('tables with row level security',
    (select count(*)::text from pg_class
      where relnamespace = 'public'::regnamespace and relkind = 'r' and relrowsecurity), '4'),
  ('access rules',
    (select count(*)::text from pg_policies where schemaname = 'public'), '14'),
  ('products with a discount',
    (select count(*)::text from public.products where discount_percent is not null), '0'),
  ('sales',
    (select count(*)::text from public.sale), '0'),
  ('visitors read a running sale',
    has_table_privilege('anon', 'public.sale', 'select')::text, 'true'),
  ('visitors change the sale',
    (has_any_column_privilege('anon', 'public.sale', 'insert, update')
      or has_table_privilege('anon', 'public.sale', 'delete'))::text, 'false'),
  ('visitors save a sale',
    has_function_privilege('anon', 'public.save_sale(text, integer, text[], timestamptz, timestamptz)',
      'execute')::text, 'false'),
  ('visitors change a discount',
    has_column_privilege('anon', 'public.products', 'discount_percent', 'insert, update')::text, 'false'),
  ('visitors delete products',
    has_table_privilege('anon', 'public.products', 'delete')::text, 'false'),
  ('admins may set a discount',
    has_column_privilege('authenticated', 'public.products', 'discount_percent', 'update')::text, 'true'),
  ('deleting is only for hidden products and admins',
    (select (qual like '%hidden%' and qual like '%is_admin%')::text from pg_policies
      where schemaname = 'public' and tablename = 'products' and cmd = 'DELETE'), 'true'),
  ('the stock is deleted with its product',
    (select (confdeltype = 'c')::text from pg_constraint
      where conname = 'size_fits_department' and conrelid = 'public.stock'::regclass), 'true'),
  ('logged-in users delete stock by itself',
    has_table_privilege('authenticated', 'public.stock', 'delete')::text, 'false'),
  ('logged-in users change the id of a product',
    has_column_privilege('authenticated', 'public.products', 'id', 'update')::text, 'false')
) as checks (what, found, expected);
