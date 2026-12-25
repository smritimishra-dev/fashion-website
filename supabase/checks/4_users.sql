-- Run after adding an admin. It only reads and shows every user of the project.
select
  users.email,
  users.email_confirmed_at is not null as can_log_in,
  admins.user_id is not null as is_admin
from auth.users as users
left join public.admins as admins on admins.user_id = users.id
order by users.email;
