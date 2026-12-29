-- Run after 20261231000100_customer_appointments.sql, at any time. It only reads. Every "ok" must be true.
select what, found, expected, found = expected as ok
from (values
  ('access rules for appointments',
    (select count(*)::text from pg_policies where schemaname = 'public' and tablename = 'appointments'), '3'),
  ('visitors read or change the table',
    (has_any_column_privilege('anon', 'public.appointments', 'select, insert, update')
      or has_table_privilege('anon', 'public.appointments', 'delete, truncate'))::text, 'false'),
  ('admins read the requests',
    has_column_privilege('authenticated', 'public.appointments', 'asked_change', 'select')::text, 'true'),
  ('admins read the hash of a secret',
    has_column_privilege('authenticated', 'public.appointments', 'secret_hash', 'select')::text, 'false'),
  ('columns that admins change without a function',
    (select string_agg(attname, ', ') from pg_attribute
      where attrelid = 'public.appointments'::regclass and attnum > 0 and not attisdropped
        and has_column_privilege('authenticated', attrelid, attnum, 'update')), 'status'),
  ('functions for sending a request',
    (select count(*)::text from pg_proc
      where pronamespace = 'public'::regnamespace and proname = 'send_appointment_request'), '1'),
  ('visitors send a request, with or without a secret',
    has_function_privilege('anon',
      'public.send_appointment_request(text, text, text, text, date, time, text, text)', 'execute')::text, 'true'),
  ('visitors open requests with their secret',
    has_function_privilege('anon', 'public.get_own_appointments(text[])', 'execute')::text, 'true'),
  ('visitors change requests with their secret',
    has_function_privilege('anon', 'public.change_own_appointment(text, text, date, time)', 'execute')::text, 'true'),
  ('visitors answer for the shop',
    has_function_privilege('anon',
      'public.answer_asked_change(uuid, boolean, text, date, time)', 'execute')::text, 'false'),
  ('functions with the rights of the owner and an empty search path',
    (select count(*)::text from pg_proc
      where pronamespace = 'public'::regnamespace and prosecdef and 'search_path=""' = any (proconfig)
        and proname in ('send_appointment_request', 'get_taken_times', 'get_own_appointments',
          'change_own_appointment', 'answer_asked_change')), '5'),
  ('a new status settles an open request',
    (select count(*)::text from pg_trigger
      where tgrelid = 'public.appointments'::regclass and tgname = 'appointments_settle_asked_change'
        and tgenabled = 'O'), '1'),
  ('a wrong secret opens',
    (select count(*)::text from public.get_own_appointments(array['wrong', null])), '0')
) as checks (what, found, expected);
