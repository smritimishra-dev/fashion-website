-- Customers see the status of their own appointments and ask to move or cancel them.
-- There is no login. The browser makes a long random secret for every request and shows it to prove
-- that the request is its own. The table keeps only a hash of it, so nobody can read the secret here.
-- Run it once, after 20261230000100_appointments.sql. It works completely or not at all: an error leaves
-- the database as it was. Requests that are already there stay as they are. They have no secret, so
-- no customer can open them. The way back is in supabase/README.md.

begin;

alter table public.appointments
  add column secret_hash bytea check (octet_length(secret_hash) = 32),
  -- What the customer asks for and the shop has not answered yet. The confirmed time stays valid until then.
  add column asked_change text check (asked_change in ('move', 'cancel')),
  add column asked_day date,
  add column asked_time time,
  -- The shop said no to the last request of the customer.
  add column was_refused boolean not null default false,
  add column move_count integer not null default 0,
  add constraint a_move_has_a_new_time check (
    (asked_change is not distinct from 'move') = (asked_day is not null)
    and (asked_change is not distinct from 'move') = (asked_time is not null)
  ),
  add constraint only_confirmed_ones_wait_for_a_change check (asked_change is null or status = 'confirmed');

create unique index appointments_secret_hash on public.appointments (secret_hash);

-- Admins could read the whole table until now. The hash is not for them.
revoke select on public.appointments from authenticated;
grant select (
  id, name, email, phone, service, day, start_time, notes, status, sent_at, asked_change, asked_day, asked_time
) on public.appointments to authenticated;

-- A new status, for example "cancelled" by an admin, also settles what the customer asked for.
create function private.settle_asked_change()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.asked_change = null;
  new.asked_day = null;
  new.asked_time = null;
  new.was_refused = false;
  return new;
end;
$$;

create trigger appointments_settle_asked_change before update on public.appointments
  for each row when (old.status is distinct from new.status)
  execute function private.settle_asked_change();

-- Opening hours --------------------------------------------------------------

-- One rule for new requests and for moved ones. Never empty: a missing day or time is not open.
create function private.is_open_time(chosen_day date, chosen_time time)
returns boolean
language sql
stable
set search_path = ''
as $$
  select (
    chosen_day <= (now() at time zone 'Asia/Kolkata')::date + 90
    and chosen_day + chosen_time > (now() at time zone 'Asia/Kolkata')
    and chosen_time = any (
      case
        when extract(isodow from chosen_day) = 6
          then array['10:00', '11:00', '12:00', '14:00', '15:00']::time[]
        else array['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00']::time[]
      end
    )
  ) is true;
$$;

revoke execute on function private.is_open_time(date, time) from public;

-- Sending a request ----------------------------------------------------------

-- The same function as before with one more input. The secret may be missing, so the earlier website
-- can still send its seven values.
drop function public.send_appointment_request(text, text, text, text, date, time, text);

create function public.send_appointment_request(
  customer_name text,
  customer_email text,
  customer_phone text,
  chosen_service text,
  chosen_day date,
  chosen_time time,
  customer_notes text,
  customer_secret text default null
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  shop_now timestamp := now() at time zone 'Asia/Kolkata';
  new_hash bytea := sha256(convert_to(customer_secret, 'UTF8'));
begin
  if customer_secret !~ '^[0-9a-f]{64}$' then
    return 'invalid';
  end if;

  -- One request after the other. Otherwise many at the same moment could pass the limits.
  perform pg_advisory_xact_lock(20261230);

  -- The first answer got lost on the way, and the browser sends the request again with the same secret.
  -- This comes before all other rules: a refusal has to mean that the request is not here.
  if exists (select 1 from public.appointments as saved where saved.secret_hash = new_hash) then
    return 'sent';
  end if;

  if not private.is_open_time(chosen_day, chosen_time) then
    return 'time-closed';
  end if;

  -- Without a secret, the same values are the same request. With another secret they are a new one:
  -- "sent" would be wrong, because the new secret could not open the request that is already here.
  if customer_secret is null and exists (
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

  insert into public.appointments (name, email, phone, service, day, start_time, notes, secret_hash)
  values (
    customer_name, customer_email, customer_phone, chosen_service, chosen_day, chosen_time, customer_notes, new_hash
  );
  return 'sent';
exception
  -- The rules of the table refused the name, email, phone, service or notes.
  when check_violation or not_null_violation then
    return 'invalid';
end;
$$;

revoke execute on function public.send_appointment_request(text, text, text, text, date, time, text, text)
  from public, anon, authenticated;
grant execute on function public.send_appointment_request(text, text, text, text, date, time, text, text)
  to anon, authenticated;

-- What a customer sees -------------------------------------------------------

-- Answers with one row for every secret that fits. "place" says which secret it was, so the secret itself
-- is not sent back. A wrong secret and a deleted request look the same: there is no row.
-- It tells no name, email, phone or notes.
create function public.get_own_appointments(customer_secrets text[])
returns table (
  place integer,
  service text,
  day date,
  start_time time,
  status text,
  asked_change text,
  asked_day date,
  asked_time time,
  was_refused boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    wanted.place::integer, saved.service, saved.day, saved.start_time, saved.status,
    saved.asked_change, saved.asked_day, saved.asked_time, saved.was_refused
  from unnest(customer_secrets[1:50]) with ordinality as wanted (secret, place)
  join public.appointments as saved on saved.secret_hash = sha256(convert_to(wanted.secret, 'UTF8'));
$$;

revoke execute on function public.get_own_appointments(text[]) from public, anon, authenticated;
grant execute on function public.get_own_appointments(text[]) to anon, authenticated;

-- What a customer changes ----------------------------------------------------

-- "move" needs a new day and time, "cancel" and "withdraw" do not. The answer is one word:
-- "saved": it is done, because the shop had not agreed to anything yet, or because it was done before.
-- "asked": the appointment is confirmed, so the shop has to agree first.
-- The other words say why nothing changed.
create function public.change_own_appointment(
  customer_secret text,
  wanted_change text,
  new_day date default null,
  new_time time default null
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  shop_now timestamp := now() at time zone 'Asia/Kolkata';
  own public.appointments%rowtype;
begin
  -- The same lock as for sending, so the checks below stay true until the end.
  perform pg_advisory_xact_lock(20261230);

  select saved.* into own
  from public.appointments as saved
  where saved.secret_hash = sha256(convert_to(customer_secret, 'UTF8'))
  for update;

  if not found then
    return 'unknown';
  end if;

  if wanted_change = 'withdraw' then
    if own.asked_change is null then
      return 'already-answered';
    end if;
    update public.appointments as saved
    set asked_change = null, asked_day = null, asked_time = null
    where saved.id = own.id;
    return 'saved';
  end if;

  if wanted_change = 'cancel' and own.status = 'cancelled' then
    return 'saved';
  end if;

  if own.status in ('done', 'cancelled')
    or (own.status = 'confirmed' and own.day + own.start_time <= shop_now) then
    return 'settled';
  end if;

  if wanted_change = 'cancel' then
    if own.status = 'new' then
      update public.appointments as saved set status = 'cancelled' where saved.id = own.id;
      return 'saved';
    end if;
    update public.appointments as saved
    set asked_change = 'cancel', asked_day = null, asked_time = null, was_refused = false
    where saved.id = own.id;
    return 'asked';
  end if;

  if wanted_change = 'move' then
    -- Sent again, because the first answer got lost.
    if new_day = own.day and new_time = own.start_time then
      return 'saved';
    end if;
    if new_day = own.asked_day and new_time = own.asked_time then
      return 'asked';
    end if;

    if not private.is_open_time(new_day, new_time) then
      return 'time-closed';
    end if;
    if exists (
      select 1 from public.appointments as other
      where other.status = 'confirmed' and other.day = new_day and other.start_time = new_time
    ) then
      return 'time-taken';
    end if;
    if own.move_count >= 5 then
      return 'too-many';
    end if;

    if own.status = 'new' then
      update public.appointments as saved
      set day = new_day, start_time = new_time, move_count = own.move_count + 1
      where saved.id = own.id;
      return 'saved';
    end if;
    update public.appointments as saved
    set asked_change = 'move', asked_day = new_day, asked_time = new_time, was_refused = false,
      move_count = own.move_count + 1
    where saved.id = own.id;
    return 'asked';
  end if;

  return 'invalid';
end;
$$;

revoke execute on function public.change_own_appointment(text, text, date, time) from public, anon, authenticated;
grant execute on function public.change_own_appointment(text, text, date, time) to anon, authenticated;

-- What the shop answers ------------------------------------------------------

-- Accepts or refuses exactly the request that the admin saw. "changed" means that it is not there any more:
-- the customer took it back or asked for something else, or another admin answered it.
-- It runs with the rights of its owner, because admins cannot change the day and time of an appointment.
create function public.answer_asked_change(
  appointment_id uuid,
  is_accepted boolean,
  seen_change text,
  seen_day date,
  seen_time time
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
begin
  if private.is_admin() is not true then
    raise insufficient_privilege using message = 'Only an admin can answer';
  end if;

  -- One command, so the old time is free only when the new one is taken.
  update public.appointments as saved
  set
    status = case when is_accepted and seen_change = 'cancel' then 'cancelled' else saved.status end,
    day = case when is_accepted and seen_change = 'move' then seen_day else saved.day end,
    start_time = case when is_accepted and seen_change = 'move' then seen_time else saved.start_time end,
    asked_change = null,
    asked_day = null,
    asked_time = null,
    was_refused = not is_accepted
  where saved.id = appointment_id
    and saved.asked_change = seen_change
    and saved.asked_day is not distinct from seen_day
    and saved.asked_time is not distinct from seen_time;

  return case when found then 'saved' else 'changed' end;
exception
  -- The index one_confirmed_appointment_per_time: somebody else has the new time now.
  when unique_violation then
    return 'time-taken';
end;
$$;

revoke execute on function public.answer_asked_change(uuid, boolean, text, date, time)
  from public, anon, authenticated;
grant execute on function public.answer_asked_change(uuid, boolean, text, date, time) to authenticated;

-- Tells the web API about the new columns and functions.
notify pgrst, 'reload schema';

commit;
