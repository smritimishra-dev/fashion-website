-- Run after 20261230000100_appointments.sql, before the first request.
-- Run it before 20261231000100_customer_appointments.sql, which replaces a function. It only reads. Every "ok" must be true.
select what, found, expected, found = expected as ok
from (values
  ('appointments have row level security',
    (select relrowsecurity::text from pg_class where oid = 'public.appointments'::regclass), 'true'),
  ('access rules for appointments',
    (select count(*)::text from pg_policies where schemaname = 'public' and tablename = 'appointments'), '3'),
  ('visitors read or change appointments',
    (has_any_column_privilege('anon', 'public.appointments', 'select, insert, update')
      or has_table_privilege('anon', 'public.appointments', 'delete, truncate'))::text, 'false'),
  ('visitors send a request',
    has_function_privilege('anon',
      'public.send_appointment_request(text, text, text, text, date, time, text)', 'execute')::text, 'true'),
  ('visitors ask which times are taken',
    has_function_privilege('anon', 'public.get_taken_times()', 'execute')::text, 'true'),
  ('logged-in users add appointments past the checks',
    has_any_column_privilege('authenticated', 'public.appointments', 'insert')::text, 'false'),
  ('logged-in users change a name, email or phone',
    (has_column_privilege('authenticated', 'public.appointments', 'name', 'update')
      or has_column_privilege('authenticated', 'public.appointments', 'email', 'update')
      or has_column_privilege('authenticated', 'public.appointments', 'phone', 'update'))::text, 'false'),
  ('only one confirmed appointment per time',
    (select indisunique::text from pg_index
      where indexrelid = 'public.one_confirmed_appointment_per_time'::regclass), 'true'),
  ('appointments', (select count(*)::text from public.appointments), '0'),
  ('taken times', (select count(*)::text from public.get_taken_times()), '0')
) as checks (what, found, expected);
