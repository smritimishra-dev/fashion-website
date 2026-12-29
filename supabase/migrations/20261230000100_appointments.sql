-- Appointment requests from the shop. Visitors have no access to the table. They can only
-- send a request and ask which times are taken, through the two functions at the end.
-- Run it once. It works completely or not at all: an error leaves the database as it was.
-- The way back is in supabase/README.md.

begin;

create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  name text not null check (name ~ '\S' and char_length(name) <= 100),
  email text not null check (email ~ '^[^\s@]+@[^\s@]+\.[^\s@]+$' and char_length(email) <= 254),
  phone text not null check (
    phone ~ '^\+?[0-9\s()-]+$'
    and char_length(phone) <= 30
    and char_length(regexp_replace(phone, '[^0-9]', '', 'g')) between 10 and 15
  ),
  service text not null check (
    service in ('consultation', 'custom-design', 'alterations', 'styling', 'bridal')
  ),
  -- Day and time as the clock shows them in the shop in Mumbai.
  day date not null,
  start_time time not null,
  -- Empty when the visitor wrote nothing.
  notes text not null check (char_length(notes) <= 1000),
  status text not null default 'new' check (status in ('new', 'confirmed', 'done', 'cancelled')),
  sent_at timestamptz not null default now()
);

-- Two confirmed appointments at the same time are refused, also when two admins click at
-- the same moment. Requests do not count, so nobody can block the calendar with them.
create unique index one_confirmed_appointment_per_time on public.appointments (day, start_time)
  where status = 'confirmed';

create index appointments_sent_at on public.appointments (sent_at);

-- Commands -------------------------------------------------------------------

revoke all on public.appointments from public, anon, authenticated;

-- No insert: also an admin sends a request with the form. Only the status can change.
grant select, delete on public.appointments to authenticated;
grant update (status) on public.appointments to authenticated;

-- Rows -----------------------------------------------------------------------

alter table public.appointments enable row level security;

create policy "Admins read appointments" on public.appointments
  for select to authenticated
  using ((select private.is_admin()));

create policy "Admins change appointments" on public.appointments
  for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "Admins delete appointments" on public.appointments
  for delete to authenticated
  using ((select private.is_admin()));

-- Sending a request ----------------------------------------------------------

-- Checks everything again, because anybody can call this without the form of the shop.
-- The answer is one word: "sent", or why the request was refused. It never contains data.
-- It runs with the rights of its owner, because visitors cannot write to the table.
create function public.send_appointment_request(
  customer_name text,
  customer_email text,
  customer_phone text,
  chosen_service text,
  chosen_day date,
  chosen_time time,
  customer_notes text
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  shop_now timestamp := now() at time zone 'Asia/Kolkata';
  opening_times time[] := case
    when extract(isodow from chosen_day) = 6
      then array['10:00', '11:00', '12:00', '14:00', '15:00']::time[]
    else array['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00']::time[]
  end;
begin
  -- "is not true" also refuses a missing day or time.
  if (
    chosen_day <= shop_now::date + 90
    and chosen_day + chosen_time > shop_now
    and chosen_time = any (opening_times)
  ) is not true then
    return 'time-closed';
  end if;

  -- One request after the other. Otherwise many at the same moment could pass the limits.
  perform pg_advisory_xact_lock(20261230);

  -- The same request again, for example because the first answer got lost on the way.
  if exists (
    select 1 from public.appointments as saved
    where saved.status = 'new'
      and saved.name = customer_name
      and saved.email = customer_email
      and saved.phone = customer_phone
      and saved.service = chosen_service
      and saved.day = chosen_day
      and saved.start_time = chosen_time
      and saved.notes = customer_notes
  ) then
    return 'sent';
  end if;

  if exists (
    select 1 from public.appointments as saved
    where saved.status = 'confirmed' and saved.day = chosen_day and saved.start_time = chosen_time
  ) then
    return 'time-taken';
  end if;

  if (
    select count(*) from public.appointments as saved
    where saved.status = 'new'
      and lower(saved.email) = lower(customer_email)
      and saved.day + saved.start_time > shop_now
  ) >= 3 then
    return 'too-many-from-you';
  end if;

  if (
    select count(*) from public.appointments as saved
    where saved.sent_at > now() - interval '1 hour'
  ) >= 20 then
    return 'too-many';
  end if;

  insert into public.appointments (name, email, phone, service, day, start_time, notes)
  values (
    customer_name, customer_email, customer_phone, chosen_service, chosen_day, chosen_time, customer_notes
  );
  return 'sent';
exception
  -- The rules of the table above refused the name, email, phone, service or notes.
  when check_violation or not_null_violation then
    return 'invalid';
end;
$$;

revoke execute on function public.send_appointment_request(text, text, text, text, date, time, text) from public;
grant execute on function public.send_appointment_request(text, text, text, text, date, time, text)
  to anon, authenticated;

-- Taken times ----------------------------------------------------------------

-- Tells everybody which times are confirmed, but not for whom. It takes no input.
create function public.get_taken_times()
returns table (day date, start_time time)
language sql
stable
security definer
set search_path = ''
as $$
  select saved.day, saved.start_time
  from public.appointments as saved
  where saved.status = 'confirmed' and saved.day >= (now() at time zone 'Asia/Kolkata')::date;
$$;

revoke execute on function public.get_taken_times() from public;
grant execute on function public.get_taken_times() to anon, authenticated;

-- Tells the web API about the new table and functions.
notify pgrst, 'reload schema';

commit;
